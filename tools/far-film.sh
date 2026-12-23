#!/bin/bash
# far-film.sh N DIST FILM.js NAME [ENV=...]: runs a film on worker N, makes NAME.mp4 of its frames there, and fetches both the film and its log to ~/results/films/NAME/.
W=worker-w$1; D=$2; F=$3; N=$4; shift 4; S="ssh -F $HOME/.ssh/workers.conf"
rsync -a --delete -e "$S" ~/dist-$D $W: && rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states ~/moth-tools/film.mjs $W:moth-tools/
$S -n $W ". env.sh; export YARD=\$HOME/w/foes/yard SIZE=${SIZE:-844x390x1.5} STEP=${STEP:-66} $*; cd \$YARD; mkdir -p ~/films/$N; node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/$F ~/films/$N 2>&1 | tail -60; cd ~/films/$N; which ffmpeg > /dev/null && ffmpeg -v error -y -framerate $((1000 / ${STEP:-66})) -pattern_type glob -i '*-f.png' -vf 'scale=trunc(iw/2)*2:trunc(ih/2)*2' -c:v libx264 -crf 20 -pix_fmt yuv420p $N.mp4; ls *.png | wc -l"
mkdir -p ~/results/films/$N; rsync -a -e "$S" $W:films/$N/log.txt $W:films/$N/$N.mp4 ~/results/films/$N/ 2>&1 | tail -2; ls -la ~/results/films/$N
