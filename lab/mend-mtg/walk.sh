#!/bin/bash
mkdir -p /tmp/mend-mtg-walk; for i in 0 1 2 3; do python ~/lab/mend-mtg/walk.py $i 4 $1 > /tmp/mend-mtg-walk/$i 2>&1 & done; wait
