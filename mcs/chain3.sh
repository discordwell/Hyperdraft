#!/bin/bash
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
$F bash -c "/tmp/mcs/snap.sh new4 > /dev/null; MCROOT=/tmp/mcs/cc/new4 python /tmp/mcs/calib.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c2.jsonl 3" > /tmp/mcs/cal.log 2>&1
$F bash -c "MCROOT=/tmp/mcs/cc/new4 python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c2.jsonl 3 4 new4" >> /tmp/mcs/a2.log 2>&1
$F -b /tmp/mcs/out/c3.jsonl bash -c "MCROOT=/tmp/mcs/cc/new4 python /tmp/mcs/danger.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c2.jsonl 3 /tmp/mcs/out/c3.jsonl" > /tmp/mcs/c3.log 2>&1
