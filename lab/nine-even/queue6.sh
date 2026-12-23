#!/bin/bash
cd ~/lab/nine-even; export PICK="-s $PWD/P2.json"
./go.sh rp2 --plain --centre $PWD/P2.json --n 7200 --secs 300 --procs 4 --seed 12000000 --level regular
./go.sh lp2 --plain --centre $PWD/P2.json --n 9000 --secs 840 --procs 4 --seed 50000 --level hard:tries=30,sure=1500
./go.sh hp2 --plain --centre $PWD/P2.json --n 9000 --secs 1380 --procs 4 --seed 60000 --level hard
