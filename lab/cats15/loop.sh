#!/bin/bash
# loop.sh <machine> <from> <to>: pieces of the duel one after another, until there is a file duel/stop
cd ~/wt/cats; for k in $(seq $2 $3); do [ -e ~/lab/cats15/duel/stop ] && break; $LEAD/bin/far -w $1 -b ~/lab/cats15/duel nice -n 10 bash ~/lab/cats15/duel.sh $((k*1000)) 570 ~/lab/cats15/duel/m; done
