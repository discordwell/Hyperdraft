#!/bin/bash
# two.sh deck foe seed : whole matches at both sizes, on the worker, output to /tmp/d/two-<seed>.txt
cd ~/wt/draft; $LEAD/bin/far -s /tmp/d/play.mjs bash -c "node /tmp/d/play.mjs draft desk 8271 170 $3 $1 $2 & node /tmp/d/play.mjs draft phone 8271 170 $3 $1 $2 & wait" > /tmp/d/two-$3.txt 2>&1; echo done >> /tmp/d/two-$3.txt
