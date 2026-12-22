#!/bin/bash
# js.sh desk|phone 'code' -> runs in the kept page; pictures come back to /tmp/m/shots
printf '%s' "$2" | curl -s -m 110 -X POST --data-binary @- "http://127.0.0.1:8264/?size=$1"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker4:/tmp/m/shots/ /tmp/m/shots/
