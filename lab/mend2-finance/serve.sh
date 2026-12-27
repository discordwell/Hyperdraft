#!/bin/bash
# serve.sh <port>: builds the worktree on machine 2 and serves the scene
cd ~/wt/mend2-finance; F=$LEAD/bin/far
$F -w 2 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
$F -w 2 bash -c "pkill -f '[s]cene.py $1'; true"
$F -w 2 -k ~/venv/bin/python ~/lab/mend2-finance/scene.py $1
