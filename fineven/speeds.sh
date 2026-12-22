#!/bin/bash
cd /tmp/fineven
i=0; for l in hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6 hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500 hard:tries=30 hard:tries=24,nodes=250,worlds=2,lines=6,sure=2000 hard:tries=60; do i=$((i+1)); ./cloud.sh sp$i --plain --n 60 --seed 5000 --level $l; done
