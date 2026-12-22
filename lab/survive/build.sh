#!/bin/bash
# build.sh <dir>...   On a rented machine: compiles the cores of each tree into it and builds its page, as the image does.
[ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy==2.5.0 setuptools; }
for T in "$@"; do (
  cd $T; export PATH=/tmp/mypyc-venv/bin:$PATH
  for g in $(~/venv/bin/python -c "import sys; sys.path.insert(0,'scripts'); from compile_cores import CORES; print(*CORES)"); do python3 scripts/compile_cores.py $T $g 2>&1 | tail -1 & done; wait
  ~/venv/bin/python scripts/compile_cores.py --try 2>&1 | tail -8
  ln -sfn ~/Hyperdraft/frontend/node_modules frontend/node_modules; cd frontend; npx vite build 2>&1 | tail -1
) & done; wait
