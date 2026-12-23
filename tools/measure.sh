#!/bin/sh
# measure.sh LABEL [hard|regular] [runs] [seeds] [bot] [extra sim flags]: runs, then reads their logs. YARD picks the checkout.
case "$YARD$PWD" in */w/cards*|*cards-build*|*moth-notes*) cat ~/moth-tools/NOTICE.cards 2>/dev/null >&2;; esac # a word from the lead, until it is read
L=$1; D=${2:-hard}; N=${3:-60}; S=${4:-dev}; B=${5:-t2}; shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift
Y=${YARD:-~/Hyperdraft/yard}; O=~/moth-tools/sims/$L-$D; mkdir -p $O; [ -d $O/log ] && mv $O/log $O/log.$(date +%s); mkdir -p $O/log
cd $Y && node packages/sim/bin/sim-runs.ts --game mothlight --bot $B --runs $N --seeds $S --workers ${W:-5} $([ $D = hard ] && echo --hard) --runlog $O/log --out $O/out.json "$@" > $O/print.txt 2> $O/err.txt || tail -5 $O/err.txt
node ~/moth-tools/fights.ts $O/log $D $CARDS
