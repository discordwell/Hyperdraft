#!/bin/bash
# g.sh TREE PLAYER OUT SEED PROCS SECONDS   positions made on machine $W -> d/OUT.*
cd ~/wt/depths-balance; nohup $LEAD/bin/far -w $W -s /tmp/depthsbal -b /tmp/depthsbal/d ~/venv/bin/python /tmp/depthsbal/gen.py $1 $2:beam=3,ends=4,worlds=1,steps=8 /tmp/depthsbal/d/$3 --seconds $6 --procs $5 --seed $4 > /tmp/depthsbal-logs/$3.log 2>&1 &
