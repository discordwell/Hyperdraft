#!/bin/sh
# The second probes (after players-probes.sh's ore-silent arm): does the expert, pricing ore dug above its leaf's own
# price, dig in the Salt and do better under the real rules? Hard, the expert's fight play, dev[0..N).
# From yard/: sh notes/delve-balance/players-probes2.sh OUT_DIR [N]
set -e
OUT=$1
N=${2:-500}
mkdir -p "$OUT"
run() {
  label=$1; shift
  t0=$(date +%s)
  node notes/delve-balance/players-run.ts --label "$label" --out "$OUT/$label.json" --workers 2 --skill expert --runs "$N" --hard "$@" 2>/dev/null
  echo "$label $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"
}
run ore-share-2 --ore-share 2
run ore-share-4 --ore-share 4
run ore-share-4-drive --ore-share 4 --forge-first drive
run owner-line-ore-4 --ore-share 4 --prefer delve_prop --prefer delve_fold --prefer delve_temper --prefer delve_lode --prefer delve_lightroom --prefer delve_drive --prefer delve_swing --forge-first drive,mattock,fold,temper
echo done >> "$OUT/times.txt"
