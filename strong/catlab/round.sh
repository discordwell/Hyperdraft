#!/bin/bash
cd /tmp/strong/catlab; g++ -O3 -march=native -pthread -o jlab jlab.cpp 2>&1 | grep -E "error" ; ./jlab spec16.txt gen /tmp/strong/catlab/g0 150 3 1 500,0 | tee g0.said; awk '{print $3}' g0.said > nf
/tmp/strong/venv/bin/python fit.py j0.txt 30 g0.0 g0.1 g0.2
for a in "2600,1"; do ./jlab spec16.txt duel j0.txt 180 3 900 $a 2600,0; done
