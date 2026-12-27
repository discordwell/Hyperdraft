#!/bin/bash
cd ~/wt/mend2-hearthstone; export PYTHONPATH=.
printf '%s\n' hearthstone yugioh pokemon finance depths clankers scp kindling cats minecraft mtg draft | xargs -P 2 -I{} nice -n 5 timeout 900 python ~/lab/critic10/make.py {} 1 2 3 4
