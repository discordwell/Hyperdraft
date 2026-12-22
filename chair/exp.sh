#!/bin/bash
# exp.sh <out> <game> <a> <b> [args]: on my rented machine, three processes
cd ~/wt/chair; o=$1; shift
$LEAD/bin/far python scripts/yardstick.py "$@" --cores 3 > /tmp/chair/$o.txt 2>&1
