#!/bin/bash
# even.sh FROM TO: as the lead's (~/lab/scp20-hard/cc/even.sh, the same seeds), with this folder's decks.txt
cd ~/lab/scp21/cc; mkdir -p out/even; N='1000,4%n3.net!fix:1!t_store:1!waste:132950!t_last:2!first:1000!next:1900!t_shown:1!g_leave:1!g_warm:1'
for i in $(seq $1 $2); do HEAVY_LONG=1 TH=4 ~/bin/heavy timeout 290 nice -n 5 ./r.sh side G 128 seed=$((300+i)) "$N" "$N" > out/even/$i.txt 2>&1; done; echo "done $1 $2" >> out/even/done
