#!/bin/bash
# up.sh: on machine 1, the laid-out scenes of scenes.py (8397), the page of this worktree as it is being changed (8398), and a phone or desk that stays open (8399, forwarded here)
S="-F $HOME/.ssh/$WORKERS"; h=worker1; cd ~/wt/mend2-hearthstone
$LEAD/bin/far -w 1 -s ~/lab/hs-eighth true
ssh $S $h "bash ~/lab/hs-eighth/there.sh"
pkill -f '[8]399:127.0.0.1:8399'; ssh $S -f -N -L 8399:127.0.0.1:8399 $h
