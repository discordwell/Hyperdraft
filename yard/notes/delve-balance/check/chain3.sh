#!/bin/sh
# The check's third batch (check.md): two more forge orders for the strong player (is "Drive Home first" needed, or
# only "not last"?), and the stall count of the sim expert drafting the owner's picks (READ.md change 5's "5 of 500"),
# both on the confirm pool. One run at a time, 2 threads. From yard/: sh notes/delve-balance/check/chain3.sh SCRATCH
S=$1; T=$S/sim/chain3-times.txt
mkdir -p "$S/sim/strong" "$S/sim/stall"
t() { t0=$(date +%s); "$@"; echo "$(date +%H:%M:%S) $(( $(date +%s) - t0 )) s: $*" >> "$T"; }
run() { name=$1; shift; t node notes/delve-balance/drive.ts --name "$name" --seeds confirm --from 0 --beam 60 --workers 2 --runs 200 --ore-share 3 --take none --out "$S/sim/strong" "$@" > "$S/sim/strong/$name.txt" 2>&1; }
run chiselfirst --forge "chisel,drive,mattock,pick,wall"
run digfirst --forge "mattock,pick,drive,chisel,wall"
t node notes/delve-balance/players-run.ts --label owner-line --out "$S/sim/stall/owner-line.json" --workers 2 --seeds confirm --runs 500 --from 0 --skill expert --hard --prefer delve_prop --prefer delve_fold --prefer delve_temper --prefer delve_lode --prefer delve_lightroom --prefer delve_drive --prefer delve_swing --forge-first drive,mattock,fold,temper > "$S/sim/stall/owner-line.txt" 2>&1
echo done >> "$T"
