#!/bin/sh
# The strong player's experiments. T2 at beam 60 in fights, its leaf pricing ore at 3 times the course's price (it digs
# every seam: e0), the forge raising Drive Home first ("df"), Hard, dev[0..200), each paired by seed against "s-none"
# (no card ever taken). One process at a time, two worker threads.
OUT=${1:-notes/delve-balance/runs}
cd "$(dirname "$0")/../.." || exit 1
DF="drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace"
run() { node notes/delve-balance/drive.ts --beam 60 --runs 200 --ore-share 3 --out "$OUT" "$@"; }
run --name s-none --take none --forge "$DF"
# E1b: one more copy of a single kind (its cap is the starter's count plus one), nothing else.
for kc in pick:3 mattock:2 sledge:1 chisel:2 drive:2 brace:1 swing:2 grain:2 prop:1 wall:2 lamp:2 cairn:2 hone:1 topple:1 dazzle:1 pail:1 muffle:1 burst:1 temper:1 fold:1 lightroom:1 lode:1; do
  run --name "s1-${kc%%:*}" --take "$kc" --forge "$DF"
done
# E3: the forge's order, no card taken.
run --name s3-module --take none --forge module
run --name s3-wallfirst --take none --forge "wall,drive,chisel,mattock,pick"
run --name s3-digfirst --take none --forge "mattock,pick,drive,chisel,wall"
run --name s3-chiselfirst --take none --forge "chisel,drive,mattock,pick,wall"
run --name s3-drivelast --take none --forge "wall,mattock,pick,chisel,drive"
# E4: one raise a visit.
run --name s4-forgeone --take none --forge "$DF" --forge-one
# E5: the noise. Marks never reached; the act's count never carries; digging silent; every noise a mark.
run --name s5-nomark --take none --forge "$DF" --set tuning.mech.noise.mark=100000
run --name s5-noact --take none --forge "$DF" --set tuning.mech.noise.actStep=100000
run --name s5-silentdig --take none --forge "$DF" --set tuning.mech.noise.ore=0
run --name s5-loud --take none --forge "$DF" --set tuning.mech.noise.mark=1
# E6: the difficulty step.
run --name s6-norubble --take none --forge "$DF" --no-rubble
run --name s6-regular --take none --forge "$DF" --regular
