#!/bin/bash
# peek.sh NAME..   fetch the rows of runs that still go on
for n in "$@"; do ssh -F $WORKERS worker2 "cat ~/lab/nine-even/out/$n.jsonl" > ~/lab/nine-even/out/$n.part.jsonl; done
