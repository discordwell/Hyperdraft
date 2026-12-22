#!/bin/bash
# sweep.sh "N K [max=SECONDS]" AGAINST level level ...   each level against AGAINST, one after another
m=$1; f=$2; shift 2; d=$(dirname "$0")
for x in "$@"; do echo "== $x"; $d/py.sh vs $x $f $m; done
