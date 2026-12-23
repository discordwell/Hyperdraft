#!/bin/sh
# nobody.sh LABEL [hard|regular] [runs]: does a card nobody chose help? A player who chooses by dice at every reward (one of
# the cards, or none) plays N runs, and what followed a card is set against what followed none, by act. Then the same
# player choosing its own cards on the same seeds. Wanted: a card nobody chose is worth nothing or less in Act 1, and its
# own picks clearly beat the dice. 300 runs want about three minutes with W=8 on a worker; under 200 says little.
L=$1; D=${2:-hard}; N=${3:-300}; Y=${YARD:-~/Hyperdraft/yard}; O=~/moth-tools/sims/nobody-$L-$D; mkdir -p $O; cd $Y
run() { A=$1; shift; rm -rf $O/$A; mkdir -p $O/$A; node packages/sim/bin/sim-runs.ts --game mothlight --bot t2 --seeds dev --workers ${W:-5} $([ $D = hard ] && echo --hard) --runlog $O/$A --out $O/$A.json "$@" > $O/$A.txt 2> $O/$A.err || tail -3 $O/$A.err; }
run dice --runs $N --run-temp 1000000000; run picks --runs $N
node ~/moth-tools/nobody.ts $O
