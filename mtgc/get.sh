#!/bin/bash
# get.sh : fetch results (and logs) of both machines
for w in 1 2; do rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker$w:/tmp/mtgc/f worker$w:/tmp/mtgc/log /tmp/mtgc/ 2>/dev/null; done; wc -l /tmp/mtgc/f/*.jsonl | tail -30
