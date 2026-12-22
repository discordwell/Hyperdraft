#!/bin/bash
# takes my waiting jobs one after another, ends when none is left
mkdir -p /tmp/kin/jobs /tmp/kin/out; cd /tmp/kin
while :; do
  exec 7> /tmp/kin/jobs.lock; flock 7
  j=$(ls /tmp/kin/jobs/*.job 2>/dev/null | sort | head -1); [ -z "$j" ] && exit 0
  b=$(basename $j .job); mv $j /tmp/kin/jobs/$b.run; flock -u 7; exec 7>&-
  bash /tmp/kin/jobs/$b.run > /tmp/kin/out/$b.txt 2>&1; echo "exit $? $(date +%T)" >> /tmp/kin/out/$b.txt; mv /tmp/kin/jobs/$b.run /tmp/kin/jobs/$b.done
done
