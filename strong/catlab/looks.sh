#!/bin/bash
# looks.sh   what more looks and thoughtful answers in the playing out are worth against Hard's 2600
cd /tmp/strong/catlab && g++ -O3 -march=native -pthread -o lab2 lab2.cpp || exit 1
for v in "its2=10000" "its2=40000" "its2=2600 roll2=0.5" "its2=10000 roll2=0.5"; do ./lab2 spec=spec16.txt per=8 its=2600 th=3 $v | tail -1; done
