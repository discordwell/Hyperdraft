#!/bin/bash
# pexp.sh <out> <procs> <game> <a> <b> [args]: on my rented machine under PyPy
cd ~/wt/chair; o=$1; n=$2; shift 2
$LEAD/bin/far env PYTHONPATH=~/tools/pypy/site ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 scripts/yardstick.py "$@" --cores $n > /tmp/chair/$o.txt 2>&1
