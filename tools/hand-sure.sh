#!/bin/bash
# hand-sure.sh PREFIX desk|phone STATES...: as hand.sh with dist-DIST already there, one after another and again until it comes without an error.
P=$1; F=$2; shift 2; S="ssh -F $HOME/.ssh/workers.conf"; [ "$F" = phone ] && Z=844x390x2 || Z=1728x934x1
for s in $*; do for i in 1 2 3 4; do
  $S -n worker-w2 ". env.sh; export YARD=\$HOME/w/foes/yard SIZE=$Z STATES=$s; cd \$YARD; rm -rf ~/films/$P-$s; node ~/moth-tools/film.mjs ~/dist-${DIST:-hand-opus} ~/moth-tools/films/hand-look.js ~/films/$P-$s 2>&1 | tail -n 2" | tee /tmp/sure.txt; grep -q "errors \[\]" /tmp/sure.txt && ! grep -q ERR /tmp/sure.txt && break; done
  rsync -a -e "$S" "worker-w2:films/$P-$s/001-*.png" ~/results/films/frame/w/$P-$s.png; done
