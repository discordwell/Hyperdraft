#!/bin/bash
cd /tmp/fineven
while pgrep -f "cloud.sh hp2 " > /dev/null; do sleep 2; done
PICK="-s /tmp/fineven/out/P1.json" ./cloud.sh rp1 --plain --centre /tmp/fineven/out/P1.json --seed 7200000 --secs 200 --n 3000 --level regular
