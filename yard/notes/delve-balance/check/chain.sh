#!/bin/sh
# The check's simulations, one after another so that no more than 2 worker threads run at once (check.md).
# From yard/: sh notes/delve-balance/check/chain.sh SCRATCH [WAIT_PID]
S=$1; W=$2
if [ -n "$W" ]; then while kill -0 "$W" 2>/dev/null; do sleep 5; done; fi
T=$S/sim/chain-times.txt
t() { t0=$(date +%s); "$@"; echo "$(date +%H:%M:%S) $(( $(date +%s) - t0 )) s: $*" >> "$T"; }
mkdir -p "$S/sim/strong" "$S/sim/dark" "$S/sim/salt" "$S/sim/players" "$S/sim/expert1"
t node notes/delve-balance/check/dark.ts --from 0 --runs 2 --workers 1 --out "$S/sim/dark/test.jsonl" > "$S/sim/dark/test.txt" 2>&1
t node notes/delve-balance/check/salthand.ts --hand 3 --from-act 2 --from 0 --runs 2 --workers 1 --out "$S/sim/salt/test.jsonl" > "$S/sim/salt/test.txt" 2>&1
t sh notes/delve-balance/check/strong-arms.sh "$S/sim/strong" base ore1 drivelast hand3 regular norubble silent
t node notes/delve-balance/check/dark.ts --from 0 --runs 200 --workers 2 --out "$S/sim/dark/dark-200.jsonl" > "$S/sim/dark/dark-200.txt" 2>&1
t node notes/delve-balance/check/salthand.ts --hand 3 --from-act 2 --from 0 --runs 200 --workers 2 --out "$S/sim/salt/salt3.jsonl" > "$S/sim/salt/salt3.txt" 2>&1
t sh notes/delve-balance/check/strong-arms.sh "$S/sim/strong" s1-brace:1 s1-topple:1 s1-sledge:1 s1-muffle:1 s1-lamp:2 s1-mattock:2 s1-pick:3 s1-dazzle:1 s1-hone:1 s1-chisel:2 s1-burst:1 s1-drive:2 s1-swing:2 s1-wall:2 owner
echo done >> "$T"
