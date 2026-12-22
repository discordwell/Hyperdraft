#!/bin/bash
ssh -F $HOME/.ssh/$WORKERS worker4 "cd ~/lab/strong-yugioh; for f in $*; do echo == \$f; tail -n 4 \$f; done; uptime"
