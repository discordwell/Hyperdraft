#!/bin/bash
# hand.sh DIST PREFIX desk|phone STATES...: a still of each state on worker 2, four at a time; pictures in ~/results/films/frame/PREFIX-*.png. NOSYNC=1 leaves the build there as it is.
D=$1; P=$2; F=$3; shift 3; S="ssh -F $HOME/.ssh/workers.conf"; [ "$F" = phone ] && Z=844x390x2 || Z=1728x934x1
[ -z "$NOSYNC" ] && rsync -a --delete -e "$S" ~/dist-$D worker-w2:; rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states ~/moth-tools/film.mjs worker-w2:moth-tools/
C=$(printf %q "$CSS")
$S -n worker-w2 ". env.sh; export YARD=\$HOME/w/foes/yard SIZE=$Z CSS=$C; cd \$YARD; rm -rf ~/films/$P-look-*; printf '%s\n' $* | xargs -P 4 -I{} sh -c 'STATES={} node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/hand-look.js ~/films/$P-look-{} 2>&1 | grep -i \"err\" | grep -v \"errors \\[\\]\"'"
mkdir -p ~/results/films/frame/w; for s in $*; do rsync -a -e "$S" "worker-w2:films/$P-look-$s/001-*.png" ~/results/films/frame/w/$P-$s.png; done; ls ~/results/films/frame/w | grep "^$P-"
