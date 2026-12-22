#!/bin/bash
# mcc.sh GAME [LINES]   the worktree with that game compiled, in /tmp/strong/c-GAME, and whether it plays. PATCH=script changes the copy first (lab only)
g=$1; T=/tmp/strong/c-$g; mkdir -p $T; rsync -a --delete --exclude '*.so' --exclude __pycache__ ~/wt/strong/src ~/wt/strong/data ~/wt/strong/scripts ~/wt/strong/tests $T/; find $T -name "*.so" -delete
cd $T; [ -n "$PATCH" ] && python3 $PATCH
(. /tmp/strong/venv/bin/activate; rm -rf /tmp/strong/out-$g; nice python scripts/compile_cores.py /tmp/strong/out-$g $g 2>&1 | grep -E "^src.*(rror)|^[A-Za-z]*Error|compile$|compiled$" | head -${2:-20}); [ -d /tmp/strong/out-$g ] && cp -r /tmp/strong/out-$g/. $T/
find . -name "*.so" | sort > .sos; . ~/venv/bin/activate
python - $g <<'P' 2>&1 | tail -12
import sys; sys.path.insert(0,'scripts'); import compile_cores as c; sys.argv=['x',sys.argv[1]]; exec(c.MATCH)
P
