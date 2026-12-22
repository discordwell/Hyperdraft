#!/bin/bash
# loop.sh FROM TO SECONDS EXTRA : rounds of gather + fit. Policy p$k gathers g$((k+1)); p$((k+1)) is fitted on the last four gatherings.
cd ${LAB:-/tmp/pkmb/cc}; . ~/venv/bin/activate
for k in $(seq $1 $2); do
  n=$((k+1)); best=4; low=999
  for w in 1 2 3 4; do l=$(ssh -F $WORKERS worker$w 'cut -d" " -f1 /proc/loadavg' | cut -d. -f1); [ "$l" -lt "$low" ] && { low=$l; best=$w; }; done
  /tmp/pkmb/t.sh $best g$n --bot hard:policy=/tmp/pkmb/in/p$k.bin,$4 --seconds $3 --procs 4 --run $n
  files=; for j in $(seq $((n>4?n-4:1)) $n); do files="$files $(ls /tmp/pkmb/g$j/g.* 2>/dev/null)"; done
  /tmp/pkmb/fit.sh /tmp/pkmb/in/p$n.bin 3 $files > /tmp/pkmb/fit$n.txt 2>&1
  python scripts/pokemon_lab.py duel /tmp/pkmb/pd$n.jsonl --bot hard:policy=/tmp/pkmb/in/p$n.bin,deals=0 --other hard:policy=/tmp/pkmb/in/p$k.bin,deals=0 --mirrors --procs 1 --seconds 15 | tail -1 > /tmp/pkmb/pd$n.txt
  echo "$(date +%T) w$best load $low: $(cat /tmp/pkmb/g$n.txt | tail -1) | $(tail -2 /tmp/pkmb/fit$n.txt | head -1) | $(cat /tmp/pkmb/pd$n.txt)" >> /tmp/pkmb/loop.log
done
