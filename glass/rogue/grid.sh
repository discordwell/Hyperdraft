#!/bin/bash
# grid.sh name x0 y0 h [H]: the part of the painting (in 1000ths) laid under a pane 300 wide and H high, with a grid of 20
n=$1; H=${5:-400}; s=1.024
w=$(echo "$4*300/$H" | bc -l)
k=3
d=""
for ((x=0;x<=300;x+=20)); do sw=1; ((x%100==0)) && sw=3; d="$d stroke-width $sw line $((x*k)),0 $((x*k)),$((H*k))"; done
for ((y=0;y<=H;y+=20)); do sw=1; ((y%100==0)) && sw=3; d="$d stroke-width $sw line 0,$((y*k)) $((300*k)),$((y*k))"; done
t=""
for ((x=0;x<300;x+=40)); do for ((y=0;y<H;y+=100)); do t="$t text $((x*k+3)),$((y*k+16)) '$x'"; done; done
for ((y=20;y<H;y+=20)); do for x in 0 100 200; do t="$t text $((x*k+3)),$((y*k-3)) '$y'"; done; done
g=$(printf "%.0fx%.0f%+.0f%+.0f" $(echo "$w*$s" | bc -l) $(echo "$4*$s" | bc -l) $(echo "$2*$s" | bc -l) $(echo "$3*$s" | bc -l))
convert ~/pictures/assets/card_art/beyond/kamigawa/$n.png -background '#333' -virtual-pixel black -set option:distort:viewport $g -distort SRT 0 +repage -resize $((300*k))x$((H*k))! -brightness-contrast 12x5 -fill none -stroke 'rgba(255,255,0,.38)' -draw "$d" -stroke none -fill yellow -pointsize 17 -draw "$t" /tmp/glass/rogue/g-$n.jpg
