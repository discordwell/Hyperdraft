#!/bin/bash
# tune.sh OUT ROUNDS N SPECG SPECT decks:file knobs... (run by far)
cd ~/scp-balance-lab/cc; o=$1; shift
exec 9>/tmp/lab.lock; flock 9; [ lab2 -nt core.h ] && [ lab2 -nt quick.h ] && [ lab2 -nt search.h ] && [ lab2 -nt main.cpp ] || g++ -O3 -march=native -std=c++20 -w -pthread -o lab2 main.cpp; flock -u 9
./lab2 tune $1 $2 $3 $4 $o "${@:5}"
