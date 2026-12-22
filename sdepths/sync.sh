#!/bin/bash
# sync.sh [NAME]   the worktree with depths compiled, on the worker in /tmp/sdepths/c-NAME (default: cur). Tools go along.
. /tmp/sdepths/lib.sh; n=${1:-cur}; T=$L/c-$n
$SSH $H "mkdir -p $T $L/out"
rsync -a --delete --exclude '*.so' --exclude __pycache__ --exclude .git -e "$SSH" ${SRC:-$HOME/wt/strong-depths}/{src,data,scripts,tests,docs,pytest.ini} $H:$T/
rsync -a -e "$SSH" $L/*.py $L/*.sh $H:$L/
$SSH $H "cd $T; find . -name '*.so' -delete; [ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy==2.5.0 setuptools; }
${PATCH:+python3 $L/$PATCH;} . /tmp/mypyc-venv/bin/activate; python scripts/compile_cores.py $L/o-$n depths 2>&1 | tail -4; deactivate; cp -r $L/o-$n/. $T/; find . -name '*.so' | wc -l"
