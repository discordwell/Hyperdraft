#!/bin/bash
# all.sh person wall seed0
mkdir -p shots/sweep
printf '%s\n' cats hearthstone mtg yugioh draft depths scp clankers pokemon finance minecraft kindling | xargs -P 3 -I{} sh -c "python /tmp/check-chair/sweep.py {} 400 $3 $1 $2 > shots/sweep/{}-$1-$3.json 2>shots/sweep/{}-$1-$3.err"
ls -la shots/sweep
