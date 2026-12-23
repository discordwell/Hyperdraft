#!/bin/bash
cd /tmp/fineven
P="Bull+Bear:3,Bull+Old:3,Bull+End:3,Bull+Vulture:3,Bull+Quick:3,Bear+Old:3,Bear+Vulture:3,Bear+Quick,Bear+End,Old+Vulture,Old+Quick,Old+End,Vulture+Quick,Vulture+End,Quick+End"
export SNAP=g2
./cloud.sh gp1 --plain --seed 7500000 --secs 1380 --level hard:tries=60 --pairs $P
./cloud.sh gr1 --plain --seed 7700000 --secs 200 --n 3000 --level regular
./cloud.sh gp2 --plain --seed 7600000 --secs 900 --level hard:tries=60 --pairs $P
