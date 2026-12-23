#!/bin/bash
# films-phone.sh DIST PREFIX name...: as films.sh, on a phone's window.
. env.sh; export YARD=$HOME/w/foes/yard SIZE=844x390x1.5; cd $YARD; D=$1; P=$2; shift 2
for f in "$@"; do setsid nohup node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/$f.js ~/films/$P-$f > ~/films-$P-$f.txt 2>&1 < /dev/null & done; sleep 1; echo started "$@"
