#!/bin/bash
# build.sh TREE OUT [plain]   a copy of TREE at OUT in which every copied position is counted (core.COPIES), its cores compiled as on the site.
set -e
D=$(dirname "$(realpath "$0")"); T=$(realpath "$1"); O=$2; mkdir -p "$O"
rsync -a --delete --exclude '*.so' --exclude __pycache__ "$T/src" "$T/scripts" "$T/data" "$T/tests" "$T/docs" "$T/pytest.ini" "$O/"
~/venv/bin/python "$D/count.py" "$O"
[ "$3" = plain ] && exit 0
cd "$O"; for g in ${GAMES:-scp clankers finance depths}; do
  PATH=/tmp/mypyc-venv/bin:$PATH python3 scripts/compile_cores.py "$O/compiled" $g 2>&1 | grep -v "note:" | grep -E "error|rror:|compile" | cut -c1-300 | tail -20
done
cp -r "$O/compiled/." "$O/"; ls "$O"/src/engine/*.so
