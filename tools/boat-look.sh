#!/bin/bash
# boat-look.sh desk|phone STATE OUTDIR [SELECTOR...]: a still of the built page as the save opens and one after each press, as JPEG 1200 wide: OUTDIR/desk-STATE-0.jpg, -1.jpg ...
export YARD=${YARD:-~/w/pages-codex/yard}; F=$1; S=$2; O=$3; shift 3; mkdir -p $O; [ $F = phone ] && export SIZE=844x390x2
node ~/moth-tools/press-look.mjs $YARD/packages/shell/dist/mothlight $S $O/$F-$S "$@" && for f in $O/$F-$S-*.png; do convert $f -resize '1200x1200>' -quality 86 ${f%.png}.jpg && rm $f; done; ls $O/$F-$S-*
