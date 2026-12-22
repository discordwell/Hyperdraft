#!/bin/bash
# runs jobs from /tmp/chair/jobs in name order for up to 9 minutes, then gives the slot back
. ~/venv/bin/activate; cd ~/wt/chair; end=$((SECONDS+540))
while [ $SECONDS -lt $end ]; do
  j=$(ls /tmp/chair/jobs/*.job 2>/dev/null | head -1); [ -z "$j" ] && exit 0
  n=$(basename $j .job); mv $j /tmp/chair/done/$n.job 2>/dev/null || continue
  PYTHONPATH=~/wt/chair bash /tmp/chair/done/$n.job > /tmp/chair/done/$n.out 2>&1
done
