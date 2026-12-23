#!/bin/bash
# after cn1: Bear Raid's choices alone, against the others as pick3 has them
cd /tmp/fineven
while pgrep -f "cloud.sh cn1 " > /dev/null; do sleep 2; done
L=hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500
H="Golden Goose's cost,Hyena's Health,Hyena's bite,Lone Wolf's bonus,Cheetah's cost,Golden Parachute's cost,Squirrel's Health,Monopoly's rent,Phoenix's cost,Old Money,Bull Run,Vulture Fund,Quick Money,The Deep End"
PICK="-s /tmp/fineven/out/centre1.json" ./cloud.sh br1 --seed 2500000 --secs 620 --level $L --pairs Bear+Bull:3,Bear+Old:2,Bear+Vulture:3,Bear+Quick:2,Bear+End:2 --hold "$H" --centre /tmp/fineven/out/centre1.json --swaps 0:1,2:2,4:3
