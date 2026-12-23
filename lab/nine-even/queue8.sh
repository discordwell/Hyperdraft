#!/bin/bash
# after queue7: P3 on Hard again, fresh deals
cd ~/lab/nine-even; export PICK="-s $PWD/P3.json"
[ -n "$1" ] && while kill -0 "$1" 2>/dev/null; do sleep 3; done
./go.sh hp3c --plain --centre $PWD/P3.json --n 9000 --secs 1380 --procs 4 --seed 90000 --level hard
