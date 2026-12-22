#!/bin/bash
# par.sh N SCRIPT ROUNDS args...   the script in N processes with different seeds
n=$1; shift; s=$1; r=$2; shift 2
for i in $(seq $n); do ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 /tmp/depths-sim/$s $r "$@" seed=$((i*1000)) > /tmp/depths-sim/p$i.txt 2>&1 & done; wait
for i in $(seq $n); do cat /tmp/depths-sim/p$i.txt; done
