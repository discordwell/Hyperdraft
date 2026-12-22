#!/bin/bash
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
$F bash -c "/tmp/mcs/snap.sh new9 | grep -i 'error'; export MCROOT=/tmp/mcs/cc/new9; python /tmp/mcs/timing.py /tmp/mcs/out/g7.jsonl 3 400; uptime; python /tmp/mcs/again.py /tmp/mcs/out/g1.jsonl /tmp/mcs/out/c3.jsonl 3 2 new9; python /tmp/mcs/duel.py 780 3 60000" > /tmp/mcs/t9.log 2>&1
echo ENDED >> /tmp/mcs/t9.log
