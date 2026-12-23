#!/bin/bash
# screen.sh LEVEL SECS PAIRS SEED mod...   one after another; "-" is the served lists. Results in s_<level>_<mod>, then how many turns stand still
l=$1; s=$2; p=$3; d=$4; shift 4; export PATH=$HOME/venv/bin:$PATH
for m in "$@"; do o="s_$(echo $l | tr ':=;' '___')_${m/-/base}"; echo "== $m $l"; f=/tmp/m2l/mods/$m.py; [ $m = - ] && f=-; nice -n 10 python /tmp/m2l/lab.py play $o $s 4 $d $p $f "$l" | grep -v "^s_"; nice -n 10 python /tmp/m2l/stuck.py horrors $o=${m/-/}; done
