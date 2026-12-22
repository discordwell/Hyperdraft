#!/bin/bash
# r.sh args... : build here if needed, run the lab
cd ~/lab/scp-mend/cc
exec 9>/tmp/lab-mend.lock; flock 9; [ lab2 -nt core.h ] && [ lab2 -nt quick.h ] && [ lab2 -nt search.h ] && [ lab2 -nt main.cpp ] || g++ -O3 -march=native -std=c++20 -w -pthread -o lab2 main.cpp; flock -u 9
export TH=${TH:-3}; nice -n 5 ./lab2 "$@"
