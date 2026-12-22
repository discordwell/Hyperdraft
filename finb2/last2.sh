#!/bin/bash
cd ~/wt/finance-balance; for p in Old_Money,Bear_Raid Bull_Run,Vulture_Fund; do $LEAD/bin/far -w 4 -s /tmp/finb2lab.py -s /tmp/finb2/snap/c20 -s /tmp/finb2/j env SNAP=c20 python /tmp/finb2lab.py table hard:tries=60 secs=230 only=$p seed=1900000 out=/tmp/h20c.jsonl; done
