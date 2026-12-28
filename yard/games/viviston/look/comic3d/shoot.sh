#!/bin/zsh
# shoot.sh a|b "view state arms" ... : renders and lays them on one sheet
cd ${0:a:h}; w=$1; shift; l=()
for s in $@; do q=(${=s}); o=out/$w-$q[1]-$q[2]-${q[3]//,/_}.png; nice -n 10 /opt/homebrew/bin/blender -b -P her.py -- $w $o ${S:-1400x800} $q 2>&1 | grep -E "Error|line " | grep -v freed; l+=($o); done
magick montage $l -geometry ${G:-1000x}+4+4 -tile ${T:-2x} out/$w-sheet.png 2>/dev/null; echo $l
