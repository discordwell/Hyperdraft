#!/bin/bash
# build.sh: this worktree built on machine 1, and the scenes served there on 8719
cd ~/wt/mend2-depths; F=$LEAD/bin/far
$F -w 1 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
ssh -F $WORKERS worker1 "pkill -f '[s]cene_app:socket_app --host 127.0.0.1 --port 8719'; true"
$F -w 1 -k -s ~/lab/dep8 bash ~/lab/dep8/serve.sh 8719 | tail -1
