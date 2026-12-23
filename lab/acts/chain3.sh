#!/bin/bash
while pgrep -f "far -w 1 -b ~/lab/acts/out/h-hearthstone" > /dev/null; do sleep 2; done
~/lab/acts/chain.sh h <<X
finance hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500 110
scp hard:tries=120 170
kindling hard:turns=24,deals=4,again=16,tidy=4 140
draft hard 110
pokemon hard:deals=12,ahead=1 130
depths hard:tries=12 220
cats hard:looks=1500 90
mtg hard:nodes=16,width=2,aims=2 240
X
