# each game's compiled files checked as compile_cores lays them out, with nothing left out of the report
cd ~/wt/check-frame; python3 -c "
import sys; sys.path.insert(0,'scripts')
from compile_cores import CORES
for g,ms in CORES.items(): print(g,*ms)" | while read -r g ms; do t=/tmp/finc/t/$g; mkdir -p $t; for m in $ms; do mkdir -p $t/$(dirname $m); cp $m $t/$m; d=$(dirname $m); while [ $d != . ]; do touch $t/$d/__init__.py; d=$(dirname $d); done; done; echo "$g $ms"; done | xargs -P 3 -L 1 sh -c 'g=$0; cd /tmp/finc/t/$g && /tmp/mypyc-venv/bin/mypy --ignore-missing-imports --strict-equality --cache-dir /tmp/finc/c-$g "$@" > /tmp/finc/$g.my 2>&1; echo "$g $(tail -1 /tmp/finc/$g.my)"'
