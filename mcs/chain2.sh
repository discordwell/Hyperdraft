#!/bin/bash
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
$F -b /tmp/mcs/out/c2.jsonl bash -c "/tmp/mcs/snap.sh new3 > /dev/null; MCROOT=/tmp/mcs/cc/old3 python /tmp/mcs/count.py /tmp/mcs/out/g1.jsonl 3 /tmp/mcs/out/c2.jsonl" > /tmp/mcs/c2.log 2>&1
for t in old3 new3; do $F bash -c "MCROOT=/tmp/mcs/cc/$t python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c2.jsonl 3 4 $t" >> /tmp/mcs/a2.log 2>&1; done
