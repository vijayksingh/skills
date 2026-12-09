#!/bin/sh
# run-one.sh <work dir> <repo dir> "<tsv line>": build one icon with a job (here: Gemini Neon via agy).
# The work dir holds brief.md and storyboards.tsv (id, name, group, seed, storyboard); results go to <work>/out/.
# Run many: n=$(wc -l < W/storyboards.tsv); i=1; while [ $i -le $n ]; do run-one.sh W R "$(sed -n ${i}p W/storyboards.tsv)" &
#   [ $((i % 20)) -eq 0 ] && wait; i=$((i+1)); done; wait
W="$1"; R="$2"; line="$3"; mkdir -p "$W/out"
id=$(printf '%s' "$line" | cut -f1); name=$(printf '%s' "$line" | cut -f2); group=$(printf '%s' "$line" | cut -f3); seed=$(printf '%s' "$line" | cut -f4); story=$(printf '%s' "$line" | cut -f5-)
[ -f "$W/out/$id.exit" ] && exit 0
P="$(cat "$W/brief.md")

## Your task
Icon: $name. Group: $group (put group: '$group' in the object). Seed range: $seed to $(($seed + 99)).
Write the file: $W/out/$id.js
The approved storyboard (build exactly this; refine only details, never the idea):
$story"
cd "$R" && agy --print "$P" --model "Gemini 4 Neon (XHigh)" --sandbox --add-dir "$R" --add-dir "$W" > "$W/out/$id.log" 2>&1; echo $? > "$W/out/$id.exit"
