#!/bin/bash
# runs.sh "<args of slow.mjs>" ...   two at a time
i=0; for r in "$@"; do eval "node ~/lab/mend2-clankers/step.mjs 8591 $r" & i=$((i+1)); [ $((i%2)) = 0 ] && wait; done; wait
