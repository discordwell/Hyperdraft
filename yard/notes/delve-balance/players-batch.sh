#!/bin/sh
# Every player the sim ships, on Hard and on Regular, over the same seeds (dev[0..N)), then on the owner's five seeds.
# From yard/: sh notes/delve-balance/players-batch.sh OUT_DIR [N]
# Each line of OUT_DIR/times.txt is one player's wall time on 2 threads.
set -e
OUT=$1
N=${2:-500}
mkdir -p "$OUT"
run() { # label salts flags...
  label=$1; salts=$2; shift 2
  t0=$(date +%s)
  node notes/delve-balance/players-run.ts --label "$label" --out "$OUT/$label.json" --workers 2 "$@" 2>/dev/null
  echo "$label $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"
}
for d in hard regular; do
  h=""; [ "$d" = hard ] && h="--hard"
  run "random-$d" 1 --bot random --runs "$N" $h
  run "greedy-$d" 1 --skill greedy --runs "$N" $h
  run "expert-$d" 1 --skill expert --runs "$N" $h
  run "mid-$d" 1 --skill mid --runs "$N" $h
  run "newcomer-$d" 1 --skill newcomer --runs "$N" $h
  run "careless-$d" 1 --skill careless --runs "$N" $h
  run "c3-$d" 1 --bot c3 --runs "$N" $h
  run "p4-$d" 1 --bot p4 --runs "$N" $h
done
# The owner's seeds, on Hard as he played them: a player with rolls (random, the fallible ones) 20 ways a seed.
for p in "random:--bot random:20" "greedy:--skill greedy:1" "expert:--skill expert:1" "mid:--skill mid:20" "newcomer:--skill newcomer:20" "careless:--skill careless:20" "c3:--bot c3:1" "p4:--bot p4:1"; do
  name=${p%%:*}; rest=${p#*:}; flags=${rest%:*}; salts=${rest##*:}
  t0=$(date +%s)
  node notes/delve-balance/players-run.ts --label "owner-$name" --out "$OUT/owner-$name.json" --owner --salts "$salts" --workers 2 $flags --hard 2>/dev/null
  echo "owner-$name $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"
done
echo done >> "$OUT/times.txt"
