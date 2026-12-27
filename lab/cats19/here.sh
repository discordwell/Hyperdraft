#!/bin/bash
# here.sh <name> "<sizes>" "<steps>": one look on this machine (servers of ~/wt/cats: api 8797, page 8798, begun when they are not there)
L=~/lab/cats19; mkdir -p $L/shots
curl -s -m3 -o /dev/null http://127.0.0.1:8798/api/table/games || { setsid nohup bash $L/up.sh > /dev/null 2>&1 < /dev/null & for i in $(seq 40); do sleep 1; curl -s -m3 http://127.0.0.1:8798/api/table/games | grep -q cats && break; done; }
cd $L; ~/bin/heavy timeout 280 node look.mjs "$@"
