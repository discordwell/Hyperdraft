#!/bin/bash
# go.sh TAG "size scene" ...   builds, serves the scenes anew on 8247 of machine 3 and pictures them
cd ~/wt/mend2-depths; T=$1; shift; F=$LEAD/bin/far
$F -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cene_app:socket_app --host 127.0.0.1 --port 8247'; true"
$F -w 3 -k -s ~/lab/mend2-depths bash ~/lab/mend2-depths/serve.sh 8247 | tail -1
cd ~/lab/mend2-depths; for m in "$@"; do set -- $m; echo "== $m"; $F -w 3 node ~/lab/mend2-depths/see.mjs 8247 $1 $2 $T; done
