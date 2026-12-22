#!/bin/bash
# m.sh prefix : montage
cd ~/wt/play-minecraft-1/shots; n=$(ls $1-*.png | wc -l); montage $(ls $1-*.png) -tile 2x -geometry 880x476+2+2 /tmp/pm1/z.png; echo $n; ls $1-*
