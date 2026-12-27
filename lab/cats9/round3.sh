S='.cats-ticket, .cats-rivals > b, .cats-rival, .cats-beaten, .cats-next, .cats-more'
b=02751a65ebfd4da7; l=22dd421023794482
SEL="$S" HIGH=640 WIDE=360 TAKE="[data-where=hand] >> nth=1" node point.mjs phone pt-s2 $b > p2.txt 2>&1 &
SEL="$S" TAKE="[data-where=hand] >> nth=2" node point.mjs phone pt-p3 $l > p3.txt 2>&1 & wait
for f in p2 p3; do echo "===== $f"; cut -c1-300 $f.txt; done
