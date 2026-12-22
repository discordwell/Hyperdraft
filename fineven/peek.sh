#!/bin/bash
# peek.sh NAME: the rows a running cloud has so far
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker1:/tmp/fineven/out/$1.jsonl /tmp/fineven/out/$1.now.jsonl; wc -l /tmp/fineven/out/$1.now.jsonl
