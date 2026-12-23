#!/bin/bash
# see.sh "<game> desk|phone [moves] [seed] [deck] [foe]"...   builds, serves on machine 3 and prints how the numbers went. AGAIN=1: what is there already.
cd ~/wt/evening-frame; export PATH=$LEAD/bin:$PATH; P=8890; w=${W:-3}
if [ -z "$AGAIN" ]; then far -w $w bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[p]ort $P( |\$)'; true"; far -w $w -k serve $P > /tmp/see-serve 2>&1; ssh -F $WORKERS worker$w "for i in \$(seq 90); do curl -sfm3 -o /dev/null http://127.0.0.1:$P/api/table/games && exit 0; sleep 1; done"; fi
for m in "$@"; do read -r g z c d e f <<< "$m"; echo "== $m"; far -w $w env FILM=$FILM SKIP=$SKIP LEAST=$LEAST ${BLOWS:+BLOWS=$BLOWS} LEVEL=${LEVEL:-regular} STILL=$STILL SLOW=$SLOW UNDO=$UNDO LAST=$LAST node ~/lab/foreseen/see.mjs $g ${z:-desk} $P ${c:-12} ${d:-7} $e $f 2>&1 | cut -c1-900; done
