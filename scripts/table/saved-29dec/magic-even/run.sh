#!/bin/bash
# run.sh ARGS OF even.py   Lays a copy of this tree's rules with the compiled part into a folder of its own, and plays there.
set -eu
top=$(cd "$(dirname "$0")/../.." && pwd); cd "$top"
what=$(cat src/ai/mtg/*.py src/engine/*.py src/decks/*.py src/cards/*.py | sha256sum | cut -c1-12); lab=$HOME/hands/lab-mtg-$what
exec 8> "$HOME/hands/lab-mtg.lock"; flock 8
if [ ! -e "$lab/ready" ]; then
  mkdir -p "$lab"; cp -r src data scripts Dockerfile "$lab/" 2>/dev/null || true
  tools=$(python -c "import sys; sys.path.insert(0, 'scripts/table/lead'); import cores; print(cores.tools())")
  PATH=$tools:$PATH python scripts/compile_cores.py "$lab" mtg > "$lab/cores.said" 2>&1 || { tail -20 "$lab/cores.said"; exit 1; }
  ls "$lab"/src/ai/mtg/combat*.so > /dev/null; touch "$lab/ready"
fi
flock -u 8
export LAB=$lab PYTHONHASHSEED=0 OPENBLAS_NUM_THREADS=1
exec python -u scripts/own/even.py "$@"
