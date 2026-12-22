#!/bin/bash
# watch.sh OUT A B seed ...  : whole matches on Hard, printed
. ~/venv/bin/activate; out=$1; shift
while [ $# -ge 3 ]; do timeout 200 python /tmp/pkm/one.py $1 $2 hard hard $3 > $out.$1.$2.$3.txt 2>&1; shift 3; done
