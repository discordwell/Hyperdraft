#!/bin/bash
S="ssh -F $HOME/.ssh/$WORKERS"; rsync -a -O -R -e "$S" /tmp/mtgc/lab.py /tmp/mtgc/probe.py worker1:/
$S worker1 ". ~/venv/bin/activate; cd /tmp/mtgc; $E timeout 300 python /tmp/mtgc/probe.py $*"
