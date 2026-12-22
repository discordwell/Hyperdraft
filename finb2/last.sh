#!/bin/bash
cd ~/wt/finance-balance; $LEAD/bin/far -w 4 -s /tmp/finb2lab.py -s /tmp/finb2/snap/c20 -s /tmp/finb2/j env SNAP=c20 SKIP=Bull_Run+Bear_Raid,Bear_Raid+Vulture_Fund,Bear_Raid+Quick_Money,Vulture_Fund+Quick_Money python /tmp/finb2lab.py table hard:tries=60 secs=1620 cards seed=1500000 out=/tmp/h20.jsonl 2>&1 | cut -c1-1500
