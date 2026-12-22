#!/bin/bash
# missed.sh OUT seconds seed first last
mkdir -p $1; for i in $(seq $4 $5); do timeout $(($2+60)) python ~/lab/mend-mtg/missed.py regular $i 24 $2 $3 > $1/$i 2>&1 & done; wait
