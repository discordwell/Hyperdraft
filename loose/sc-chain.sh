#!/bin/bash
# waits for the ceiling run, then the regret run
while pgrep -f "r1.sh a0 ceil1.log" > /dev/null || pgrep -f "far -w 1 -s .*cn.py hard:sees=1 hard 60" > /dev/null; do sleep 3; done
exec ~/lab/strong-clankers/q.sh a0 reg1.log regret.py ../../gen1.jsonl 40 400 3 2.0 32 1300
