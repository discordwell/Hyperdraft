#!/bin/bash
# desk.sh <port> <desk|phone> <out>
P=$1; F=$2; O=$3
look(){ g=$1; shift; TABLE=1 SLIDE=1 node mid.mjs $P look $O $F $g "$@" 2>&1; }
{
look mtg "why can't I attack" "why can't I play this card" "the snail" "what does the sun mean" &
look draft "why can't I attack" "why can't I play this card" "the feather" "what does the drop mean" &
look hearthstone "why can't my minion attack" "why can't I play this card" "the snowflake" "what does the bell mean"; wait
look clankers "why can't my robot attack" "why can't I play this card" "the magnet" "what does the scissors mean" &
look scp "why can't I break in" "why can't I play this card" "the padlock" "what does the siren mean" &
look finance "why can't my trader attack" "why can't I play this card" "the umbrella" "what does the bomb mean"; wait
look pokemon "why can't I attack" "why can't I play this card" "the zigzag" "what does the skull mean" &
look yugioh "why can't it attack" "why can't I play this card" "the urn" "what does the nail mean" &
look depths "why can't I fire" "why can't I play this card" "the wreck" "what does the hourglass mean"; wait
look kindling "why can't it attack" "why can't I play this card" "the matchstick" "what does the bell mean" &
look minecraft "why can't it attack" "why can't I play this card" "the pickaxe" "what does the fog mean" &
look cats "can my cats attack" "which cat can I play" "the sofa" "what does the medal mean"; wait
} > out-$O-$F.txt
