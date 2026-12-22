#!/bin/bash
# sheet.sh out a b [c d]   tiles shots
cd ~/lab/play-kin-1/shots; o=$1; shift; f=(); for x in "$@"; do f+=("$x.png"); done
montage "${f[@]}" -tile 2x -geometry +6+6 $o.png
