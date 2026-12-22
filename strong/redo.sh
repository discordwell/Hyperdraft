#!/bin/bash
# redo.sh   compile the worktree's cores, build the lab tree, start the server on the worker again
cd ~/wt/strong; (. /tmp/strong/venv/bin/activate; rm -rf /tmp/strong/out; python scripts/compile_cores.py /tmp/strong/out 2>&1 | tail -1)
rm -f *__mypyc*.so; cp -r /tmp/strong/out/. .
ssh -F $WORKERS worker2 'pkill -f "uvicorn src.server.main:socket_app --host 127.0.0.1 --port 826[1]"; true'
$LEAD/bin/far -k serve 8261 | tail -1
/tmp/strong/build.sh
