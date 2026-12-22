#!/bin/bash
# py.sh <out> <game> <bots and options...>: the yardstick on pypy
cd ~/wt/chair; o=$1; shift
PYTHONPATH=~/tools/pypy/site $LEAD/bin/slot ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 scripts/yardstick.py "$@" 2>&1 | grep -v ^Loaded > /tmp/chair/$o.txt
