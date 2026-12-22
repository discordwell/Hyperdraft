#!/bin/bash
cd ~/wt/minecraft; F="$LEAD/bin/far -w 2 -s /tmp/mcs"
until grep -q "danger that could be met" /tmp/mcs/c7.log 2> /dev/null; do sleep 5; done
$F bash -c "MCROOT=/tmp/mcs/cc/new8 python /tmp/mcs/duel.py 900 3 40000" > /tmp/mcs/duel9.log 2>&1
