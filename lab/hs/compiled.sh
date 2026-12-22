#!/bin/bash
# the hearthstone tests on the compiled core, in a copy of the tree
[ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy setuptools; }; export PATH=$PATH:/tmp/mypyc-venv/bin
rm -rf /tmp/hs-compiled /tmp/hs-tree; python scripts/compile_cores.py /tmp/hs-compiled hearthstone 2>&1 | tail -5
mkdir -p /tmp/hs-tree; rsync -a --exclude node_modules --exclude /frontend --exclude /shots --exclude .git ./ /tmp/hs-tree/; rsync -a /tmp/hs-compiled/ /tmp/hs-tree/
cd /tmp/hs-tree; python -c "import src.engine.hearthstone_core as c; print(c.__file__)"; python -m pytest -q -n 4 tests/table/test_hearthstone.py tests/table/test_match.py -k hearthstone 2>&1 | tail -15
