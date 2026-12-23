#!/bin/bash
cd ~/lab/nine-even; while [ -e /proc/$1 ]; do sleep 2; done; export CHOICES=$PWD/choices1.json
./go.sh lc1 --n 60000 --secs 1200 --procs 4 --seed 7000000 --level hard:tries=30,sure=1500 --swaps 0:1,1:2,2:3,3:3,4:2
