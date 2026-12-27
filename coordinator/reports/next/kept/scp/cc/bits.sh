#!/bin/bash
# bits.sh NAME FROM TO N TRIES ONLY VAR... : pieces FROM..TO (their number is the seed), each waits for its place and gives it back
cd ~/lab/scp21/cc; mkdir -p out/bits; name=$1 a=$2 b=$3 n=$4 tries=$5 only=$6; shift 6
S="$tries,4%n3.net!fix:1!t_store:1!waste:132950!t_last:2!t_shown:1!g_leave:1!g_warm:1"
[ $tries = 1000 ] && S="1000,4%n3.net!fix:1!t_store:1!waste:132950!t_last:2!first:1000!next:1900!t_shown:1!g_leave:1!g_warm:1" # as even.sh: Hard at the table
for i in $(seq $a $b); do HEAVY_LONG=1 TH=4 ~/bin/heavy timeout 280 nice -n 5 ./r.sh bits $n seed=$i $([ $only = all ] || echo only:$only) "$S" "$@" > out/bits/$name-$i.txt 2>&1; done; echo "$name $a $b" >> out/bits/done
