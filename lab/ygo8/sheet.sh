#!/bin/bash
# sheet.sh <folder> <out> <cols> <w> <files…>
cd ~/lab/ygo8/shots/$1; o=$2 c=$3 w=$4; shift 4; montage -label '%t' "$@" -tile ${c}x -geometry ${w}x+6+6 ../$o.jpg
