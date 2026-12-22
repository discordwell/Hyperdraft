#!/bin/bash
# rounds.sh FROM TO: rounds of the whole table on the served Hard, lab b4, one after the other
L=$LEAD/reports/hearthstone-balance
for i in $(seq $1 $2); do N=40 $L/run3.sh G$i b4 560 $((40000 + i * 200)) pairs=$(cat /tmp/hsb/all36) > /tmp/hsb/G$i.res 2>&1; done
