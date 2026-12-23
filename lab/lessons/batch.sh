#!/bin/bash
cd ~/wt/evening-frame
$LEAD/bin/far-serve 1 8291 > ~/lab/lessons/serve.log 2>&1
$LEAD/bin/far -w 1 bash -c "for i in \$(seq 60); do curl -sf -o /dev/null http://127.0.0.1:8291/api/table || curl -s -o /dev/null http://127.0.0.1:8291/ && break; sleep 1; done; readlink /proc/\$(pgrep -f [p]ort.8291 | tail -1)/cwd" >> ~/lab/lessons/serve.log 2>&1
( ~/lab/lessons/walkpage.sh minecraft run14m "phone wrong regular" "desk skip hard"; ~/lab/lessons/walkpage.sh scp run14s "phone wrong regular" "desk skip hard" ) &
( ~/lab/lessons/walkpage.sh hearthstone run14h "phone right hard" "desk right regular" "desk wrong regular" "phone skip hard" ) &
( ~/lab/lessons/walkpage.sh finance run14f "phone wrong regular" "desk skip hard" "phone right hard" ) &
wait; echo all walked
