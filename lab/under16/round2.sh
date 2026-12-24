#!/bin/bash
cd ~/lab/under16; P=9416; export ANY=1
for g in kindling:16:9 cats:4:9 minecraft:6:9; do IFS=: read g n s <<< "$g"; for t in $s $((s+20)) $((s+40)); do out=$(node mid.mjs $P make $n $g:$t); echo "$out"; [[ "$out" == *OVER* ]] || break; done; done
node ref.mjs $P > ref.txt
TABLE=1 SLIDE=1 node mid.mjs $P look a4 desk kindling "why can't I attack" "the matchstick"
TABLE=1 SLIDE=1 node mid.mjs $P look a4 desk cats "which cat can I play" "the sofa"
TABLE=1 SLIDE=1 node mid.mjs $P look a4 desk minecraft "why can't it attack" "the pickaxe"
for g in kindling cats minecraft; do SLIDE=1 node mid.mjs $P look a4 phone $g "why can't I play this card" | grep "=>"; done
