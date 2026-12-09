#!/bin/sh
# Shell functions for Colab GPU runs (colab-gpu-runs skill). Source it:  . kit/colab-lib.sh
# Needs: the Colab CLI (COLAB_BIN, default ~/.local/bin/colab), perl, split, sha256sum or shasum.

C="${COLAB_BIN:-$HOME/.local/bin/colab}"

# cl SECONDS ARGS...   one colab call with a time limit (rule 2); exit status 142 means it ran out of time
cl() { _t="$1"; shift; perl -e 'alarm shift; exec @ARGV' "$_t" "$C" "$@"; }

_sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -c1-64; else shasum -a 256 "$1" | cut -c1-64; fi; }

# colab_balance   prints the compute-unit balance (empty if it could not be read)
colab_balance() { cl 60 usage 2>/dev/null | sed -n 's/Current balance: \([0-9.]*\).*/\1/p' | head -n 1; }

# colab_has NAME   true if a session called NAME is on the backend
colab_has() { cl 60 sessions 2>&1 | grep -q "\[$1\]"; }

# colab_acquire NAME "A100 L4" [RETRY_SEC=120] [HOURS=3]   rule 3: ask often, each request capped, take over late grants.
# Prints the card it got; returns 2 if none came in time.
colab_acquire() {
  _n="$1"; _gpus="$2"; _wait="${3:-120}"; _tries=$(( ${4:-3} * 3600 / _wait ))
  _i=0
  while [ "$_i" -lt "$_tries" ]; do
    _i=$((_i + 1))
    if colab_has "$_n"; then echo "taken-over"; return 0; fi
    for _g in $_gpus; do
      if cl "${REQ_SEC:-90}" new -s "$_n" --gpu "$_g" >/dev/null 2>&1 && colab_has "$_n"; then echo "$_g"; return 0; fi
    done
    echo "$(date -u +%H:%M) none of [$_gpus] free (try $_i/$_tries)" >&2
    sleep "$_wait" & wait $!   # a wait, so a stop's trap runs at once instead of after the sleep
  done
  return 2
}

# --- SSH is the channel for everything but liveness (2026-12-08) -------------------------------------------------
# `upload`/`download` send each file as one base64 JSON request through the Jupyter contents API (about 1 MB/s here),
# and `exec` queues on the session's one kernel: a check-in that times out on our side keeps running there, so a busy
# runtime built a backlog until the kernel stopped answering for over seven minutes, while `colab ssh` answered in 5 s.
# So: files, probes, check-ins and harvests go over `colab ssh` (needs ~/.ssh/id_ed25519 or id_ecdsa); the kernel only
# runs the keepalive cell that keeps the session alive; the old exec routes stay as the fallback when ssh is refused.

# colab_sh NAME SECONDS 'shell line'   one remote shell line over ssh, with a time limit; its stdout comes back as-is
# A runtime takes one `colab ssh` at a time: a call made just after another can get HTTP 429 while the last one lets go
# (2026-12-08: a checkpoint push came back empty twice in 4 s, and one pull failed mid-run). _ssh retries those.
_ssh() {   # _ssh NAME SECONDS STDIN_FILE 'line'   stdout as-is; up to 6 tries, 5 s apart, when the runtime says 429
  _e=$(mktemp); _k=0
  while :; do
    perl -e 'alarm shift; exec @ARGV' "$2" "$C" ssh -s "$1" -- "$4" < "$3" 2> "$_e"; _rc=$?
    grep -q "429" "$_e" && [ "$_k" -lt 5 ] || break
    _k=$((_k + 1)); sleep 5
  done
  rm -f "$_e"; return $_rc
}
colab_sh() { _ssh "$1" "$2" /dev/null "$3"; }

# colab_ssh_ok NAME   true when ssh works on this runtime (some runtimes answered 403)
colab_ssh_ok() { [ "$(colab_sh "$1" 60 'echo ssh-ok' 2>/dev/null | tr -d '\r')" = ssh-ok ]; }

# colab_push NAME LOCAL REMOTE   one stream over ssh, checksum compared on both sides
colab_push() {
  _want=$(_sha "$2")
  _got=$(_ssh "$1" 1800 "$2" "mkdir -p \"\$(dirname '$3')\" && cat > '$3' && sha256sum '$3' | cut -c1-64" | tr -d '\r')
  [ "$_got" = "$_want" ] || { echo "push of $2 differs: '$_got' != $_want"; return 7; }
}

# colab_pull NAME 'remote tar args' LOCAL_TGZ   e.g. colab_pull s 'out part0.log' x.tgz (paths under /content/w);
# streams one tar.gz over ssh and checks it against a checksum taken on the runtime
colab_pull() {
  _id=$(date +%s)$$
  _ssh "$1" 1800 /dev/null "cd /content/w && tar -czf /tmp/pull-$_id.tgz $2 && sha256sum /tmp/pull-$_id.tgz | cut -c1-64 > /tmp/pull-$_id.sha && cat /tmp/pull-$_id.tgz" > "$3" || return 6
  _w=$(colab_sh "$1" 60 "cat /tmp/pull-$_id.sha; rm -f /tmp/pull-$_id.*" | tr -d '\r')
  [ "$(_sha "$3")" = "$_w" ] || { echo "pull differs: $(_sha "$3") != '$_w'"; return 7; }
}

# --- the exec routes (fallback when ssh is refused) -----------------------------------------------------------------
# colab_put NAME LOCAL_FILE REMOTE_PATH [PIECE=20m]   rule 4: the pieces only (no kernel needed, so it runs while
# keepalive holds the kernel). Each piece is tried three times. Join them later with colab_join.
colab_put() {
  _n="$1"; _f="$2"; _r="$3"; _sz="${4:-20m}"
  _d=$(mktemp -d); split -b "$_sz" "$_f" "$_d/p."
  for _p in "$_d"/p.*; do
    _ok=0
    for _k in 1 2 3; do
      if cl 900 upload -s "$_n" "$_p" "$_r.$(basename "$_p")" > "$_d/up.log" 2>&1 && grep -q Uploaded "$_d/up.log"; then _ok=1; break; fi
      sleep 5
    done
    [ "$_ok" -eq 1 ] || { grep -v "^\[colab\] \(A new\|Run\|To silence\)" "$_d/up.log" | tail -n 3; rm -rf "$_d"; return 6; }
  done
  rm -rf "$_d"
}

# colab_join NAME REMOTE_PATH SHA256   joins REMOTE_PATH.p.* on the runtime and checks the checksum (needs the kernel:
# never while keepalive runs). Prints the runtime's own words when it fails.
colab_join() {
  _n="$1"; _r="$2"; _want="$3"; _j=$(mktemp)
  printf 'import glob,hashlib,os\nps=sorted(glob.glob("%s.p.*"))\nassert ps, "no pieces"\nwith open("%s","wb") as o:\n    [o.write(open(p,"rb").read()) for p in ps]\n[os.remove(p) for p in ps]\nprint("sha",hashlib.sha256(open("%s","rb").read()).hexdigest())\n' "$_r" "$_r" "$_r" > "$_j"
  _out=$(cl 600 exec -s "$_n" -f "$_j" --timeout 500 2>&1); rm -f "$_j"
  _got=$(echo "$_out" | sed -n 's/^sha \([0-9a-f]*\).*/\1/p')
  [ "$_got" = "$_want" ] || { echo "checksum differs for $_r: '$_got' != $_want; the runtime said:"; echo "$_out" | grep -v "^\[colab\] \(A new\|Run\|To silence\)" | tail -n 5; return 7; }
}

# colab_send NAME LOCAL_FILE REMOTE_PATH [PIECE=20m]   put, then join and check. Not while keepalive runs.
colab_send() { colab_put "$@" && colab_join "$1" "$3" "$(_sha "$2")"; }

# colab_keepalive_start NAME KIT_DIR SECONDS LOG   the one kernel cell that keeps a session alive (rule 4), started only
# once the kernel answers and confirmed by its heartbeat file within 90 s; up to 3 tries. Sets KEEP_PID. (2026-12-09: on
# fresh runtimes the first cell, started the moment ssh answered, died with "Connection was lost" while the kernel was
# still being created; the launchers only noticed at the next check-in.)
colab_keepalive_start() {
  _n="$1"; _kit="$2"; _sec="$3"; _log="$4"; _r=$(mktemp); echo "print('ready')" > "$_r"
  for _k in 1 2 3; do
    _i=0; while [ "$_i" -lt 6 ]; do cl 120 exec -s "$_n" -f "$_r" --timeout 90 2>/dev/null | grep -q "^ready" && break; _i=$((_i + 1)); sleep 10; done
    colab_sh "$_n" 30 "rm -f /content/keepalive.beat" > /dev/null
    perl -e 'alarm shift; exec @ARGV' $(( _sec + 600 )) "$C" exec -s "$_n" -f "$_kit/keepalive.py" --env KEEP="$_sec" \
      --env BEAT=/content/keepalive.beat --timeout 120 >> "$_log" 2>&1 &
    KEEP_PID=$!
    _w=0; while [ "$_w" -lt 9 ]; do sleep 10; _w=$((_w + 1))
      [ "$(colab_sh "$_n" 30 'test -f /content/keepalive.beat && echo beat' | tr -d '\r')" = beat ] && { rm -f "$_r"; return 0; }
      kill -0 "$KEEP_PID" 2>/dev/null || break
    done
    kill "$KEEP_PID" 2>/dev/null; echo "keepalive did not start (try $_k); see $_log" >&2
  done
  rm -f "$_r"; return 1
}

# colab_keep_start NAME KIT_DIR LOG   keepalive on the kernel while files go up; sets KEEP_PID (the CLI's own pid).
colab_keep_start() {
  perl -e 'alarm shift; exec @ARGV' 3000 "$C" exec -s "$1" -f "$2/keepalive.py" --env KEEP=2700 --timeout 120 > "$3" 2>&1 &
  KEEP_PID=$!
}

# colab_keep_stop NAME   ends keepalive on the runtime (uploads its stop file) and waits up to 60 s for its client.
colab_keep_stop() {
  _s=$(mktemp); echo stop > "$_s"; cl 120 upload -s "$1" "$_s" /content/keepalive.stop > /dev/null 2>&1; rm -f "$_s"
  _i=0; while kill -0 "$KEEP_PID" 2>/dev/null && [ "$_i" -lt 30 ]; do sleep 2; _i=$((_i + 1)); done
  kill "$KEEP_PID" 2>/dev/null; return 0
}

# colab_stop_trap NAME   rule 9: stop the session on any exit of the calling script, once. INT and TERM also end the
# script (2026-12-08: a trap that only stopped the session let dash carry on into the next upload).
colab_stop_trap() {
  _stop_name="$1"; _stopped=0
  trap '[ "$_stopped" -eq 0 ] && { _stopped=1; [ -n "${KEEP_PID:-}" ] && kill "$KEEP_PID" 2>/dev/null; cl 120 stop -s "$_stop_name" >/dev/null 2>&1; echo "stopped $_stop_name; balance $(colab_balance)"; }' EXIT
  # and its children: the GPU-asking loop runs in a $(...) subshell that a TERM to the script never reaches, so a stopped
  # launcher kept asking for an L4 (2026-12-08). pkill -P matches by parent pid, never by a pattern
  trap 'pkill -TERM -P $$ 2>/dev/null; exit 143' INT TERM
}
