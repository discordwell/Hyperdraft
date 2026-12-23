#!/bin/bash
# keeper-films.sh SCRIPT DIST PREFIX desk|phone STATE[=KEY]...: on a worker, films SCRIPT for each state one after another, in the background. Frames in ~/films/PREFIX-STATE.
. env.sh; export YARD=$HOME/w/foes/yard SUB=${SUB:-50}; [ "$4" = phone ] && export SIZE=${SIZE:-844x390x1.2}; [ "$4" = desk ] && export SIZE=${SIZE:-1728x934x0.4}; cd $YARD; F=$1; D=$2; P=$3; shift 4
( for x in "$@"; do s=${x%%=*}; ST=$s KEY=${x#*=} node ~/moth-tools/film.mjs ~/dist-$D ~/moth-tools/films/$F.js ~/films/$P-$s > ~/films-$P-$s.txt 2>&1 < /dev/null; done ) > /dev/null 2>&1 &
echo started
