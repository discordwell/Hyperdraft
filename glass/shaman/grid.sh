#!/bin/bash
# grid.sh out name:x0:y0:w[:h_units] ...   painting cropped to pane units, with a grid every 50 units
out=$1; shift; i=0; fs=()
for a in "$@"; do IFS=: read n x y w H <<<"$a"; H=${H:-400}; p=~/pictures/assets/card_art/beyond/kamigawa/$n.png; [ -f $p ] || p=~/pictures/assets/card_art/beyond/ravnica/$n.png
 S=${S:-2.2}; W=$(python3 -c "print(int(300*$S))"); HH=$(python3 -c "print(int($H*$S))"); h=$(python3 -c "print(int($w*$H/300))")
 d=$(python3 -c "
S=$S;H=$H;o=[]
for k in range(0,301,50):o.append(f'line {k*S},0 {k*S},{H*S}')
for k in range(0,H+1,50):o.append(f'line 0,{k*S} {300*S},{k*S}')
print(' '.join(o))")
 t=$(python3 -c "
S=$S;H=$H;o=[]
for k in range(0,300,50):
  for j in range(0,H,100):o.append(f'text {k*S+2},{j*S+11} \"{k},{j}\"')
print(' '.join(o))")
 convert $p -virtual-pixel black -distort SRT "$x,$y $(python3 -c "print($W/$w)") 0 0,0" -crop ${W}x${HH}+0+0 +repage -extent ${W}x${HH} -modulate 125 -fill none -stroke '#ffffff70' -strokewidth 1 -draw "$d" -stroke none -fill yellow -pointsize 11 -draw "$t" /tmp/glass/shaman/g$i.png
 fs+=(/tmp/glass/shaman/g$i.png); i=$((i+1)); done
convert "${fs[@]}" -bordercolor white -border 4 +append -quality 88 $out
