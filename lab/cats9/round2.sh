# on machine 1
S='.cats-ticket, .cats-rivals, .cats-rivals > b, .cats-rival, .cats-beaten, .cats-next, .cats-more, .cats-basket-count, .cats-patch, .cats-stake-place, .cats-stake-marks, .cats-does .cats-mark, .cats-rule .cats-mark'
node see.mjs desk n2 3 > i3 & HIGH=640 WIDE=360 node see.mjs phone n2s 3 > i4 & wait
cat i3 i4
a=$(sed -n 's/^id //p' i3); b=$(sed -n 's/^id //p' i4)
SEL="$S" TAKE="[data-where=hand] >> nth=1" node point.mjs desk pt-d2 $a > d2.txt 2>&1 &
SEL="$S" HIGH=640 WIDE=360 TAKE="[data-where=hand] >> nth=1" node point.mjs phone pt-s2 $b > p2.txt 2>&1 &
wait; node see.mjs phone n3p 4 > i5 & node see.mjs desk n4 40 > i6 & wait; node see.mjs phone n4p 40 > i7; cat i5 i6 i7
for f in d2 p2; do echo "===== $f"; cut -c1-300 $f.txt; done
