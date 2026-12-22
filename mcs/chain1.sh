#!/bin/bash
# waits for the matches, counts, then tries both bots on what was counted
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
until [ -s /tmp/mcs/g1.log ]; do sleep 5; done
$F -b /tmp/mcs/out/c1.jsonl bash -c "[ -e /tmp/mcs/cc/new2 ] || /tmp/mcs/snap.sh new2 > /dev/null; MCROOT=/tmp/mcs/cc/old3 python /tmp/mcs/count.py /tmp/mcs/out/g1.jsonl 3 /tmp/mcs/out/c1.jsonl" > /tmp/mcs/c1.log 2>&1
for t in old3 new2; do $F bash -c "MCROOT=/tmp/mcs/cc/$t python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c1.jsonl 3 4 $t" >> /tmp/mcs/a1.log 2>&1; done
