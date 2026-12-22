#!/bin/bash
# On a worker: there.sh TAG "ARGS1" "ARGS2" ...: compiles this worktree's pokemon modules into /tmp/pkme/cc-TAG once for each state of src, then runs reg.py for each ARGS in turn (NAME first), results /tmp/pkme/NAME.jsonl
set -e
src=$PWD; tag=$1; shift; d=/tmp/pkme/cc-${tag#=}; mkdir -p $d /tmp/pkme
if [ "${tag#=}" = "$tag" ]; then   # =TAG: as it was compiled before, nothing sent into it
[ -x /tmp/mypyc-venv/bin/mypyc ] || { python3 -m venv /tmp/mypyc-venv && /tmp/mypyc-venv/bin/pip -q install mypy==2.5.0 setuptools; }
rsync -a --delete --exclude __pycache__ --exclude '*.so' $src/src $src/scripts $d/ ; mkdir -p $d/data; rsync -a $src/data/ $d/data/ 2>/dev/null || true
cd $d
sum=$(cat src/engine/pokemon_core.py src/ai/pokemon/{value,policy,think,facts}.py | md5sum | cut -c1-12)
if [ "$(cat .sum 2>/dev/null)" != $sum ]; then
  PATH=/tmp/mypyc-venv/bin:$PATH python scripts/compile_cores.py /tmp/pkme/ccout-$tag pokemon > cc.log 2>&1; tail -1 cc.log
  echo $sum > .sum
fi
rsync -a /tmp/pkme/ccout-$tag/ $d/ 2>/dev/null || true
fi
cd $d
find . -name 'pokemon_core*.so' -o -name 'think*.so' | head -3
pids=
for a in "$@"; do set -- $a; n=$1; shift; echo "## $n: $*"; python /tmp/pkme/reg.py /tmp/pkme/$n.jsonl $*; done
