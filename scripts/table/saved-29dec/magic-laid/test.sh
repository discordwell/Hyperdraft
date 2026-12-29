#!/bin/bash
# test.sh 'COMMAND'   away, and here behind heavy.sh where that machine is not ready
out=$(~/coordinator/bin/away "[ -x ~/venv/bin/python ] && [ -d ~/tools/node_modules/playwright ] || { echo NOT READY; exit 9; }; $1" 2>&1)
if grep -q 'NOT READY\|activate: No such' <<< "$out"; then . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/wt/six; out="here"$'\n'$(scripts/table/lead/heavy.sh bash -c "$1" 2>&1); fi
echo "$out"
