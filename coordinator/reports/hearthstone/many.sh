#!/bin/bash
# many.sh GAMES WORKERS mode[;CONST=value...] ...   several probes one after another inside one slot job (pypy: three times the games asked for)
cd /tmp; export PYTHONPATH=~/tools/pypy/site; PY=~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3; g=$(( $1 * 3 )); w=$2; shift 2
for m in "$@"; do $PY $LEAD/reports/hearthstone/probe.py $m $g $w 2>&1 | grep -v ^Loaded; done
