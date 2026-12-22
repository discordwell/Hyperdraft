#!/bin/bash
# On the machine: there.sh TAG command...   compiles this worktree's pokemon modules into /tmp/pksure/cc-TAG once for each state of src, then runs the command there
set -e
src=$PWD; tag=$1; shift; d=/tmp/pksure/cc-${tag#=}; mkdir -p $d /tmp/pksure/out
if [ "${tag#=}" = "$tag" ]; then   # =TAG: as it was compiled before, nothing sent into it
rsync -a --delete --exclude __pycache__ --exclude '*.so' $src/src $src/scripts $src/tests $d/ ; mkdir -p $d/data; rsync -a $src/data/ $d/data/ 2>/dev/null || true
cd $d
mods=$(python -c "import sys; sys.path.insert(0,'scripts'); from compile_cores import CORES; print(*CORES['pokemon'])")
sum=$(cat $mods | md5sum | cut -c1-12)
if [ "$(cat .sum 2>/dev/null)" != $sum ]; then
  rm -rf /tmp/pksure/ccout-$tag
  PATH=/tmp/mypyc-venv/bin:$PATH python scripts/compile_cores.py /tmp/pksure/ccout-$tag pokemon > cc.log 2>&1; tail -1 cc.log
  echo $sum > .sum
fi
rsync -a /tmp/pksure/ccout-$tag/ $d/
fi
cd $d; export PYTHONPATH=$d:/tmp/pksure
exec "$@"
