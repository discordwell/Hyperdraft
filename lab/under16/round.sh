#!/bin/bash
cd ~/lab/under16; P=9416
for g in clankers:22:3 depths:20:3 draft:20:3 finance:20:3 kindling:20:3 mtg:20:5 pokemon:20:3 scp:20:3 yugioh:20:6 cats:5:4 hearthstone:14:4 minecraft:6:5; do IFS=: read g n s <<< "$g"; for t in $s $((s+20)) $((s+40)); do out=$(node mid.mjs $P make $n $g:$t); echo "$out"; [[ "$out" == *OVER* ]] || break; done; done > made.txt
node ref.mjs $P > ref.txt
./desk.sh $P desk a3; ./desk.sh $P phone a3
