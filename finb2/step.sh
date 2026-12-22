#!/bin/bash
# step.sh SNAP FROMJ NEWJ [ALSO] : learn NEWJ from quick matches with SNAP (and the rows of ALSO), put it into SNAP and the worktree, then a table on Hard at 60 tries
cd /tmp/finb2; ./round.sh $1 $2 $3 ${RS:-150}
/tmp/db/np/bin/python fit.py $3 30,100,300,1000 /tmp/finb2d/$3.* $([ -n "$4" ] && ls /tmp/finb2d/$4.*) 2>&1 | tail -3
cp j/$3.json snap/$1/src/ai/finance/judge.json; cp j/$3.json ~/wt/finance-balance/src/ai/finance/judge.json
./duel.sh $1 table hard:tries=60 secs=${TS:-560} cards ${ONLY:+only=$ONLY} out=/tmp/h$1.jsonl > out/h$1.txt
