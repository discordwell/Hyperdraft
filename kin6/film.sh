#!/bin/bash
# film.sh <tag> scene...  (BUILD=0: what is built already)
cd ~/wt/mend2-kindling; t=$1; shift
b="cd frontend && npx vite build 2>&1 | grep -E 'error|built' ; cd .."; [ "$BUILD" = 0 ] && b=true
$LEAD/bin/far -w 2 -s /tmp/kin6/web bash -c "$b; bash /tmp/kin6/web/go.sh && K=${K:-5} bash /tmp/kin6/web/scn.sh $t $*" 2>&1 | grep -v "PICTURES\|^\[\]\|word"
