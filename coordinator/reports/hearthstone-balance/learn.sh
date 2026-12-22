#!/bin/bash
# learn.sh NAME N JUDGE SECONDS W [FOLDERS]   in the compiled copy: play with JUDGE, fit jN.json on this round and FOLDERS, duel jN against JUDGE
L=$(dirname $0); T=~/lab/hs-$1; n=$2; j=$3; w=$5; O=/tmp/hsb/learn; mkdir -p $O; cd $T
$LEAD/bin/far -w $w -s $T -b $O/g$n python scripts/table/hearth_learn.py play $O/g$n --seconds $4 --procs 4 --judge $j --noise 0.12 --seed $n --trust 0.5
/tmp/npenv/bin/python scripts/table/hearth_learn.py fit $O/g$n $6 --judge $j --to j$n.json --ridge ${R:-20} | tail -2
$LEAD/bin/far -w $w -s $T python scripts/table/hearth_learn.py duel j$n.json $j --deals 500 --procs 4
