#!/bin/bash
d=$(dirname $0); lv=$1; n=$2; shift 2
for c in "$@"; do echo "== $c"; $d/py.sh vs $lv $lv $n 4 mirror max=200 $c | head -2; done
