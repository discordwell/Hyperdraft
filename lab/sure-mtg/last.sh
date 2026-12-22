#!/bin/bash
# the final bot: the same positions again (3 lanes), then new against old (2 lanes) beside Regular against old Hard (1 lane)
L=~/lab/sure-mtg; mkdir -p /tmp/sure-mtg/tn5 /tmp/sure-mtg/du2 /tmp/sure-mtg/rh2
bash $L/lanes.sh /tmp/sure-mtg/tn5 3 1100 take.py 1080 /tmp/sure-mtg/g1 /tmp/sure-mtg/w1 /tmp/sure-mtg/d1 3
for i in 0 1; do timeout 1450 python $L/duel.py $i 2 1420 6 > /tmp/sure-mtg/du2/$i 2> /tmp/sure-mtg/du2/$i.err & done
timeout 1450 python $L/duel.py 0 1 1420 8 regular hard > /tmp/sure-mtg/rh2/0 2> /tmp/sure-mtg/rh2/0.err & wait
