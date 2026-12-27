#!/bin/bash
# go.sh OUT "node args"... : pictures on machine 1, in the background, output to /tmp/pk17-OUT.txt
o=$1; shift; cd ~/wt/pokemon; $LEAD/bin/far -w 1 -s ~/lab/pk17 -b ~/lab/pk17/pg/shots env FRESH=$FRESH bash ~/lab/pk17/pg/look.sh "$@" > /tmp/pk17-$o.txt 2>&1; echo done >> /tmp/pk17-$o.txt
