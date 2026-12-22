#!/bin/bash
# e.sh TREE A B LEVEL DIR/OUT SEED PROCS SECONDS   shaken weights on machine $W
cd ~/wt/depths-balance; nohup $LEAD/bin/far -w $W -s /tmp/depthsbal -b /tmp/depthsbal-out/$(dirname $5) ~/venv/bin/python /tmp/depthsbal/es.py $1 $2 $3 $4 /tmp/depthsbal-out/$5 --seconds $8 --procs $7 --seed $6 --scale /tmp/depthsbal/scale3.json > /tmp/depthsbal-logs/$(basename $5).log 2>&1 &
