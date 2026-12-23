#!/bin/bash
# chain.sh TAG  "game level secs [more args]" per line on stdin; one game at a time on machine 1, three processes, nice 10
cd ~/wt/library; T=$1
while read -r g lv s more; do
  O=~/lab/acts/out/$T-$g.jsonl
  echo "$(date -u +%H:%M:%S) $g $lv $s $more"
  $LEAD/bin/far -w 1 -b $O nice -n 10 python ~/lab/acts/rec.py $g $O --level $lv --secs $s --procs 3 $more < /dev/null 2>&1 | tail -4
done
echo "$(date -u +%H:%M:%S) all done"
