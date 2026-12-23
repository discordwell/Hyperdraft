#!/bin/bash
# s.sh desk|phone scene... : pictures into ~/wt/mend2-mtg/shots
cd ~/wt/mend2-mtg; z=$1; shift; timeout 118 $LEAD/bin/far -w 2 -s ~/lab/mend2-mtg node ~/lab/mend2-mtg/see.mjs $z 8471 "$@" 2>&1 | grep -v "MEMORY\|If one" | cut -c1-500
