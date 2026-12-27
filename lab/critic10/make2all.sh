#!/bin/bash
cd ~/wt/mend2-hearthstone; export PYTHONPATH=.
printf '%s\n' "yugioh 1 2 3 4" "pokemon 1 2 3 4" "mtg 1 2 3" "draft 1 2 3" "hearthstone 11 12" "finance 11 12" "depths 11 12" "clankers 11 12" "scp 11 12" "kindling 11 12" "cats 11 12" "minecraft 11 12" | xargs -P 3 -I{} sh -c 'nice -n 5 timeout 1200 python ~/lab/critic10/make2.py {}'
