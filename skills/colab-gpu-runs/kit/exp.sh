#!/bin/bash
# One quick experiment on a held runtime (rule 11), detached:  SESSION=<name> OUT=<local folder> bash exp.sh NAME 'command'
# The command runs in /content; its output goes to NAME.log and its exit code to NAME.exit, and both are added to
# $OUT/extra-files so hold.sh brings them home. Name the experiment's own outputs NAME.* and add them too.
C=${COLAB_BIN:-$HOME/.local/bin/colab}; N=${SESSION:?}; O=${OUT:?}; NAME=$1; CMD=$2
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
for f in $NAME.log $NAME.exit ${EXTRA:-}; do grep -qx "$f" "$O/extra-files" 2>/dev/null || echo "$f" >> "$O/extra-files"; done
printf '%s\n' "import subprocess
p=subprocess.Popen(['sh','-c','( '+'''$CMD'''+' ) > $NAME.log 2>&1; echo \$? > $NAME.exit'],cwd='/content',stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
print('started $NAME', p.pid)" | limit 180 $C exec -s $N 2>&1 | grep -v '^\[colab\]'
