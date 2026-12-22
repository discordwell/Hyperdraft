#!/bin/bash
# look.sh out names... : sheets, then drops the painting column and stacks pane+smalls tightly
out=$1; shift
node $LEAD/bin/glass-sheet.mjs /tmp/glass/shaman/raw.png "$@" || exit 1
fs=(); i=0
for n in "$@"; do c=$((i%3)); r=$((i/3)); convert /tmp/glass/shaman/raw.png -crop 464x458+$((10+306+c*778))+$((10+18+r*468)) +repage /tmp/glass/shaman/l$i.png; fs+=(/tmp/glass/shaman/l$i.png); i=$((i+1)); done
montage "${fs[@]}" -tile 3x -geometry +4+4 -background '#b9aa92' $out; identify $out
