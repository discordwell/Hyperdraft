#!/bin/bash
# run.sh desk|phone '<lay json>' '[/moves/...]' : lays a match, plays the moves, brings the end page or the log (e1, e2)
cd /tmp/m; ID=$(./lay.sh "$2"); sed -e "s#ID#$ID#g" end.js > e.js; python3 - "$3" <<'P'
import sys; s=open('/tmp/m/e.js').read().replace('MOVES',sys.argv[1]); open('/tmp/m/e.js','w').write(s)
P
printf '%s' "$(cat e.js)" | ./r $1
