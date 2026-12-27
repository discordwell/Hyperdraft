#!/bin/bash
# film.sh out cols width files... : a contact sheet of shots, in ~/wt/cats/shots
cd ~/wt/cats/shots; out=$1; cols=$2; w=$3; shift 3
montage "$@" -resize ${w}x -tile ${cols}x -geometry +4+4 -background '#222' $out.png
