#!/bin/bash
# run2.sh name mind games [only]: two processes, a line after every match
/tmp/ygo/snap.sh $1; . ~/venv/bin/activate; cd /tmp/ygo/snap/$1
for s in 1 2; do PYTHONPATH=. setsid nice -n 15 timeout 1500 python /tmp/ygo/pair.py $1 "$2" '[]' $3 $((s*3000)) $4 > /tmp/ygo/log.$1.$s 2>&1 & done
