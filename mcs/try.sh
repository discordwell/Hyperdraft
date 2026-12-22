#!/bin/bash
# try.sh NAME [K] [level]   on the counted positions, a tree that is compiled already
cd ~/wt/minecraft; $LEAD/bin/far -w 2 -s /tmp/mcs bash -c "MCROOT=/tmp/mcs/cc/$1 python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c3.jsonl 3 ${2:-2} $1 ${3:-hard}" >> /tmp/mcs/a3.log 2>&1
