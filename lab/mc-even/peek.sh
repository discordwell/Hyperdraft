#!/bin/bash
# peek.sh OUT...   what the running counts have so far (from here)
timeout 60 ssh -F $WORKERS worker1 "cd ~/lab/mc-even; for o in $*; do echo \$o; MCROOT=~/lab/mc-even/cc/base ~/venv/bin/python lab.py table \$o; done; uptime"
