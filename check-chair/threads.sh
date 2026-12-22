#!/bin/bash
for g in cats hearthstone draft depths finance clankers kindling scp yugioh pokemon minecraft mtg; do echo "$g regular"; done | xargs -P 2 -L1 sh -c 'timeout 300 python /tmp/check-chair/threads.py $0 $1 4 60 2>&1 | tail -8'
