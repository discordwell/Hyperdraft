#!/bin/bash
# frame.sh <film folder time> <name> <ms>... : the full pictures nearest to these times
t=$1 n=$2; shift 2; mkdir -p ~/lab/fin/full; S="-F $HOME/.ssh/$WORKERS"
for ms in "$@"; do f=$(ssh $S worker2 "python3 -c \"
import json;d=json.load(open('$HOME/lab/film/mend2-finance/$t/shots/$n/film.json'));print(min(d['frames'],key=lambda f:abs(f[0]-$ms))[1])\""); scp -q $S worker2:lab/film/mend2-finance/$t/shots/$n/$f ~/lab/fin/full/$n-$ms.jpg; echo ~/lab/fin/full/$n-$ms.jpg; done
