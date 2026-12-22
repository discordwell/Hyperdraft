#!/bin/bash
cd /tmp/strong/catlab; g++ -O3 -march=native -pthread -o jlab jlab.cpp 2>&1 | grep -E "error"
./jlab spec16.txt duel j1.txt 150 3 900 20000,0,0.6,1 2600,0
./jlab spec16.txt duel j1.txt 150 3 900 20000,1,0.6 2600,0
./jlab spec16.txt duel j1.txt 60 3 900 100000,1,0.6 2600,0
