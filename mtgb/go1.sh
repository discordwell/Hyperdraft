#!/bin/bash
# go1.sh snap out each seed0 pairs [procs] : on machine 1 in the background; LISTS and NEW go along
rsync -a -O -R -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/mtgb/field.py $LISTS worker1:/
ssh -F $WORKERS worker1 ". ~/venv/bin/activate; mkdir -p /tmp/mtgb/f; cd /tmp/mtgb; TREE=/tmp/mtgb-snap/$1 LISTS=$LISTS NEW='$NEW' setsid nohup timeout 1500 python /tmp/mtgb/field.py /tmp/mtgb/f/$2.jsonl $3 $4 $5 ${6:-4} > /tmp/mtgb/f/$2.log 2>&1 < /dev/null &"
