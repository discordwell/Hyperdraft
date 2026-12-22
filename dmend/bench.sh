#!/bin/bash
# compiles the depths core of both trees and measures each three times, in turn
export PATH=/tmp/mypyc-venv/bin:$PATH
for t in old new; do
  s=/tmp/dmend/$t; [ $t = new ] && s=~/wt/depths
  d=/tmp/dmend/run-$t; mkdir -p $d; cp -r $s/src $d/ ; mkdir -p $d/scripts; cp $s/scripts/compile_cores.py $d/scripts/
  touch $d/src/__init__.py
  (cd $d && mkdir -p compiled && python3 scripts/compile_cores.py $d/compiled depths 2>&1 | tail -2; cp -r compiled/. .)
done
for i in 1 2 3; do for t in old new; do ~/venv/bin/python /tmp/dmend/bench.py /tmp/dmend/run-$t; done; done
