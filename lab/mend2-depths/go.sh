#!/bin/bash
# go.sh TAG "size scene" ...   builds, serves the scenes anew on 8248 of machine 3 and pictures them
cd ~/wt/mend2-depths; T=$1; shift; F=$LEAD/bin/far
$F -w 2 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cene_app:socket_app --host 127.0.0.1 --port 8248'; true"
$F -w 2 -k -s ~/lab/mend2-depths bash ~/lab/mend2-depths/serve.sh 8248 | tail -1
cd ~/lab/mend2-depths; for m in "$@"; do set -- $m; echo "== $m"; $F -w 2 node ~/lab/mend2-depths/see.mjs 8248 $1 $2 $T; done
