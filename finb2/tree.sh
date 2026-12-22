#!/bin/bash
# tree.sh : the worktree compiled, in /tmp/finb2/tree, with the finance tests run in it
. ~/venv/bin/activate; cd ~/wt/finance-balance; rm -rf /tmp/finb2/cc; PATH=/tmp/strong/venv/bin:$PATH python scripts/compile_cores.py /tmp/finb2/cc finance 2>&1 | grep -v "gcc\|^running\|^creating\|^copying\|^building" | tail -5
rsync -a --delete --exclude '*.so' src tests scripts /tmp/finb2/tree/; mkdir -p /tmp/finb2/tree/frontend; rsync -a --exclude art --exclude '*.webp' frontend/src /tmp/finb2/tree/frontend/; cp -r /tmp/finb2/cc/* /tmp/finb2/tree/; cd /tmp/finb2/tree
python scripts/compile_cores.py --try 2>&1 | grep -A9 -i "trace\|finance" | grep -v "^hearth\|^draft"; find . -name "*.so" | grep -c finance; HYPERDRAFT_STRICT=1 python -m pytest -q -n 4 tests/finance tests/table -k finance 2>&1 | tail -4
