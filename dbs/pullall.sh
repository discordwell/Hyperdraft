#!/bin/bash
for x in "1 rh9a" "2 rh9b" "3 rh9w" "3 rh9o" "4 rh8c"; do set -- $x; scp -q -F $WORKERS worker$1:/tmp/db/out/$2.jsonl /tmp/db/out/$2.jsonl 2>/dev/null; done
cd ~/wt/draft-balance; . ~/venv/bin/activate; python /tmp/dbs/clean.py $(ls /tmp/db/out/rh9?.jsonl /tmp/db/out/rh8c.jsonl)
