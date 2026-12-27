#!/bin/bash
# cut.sh <time> <film> <mark> <from ms> <to ms> <out> [w=560] [cols=4] [crop l,t,r,b in 0..1] [every]
T=$1; F=$2; w=${W:-$(cat /tmp/far-film-server-look-3.on)}; L=~/lab/film/server-look-3/$T
scp -q -F $WORKERS ~/lab/critic3/cut.py worker$w:/tmp/c3cut.py
ssh -F $WORKERS worker$w "~/venv/bin/python /tmp/c3cut.py $L/shots/$F $3 $4 $5 /tmp/c3out.jpg ${7:-560} ${8:-4} ${9:-0,0,1,1} ${10:-90}" && scp -q -F $WORKERS worker$w:/tmp/c3out.jpg ~/lab/critic3/$6.jpg
