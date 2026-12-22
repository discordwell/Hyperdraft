#!/bin/bash
# last3.sh   as last2.sh on lab m, after round K-1 (the seven decks that did not change) has ended
L=$(dirname $0); while pgrep -f "c.s[h] k -w" > /dev/null; do sleep 3; done
go() { k=0; for w in 1 2 3 4; do timeout 640 $L/c.sh m -w $w pairs hard 14 4 $2 -cards off=$((9400 + $1 * 80 + k * 20)) max=540 > /tmp/hsb/M-$1-$w.txt 2>&1 & k=$((k + 1)); done; wait; }
o='Druid,Hunter,Mage,Paladin,Priest,Shaman,Warlock -within'; go 0 Rogue,Warrior; go 1 "$o"; go 2 Rogue,Warrior; echo done
