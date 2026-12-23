#!/bin/bash
# filmend.sh <desk|phone> <seed> <name> <steps> [from] [cols] [w]: films, makes the big sheet, takes the frames away
cd ~/lab/mc-polish; STEADY=1 GPU=1 STEP=${STEP:-100} DPR=1 SCALE=.5 AFTER=${AFTER:-4600} ./go.sh film $1 $2 $3 "$4" 2>&1 | tail -4 | cut -c1-420
~/venv/bin/python big.py $3 out/$3-big.jpg ${5:-3500} ${8:-6000} ${6:-4} ${7:-760} && rm -rf out/$3/frames; ls -la out/$3-big.jpg
