#!/bin/bash
# m.sh LABEL [runs] ["prefer ids"] ["omit ids"] [extra]: measure.sh on Hard from ~/w/cards on w1, short ids without moth_.
L=$1; N=${2:-80}; F=""; for x in $3; do F="$F --prefer moth_$x"; done; for x in $4; do F="$F --omit moth_$x"; done
CARDS=--cards FAR_QUIET=1 ~/moth-tools/far.sh ${ON:-w1} cards "CARDS=--cards W=8 ~/moth-tools/measure.sh $L ${D:-hard} $N ${S:-dev} t2 $F $5" > ~/moth-notes/$L.log 2>&1; cut -c1-${C:-235} ~/moth-notes/$L.log
