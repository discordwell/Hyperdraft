#!/bin/bash
# gen.sh N JUDGE SECONDS PROCS NOISE   play with JUDGE, fit jN on the last folders given in $6
cd /tmp/strong/cy; n=$1
python scripts/table/hearth_learn.py play /tmp/strong/g$n --seconds $3 --procs $4 --judge $2 --noise $5 --seed $n --trust ${T:-0}
/tmp/strong/venv/bin/python scripts/table/hearth_learn.py fit ${6:-/tmp/strong/g$n} --to j$n.json --ridge ${R:-20} | tail -2
cp j$n.json /tmp/strong/
for o in ${7:-old}; do python scripts/table/hearth_learn.py duel j$n.json $o --deals 600 --procs $4; done
