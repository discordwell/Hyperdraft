#!/bin/bash
# chain.sh PID "ARGS OF r1.sh" ...   once process PID here is over, these one after the other
p=$1; shift; while kill -0 $p 2> /dev/null; do sleep 3; done
for a in "$@"; do ~/lab/strong-clankers/r1.sh $a; done
