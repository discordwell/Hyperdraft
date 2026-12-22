#!/bin/bash
# serve.sh   the worktree with every core compiled, served on worker 2 at 8261; the worktree is left without compiled files
cd ~/wt/strong; (. /tmp/strong/venv/bin/activate; rm -rf /tmp/strong/out-all; nice python scripts/compile_cores.py /tmp/strong/out-all 2>&1 | grep -E "compiled$|does not")
cp -r /tmp/strong/out-all/. .; ssh -F $WORKERS worker2 "pkill -f 'uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8261'"
$LEAD/bin/far -k serve 8261 2>&1 | grep -v ALERT | tail -1; (cd /tmp/strong/out-all; find . -name "*.so") | xargs rm -f; git status --short | head -3
