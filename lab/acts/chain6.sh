#!/bin/bash
while pgrep -f "chain4.sh" > /dev/null; do sleep 3; done
C=~/lab/acts/chain.sh
echo "clankers regular 150 --snap ~/wt/library --patch yardfull.py" | $C i-yardfull
echo "$(date -u +%H:%M:%S) chain6 done"
