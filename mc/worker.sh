#!/bin/bash
# takes my waiting jobs one after another, ends when none is left
. ~/venv/bin/activate; cd /tmp/mc
while :; do
  j=$(ls /tmp/mc/jobs/*.job 2>/dev/null | sort | head -1); [ -z "$j" ] && exit 0
  b=$(basename $j .job); mv $j /tmp/mc/jobs/$b.run 2>/dev/null || continue
  bash /tmp/mc/jobs/$b.run > /tmp/mc/out/$b.txt 2>&1; mv /tmp/mc/jobs/$b.run /tmp/mc/jobs/$b.done
done
