#!/bin/bash
# the first round, one after the other: Regular's table and cloud, then both Hards' tables
cd ~/lab/nine-even; while [ -e /proc/$1 ] || [ -e /proc/$2 ]; do sleep 2; done
./go.sh r0 --plain --n 7200 --secs 600 --procs 4 --seed 5000000 --level regular
./go.sh rc1 --n 60000 --secs 420 --procs 4 --seed 6000000 --level regular --swaps 1:1,2:2,3:2,4:2,6:1
./go.sh h0 --plain --n 1440 --secs 1440 --procs 4 --seed 20000 --level hard
./go.sh g0 --plain --n 1440 --secs 1440 --procs 4 --seed 30000 --level guide
