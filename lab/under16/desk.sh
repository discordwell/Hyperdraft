#!/bin/bash
# desk.sh <port> <desk|phone> <out>
P=$1; F=$2; O=$3
look(){ g=$1; shift; TABLE=1 node mid.mjs $P look $O $F $g "$@" 2>&1; }
{
look mtg "why can't I attack" "why can't I play this card" "what does the snail mean" &
look draft "why can't I attack" "why can't I play this card" "what does the sun mean" &
look hearthstone "why can't my minion attack" "why can't I play this card" "what does the crossed swords mean"; wait
look clankers "why can't my robot attack" "why can't I play this card" "what does the wrench mean" &
look scp "why can't I break in" "why can't I play this card" "what does the key mean" &
look finance "why can't my trader attack" "why can't I play this card" "what does the red flag mean"; wait
look pokemon "why can't I attack" "why can't I play this card" "what does the drop mean" &
look yugioh "why can't it attack" "why can't I play this card" "what does the star mean" &
look depths "why can't I fire" "why can't I play this card" "what does the ear mean"; wait
look kindling "why can't it attack" "why can't I play this card" "what does the bell mean" &
look minecraft "why can't it attack" "why can't I play this card" "what does the heart mean" &
look cats "can my cats attack" "which cat can I play" "what does the paw mean"; wait
} > out-$O-$F.txt
