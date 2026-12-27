grep -c "hand.y" ~/wt/mend2-cats/frontend/src/table/games/cats/Stage.tsx
node wiki.mjs desk w-d "The signs" 1 > w1 2>&1 & node wiki.mjs phone w-p "The signs" 2 > w2 2>&1 & wait; cat w1 w2
SEL='.cats-patch, .cats-basket' node point.mjs desk pt-d 17db02896e654342 > d.txt 2>&1 & SEL='.cats-patch, .cats-basket' node point.mjs phone pt-p 0127736a93614fad > p.txt 2>&1 & wait
for f in d p; do echo "== $f"; cut -c1-110 $f.txt; done
HIGH=640 WIDE=360 node see.mjs phone n5s 2 > i8; b=$(sed -n 's/^id //p' i8)
SEL=".cats-ticket, .cats-rivals > b" HIGH=640 WIDE=360 TAKE="[data-where=hand] >> nth=1" node point.mjs phone pt-s5 $b | cut -c1-200
