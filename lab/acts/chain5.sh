#!/bin/bash
while pgrep -f "chain4.sh" > /dev/null; do sleep 3; done
C=~/lab/acts/chain.sh
echo "minecraft regular 180" | $C i-base
echo "minecraft regular 180 --patch scout_slow.py" | $C i-scoutslow
echo "minecraft hard:plays=40 420 --decks builder" | $C i-base2
echo "minecraft hard:plays=40 420 --decks builder --patch scout_slow.py" | $C i-scoutslow2
echo "$(date -u +%H:%M:%S) chain5 done"
