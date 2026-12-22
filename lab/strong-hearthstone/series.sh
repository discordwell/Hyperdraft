#!/bin/bash
# series.sh PLAN LOG   the matches of a plan (a line: SEED DECK:FOE), two at a time, Haiku at low effort
L=$HOME/lab/strong-hearthstone; split -n r/2 -d $1 /tmp/shs-$(basename $1)-
for h in 00 01; do (while read -r s p; do $L/play.sh $s $p < /dev/null | sed "s/^/$s /"; done < /tmp/shs-$(basename $1)-$h >> $2 2>&1) & done; wait
