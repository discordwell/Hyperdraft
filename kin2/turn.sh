#!/bin/bash
# turn.sh match name acts...   plays the acts, then films until the turn is back; sheet in /tmp/kin2/o.png
m=$1 n=$2; shift 2; cd ~/wt/kin
/tmp/kin2/p $m $n "$@" "film=${MS:-450},${N:-16}" time=1 shot=back board= moves= log=${LOG:-10}
. ~/venv/bin/activate; python /tmp/kin2/sheet.py /tmp/kin2/o.png 4 0.35 $(for i in $(seq -w 0 $((${N:-16}-1))); do echo $n-f$i; done)
