#!/bin/bash
# build.sh: builds the worktree on machine 2 and serves the scenes there on 8248
cd ~/wt/mend2-depths; F=$LEAD/bin/far
$F -w 2 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cene_app:socket_app --host 127.0.0.1 --port 8248'; true"
$F -w 2 -k -s ~/lab/mend2-depths bash ~/lab/mend2-depths/serve.sh 8248 | tail -1
