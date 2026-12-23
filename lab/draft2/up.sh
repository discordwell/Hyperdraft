#!/bin/bash
# up.sh : on machine 3, laid matches (8397) and the client as it is written (5183)
cd ~/wt/mend2-draft; F=$LEAD/bin/far
ssh -F $WORKERS worker3 "pkill -f '[l]aidall:socket_app --port 8397'; pkill -f '[v]ite --port 5183'"
$F -w 3 -s ~/lab/draft2 -k env HYPERDRAFT_TABLE_DIR=/tmp/hd-table-draft2 PYTHONPATH=~/lab/draft2:. python -m uvicorn laidall:socket_app --port 8397 | tail -2
$F -w 3 -k bash -c "cd frontend && VITE_BACKEND_TARGET=http://127.0.0.1:8397 exec npx vite --port 5183 --strictPort --host 127.0.0.1" | tail -2
