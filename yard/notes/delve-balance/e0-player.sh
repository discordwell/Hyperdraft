#!/bin/sh
# E0: how strong a player the driver makes. T2 at beam 60 in fights; its leaf prices ore at 1, 2, 3 or 5 times the
# course's own price (it digs more as the price rises); the Drive Home draft; the forge raising Drive Home first or in
# the module's order. Hard, dev[0..200).
OUT=${1:-notes/delve-balance/runs}
cd "$(dirname "$0")/../.." || exit 1
DRIVE="drive:3,swing:3,grain:3,prop:2,cairn:2,hone:2,temper:1,chisel:2"
DF="drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace"
run() { node notes/delve-balance/drive.ts --beam 60 --runs 200 --out "$OUT" "$@"; }
for o in 1 2 3 5; do run --name "e0-drive-df-ore$o" --take "$DRIVE" --forge "$DF" --ore-share $o; done
run --name "e0-drive-module-ore3" --take "$DRIVE" --forge module --ore-share 3
run --name "e0-none-df-ore3" --take none --forge "$DF" --ore-share 3
run --name "e0-none-module-ore3" --take none --forge module --ore-share 3
