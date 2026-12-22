#!/bin/bash
# two.sh deck foe seed [port]: whole matches at both sizes, on the worker, output to /tmp/m/two-<seed>.txt
cd ~/wt/mtg; $LEAD/bin/far -w 4 -s /tmp/m/play.mjs bash -c "node /tmp/m/play.mjs mtg desk ${4:-8262} 170 $3 $1 $2 & node /tmp/m/play.mjs mtg phone ${4:-8262} 170 $3 $1 $2 & wait" > /tmp/m/two-$3.txt 2>&1; echo done >> /tmp/m/two-$3.txt
