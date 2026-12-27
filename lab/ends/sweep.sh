#!/bin/bash
mkdir -p ~/lab/ends/sweep; mv ~/lab/ends/sweep/said.txt ~/lab/ends/sweep/said-1.txt 2>/dev/null; cd frontend
grep 'did not end' ~/lab/ends/sweep/said-1.txt | cut -d: -f1 | OUT=$HOME/lab/ends/sweep/said.txt BOARDS=$HOME/lab/ends/all EVERY=8 xargs -P 3 -I{} sh -c 'FILE={}.json timeout 300 npx vitest run src/table/Sweep.test.tsx > /tmp/sweep-{}.out 2>&1 || echo "{}: did not end" >> $OUT'
