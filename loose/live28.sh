#!/bin/bash
S=https://hyperdraft.discordwell.com; page() { curl -sm10 $S/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js' | head -1; }; was=$1
for i in $(seq 1 90); do
  now=$(page); if [ -n "$now" ] && [ "$now" != "$was" ] && git -C ~/Hyperdraft fetch -q origin main && git -C ~/Hyperdraft merge-base --is-ancestor "$(cat /tmp/next28)" origin/main; then
    date -u +"live %H:%M"; ~/venv/bin/python $LEAD/bin/live-keep.py check 2>&1 | cut -c1-200; ~/venv/bin/python $LEAD/bin/live-keep.py open 2>&1 | tail -2 | cut -c1-160; exit; fi
  sleep 25
done
echo "not live after the loop"
