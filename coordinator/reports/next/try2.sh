#!/bin/bash
# the light tools with something planted, in a copy of the tree
. ~/venv/bin/activate; export HANDS=/tmp/next-hands; T=/tmp/next-plant; L=$T/scripts/table/lead
[ -d $T ] || { git -C ~/wt/next worktree list > /dev/null; mkdir -p $T; cp -r ~/wt/next/{src,scripts,tests,Dockerfile} $T/; cp ~/wt/next/.git $T/.git; }
cd $T
echo "== heavy, not inside another"; for i in 1 2 3 4; do ( s=$(date +%s); env -u HEAVY_IN $L/heavy.sh bash -c "sleep 3; exit $i"; echo "$i ended with $? after $(( $(date +%s) - s )) s" ) & done; wait
echo "== HEAVY_LONG takes two at most"; for i in 1 2 3; do ( s=$(date +%s); env -u HEAVY_IN HEAVY_LONG=1 $L/heavy.sh sleep 2; echo "$i after $(( $(date +%s) - s )) s" ) & done; wait
echo "== names_gone, forty names taken away"; python - <<'PY'
import re
from pathlib import Path
p = Path('src/cards/kindling'); f = max(p.rglob('*.py'), key=lambda x: x.stat().st_size); t = f.read_text(); n = 0
def out(m):
    global n
    n += 1
    return '"zz%d"' % n if n <= 40 else m[0]
f.write_text(re.sub(r'"[A-Z][a-z]+ [A-Za-z ]+"', out, t)); print(f, n)
PY
time python $L/names_gone.py; echo "exit $?"
echo "== kinds, two faults planted"; cat >> src/engine/kindling_core.py <<'PY'


def _planted(n: int) -> tuple:
    got = ()
    for i in range(n):
        got += (i,)
    return _wants([1, 2])


def _wants(x: tuple[int, ...]) -> tuple:
    return x
PY
echo 'def _slots(x): return type(x).__slots__' >> src/table/keep.py
python $L/kinds.py; echo "exit $?"
