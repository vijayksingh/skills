#!/bin/bash
# Hold a Colab runtime after its training ends, for quick tests on it (rule 11). Run detached on the always-on box:
#   HOLD_UNTIL=<epoch seconds> SESSION=<name> OUT=<local folder> FILES="run.log model.pt ..." nohup bash hold.sh &
# A hard deadline stops the runtime whatever happens; every 2 minutes a check-in on the kernel keeps it busy and FILES come home,
# plus any names listed in $OUT/extra-files (an experiment adds its own outputs there).
C=${COLAB_BIN:-$HOME/.local/bin/colab}; N=${SESSION:?}; O=${OUT:?}; UNTIL=${HOLD_UNTIL:?}
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
mkdir -p "$O"
( while [ $(date +%s) -lt $UNTIL ]; do sleep 30; done; limit 120 $C stop -s $N; echo "$(date -u +%FT%TZ) $N stopped by the hold deadline" >> "$O/hold.log" ) &
echo $! > "$O/deadline.pid"
# the check-in runs code on the kernel: downloads and status calls are not activity, and a runtime doing only those
# was reclaimed after ~20 minutes (rule 5). CHECKIN is a .py file (kit/checkin.py by default)
CHECKIN=${CHECKIN:-$(dirname "$0")/checkin.py}
while [ $(date +%s) -lt $UNTIL ]; do
  limit 120 $C exec -s $N -f "$CHECKIN" --env WORK=${WORK:-/content} --timeout 90 > "$O/checkin.log" 2>&1
  for f in ${FILES:-} $(cat "$O/extra-files" 2>/dev/null); do
    limit 300 $C download -s $N /content/$f "$O/$f.tmp" > /dev/null 2>&1 && mv "$O/$f.tmp" "$O/$f"
  done
  # the check-in is a kernel call: `colab status` and downloads are not kernel activity, and a runtime held with them
  # alone was reclaimed as idle after about 50 minutes, its two running tests lost (2026-12-07)
  printf '%s\n' "print('alive')" | limit 120 $C exec -s $N 2>&1 | grep -q alive || { echo "$(date -u +%FT%TZ) runtime gone" >> "$O/hold.log"; break; }
  echo "$(date -u +%FT%TZ) alive" >> "$O/hold.log"
  sleep 120
done
