#!/bin/bash
# Python cards -> C++ twin, built and checked move by move
cd ~/scp-lab/cc; . ~/venv/bin/activate; sed -i "s#'~/scp-lab/fast'#__import__('os').environ.get('SRC','~/scp-lab/fast')#" rec.py gen.py
export SRC=~/wt/scp; python gen.py $1 | grep -v Loaded; g++ -O3 -march=native -std=c++20 -w -o lab main.cpp 2>&1 | head -30; python rec.py ${N:-60} | grep -v Loaded > rec.txt; ./lab diff < rec.txt | grep -v "VALUE\| py 1.0000\| c+ 1.0000" | cut -c1-900
