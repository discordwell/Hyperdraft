#!/bin/bash
# walkpage.sh <game> <run dir> "size mode level"...   Page walks against the build that is being served, one after another
g=$1; d=~/lab/lessons/$2; shift 2; mkdir -p $d; cd $d
for a in "$@"; do set -- $a; $LEAD/bin/far -w 1 -s ~/lab/lessons env WHY=1 LEVEL=$3 node ~/lab/lessons/teach.mjs $g $1 8291 $2 > $1-$2.log 2>&1; done; echo "walked $g"
