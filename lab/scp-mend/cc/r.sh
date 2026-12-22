#!/bin/bash
# r.sh args... : a build for exactly these sources (clocks of two machines differ, so times say nothing), then the lab
cd ~/lab/scp-mend/cc
b=lab-$(cat core.h quick.h search.h net.h main.cpp | md5sum | cut -c1-10)
exec 9>/tmp/lab-mend.lock; flock 9; [ -x $b ] || { g++ -O3 -march=native -std=c++20 -w -pthread -o $b.new main.cpp && mv $b.new $b; }; flock -u 9
export TH=${TH:-3}; nice -n 5 ./$b "$@"
