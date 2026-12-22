#!/bin/bash
# yard.sh <out> <game> args...
out=$1; shift; export YG=$1; cd ~/wt/chair; . ~/venv/bin/activate
python scripts/yardstick.py --gate $LEAD/bin/slot "$@" > /tmp/chair/$out.txt 2>&1
