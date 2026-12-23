#!/bin/bash
cd ~/tools; S=~/wt/check-shelf/scripts/shelf/shoot.mjs; export SERVER=http://127.0.0.1:8941
one() { mkdir -p /tmp/looksC/$3; SEED=$2 TURNS=$4 timeout 400 node $S --look /tmp/looksC/$3 $1; }
export -f one; export S
printf '%s\n' "minecraft 5 mc5 4,5,6,7,8,9" "minecraft 9 mc9 4,5,6,7,8,9" "hearthstone 42 hs42 6,7,8,9" "scp 3 s3 2,3,4" "mtg 11 m11 6,8,10" "yugioh 13 y13 3,5,8" | xargs -P 3 -I{} bash -c 'one {}'
