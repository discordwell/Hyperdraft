#!/bin/bash
# chain4.sh NAME [K]   compile the worktree as NAME and try it on the counted positions (c3: sure, and every danger that could be met)
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
$F bash -c "/tmp/mcs/snap.sh $1 | grep -i error; MCROOT=/tmp/mcs/cc/$1 python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c3.jsonl 3 ${2:-2} $1 ${3:-hard}" 2>&1 | tee -a /tmp/mcs/a3.log
