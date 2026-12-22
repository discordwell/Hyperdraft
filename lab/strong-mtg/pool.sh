#!/bin/bash
# pool.sh LOG "SEED MINE:FOE" ...   the pairings one after another, two matches (both seats) at a time
log=$1; shift
for p in "$@"; do set -- $p; ~/lab/strong-mtg/play.sh $1 $2 >> ~/lab/strong-mtg/$log 2>&1; done
