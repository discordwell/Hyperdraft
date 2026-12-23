#!/bin/bash
# mouse3.sh DIST LABEL: three runs by mouse on ~/dist-DIST, one from each act, at once; waits, and prints how each ended.
export YARD=$HOME/w/${TREE:-foes}/yard YARD_BROWSER_SLOTS=5; cd ~; pids=()
run() { node ~/moth-tools/mouse-run.ts --seed $1 --hard --cap $2 --port $3 --dist ~/dist-$D/ --out ~/results/$L-a$4 ${5:+--save $5} > ~/results/$L-a$4.end 2>&1; }
D=$DIST L=$LABEL
run 71 18 47931 1 & run 72 14 47932 2 $HOME/head/26-act2.json & run 73 12 47933 3 $HOME/head/26-act3.json & wait
for n in 1 2 3; do echo "== $L-a$n"; tail -n 3 ~/results/$L-a$n.end | cut -c1-400; done
