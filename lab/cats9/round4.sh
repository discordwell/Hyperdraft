S='.cats-plate, .cats-brass, .cats-more, .cats-mouths, .cats-patch, .cats-rule .cats-mark, .cats-end-story *, .cats-end-ways button, .cats-boss, .cats-basket, .cats-end-record *'
SEL="$S" WAIT=7000 node point.mjs desk e-d 6a644371ed544f56 > e1.txt 2>&1 & SEL="$S" WAIT=7000 node point.mjs phone e-p 96836332c9e948f5 > e2.txt 2>&1 & wait
for f in e1 e2; do echo "===== $f"; cut -c1-210 $f.txt; done
