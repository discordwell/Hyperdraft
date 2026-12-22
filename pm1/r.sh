#!/bin/bash
# r.sh port file : runs js file in the daemon, brings shots back
cd ~/wt/play-minecraft-1; p=$1; shift
$LEAD/bin/far curl -sS --max-time 170 --data-binary @$1 http://127.0.0.1:$p/ 2>&1
