#!/bin/bash
S=https://hyperdraft.discordwell.com
for i in $(seq 1 90); do
  if curl -s -m 15 $S/ | grep -q 'icon.svg'; then date -u +"live %H:%M"; ~/venv/bin/python $LEAD/bin/live-keep.py check 2>&1 | cut -c1-200; ~/venv/bin/python $LEAD/bin/live-keep.py open 2>&1 | tail -2 | cut -c1-160; for f in icon.svg icon-180.png share.jpg; do curl -s -o /dev/null -w "$f %{http_code} %{content_type} %{size_download}\n" $S/$f; done; exit; fi
  sleep 25
done
echo "not live after the loop"
