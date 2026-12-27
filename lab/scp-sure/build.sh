#!/bin/bash
# build.sh NAME   compiles SCP in the tree ~/lab/scp-sure/NAME (run it on the measuring machine): the modules land inside /tmp/scp-sure/NAME
set -e
T=$HOME/lab/scp-sure/$1; O=/tmp/scp-sure/$1; mkdir -p $O; cp -r $T/. $O/
V=/tmp/mypyc-venv; [ -x $V/bin/mypyc ] || { python3 -m venv $V && $V/bin/pip -q install mypy==2.5.0 setuptools; }
cd $O; PATH=$V/bin:$PATH python3 scripts/compile_cores.py $O/compiled scp 2>&1 | grep -v "note:" | grep -E "error|compiled|compile:" | cut -c1-300 | tail -20
cp -r $O/compiled/. $O/; find $O -name '*.so'
