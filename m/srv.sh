#!/bin/bash
# sends the worktree and restarts the server on w4
cd ~/wt/mtg && $LEAD/bin/far -w 4 -s /tmp/m/laid.py true; ssh -F $HOME/.ssh/$WORKERS worker4 "bash /tmp/m/remote.sh serve" | head -1
