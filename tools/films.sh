#!/bin/bash
# films.sh DIST OUTPREFIX name...: starts films in the background on this machine; frames in ~/films/PREFIX-name, log in ~/films-name.txt
. env.sh; export YARD=$HOME/w/foes/yard; cd $YARD; D=$1; P=$2; shift 2
for f in "$@"; do setsid nohup node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/$f.js ~/films/$P-$f > ~/films-$f.txt 2>&1 < /dev/null & done; sleep 1; echo started "$@"
