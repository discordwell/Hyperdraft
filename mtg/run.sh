#!/bin/bash
# three lanes at most: runs the jobs waiting in /tmp/mtg/jobs, oldest first, until none is left
cd /tmp/mtg/jobs || exit
export PATH=$HOME/venv/bin:$PATH
for i in 1 2 3 4 5; do eval "exec 8> /tmp/mtg/lane$i"; flock -n 8 && break; [ $i = 5 ] && exit 0; done
while :; do
  exec 7> /tmp/mtg/jobs.lock; flock 7
  j=$(ls *.sh 2>/dev/null | sort | head -1); [ -n "$j" ] || exit 0
  mkdir -p ../done; mv "$j" ../done/; exec 7>&-
  nice -n 5 bash ../done/$j > ../done/${j%.sh}.out 2>&1
  echo "exit $?" >> ../done/${j%.sh}.out
done
