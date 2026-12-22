#!/bin/bash
# var.sh NAME SECS START decksfile knobs... : evolve, the table of quick players and of searching ones (run by far)
cd ~/scp-balance-lab/cc; n=$1; s=$2; b=$3; d=$4; shift 4
exec 9>/tmp/lab.lock; flock 9; [ lab2 -nt core.h ] && [ lab2 -nt quick.h ] && [ lab2 -nt search.h ] && [ lab2 -nt main.cpp ] || g++ -O3 -march=native -std=c++20 -w -pthread -o lab2 main.cpp; flock -u 9
[ $s = 0 ] || ./lab2 evolve $s v_$n.par $b $d "$@" > /tmp/ev_$n.txt; [ $s = 0 ] && cp $b v_$n.par; echo "== $n: $d $*"; ./lab2 table 1600 quick@v_$n.par quick@v_$n.par $d "$@" | sed '/^G draw/s/^/  /'
[ -z "$DEEP" ] || ./lab2 table $DEEP 120,2@v_$n.par 120,2@v_$n.par $d "$@"
