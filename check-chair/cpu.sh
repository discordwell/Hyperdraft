#!/bin/bash
for g in mtg pokemon yugioh scp clankers finance draft minecraft kindling depths cats hearthstone; do for l in hard regular; do echo "$g $l"; done; done | xargs -P 2 -L1 sh -c 'python /tmp/check-chair/cpu.py $0 $1 45 500 2>&1 | tail -3'
