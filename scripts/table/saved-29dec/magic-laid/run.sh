#!/bin/bash
# run.sh LOG 'scene...' ...   there.sh on a rented machine, or here behind heavy.sh where that one is not ready
log=$1; shift; q=$(printf '%q ' "$@"); ~/coordinator/bin/away "[ -x ~/venv/bin/python ] && [ -d ~/tools/node_modules/playwright ] || { echo NOT READY; exit 9; }; scripts/own/there.sh $q" > "$log" 2>&1
if grep -q 'NOT READY' "$log"; then . ~/venv/bin/activate; export PLAYWRIGHT_FROM=~/tools HYPERDRAFT_PICTURES=~/wt/six; echo "here" > "$log"; scripts/table/lead/heavy.sh scripts/own/there.sh "$@" >> "$log" 2>&1; fi
echo DONE >> "$log"
