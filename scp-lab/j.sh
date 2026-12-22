#!/bin/bash
# j.sh NN 'commands' : a job for the tickets, run in ~/scp-lab/cc.  j.sh go N : N tickets
if [ "$1" = go ]; then cd ~/scp-lab; . ~/venv/bin/activate; for i in $(seq $2); do setsid nohup $LEAD/bin/slot python ticket.py >/dev/null 2>&1 & done; exit; fi
echo "cd ~/scp-lab/cc; $2" > ~/scp-lab/jobs/$1.sh
