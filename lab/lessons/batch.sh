#!/bin/bash
# batch.sh   Build, serve on machine 1 from the worktree, wait for the door, and walk
cd ~/wt/evening-frame
$LEAD/bin/far-serve 1 8291 > ~/lab/lessons/serve.log 2>&1
$LEAD/bin/far -w 1 bash -c 'for i in $(seq 80); do curl -s -o /dev/null http://127.0.0.1:8291/ && break; sleep 1; done; readlink /proc/$(pgrep -f "[p]ort 8291" | tail -1)/cwd' >> ~/lab/lessons/serve.log 2>&1
grep -q "^~/wt/evening-frame$" ~/lab/lessons/serve.log || { echo "not served:"; cat ~/lab/lessons/serve.log; exit 1; }
( for g in kindling clankers depths minecraft; do ~/lab/lessons/walkpage.sh $g end-$g "phone right regular"; done ) &
( for g in scp finance hearthstone cats; do ~/lab/lessons/walkpage.sh $g end-$g "desk right regular"; done ) &
wait; echo all walked
