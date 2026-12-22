#!/bin/bash
# dcc.sh   the worktree with its cores compiled, in /tmp/strong/dc
mkdir -p /tmp/strong/dc; rsync -a --delete --exclude '*.so' --exclude __pycache__ ~/wt/strong/src ~/wt/strong/data ~/wt/strong/scripts /tmp/strong/dc/; find /tmp/strong/dc -name "*.so" -delete; rm -rf /tmp/strong/dc/build
(cd ~/wt/strong; . /tmp/strong/venv/bin/activate; rm -rf /tmp/strong/out; nice python scripts/compile_cores.py /tmp/strong/out draft 2>&1 | grep -E "error:|compiled$"); cp -r /tmp/strong/out/. /tmp/strong/dc/
cd /tmp/strong/dc; . ~/venv/bin/activate; python /tmp/strong/dprof.py 2>&1 | tail -${1:-6}
