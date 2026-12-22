#!/bin/bash
export PATH=/tmp/mypyc-venv/bin:$PATH
s=/tmp/dmend/old; d=/tmp/dmend/run-old2; mkdir -p $d/scripts; cp -r $s/src $d/; cp $s/scripts/compile_cores.py $d/scripts/
(cd $d && mkdir -p compiled && python3 scripts/compile_cores.py $d/compiled depths 2>&1 | tail -1; cp -r compiled/. .)
for i in 1 2 3; do for t in old2 new; do ~/venv/bin/python /tmp/dmend/bench.py /tmp/dmend/run-$t; done; done
