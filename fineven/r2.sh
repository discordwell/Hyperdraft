#!/bin/bash
cd /tmp/fineven
W=1 PATCH=/tmp/fineven/p/r2.py ./go.sh run hard:tries=60 /tmp/fineven/out/r2.jsonl 50000 600 4 322 Old+Vulture,Bear+Vulture,Bull+Vulture,Old+Quick,Bull+Bear,Old+Bear,Bull+Old > out/r2.txt 2>&1
W=1 PATCH=/tmp/fineven/p/r2b.py ./go.sh run hard:tries=60 /tmp/fineven/out/r2b.jsonl 60000 400 4 138 Old+Vulture,Bear+Vulture,Bull+Vulture > out/r2b.txt 2>&1
