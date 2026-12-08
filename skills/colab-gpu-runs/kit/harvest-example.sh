#!/bin/sh
# Runs on the Colab runtime over `colab ssh`, for a job that writes many output files to /content/w/out (here each
# output is a pair: X.tries-info.json and X.tries.json; change the globs for yours). A launcher calls, in /content/w:
#   sh harvest.sh state     one line: job running or stopped, parts done, outputs finished, card use, keepalive heartbeat
#   sh harvest.sh list      the finished outputs' files not yet acknowledged, as paths for tar (both files of an output)
#   sh harvest.sh ack FILES record FILES as home (called only after the pull's checksum matched)
cd /content/w || exit 1
touch pulled.txt
case "$1" in
state)
  pid=$(cat job.pid 2>/dev/null); if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then s=job-running; else s=job-stopped; fi
  done=$(for f in part*.log; do tail -n 1 "$f"; done 2>/dev/null | grep -c "^done")
  crash=$(grep -l Traceback part*.log 2>/dev/null | wc -l)
  fin=$(ls out/*.tries-info.json 2>/dev/null | wc -l)
  gpu=$(nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader 2>/dev/null | tr -d ' ')
  age=$(( $(date +%s) - $(stat -c %Y /content/keepalive.beat 2>/dev/null || echo 0) ))
  beat=beat-ok; [ "$age" -gt 90 ] && beat=beat-stale
  echo "$s parts-done $done crashed $crash outputs-finished $fin gpu ${gpu:-none} $beat ${age}s"
  ;;
list)
  for f in out/*.tries-info.json; do
    [ -e "$f" ] || continue
    grep -qxF "$f" pulled.txt || printf '%s %s ' "$f" "${f%-info.json}.json"
  done
  ;;
ack)
  shift; for f in "$@"; do case "$f" in *-info.json) echo "$f" >> pulled.txt ;; esac; done
  ;;
esac
