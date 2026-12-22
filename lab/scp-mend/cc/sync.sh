#!/bin/bash
# Python cards -> C++ twin, built and checked move by move
cd ~/scp-balance-lab/cc; . ~/venv/bin/activate
python gen.py $1 | grep -v Loaded; g++ -O3 -march=native -std=c++20 -w -pthread -o lab main.cpp 2>&1 | head -30; python rec.py ${N:-60} | grep -v Loaded > rec.txt; ./lab diff < rec.txt | grep -v "VALUE\| py 1.0000\| c+ 1.0000" | cut -c1-900
