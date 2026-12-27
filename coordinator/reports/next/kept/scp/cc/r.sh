#!/bin/bash
# r.sh args... : a build for exactly these sources, then the lab. "diff FILE" replays Python's matches.
[ "$1" = diff ] && set -- diff "$(realpath "$2")"
cd ~/lab/scp21/cc
b=lab-$(cat core.h quick.h search.h net.h rows.h pos.h main.cpp | md5sum | cut -c1-10)
exec 9>/tmp/lab-scp21.lock; flock 9; [ -x $b ] || { g++ -O3 -march=native -std=c++20 -w -pthread -o $b.new main.cpp && mv $b.new $b; }; flock -u 9
export TH=${TH:-4}
if [ "$1" = diff ]; then nice -n 5 ./$b diff < "$2"; else nice -n 5 ./$b "$@"; fi
