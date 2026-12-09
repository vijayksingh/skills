#!/bin/zsh
# Record an icon at real speed and build a contact sheet: 25 fps, 10 frames a row.
# From the moment the pointer arrives: 10 frames = 400 ms a row. Hover from frame 0, press ~18, click ~28,
# unselect ~50, leave ~68 (exact times in out-<name>/meta.json `at`).
# usage: sheet.sh <icon name> <workdir>     (workdir: scratch space; Playwright is installed there once)
# env:   ICONS_URL (the dev server's /icons, default http://localhost:5180/icons)
set -e
name=$1; work=${2:?workdir}; here=${0:A:h}
mkdir -p $work
[ -d $work/node_modules/playwright ] || (cd $work && npm init -y >/dev/null && npm i playwright@1 --silent)
rm -rf $work/out-$name
NODE_PATH=$work/node_modules node $here/capture.cjs $name $work/out-$name
meta="$work/out-$name/meta.json"
clip=$(python3 -c "import json;c=json.load(open('$meta'))['clip'];print('%d:%d:%d:%d'%(c['w'],c['h'],c['x'],c['y']))")
# the video's start drifts from the script's clock; its end does not. So times are counted back from the end.
start=$(python3 -c "import json;a=json.load(open('$meta'))['at'];print(-(a['end']-a['hover']+0.04))")
held=$(python3 -c "import json;a=json.load(open('$meta'))['at'];print(-(a['end']-a['click']-0.55))")
for f in "$work/out-$name"/*.webm; do
  ffmpeg -hide_banner -loglevel error -y -sseof $start -i "$f" -vf "crop=$clip,scale=120:120,tile=10x9" -frames:v 1 "$work/$name-sheet.png"
  # one large frame of the selected state, held, for checking centring and detail
  ffmpeg -hide_banner -loglevel error -y -sseof $held -i "$f" -vf "crop=$clip,scale=408:408" -frames:v 1 "$work/$name-selected.png"
done
echo "$work/$name-sheet.png"
