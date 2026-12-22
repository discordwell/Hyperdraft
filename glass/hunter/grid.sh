#!/bin/bash
# grid.sh name x y w [h=400] : crop of the painting (1024 px) mapped on a pane 300 x h, with a grid in pane units
n=$1 x=$2 y=$3 w=$4 H=${5:-400}
f=$(ls ~/pictures/assets/card_art/beyond/{kamigawa,ravnica}/$n.png 2>/dev/null | head -1)
h=$(( w * H / 300 )); S=3; W=900; HH=$((H*S))
d=""
for ((i=20;i<300;i+=20)); do c="rgba(255,255,255,.22)"; ((i%100==0)) && c="rgba(255,255,0,.7)"; d+=" stroke $c line $((i*S)),0 $((i*S)),$HH"; done
for ((i=20;i<H;i+=20)); do c="rgba(255,255,255,.22)"; ((i%100==0)) && c="rgba(255,255,0,.7)"; d+=" stroke $c line 0,$((i*S)) $W,$((i*S))"; done
t=""
for ((i=0;i<300;i+=40)); do for ((j=0;j<H;j+=80)); do t+=" text $((i*S+2)),$((j*S+13)) '$i,$j'"; done; done
ox=0; oy=0; ((x<0)) && { ox=$((-x)); x=0; }; ((y<0)) && { oy=$((-y)); y=0; }
convert "$f" -background black -splice ${ox}x${oy} -extent 2000x2400 -crop ${w}x${h}+$x+$y +repage -background black -extent ${w}x${h} -resize ${W}x${HH}! -strokewidth 1 -fill none -draw "$d" -stroke none -fill '#ffff80' -pointsize 13 -draw "$t" -quality 88 /tmp/glass/hunter/g_$n.jpg
