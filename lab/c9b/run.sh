#!/bin/bash
touch /tmp/c9b-used; t=$SECONDS
if ! { [ -f /tmp/c9b-have ] && kill -0 $(cat /tmp/c9b-have) 2>/dev/null; }; then rm -f /tmp/c9b-have; { pgrep -f "[h]eavy bash ~/lab/c9b/hold.sh" || setsid nohup ~/bin/heavy bash ~/lab/c9b/hold.sh; } > /dev/null 2>&1 < /dev/null &
  until [ -f /tmp/c9b-have ]; do touch /tmp/c9b-used; sleep 0.5; done; fi
w=$((SECONDS - t)); [ $w -gt 3 ] && echo "(waited $w s for a place)"
curl -s -m 280 --data-binary @- http://127.0.0.1:8472/; touch /tmp/c9b-used
