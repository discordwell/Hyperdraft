#!/bin/bash
# screen.sh LEVEL SECS PAIRS SEED mod...   one after another; "-" is the served lists. Results in s_<level>_<mod>
l=$1; s=$2; p=$3; d=$4; shift 4
for m in "$@"; do echo "== $m $l"; f=/tmp/mce/mods/$m.py; [ $m = - ] && f=-; python /tmp/mce/lab.py play "s_$(echo $l | tr ':=;' '___')_${m/-/base}" $s 4 $d $p $f "$l" | grep -v "^s_"; done
