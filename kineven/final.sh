#!/bin/bash
# the rows that count for the final lists: every match of m1, and of j1 and k3 those without the thieves (their lists are the same)
cd /tmp/kineven; { cat out/m1a.jsonl; [ -f out/m1b.jsonl ] && cat out/m1b.jsonl; grep -hv '"thieves"' out/j1h.jsonl out/k3a.jsonl; } > out/final.jsonl
