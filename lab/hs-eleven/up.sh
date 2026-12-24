#!/bin/bash
# up.sh: on machine 1, the laid-out scenes of scenes.py (8377), the page of this worktree as it is being changed (8378), and a phone or desk that stays open (8379, forwarded here)
S="-F $HOME/.ssh/$WORKERS"; h=worker1; cd ~/wt/mend2-hearthstone
$LEAD/bin/far -w 1 -s ~/lab/hs-eleven true
ssh $S $h "bash ~/lab/hs-eleven/there.sh"
pkill -f '[8]379:127.0.0.1:8379'; ssh $S -f -N -L 8379:127.0.0.1:8379 $h
