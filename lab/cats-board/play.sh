#!/bin/bash
# play.sh seed deck foe : whole matches through the page at both sizes
cd ~/wt/cats
$LEAD/bin/far bash -c "node ~/tools/play.mjs cats phone 8201 60 $1 & node ~/tools/play.mjs cats desk 8201 60 $1; wait" 2>&1
