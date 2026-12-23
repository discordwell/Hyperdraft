#!/bin/bash
# after queue9: the same number on Regular, the deals of rp3
cd ~/lab/nine-even; while kill -0 "$1" 2>/dev/null; do sleep 3; done
export PICK="-s $PWD/S3.json" NUMBERS="smoke_drinker.hp=3"
./go.sh srd3 --plain --centre $PWD/S3.json --n 7200 --secs 280 --procs 4 --seed 13000000 --level regular
