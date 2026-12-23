#!/bin/bash
cd ~/lab/nine-even; export PICK="-s $PWD/P1.json"
./go.sh rp1 --plain --centre $PWD/P1.json --n 7200 --secs 300 --procs 4 --seed 11000000 --level regular
./go.sh hp1 --plain --centre $PWD/P1.json --n 2000 --secs 1380 --procs 4 --seed 40000 --level hard
