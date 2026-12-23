#!/bin/bash
cd ~/lab/nine-even; export PICK="-s $PWD/P3.json"
./go.sh hp3 --plain --centre $PWD/P3.json --n 9000 --secs 1200 --procs 4 --seed 70000 --level hard
./go.sh rp3 --plain --centre $PWD/P3.json --n 7200 --secs 280 --procs 4 --seed 13000000 --level regular
./go.sh hp3b --plain --centre $PWD/P3.json --n 9000 --secs 1200 --procs 4 --seed 80000 --level hard
