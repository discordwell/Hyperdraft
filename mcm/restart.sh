#!/bin/bash
# restart the dev server (rules changed)
ssh -F $WORKERS worker4 "pkill -f 'mcm/dev.py 8311'"; sleep 1
cd ~/wt/minecraft && $LEAD/bin/far -k python /tmp/mcm/dev.py 8311 | tail -1
