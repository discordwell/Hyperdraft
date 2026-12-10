#!/bin/sh
# The check's replication of the strong player's arms (READ.md sections 1, 3, 4) on seeds no reader used: the CONFIRM
# pool, confirm[0..200) (the readers used dev[0..200)). Same player and policy as the page states (drive.ts: T2 at
# beam 60, ore priced 3 times, the forge raising Drive Home first, no card taken), one process at a time, 2 threads.
# From yard/: sh notes/delve-balance/check/strong-arms.sh OUT_DIR [ARM...]   (no ARM: all of them, in order)
OUT=$1; shift
mkdir -p "$OUT"
DF="drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace"
run() { name=$1; shift; t0=$(date +%s); node notes/delve-balance/drive.ts --name "$name" --seeds confirm --from 0 --beam 60 --workers 2 --out "$OUT" "$@" > "$OUT/$name.txt" 2>&1; echo "$name $(( $(date +%s) - t0 )) s" >> "$OUT/times.txt"; }
arm() {
  case $1 in
    base) run base --runs 200 --ore-share 3 --take none --forge "$DF" ;;
    ore1) run ore1 --runs 200 --ore-share 1 --take none --forge "$DF" ;;
    hand3) run hand3 --runs 200 --ore-share 3 --take none --forge "$DF" --set tuning.mech.course.firstHand=3 ;;
    regular) run regular --runs 200 --ore-share 3 --take none --forge "$DF" --regular ;;
    norubble) run norubble --runs 200 --ore-share 3 --take none --forge "$DF" --no-rubble ;;
    drivelast) run drivelast --runs 200 --ore-share 3 --take none --forge "wall,mattock,pick,chisel,drive" ;;
    silent) run silent --runs 200 --ore-share 3 --take none --forge "$DF" --set tuning.mech.noise.ore=0 ;;
    owner) run owner --runs 100 --ore-share 3 --take "fold:1,pail:1,lode:1,prop:3,temper:1,grain:2,lightroom:1,wall:2,swing:2" --forge "$DF" ;;
    s1-*) kc=${1#s1-}; run "s1-${kc%%:*}" --runs 200 --ore-share 3 --take "$kc" --forge "$DF" ;;
  esac
}
if [ $# -eq 0 ]; then
  set -- base ore1 drivelast hand3 regular norubble silent s1-brace:1 s1-topple:1 s1-sledge:1 s1-muffle:1 s1-lamp:2 s1-mattock:2 s1-pick:3 s1-dazzle:1 s1-hone:1 s1-chisel:2 s1-burst:1 s1-drive:2 s1-swing:2 s1-wall:2 owner
fi
for a in "$@"; do arm "$a"; done
echo done >> "$OUT/times.txt"
