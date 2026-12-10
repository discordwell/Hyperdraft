#!/bin/sh
# Follow-ups to e-strong.sh: the strong player's ore price, a wider search, whole drafts, the found-tier probe, Prop.
OUT=${1:-notes/delve-balance/runs}
cd "$(dirname "$0")/../.." || exit 1
DF="drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace"
run() { node notes/delve-balance/drive.ts --out "$OUT" "$@"; }
# F1: the ore price of the player taking no card.
run --name f1-none-ore1 --beam 60 --runs 200 --ore-share 1 --take none --forge "$DF"
run --name f1-none-ore2 --beam 60 --runs 200 --ore-share 2 --take none --forge "$DF"
run --name f1-none-ore5 --beam 60 --runs 200 --ore-share 5 --take none --forge "$DF"
# F2: a search twice as wide, on the first 100 seeds.
run --name f2-none-b120 --beam 120 --runs 100 --ore-share 3 --take none --forge "$DF"
run --name f2-pick-b120 --beam 120 --runs 100 --ore-share 3 --take pick:3 --forge "$DF"
run --name f2-brace-b120 --beam 120 --runs 100 --ore-share 3 --take brace:1 --forge "$DF"
# F3: whole drafts (the plan's archetypes, the owner's picks), first 100 seeds.
run --name f3-mason --beam 60 --runs 100 --ore-share 3 --take "fold:1,wall:3,topple:2,brace:3,grain:2" --forge "$DF"
run --name f3-lamp --beam 60 --runs 100 --ore-share 3 --take "lightroom:1,pail:1,lamp:2,dazzle:3,sledge:1,grain:1" --forge "$DF"
run --name f3-lode --beam 60 --runs 100 --ore-share 3 --take "lode:1,mattock:3,burst:2,muffle:1,pick:2,grain:1" --forge "$DF"
run --name f3-edge --beam 60 --runs 100 --ore-share 3 --take "temper:1,sledge:2,hone:2,pick:2,chisel:2,mattock:2,grain:2,swing:1" --forge "$DF"
run --name f3-owner --beam 60 --runs 100 --ore-share 3 --take "fold:1,pail:1,lode:1,prop:3,temper:1,grain:2,lightroom:1,wall:2,swing:2" --forge "$DF"
run --name f3-combo --beam 60 --runs 100 --ore-share 3 --take "drive:2,swing:2,cairn:2,grain:2" --forge "$DF"
# F4: the probe: a card found in act N arrives at tier N (slate, bluesilver, salt-iron).
run --name f4-combo-found --beam 60 --runs 100 --ore-share 3 --take "drive:2,swing:2,cairn:2,grain:2" --forge "$DF" --found-tier 1,2,3
run --name f4-pick-found --beam 60 --runs 100 --ore-share 3 --take pick:3 --forge "$DF" --found-tier 1,2,3
run --name f4-edge-found --beam 60 --runs 100 --ore-share 3 --take "temper:1,sledge:2,hone:2,pick:2,chisel:2,mattock:2,grain:2,swing:1" --forge "$DF" --found-tier 1,2,3
# F5: Prop, first 100 seeds.
run --name f5-prop --beam 60 --runs 100 --ore-share 3 --take prop:1 --forge "$DF"
run --name f5-cairn --beam 60 --runs 200 --ore-share 3 --take cairn:2 --forge "$DF"
# F6: the spikes with the act's count switched off (the leaf prices the fight's arrivals, not the act's): is the act's noise what sinks them?
run --name f6-temper-noact --beam 60 --runs 200 --ore-share 3 --take temper:1 --forge "$DF" --set tuning.mech.noise.actStep=100000
run --name f6-lightroom-noact --beam 60 --runs 200 --ore-share 3 --take lightroom:1 --forge "$DF" --set tuning.mech.noise.actStep=100000
run --name f6-lightroom-nomark --beam 60 --runs 200 --ore-share 3 --take lightroom:1 --forge "$DF" --set tuning.mech.noise.mark=100000 --set tuning.mech.noise.actStep=100000
