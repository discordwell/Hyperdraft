#!/bin/bash
# build.sh <tree>   Run in the worktree, on the rented machine. Lays the worktree's sources out in <tree>, with a count of the
# positions copied, and compiles the cores and their players there as the site has them.
set -e
T=$PWD; L=$1; here=$(dirname "$(realpath "$0")")
mkdir -p "$L" "$L.so"
rsync -a --delete --exclude __pycache__ --exclude '*.so' "$T/src" "$T/data" "$T/scripts" "$L/"
python "$here/counted.py" "$L"
[ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy==2.5.0 setuptools; }
cd "$L"
for g in hearthstone kindling minecraft; do PATH=/tmp/mypyc-venv/bin:$PATH python3 scripts/compile_cores.py "$L.so" $g > "$L.so/$g.said" 2>&1 || tail -5 "$L.so/$g.said"; done
rsync -a --include '*/' --include '*.so' --exclude '*' "$L.so/" "$L/"
find "$L" -name '*.so' | wc -l
