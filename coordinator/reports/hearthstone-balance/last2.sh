#!/bin/bash
# last2.sh   the numbers that count (lab k): Rogue's and Warrior's pairings twice, then the other seven decks among themselves twice
L=$(dirname $0); go() { k=0; for w in 1 2 3 4; do timeout 640 $L/c.sh k -w $w pairs hard 14 4 $2 -cards off=$((9000 + $1 * 80 + k * 20)) max=540 > /tmp/hsb/K-$1-$w.txt 2>&1 & k=$((k + 1)); done; wait; }
go 0 Rogue,Warrior; o='Druid,Hunter,Mage,Paladin,Priest,Shaman,Warlock -within'; go 1 "$o"; go 2 Rogue,Warrior; go 3 "$o"; echo done
