#!/bin/bash
cd ~/lab/mc-polish; ./go.sh build; ./go.sh serve | tail -1; export STEADY=1 GPU=1 STEP=50 DPR=1 SCALE=.5 READY=1200
AFTER=2600 ./go.sh film desk 125 bo3 "drag=you.Iron Golem>place:base1" > bo3.log 2>&1
./go.sh film desk 126 bw3 "end=4200" > bw3.log 2>&1
