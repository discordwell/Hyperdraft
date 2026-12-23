#!/bin/bash
cd ~/lab/nine-even; while [ -e /proc/$1 ]; do sleep 2; done; export CHOICES=$PWD/choices1.json
./go.sh rc2 --n 90000 --secs 540 --procs 4 --seed 8000000 --level regular --swaps 1:1,2:2,3:3,4:2
