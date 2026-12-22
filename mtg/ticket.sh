#!/bin/bash
# a ticket for the queue: when its turn comes it runs the jobs waiting in /tmp/mtg/jobs, oldest first, for 25 minutes
cd /tmp/mtg/jobs || exit
export PATH=$HOME/venv/bin:$PATH
until=$((SECONDS + 1500))
while [ $SECONDS -lt $until ]; do
  exec 7> /tmp/mtg/jobs.lock; flock 7
  j=$(ls *.sh 2>/dev/null | sort | head -1); [ -n "$j" ] || exit 0
  mkdir -p ../done; mv "$j" ../done/; flock -u 7
  bash ../done/$j > ../done/${j%.sh}.out 2>&1
  echo "exit $?" >> ../done/${j%.sh}.out
done
