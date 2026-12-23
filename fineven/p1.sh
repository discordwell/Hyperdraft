#!/bin/bash
cd /tmp/fineven
PICK="-s /tmp/fineven/out/P1.json" ./cloud.sh hp1 --plain --centre /tmp/fineven/out/P1.json --seed 7000000 --secs 1380 --n 750 --level hard:tries=60
PICK="-s /tmp/fineven/out/P1.json" ./cloud.sh hp2 --plain --centre /tmp/fineven/out/P1.json --seed 7100000 --secs 1380 --n 750 --level hard:tries=60
