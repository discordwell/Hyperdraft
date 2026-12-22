#!/bin/bash
# g.sh TREE PLAYER DIR/OUT SEED PROCS SECONDS   positions made on machine $W -> /tmp/depthsbal-out/DIR/OUT.*
cd ~/wt/depths-balance; nohup $LEAD/bin/far -w $W -s /tmp/depthsbal -b /tmp/depthsbal-out/$(dirname $3) ~/venv/bin/python /tmp/depthsbal/gen.py $1 $2 /tmp/depthsbal-out/$3 --seconds $6 --procs $5 --seed $4 > /tmp/depthsbal-logs/$(basename $3).log 2>&1 &
