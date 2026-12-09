#!/bin/sh
# steer.sh <work dir> <repo dir> <id> "<note>": send one icon back to its job with the lead's review; it changes only
# what the note asks and checks itself again.
W="$1"; R="$2"; id="$3"; note="$4"
P="$(cat "$W/brief.md")

## Your task: a revision
Your icon file is $W/out/$id.js. The lead reviewed it at rest and through its act. Change ONLY what this review asks;
keep everything else. Overwrite the same file, then check it again as the brief says.
The lead's review:
$note"
cd "$R" && agy --print "$P" --model "Gemini 4 Neon (XHigh)" --sandbox --add-dir "$R" --add-dir "$W" > "$W/out/$id.rev.log" 2>&1; echo $? > "$W/out/$id.rev.exit"
