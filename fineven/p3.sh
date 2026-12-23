#!/bin/bash
cd /tmp/fineven
P="Bull+Bear:4,Bull+Old:4,Bull+End:4,Bear+Old:4,Bear+Vulture:4,Bull+Vulture,Bull+Quick,Bear+Quick,Bear+End,Old+Vulture,Old+Quick,Old+End,Vulture+Quick,Vulture+End,Quick+End"
PICK="-s /tmp/fineven/out/P1.json" ./cloud.sh hp3 --plain --centre /tmp/fineven/out/P1.json --seed 7300000 --secs 1380 --n 1000 --level hard:tries=60 --pairs $P
PICK="-s /tmp/fineven/out/P1.json" ./cloud.sh hp4 --plain --centre /tmp/fineven/out/P1.json --seed 7400000 --secs 900 --n 1000 --level hard:tries=60 --pairs $P
