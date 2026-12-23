#!/bin/bash
# crop-sheet.sh OUT COLS CELLW WxH+X+Y FILES...: crops of many frames, side by side with their names (ImageMagick).
O=$1; C=$2; W=$3; G=$4; shift 4; montage "$@" -crop $G +repage -resize ${W}x -tile ${C}x -geometry +4+4 -background '#222' -fill white -label '%f' "$O"
