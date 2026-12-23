#!/bin/bash
# go.sh <tag> "size moment" ... : builds, serves on machine 1 and photographs
cd ~/wt/mend2-cats && $LEAD/bin/far-serve 1 8151 | tail -1
tag=$1; shift; cd ~/lab/mend2-cats
$LEAD/bin/far -w 1 bash -c "for i in \$(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:8151/api/table/games && break; sleep 1; done; $(for m in "$@"; do set -- $m; echo "node ~/lab/mend2-cats/see.mjs $1 8151 $2 $tag;"; done)"
