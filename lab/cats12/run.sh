#!/bin/bash
cd ~/lab/cats12; for i in 0 1 2 3; do python lead.py $((1000 + i * 100)) ${1:-12} lead-$i.jsonl > lead-$i.log 2>&1 & done; wait; tail -n1 lead-?.log
