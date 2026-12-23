#!/bin/bash
# hand-film.sh NAME FILM.js [ENV=...]: runs films/FILM.js of dist-hand-opus on worker 2 (SIZE env), brings it to ~/results/films/frame/w/NAME/.
N=$1; F=$2; shift 2; S="ssh -F $HOME/.ssh/workers.conf"
[ -z "$NOSYNC" ] && rsync -a --delete -e "$S" ~/dist-${DIST:-hand-opus} worker-w2:; rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states ~/moth-tools/film.mjs worker-w2:moth-tools/
$S -n worker-w2 ". env.sh; export YARD=\$HOME/w/foes/yard SIZE=${SIZE:-1728x934x0.5} $*; cd \$YARD; rm -rf ~/films/$N; node ~/moth-tools/film.mjs ~/dist-${DIST:-hand-opus} ~/moth-tools/films/$F ~/films/$N 2>&1 | tail -40"
mkdir -p ~/results/films/frame/w; rsync -a --delete -e "$S" worker-w2:films/$N ~/results/films/frame/w/
