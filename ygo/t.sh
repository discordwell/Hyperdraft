#!/bin/bash
# t.sh snap jobs exp name row pairs      |  t.sh snap jobs pair name mind rules games [only]
S=$1; J=$2; K=$3; shift 3; O=$(cat /tmp/ygo/seed 2>/dev/null || echo 10); echo $((O+J)) > /tmp/ygo/seed
for j in $(seq 1 $J); do
  if [ $K = exp ]; then echo "cd /tmp/ygo/snap/$S && PYTHONPATH=. python /tmp/ygo/exp.py $1 '$2' $3 $(((O+j)*1000))" >> /tmp/ygo/tasks
  else echo "cd /tmp/ygo/snap/$S && PYTHONPATH=. python /tmp/ygo/pair.py $1 '$2' '$3' $4 $(((O+j)*1000)) $5" >> /tmp/ygo/tasks; fi
done
