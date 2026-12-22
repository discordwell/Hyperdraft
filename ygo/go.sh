#!/bin/bash
# go.sh n: n workers, a slot each
for j in $(seq 1 $1); do setsid $LEAD/bin/slot /tmp/ygo/worker.sh > /dev/null 2>&1 & done
