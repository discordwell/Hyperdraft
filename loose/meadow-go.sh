#!/bin/bash
export PATH=$LEAD/bin:$PATH; cd ~/wt/mend2-pokemon; S="-F $HOME/.ssh/$WORKERS"; scp -q $S ~/tools/smooth/meadow.mjs worker2:tools/smooth/
timeout 300 far -w 2 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
ssh $S worker2 "cd ~/tools/smooth; export TABLES=~/lab/smooth/tables; $1"; scp -q $S 'worker2:lab/smooth/*meadow-m*.png' 'worker2:lab/smooth/door-*.png' ~/lab/pkmeadow/ 2>/dev/null; date -u +%T
