#!/bin/bash
# queue.sh <file>: one film after another; a line is: ENV… | size | seed | name | steps
cd ~/lab/mc-polish; while IFS='|' read -r env size seed name steps; do steps=${steps//\~/|}; (export $env; timeout 1200 ./go.sh film $size $seed $name "$steps") > $name.log 2>&1 < /dev/null; EVERY=20 ./get.sh $name > /dev/null 2>&1 < /dev/null; echo "$name $(date -u +%H:%M)"; done < $1
