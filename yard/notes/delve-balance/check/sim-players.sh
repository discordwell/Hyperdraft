#!/bin/sh
# The check's own run of every shipped sim player on delve, Hard and Regular, on the CONFIRM pool (confirm[0..N)),
# which no reader used (they used dev[0..500)). Plain `pnpm sim:runs` (packages/sim/bin/sim-runs.ts), no wrapper.
# From yard/: sh notes/delve-balance/check/sim-players.sh OUT_DIR [N]
set -e
OUT=$1
N=${2:-500}
mkdir -p "$OUT"
run() { # label flags...
  label=$1; shift
  t0=$(date +%s)
  node packages/sim/bin/sim-runs.ts --game delve --seeds confirm --runs "$N" --workers 2 --out "$OUT/$label.json" "$@" > "$OUT/$label.txt" 2>/dev/null
  echo "$label $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"
}
for d in hard regular; do
  h=""; [ "$d" = hard ] && h="--hard"
  run "random-$d" --bot random $h
  run "careless-$d" --skill careless $h
  run "newcomer-$d" --skill newcomer $h
  run "greedy-$d" --skill greedy $h
  run "expert-$d" --skill expert $h
  run "mid-$d" --skill mid $h
  run "c3-$d" --bot c3 $h
  run "p4-$d" --bot p4 $h
done
echo done >> "$OUT/times.txt"
