#!/bin/bash
# batch.sh SNAP PAIRS MODES N SEED PROCS LEVEL "opts" "opts" ...
a=("${@:1:7}"); shift 7; cd ~/lab/clankers-even; . ~/venv/bin/activate
for o in "$@"; do python try.py "${a[@]}" $o; done
