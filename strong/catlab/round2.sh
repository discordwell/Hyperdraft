#!/bin/bash
cd /tmp/strong/catlab; g++ -O3 -march=native -pthread -o jlab jlab.cpp 2>&1 | grep -E "error"
./jlab spec16.txt gen /tmp/strong/catlab/g1 200 3 2 500,1 j0.txt
/tmp/strong/venv/bin/python fit.py j1.txt 30 g0.0 g0.1 g0.2 g1.0 g1.1 g1.2
for a in "2600,1" "2600,1,0.3" "2600,1,0.15"; do ./jlab spec16.txt duel j1.txt 300 3 900 $a 2600,0; done
./jlab spec16.txt duel j1.txt 100 3 900 20000,1,0.3 2600,0
