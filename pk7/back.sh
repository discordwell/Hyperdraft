#!/bin/bash
# starts my backend (8751) anew
pkill -f '[p]ort 8751'; sleep 1; cd ~/wt/mend2-pokemon; (setsid nohup $LEAD/bin/serve 8751 > /tmp/pk7/back.log 2>&1 < /dev/null &)
for i in $(seq 60); do curl -sfm2 -o /dev/null http://127.0.0.1:8751/api/table/games && break; sleep 1; done
