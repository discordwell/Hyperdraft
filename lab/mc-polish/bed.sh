#!/bin/bash
# bed.sh <suffix>: the Bed from three sides, one film after another
cd ~/lab/mc-polish; ./go.sh build; export STEADY=1 GPU=1 STEP=50 DPR=1 SCALE=.5 READY=1200
AFTER=2600 ./go.sh film desk 125 bo$1 "drag=you.Iron Golem>place:base1" > bo$1.log 2>&1
./go.sh film phone 124 bp$1 "end=3600" > bp$1.log 2>&1
./go.sh film desk 126 bw$1 "end=4200" > bw$1.log 2>&1
