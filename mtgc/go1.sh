#!/bin/bash
# go1.sh snap out each seed0 pairs [procs] : on machine 1 in the background; LISTS, SWAPS (files) and NEW (json) go along
rsync -a -O -R -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/mtgc/field.py /tmp/mtgc/lists worker1:/
ssh -F $WORKERS worker1 ". ~/venv/bin/activate; mkdir -p /tmp/mtgc/f; cd /tmp/mtgc; TREE=/tmp/mtgc-snap/$1 LISTS=$LISTS SWAPS=$SWAPS NEW='$NEW' LEVEL=$LEVEL setsid nohup timeout 1500 python /tmp/mtgc/field.py /tmp/mtgc/f/$2.jsonl $3 $4 $5 ${6:-4} > /tmp/mtgc/f/$2.log 2>&1 < /dev/null &"
