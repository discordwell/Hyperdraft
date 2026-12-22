#!/bin/bash
# guide.sh out.jpg name x0 y0 x1 y1 [name x0 y0 x1 y1 ...]   crop (in 1/760 of the painting) laid on the pane's 300x400 grid
out=$1; shift; B=~/pictures/assets/card_art/beyond; T=$(mktemp -d)
i=0
while [ $# -gt 0 ]; do
 f=$B/kamigawa/$1.png; [ -f $f ] || f=$B/ravnica/$1.png
 S=$(identify -format %w $f); x=$(( $2*S/760 )); y=$(( $3*S/760 )); w=$(( ($4-$2)*S/760 )); h=$(( ($5-$3)*S/760 ))
 d=""; for g in 25 50 75 100 125 150 175 200 225 250 275; do o=0.22; [ $((g%50)) = 0 ] && o=0.6; d="$d stroke rgba(255,255,255,$o) line $((g*2)),0 $((g*2)),800"; done
 for g in $(seq 25 25 375); do o=0.22; [ $((g%50)) = 0 ] && o=0.6; d="$d stroke rgba(255,255,255,$o) line 0,$((g*2)) 600,$((g*2))"; done
 t=""; for g in 50 100 150 200 250; do t="$t text $((g*2+2)),12 '$g'"; done; for g in 50 100 150 200 250 300 350; do t="$t text 2,$((g*2-2)) '$g'"; done
 convert $f -crop ${w}x${h}+$x+$y +repage -resize 600x800! -modulate 110 -fill none -draw "$d" -stroke none -fill yellow -pointsize 14 -draw "$t" $T/$i.png
 i=$((i+1)); shift 5
done
montage $(for k in $(seq 0 $((i-1))); do echo $T/$k.png; done) -tile 3x -geometry +6+6 -quality 88 $out; rm -r $T
