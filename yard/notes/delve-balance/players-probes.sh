#!/bin/sh
# Probes beyond the shipped players, all on the expert's fight play over the same seeds (dev[0..N)), on Hard: what
# changes when the run layer's choices change. Not players the game ships; each says what the shipped ones miss.
# From yard/: sh notes/delve-balance/players-probes.sh OUT_DIR [N]
set -e
OUT=$1
N=${2:-500}
mkdir -p "$OUT"
run() { # label flags...
  label=$1; shift
  t0=$(date +%s)
  node notes/delve-balance/players-run.ts --label "$label" --out "$OUT/$label.json" --workers 2 --skill expert --runs "$N" --hard "$@" 2>/dev/null
  echo "$label $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"
}
# The forge: Drive Home first (the owner raised it in every run; the forge's own order never lists it).
run forge-drive --forge-first drive
# One card kind taken whenever a reward offers it, each kind alone.
for k in pick mattock sledge chisel drive brace swing grain prop wall lamp cairn hone topple dazzle pail muffle burst temper fold lightroom lode; do
  run "take-$k" --prefer "delve_$k"
done
# The owner's line: Set a Prop, the spikes, Swing Through and Drive Home taken; Drive Home and the spikes forged first.
run owner-line --prefer delve_prop --prefer delve_fold --prefer delve_temper --prefer delve_lode --prefer delve_lightroom --prefer delve_drive --prefer delve_swing --forge-first drive,mattock,fold,temper
# Why the expert digs no ore in the Salt (salt-probe.ts): ore dug made silent. A rule changed for the probe, not a proposal.
run ore-silent --tuning mech.noise.ore=0
echo done >> "$OUT/times.txt"
# probes3 (run by hand, 2026-12-10): Hard's rules one at a time, each with --content on the expert's Hard runs:
#   economy.hard.elites=0, economy.healAfterCase.hard=18, economy.hard.eliteBossHp=10000 (hardJunk=null is refused).
