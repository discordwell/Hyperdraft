#!/bin/bash
cd /tmp/strong/catlab; g++ -O3 -march=native -pthread -o jlab jlab.cpp 2>&1 | grep -E "error"
./jlab spec16.txt gen /tmp/strong/catlab/q0 40 3 5 1,0
ls -la q0.0 | awk '{print $5}'
/tmp/strong/venv/bin/python - <<'P'
import numpy as np
for t in range(3):   # at most 120,000 positions of each part
    a = np.fromfile(f'/tmp/strong/catlab/q0.{t}', np.float32).reshape(-1, 222)[:120000]; a.tofile(f'/tmp/strong/catlab/q1.{t}')
P
/tmp/strong/venv/bin/python fit.py jq.txt 30 q1.0 q1.1 q1.2
./jlab spec16.txt duel jq.txt 300 3 900 2600,1 2600,0
./jlab spec16.txt duel jq.txt 150 3 900 20000,1 2600,0
