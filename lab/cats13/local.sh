#!/bin/bash
# one place in the queue, used for one thing of mine after another: jobs/NN-name.sh in their order, each once; it is given back after 2.5 minutes with nothing to do, or when there is a file jobs/stop
cd ~/lab/cats13; . ~/venv/bin/activate; date > session.log; idle=0
while [ $idle -lt 75 ] && [ ! -e jobs/stop ]; do
  j=$(ls jobs/*.sh 2>/dev/null | head -1)
  if [ -n "$j" ]; then idle=0; n=$(basename $j .sh); mv $j done/$n.sh; echo "$(date +%T) begins $n" >> session.log; bash done/$n.sh > done/$n.log 2>&1; e=$?; echo "$(date +%T) ends $n: $e" >> session.log
  else idle=$((idle+1)); sleep 2; fi
done; rm -f jobs/stop; echo "$(date +%T) place given back" >> session.log
