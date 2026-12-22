#!/bin/bash
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
$F bash -c "/tmp/mcs/snap.sh new8 | grep -i 'error'; MCROOT=/tmp/mcs/cc/new8 python /tmp/mcs/duel.py 1380 3 20000" > /tmp/mcs/duel7.log 2>&1
$F -b /tmp/mcs/out/g7.jsonl bash -c "MCROOT=/tmp/mcs/cc/new8 python /tmp/mcs/lab.py gather /tmp/mcs/out/g7.jsonl 700 3 7000" > /tmp/mcs/g7.log 2>&1
$F -b /tmp/mcs/out/c7.jsonl -b /tmp/mcs/out/d7.jsonl bash -c "export MCROOT=/tmp/mcs/cc/new8; python /tmp/mcs/count.py /tmp/mcs/out/g7.jsonl 3 /tmp/mcs/out/c7.jsonl; python /tmp/mcs/danger.py /tmp/mcs/out/g7.jsonl /tmp/mcs/out/c7.jsonl 3 /tmp/mcs/out/d7.jsonl" > /tmp/mcs/c7.log 2>&1
