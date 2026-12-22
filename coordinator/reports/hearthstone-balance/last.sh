#!/bin/bash
# last.sh   the numbers that count: Mage's and Warrior's pairings on lab j first, then all the others
L=$(dirname $0); go() { k=0; for w in 1 2 3 4; do timeout 640 $L/c.sh j -w $w pairs hard 14 4 $2 -cards off=$((7000 + $1 * 80 + k * 20)) max=540 > /tmp/hsb/L-$1-$w.txt 2>&1 & k=$((k + 1)); done; wait; }
go 0 Mage,Warrior; go 1 Mage,Warrior; go 2 'Hunter,Paladin,Priest,Rogue,Shaman,Warlock,Druid -within'; go 3 'Hunter,Paladin,Priest,Rogue,Shaman,Warlock,Druid -within'; echo done
