#!/bin/bash
# fitnow.sh   fetches what the worker has learned so far and writes src/ai/scp/road.json from it
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker2:lab/h-scp-learn/out/ ~/lab/h-scp/learned/
cd ~/wt/h-scp && ~/venv/bin/python scripts/table/road_learn.py fit scp ~/lab/h-scp/learned/scp-regular.* > ~/lab/h-scp/fit.txt
grep -E "^deck|matches" ~/lab/h-scp/fit.txt
head -26 ~/lab/h-scp/fit.txt | tail -16; echo ...; tail -14 ~/lab/h-scp/fit.txt
