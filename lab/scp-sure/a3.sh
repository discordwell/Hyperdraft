#!/bin/bash
cd $HOME/lab/scp-sure; ./build.sh t4 | tail -1; export TREE=/tmp/scp-sure/t4
python paired.py 0 1000 p0.jsonl 1300 > p0.log 2>&1 &
python paired.py 1000 2000 p1.jsonl 1300 > p1.log 2>&1 &
sleep 100; python paired.py 2000 3000 p2.jsonl 1200 > p2.log 2>&1 &
wait
