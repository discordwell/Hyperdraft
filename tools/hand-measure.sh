#!/bin/bash
# hand-measure.sh DIST N...: measures every face in hands of N on worker 2 (films/hand-measure.js).
D=$1; shift; S="ssh -F $HOME/.ssh/workers.conf"
[ -z "$NOSYNC" ] && rsync -a --delete -e "$S" ~/dist-$D worker-w2:; rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states ~/moth-tools/film.mjs worker-w2:moth-tools/
$S -n worker-w2 ". env.sh; export SUB=350 YARD=\$HOME/w/foes/yard SIZE=${SIZE:-1728x934x1}; cd \$YARD; printf '%s\n' $* | xargs -P 4 -I{} sh -c 'N={} node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/hand-measure.js ~/films/hand-measure-{} 2>&1'"
