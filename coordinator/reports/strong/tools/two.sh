#!/bin/bash
# two.sh GAME...   the worktree with those games compiled, in /tmp/strong/c-two, served on worker 2 at 8261 (for a guest's matches; no pages)
T=/tmp/strong/c-two; mkdir -p $T; rsync -a --delete --exclude '*.so' --exclude __pycache__ ~/wt/strong/src ~/wt/strong/data ~/wt/strong/scripts ~/wt/strong/tests $T/; find $T -name "*.so" -delete
O=/tmp/strong/out-two-$(date +%H%M); cd $T; (. /tmp/strong/venv/bin/activate; for g in "$@"; do python scripts/compile_cores.py $O $g 2>&1 | grep -E "rror|compiled$" | head -5 & done; wait)
cp -r $O/. $T/; find . -name "*.so" | sort > .sos; wc -l < .sos
S="ssh -F $HOME/.ssh/$WORKERS worker2"
rsync -a --delete --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $T/ worker2:$T/
$S "fuser -k 8261/tcp 2>/dev/null; sleep 2; cd $T; . ~/venv/bin/activate; export HYPERDRAFT_GUEST_THINKERS=4 HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8261; setsid nohup uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8261 --log-level warning > /tmp/strong/serve-two.log 2>&1 < /dev/null & sleep 9; curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8261/api/table; tail -2 /tmp/strong/serve-two.log"
