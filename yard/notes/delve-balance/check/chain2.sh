#!/bin/sh
# The check's second batch of shipped-player runs, on confirm[0..500) (check.md): the sim's players on Regular, the
# expert always taking one kind (the page's "never worth taking" list) on Hard, and the first-hand probe for the
# expert and the newcomer on Hard. Plain `pnpm sim:runs`. One run at a time, 2 threads.
# From yard/: sh notes/delve-balance/check/chain2.sh SCRATCH
S=$1; O=$S/sim/players; E=$S/sim/expert1
mkdir -p "$O" "$E"
T=$S/sim/chain2-times.txt
run() { out=$1; shift; t0=$(date +%s); node packages/sim/bin/sim-runs.ts --game delve --seeds confirm --runs 500 --workers 2 --out "$out.json" "$@" > "$out.txt" 2>/dev/null; echo "$(date +%H:%M:%S) $(( $(date +%s) - t0 )) s: $out" >> "$T"; }
for k in topple sledge muffle lamp mattock pick dazzle hone chisel burst; do run "$E/take-$k" --skill expert --hard --prefer "delve_$k"; done
run "$E/hand3-expert" --skill expert --hard --tuning mech.course.firstHand=3
run "$E/hand3-newcomer" --skill newcomer --hard --tuning mech.course.firstHand=3
run "$O/random-regular" --bot random
run "$O/careless-regular" --skill careless
run "$O/newcomer-regular" --skill newcomer
run "$O/greedy-regular" --skill greedy
run "$O/expert-regular" --skill expert
run "$O/mid-regular" --skill mid
run "$O/c3-regular" --bot c3
run "$O/p4-regular" --bot p4
echo done >> "$T"
