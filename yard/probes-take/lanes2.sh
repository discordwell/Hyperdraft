#!/bin/bash
# Second queue file (lanes.sh is being read by a running lane, so it is not edited). Run in yard/:
#   bash probes-take/lanes2.sh LANE        stops between blocks when out-take/STOP<LANE> exists
# Lane 5: B (k = 5, 1, 3) and C interleaved in 2-seed blocks upward, so both reach about the same seeds.
F="--hard --seeds dev --bot t2 --beam 2 --max-nodes 6 --samples 0"
LANE=$1
run() { node probes-take/tree.ts "out-take/$1.jsonl" "$2" "$3" 2 -- $F >> "out-take/$1.err" 2>&1; }
runs() { PELAGIC_PROBE_SOURCES=$1 node probes-take/tree.ts "out-take/$2.jsonl" C0 "$3" 2 -- $F >> "out-take/$2.err" 2>&1; }
stop() { [ -e "out-take/STOP$LANE" ]; }
case $LANE in
  5) for b in $(seq 0 2 98); do stop && exit; run B5 B5 $b; run B1 B1 $b; run B3 B3 $b; run C6 C6 $b; runs -2 Cm2 $b; runs 2 Cp2 $b; run C2 C2 $b; run C4 C4 $b; done ;;
esac
echo "lane $LANE done $(date)"
