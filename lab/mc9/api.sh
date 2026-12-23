#!/bin/bash
# api.sh: my API on 8975 anew, from the worktree
cd ~/wt/mend2-minecraft; . ~/venv/bin/activate
p=$(cat ~/lab/mc9/api.pid 2>/dev/null); [ -n "$p" ] && kill $p 2>/dev/null; sleep 1
setsid nohup python ~/lab/mc9/scene9.py 8975 > ~/lab/mc9/server.log 2>&1 & echo $! > ~/lab/mc9/api.pid
for i in $(seq 60); do sleep 1; curl -s -o /dev/null http://127.0.0.1:8975/ && break; done; echo up
