#!/bin/bash
# next.sh NAME [K]   compile the worktree, then try it
cd ~/wt/minecraft; $LEAD/bin/far -w 2 -s /tmp/mcs bash -c "/tmp/mcs/snap.sh $1 | grep -i 'error'" >> /tmp/mcs/a3.log 2>&1; /tmp/mcs/try.sh $1 ${2:-2}
