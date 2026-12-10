#!/bin/sh
# Round 3's measures (docs/yard/delve/mechanic/synthesis.md, section 13.12), on the real module and not on sim.ts.
#
# To remake them:
#   1. copy the lane's yard/ to a scratch folder (no node_modules; link the lane's node_modules beside it, and copy each
#      packages/*/node_modules, which hold the workspace links);
#   2. from the copy's parent folder: patch -p0 < probe.patch   (switches in the course module: the game's code in the
#      lane is not changed by this round; T4 builds the rule from section 3 and 13.12, not from this patch);
#   3. put locked.ts, fm.ts, light.ts, trace.ts and row.ts in the copy's yard/probe/;
#   4. from the copy's yard/, with OUT a scratch folder:
#
# The strong player's whole runs (the balance read's tool; Hard, 200 seeds, two threads under the worker lock):
#   arm NAME TAKE [--set ...]
arm() {
  name=$1; take=$2; shift 2
  node probe/locked.ts 2 -- node notes/delve-balance/drive.ts --name "$name" --beam 60 --ore-share 3 --take "$take" \
    --forge drive,chisel,mattock,pick,wall,sledge,fold,dazzle,brace --runs "${RUNS:-200}" --from "${FROM:-0}" \
    --seeds "${SEEDS:-dev}" --workers 2 --out "$OUT/runs" "$@"
}
P=tuning.mech.course
PLAYER="--set $P.standCap=0.5 --set $P.driveLeaf=0"            # the player's mend (the read's finding 9), not a rule
RULE="--set $P.driveCounts=builtAll --set $P.drivePer=2 --set $P.lampFreeAll=true"   # what round 3 decided
# As built, then the rule; the bare starter, then a drafted card ("fold:1" takes one Raise the Fold when offered):
#   arm baseCap none $PLAYER;            arm b-fold fold:1 $PLAYER
#   arm r2l-bare none $PLAYER $RULE;     arm pk-fold fold:1 $PLAYER $RULE;   arm pk-brace brace:1 $PLAYER $RULE
#   SEEDS=confirm RUNS=500 arm ...       for the confirm pool
# The other candidates: driveCounts=edges (the read's change 1); driveCounts=builtAll alone (M a thing);
#   driveBase=2 (2M and M a thing); driveCounts=raisers; driveCounts=built (to its left); firstHandBy=[2,3,3];
#   firstWallFrom=1. The read's own player: leave PLAYER's standCap out (driveLeaf=0 stays: it switches off a leaf
#   term that was tried and dropped).
# The first minute (fork fell-turn's own runner and population):
#   node probe/locked.ts 1 -- node probe/fm.ts --difficulty hard --set $P.driveCounts=builtAll --set $P.drivePer=2 \
#     --set $P.lampFreeAll=true --set $P.driveLeaf=0
# The light below the meadow:   node probe/locked.ts 1 -- node probe/light.ts --set $P.lampFreeAll=true
# The newcomer's and the expert's Act 1:
#   node notes/delve-balance/players-run.ts --label L --out F --workers 2 --skill newcomer --runs 500 --hard \
#     --tuning mech.course.driveCounts=builtAll --tuning mech.course.drivePer=2
# The first fight, told:        node probe/trace.ts 1000290 --set ... (as the first minute's)
# A chosen row on it:           node probe/row.ts 1000290 "cairn@1,wall@2,drive@3" "swing@3,drive@4" --set ...
# Then: python3 notes/delve-balance/read-acts.py $OUT/runs BASE ARM...   and   python3 collect.py $OUT results-r3.json
