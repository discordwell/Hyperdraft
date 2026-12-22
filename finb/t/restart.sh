#!/bin/bash
# only my own server: the uvicorn on port 8301 of my worktree
ssh -F $WORKERS worker4 'pkill -f "[u]vicorn src.server.main:socket_app --host 127.0.0.1 --port 8301"; sleep 2'
cd ~/wt/finance; $LEAD/bin/far -k serve 8301 | tail -1; sleep 8
ssh -F $WORKERS worker4 'curl -s -o /dev/null -w "wiki %{http_code}\n" http://127.0.0.1:8301/api/wiki/finance; curl -s -o /dev/null -w "pic %{http_code} %{size_download}\n" http://127.0.0.1:8301/api/pic/finance/fox.0.webp'
