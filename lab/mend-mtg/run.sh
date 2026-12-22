#!/bin/bash
# run.sh OUTDIR seconds seed lanes "first..last" A B : lines go to OUTDIR/<lane>
mkdir -p $1; read f l <<< "${5/../ }"
for i in $(seq $f $l); do timeout $(($2+45)) python ~/lab/mend-mtg/arena.py "$6" "$7" $i $4 $2 $3 > $1/$i 2>&1 & done; wait
