#!/bin/bash
# runner.sh : on machine 1, plays the jobs of /tmp/mtgc/queue one after the other (each four processes)
. ~/venv/bin/activate; mkdir -p /tmp/mtgc/queue /tmp/mtgc/doneq /tmp/mtgc/f; cd /tmp/mtgc
while :; do
  j=$(ls /tmp/mtgc/queue | head -1); [ -e /tmp/mtgc/STOP ] && exit
  if [ -z "$j" ]; then sleep 5; continue; fi
  mv /tmp/mtgc/queue/$j /tmp/mtgc/doneq/$j; bash /tmp/mtgc/doneq/$j
done
