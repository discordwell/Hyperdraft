#!/bin/bash
# hard.sh NAME START SECONDS : the pairings on Hard, seven processes on each worker
for w in 1 2 3 4; do (/tmp/pkmb/c.sh $w pairs $1_$w --bot hard --seconds $3 --procs 7 --start $((w*1000+$2))) & done; wait
