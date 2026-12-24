#!/bin/bash
cd ~/lab/under16; n(){ node mid.mjs $P look $O $F "$@" 2>&1 | grep "=>"; }; P=$1 F=$2 O=$3
n hearthstone "why can't I play Master of the Forge" "why can't Ashborn Falconer attack" "master of the forge" "what does the red cross mean" &
n draft "why can't Cloudgoat Ranger attack" "why can't my Kithkin Soldier attack" "why can't I cast Overrun" &
n pokemon "why can't I play Nest Ball" "why can't Iron Hands attack" "why can't I attach Lightning Energy" & wait
n depths "why can't Wolf Cub fire" "why can't I launch Hammerhead" "why can't I play the hammerhead" &
n minecraft "why can't I play Zombie" "why can't I play the ravager" &
n clankers "why can't Salvager-7 attack" "why can't I build Apex Hulk" "why can't the foreman attack" & wait
