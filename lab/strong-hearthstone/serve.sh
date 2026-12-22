#!/bin/bash
# serve.sh NAME   that compiled copy served on worker 3 at 8274 (my port), in place of the one I served before
T=$HOME/lab/strong-hearthstone/cc/$1; H=worker3; S="ssh -F $HOME/.ssh/$WORKERS $H"
$S "p=\$(cat /tmp/strong-hearthstone.pid 2>/dev/null); if [ -n \"\$p\" ] && grep -q 8274 /proc/\$p/cmdline 2>/dev/null; then kill \$p; sleep 2; fi
. ~/venv/bin/activate; cd $T; export HYPERDRAFT_GUEST_THINKERS=2 HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8274
setsid nohup python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8274 --log-level warning > /tmp/strong-hearthstone.serve.log 2>&1 < /dev/null & echo \$! > /tmp/strong-hearthstone.pid
for i in \$(seq 40); do curl -sfm3 -o /dev/null http://127.0.0.1:8274/api/table/games && break; sleep 1; done; curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8274/api/table/games; tail -3 /tmp/strong-hearthstone.serve.log"
