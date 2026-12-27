#!/bin/bash
# one place on machine 1 for one look after another: jobs/*.job in their order, each once; given back after 5 minutes with nothing to do, or when there is a file jobs/stop
L=~/lab/cats19; mkdir -p $L/jobs $L/done $L/shots; cd $L; rm -f jobs/stop; date > session.on; idle=0
trap 'rm -f $L/session.on' EXIT
while [ $idle -lt 150 ] && [ ! -e jobs/stop ]; do
  j=$(ls jobs/*.job 2>/dev/null | head -1)
  if [ -n "$j" ]; then idle=0; n=$(basename $j .job); mv $j done/$n.run; timeout 280 bash done/$n.run > done/$n.log.part 2>&1; mv done/$n.log.part done/$n.log
  else idle=$((idle+1)); sleep 2; fi
done
