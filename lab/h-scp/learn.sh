#!/bin/bash
# learn.sh BOT WANTED   on the worker: matches of mixed decks until there are so many; only while its load is under 12, at nice 10.
set -u
T=~/lab/h-scp-learn; W=~/wt/h-scp; BOT=$1 WANTED=$2
mkdir -p "$T"/out
rsync -a --delete --exclude __pycache__ --exclude '*.so' "$W/src" "$W/scripts" "$T/"
cd "$T" || exit 1
[ -d compiled/src/engine ] || PATH=/tmp/mypyc-venv/bin:$PATH nice -n 10 python3 scripts/compile_cores.py compiled scp || exit 1
rsync -a compiled/ "$T/"
while :; do
  n=$(cat out/scp-$BOT.[0-9]* 2>/dev/null | wc -l)
  echo "$(date -u +%H:%M) $n matches, load $(cut -d' ' -f1 /proc/loadavg)"
  [ "$n" -ge "$WANTED" ] && break
  if [ "$(cut -d. -f1 /proc/loadavg)" -lt 12 ]; then nice -n 10 python scripts/table/road_learn.py play scp out/scp-$BOT --seconds 280 --procs 3 --bot "$BOT"; else sleep 60; fi
done
echo done
