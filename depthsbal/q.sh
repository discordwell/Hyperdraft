#!/bin/bash
# q.sh FILE   (there) each line of FILE is a set of duel.py arguments; run one after another, results to stdout
while read -r l; do [ -n "$l" ] && ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 /tmp/depthsbal/duel.py $l; done < $1
