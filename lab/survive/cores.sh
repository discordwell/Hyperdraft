#!/bin/bash
# On worker 1: compiles this worktree's cores into /tmp/survive-cores (as hosted-tests does), to be fetched.
set -e
B=/tmp/survive-cores; rm -rf $B; mkdir -p $B/compiled
awk '/^FROM .* AS cores/{on=1;next} /^FROM/{on=0} on&&/^COPY/{print}' Dockerfile > $B/list
while read -r _ line; do set -- $line; to=${@: -1}; for f in "${@:1:$#-1}"; do mkdir -p $B/$to; if [ -d $f ]; then cp -r $f/. $B/$to/; else cp $f $B/$to; fi; done; done < $B/list
cd $B
for g in ${GAMES:-$(cd scripts && ~/venv/bin/python -c "from compile_cores import CORES; print(*CORES)")}; do PATH=/tmp/mypyc-venv/bin:$PATH python3 scripts/compile_cores.py $B/compiled $g > $B/$g.said 2>&1 & done; wait
tail -qn 1 $B/*.said
