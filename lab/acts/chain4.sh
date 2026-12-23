#!/bin/bash
while pgrep -f "bash .*lab/acts/chain3.sh" > /dev/null; do sleep 3; done
C=~/lab/acts/chain.sh
echo "hearthstone regular 300" | $C i-base
echo "hearthstone regular 300 --patch smoke_own.py" | $C i-smokeown
echo "clankers regular 150 --snap ~/wt/library" | $C i-base
echo "clankers regular 150 --snap ~/wt/library --patch yard2.py" | $C i-yard2
echo "hearthstone regular 200 --patch smoke3.py" | $C i-smoke3
echo "hearthstone regular 200 --patch smoke_hp3.py" | $C i-smokehp3
echo "hearthstone regular 200 --decks Warlock --patch warfeed2.py" | $C i-feed2
echo "$(date -u +%H:%M:%S) chain4 done"
