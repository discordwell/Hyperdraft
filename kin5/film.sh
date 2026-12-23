#!/bin/bash
# film.sh <tag> scene...  builds, serves, films, brings the sheets back
cd ~/wt/mend2-kindling; t=$1; shift
$LEAD/bin/far -w 2 -s /tmp/kin5/web bash -c "cd frontend && npx vite build 2>&1 | grep -E 'error|built' ; bash /tmp/kin5/web/go.sh && cd .. && bash /tmp/kin5/web/scn.sh $t $*" 2>&1 | grep -v "PICTURES\|^\[\]\|word"
