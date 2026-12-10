#!/bin/sh
# E1: each card's worth on its own. Hard, T2 at beam 60 in fights, dev[0..300); the forge in the module's order; a run
# takes only that card (up to 2 copies) and skips every other reward. Paired by seed against "none" (no card taken).
OUT=${1:-notes/delve-balance/runs}
cd "$(dirname "$0")/../.." || exit 1
node notes/delve-balance/drive.ts --name e1-none --beam 60 --runs 300 --take none --out "$OUT"
for k in pick mattock sledge chisel drive brace swing grain prop wall lamp cairn hone topple dazzle pail muffle burst temper fold lightroom lode; do
  node notes/delve-balance/drive.ts --name "e1-$k" --beam 60 --runs 300 --take "$k:2" --out "$OUT"
done
