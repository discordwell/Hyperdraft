#!/bin/bash
. ~/venv/bin/activate; cd ~/wt/chair
for g in clankers depths minecraft hearthstone finance yugioh scp; do
  nice -n 15 python scripts/yardstick.py $g hard regular --cores 2 --seconds 130 --json /tmp/chair/hr-$g.json > /tmp/chair/hr-$g.txt 2>&1
done
