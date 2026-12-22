#!/bin/bash
# serve.sh TREE   my server on worker 1, port 8274, from trees/TREE: the one I started before is stopped first
T=$HOME/lab/strong-mtg/trees/$1; H=worker1; S="ssh -F $HOME/.ssh/$WORKERS $H"
$S "mkdir -p $T"; rsync -a --exclude __pycache__ -e "ssh -F $HOME/.ssh/$WORKERS" $T/ $H:$T/
$S "p=\$(pgrep -f '^~/venv/bin/python3 .*--port 8274 '); [ -n \"\$p\" ] && kill \$p; sleep 2
. ~/venv/bin/activate; cd $T; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8274-$1
setsid nohup uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8274 --log-level warning > /tmp/strong-mtg-8274.log 2>&1 < /dev/null & sleep 7; curl -s -m5 -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8274/api/table/games; tail -3 /tmp/strong-mtg-8274.log"
