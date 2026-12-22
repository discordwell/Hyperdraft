#!/bin/bash
cd /tmp/fineven
W=1 ./go.sh run hard:tries=60 /tmp/fineven/out/a2w.jsonl 20000 900 4 330 Bull+Bear,Bull+Old,Bull+Vulture,Bear+Vulture,Old+Vulture,Old+Quick > out/a2w.txt 2>&1
W=1 ./go.sh run hard:tries=60 /tmp/fineven/out/a2r.jsonl 30000 1000 4 450 Bull+Quick,Bull+End,Bear+Old,Bear+Quick,Bear+End,Old+End,Vulture+Quick,Vulture+End,Quick+End > out/a2r.txt 2>&1
