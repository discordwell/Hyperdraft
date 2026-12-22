#!/bin/bash
# cc.sh [DIR] : a copy of the worktree with the hot modules compiled (mypyc), at /tmp/pkmb/cc or DIR, for measuring only
d=${1:-/tmp/pkmb/cc}; mkdir -p $d/data; [ -e $d/mypy.ini ] || cp /tmp/pkmb/cc/mypy.ini $d/; cd $d; rsync -a --delete --exclude __pycache__ ~/wt/pokemon-balance/src ~/wt/pokemon-balance/scripts ./
sed -i "s/Mon.__new__(Mon)/Mon(\"\", 0)/; s/Seat.__new__(Seat)/Seat([])/; s/Game.__new__(Game)/Game({}, ([], []), 0)/" src/engine/pokemon_core.py; rm -rf build *.so
/tmp/pkmb/mv/bin/mypyc src/engine/pokemon_core.py src/ai/pokemon/value.py src/ai/pokemon/policy.py src/ai/pokemon/think.py src/ai/pokemon/facts.py > cc.log 2>&1 || grep "error" cc.log; ls *.so; rm -rf build
