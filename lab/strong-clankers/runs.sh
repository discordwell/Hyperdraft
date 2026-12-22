#!/bin/bash
# runs.sh "ARGS OF r1.sh" ...   one after the other on worker 1
for a in "$@"; do ~/lab/strong-clankers/r1.sh $a; done
