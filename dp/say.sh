#!/bin/bash
# say.sh <port>  < js
cat > /tmp/dp/cmd.js; cd ~/wt/depths; $LEAD/bin/far -s /tmp/dp/cmd.js curl -s -m 110 --data-binary @/tmp/dp/cmd.js http://127.0.0.1:$1/ 2>&1
