#!/bin/bash
# Take-or-skip probe lanes (branch probe/take-or-skip, 2026-12-21; scratch). Run in yard/: bash probes-take/lanes.sh LANE.
# A lane stops between blocks when out-take/STOP<LANE> exists. Every arm plays with the expert's run policy and the
# cheap pilot's fight numbers (U2's trial pilot: beam 2, 6 nodes, no chance samples; no C3 at bosses), because the box
# ran the expert at about 11 minutes a run (probe.md section 1). Blocks of 2 seeds, resumable.
F="--hard --seeds dev --bot t2 --beam 2 --max-nodes 6 --samples 0"
LANE=$1
run() { node probes-take/tree.ts "out-take/$1.jsonl" "$2" "$3" 2 -- $F >> "out-take/$1.err" 2>&1; }
runs() { PELAGIC_PROBE_SOURCES=$1 node probes-take/tree.ts "out-take/$2.jsonl" C0 "$3" 2 -- $F >> "out-take/$2.err" 2>&1; }
stop() { [ -e "out-take/STOP$LANE" ]; }
case $LANE in
  2) for b in $(seq 0 2 98); do stop && exit; run XC C0 $b; run A A $b; done
     for b in $(seq 0 2 98); do stop && exit; run C6 C6 $b; runs -2 Cm2 $b; runs 2 Cp2 $b; run C2 C2 $b; run C4 C4 $b; done ;;
  3) for b in $(seq 0 2 98); do stop && exit; run B5 B5 $b; run B1 B1 $b; run B3 B3 $b; done ;;
  4) for b in $(seq 98 -2 0); do stop && exit; run C6 C6 $b; runs -2 Cm2 $b; runs 2 Cp2 $b; run C2 C2 $b; run C4 C4 $b; done ;;
esac
echo "lane $LANE done $(date)"
