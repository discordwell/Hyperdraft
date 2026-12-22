#!/bin/bash
cd ~/lab/cats-sure
for p in 0 1 2; do (python count.py all.jsonl /tmp/call-$p.jsonl $p 3 8; python again.py all.jsonl /tmp/call-$p.jsonl /tmp/ag-$p.jsonl 0 1 10000 4 9; python again.py all.jsonl /tmp/call-$p.jsonl /tmp/ah-$p.jsonl 0 1 1000 4 9) & done; wait
cat /tmp/call-?.jsonl > call.jsonl; cat /tmp/ag-?.jsonl > ag.jsonl
