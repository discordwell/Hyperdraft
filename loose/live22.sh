#!/bin/bash
S=https://hyperdraft.discordwell.com
for i in $(seq 1 90); do
  h=$(curl -s -m 15 $S/)
  for j in $(printf '%s' "$h" | grep -o 'assets/[A-Za-z0-9_.-]*\.js' | sort -u); do
    if curl -s -m 20 "$S/$j" | grep -q 'a spell strikes where you stick the needle'; then date -u +"live %H:%M"; ~/venv/bin/python $LEAD/bin/live-keep.py check 2>&1 | cut -c1-200; ~/venv/bin/python $LEAD/bin/live-keep.py open 2>&1 | tail -2 | cut -c1-160; exit; fi
  done
  sleep 25
done
echo "not live after the loop"
