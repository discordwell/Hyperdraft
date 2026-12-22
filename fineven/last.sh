#!/bin/bash
cd /tmp/fineven
SNAP=e0 W=1 ./go.sh run @hard /tmp/fineven/out/c1.jsonl 700000 840 4 0 Old+Quick,Bull+Bear,Old+Vulture,Bear+Vulture > out/c1.txt 2>&1
SNAP=e0 W=1 ./go.sh run hard:tries=60 /tmp/fineven/out/a3.jsonl 800000 840 4 416 Bull+Quick,Bull+End,Bear+Old,Bear+Quick,Old+End,Vulture+Quick,Vulture+End,Quick+End > out/a3.txt 2>&1
