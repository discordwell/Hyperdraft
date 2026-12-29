#!/bin/bash
# after.sh   Quick Money against Bear Raid alone, Hard with 60 tries
cd "$(dirname "$0")/../../.."; PROCS=4 SECS=500 PAIRS='Quick+Bear' scripts/table/even/cand.sh p7h hard:tries=60 240 2700000 new
