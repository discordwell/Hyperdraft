#!/bin/bash
# m.sh GAMES WORKERS ... : matrix.py on pypy inside a slot job
cd /tmp; export PYTHONPATH=~/tools/pypy/site; ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 $LEAD/reports/hearthstone/matrix.py "$@" 2>&1 | grep -v ^Loaded
