#!/bin/bash
# crop.sh out geom files...
o=$1; g=$2; shift 2; cd ~/lab/evening/minecraft/shots; l=(); for f in "$@"; do l+=("$f.png"); done
montage "${l[@]}" -crop "$g" +repage -tile 3x -geometry +4+4 "$o.png"
