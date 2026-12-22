#!/bin/bash
# build.sh TREE OUT   a copy of TREE with SCP compiled, at OUT
set -e
T=$(realpath $1); O=$2; mkdir -p $O
rsync -a --delete --exclude '*.so' $T/src $T/scripts $T/tests $T/data $T/docs $T/pytest.ini $T/Dockerfile $O/
cd $T; PATH=/tmp/mypyc-venv/bin:$PATH python3 scripts/compile_cores.py $O/compiled ${GAMES:-scp} 2>&1 | grep -v "note:" | grep -E "error|compiled|compile:" | cut -c1-300 | tail -40
cp -r $O/compiled/. $O/ && rm -r $O/compiled
ls $O/src/engine/*.so
