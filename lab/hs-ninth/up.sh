#!/bin/bash
# up.sh: on machine 1, the laid-out scenes of scenes.py (8387), the page of this worktree as it is being changed (8388), and a phone or desk that stays open (8389, forwarded here)
S="-F $HOME/.ssh/$WORKERS"; h=worker1; cd ~/wt/mend2-hearthstone
$LEAD/bin/far -w 1 -s ~/lab/hs-ninth true
ssh $S $h "bash ~/lab/hs-ninth/there.sh"
pkill -f '[8]389:127.0.0.1:8389'; ssh $S -f -N -L 8389:127.0.0.1:8389 $h
