#!/usr/bin/env bash
# Harness unit IA: what the session runs on the live runs once IA (builders A and B) is merged to the trunk, so each run
# goes on under the new rules without losing a result (brief 5.47, LN384 to LN386). Run from the trunk's yard/ folder,
# one block at a time, reading what each command prints. Nothing here is run by a builder.
#
# The rules each run meets at its next gate:
# - A stage at work when a stage before it changes keeps its round: its result is read and its gate is read, and its
#   next round follows (LN384). No row says a result will not be read unless the owner names the stage "again".
# - A failure that does not hold the game (the registry's `holds`) gets one fix round, then is carried as a late note to
#   the stage that owns it, and the stage passes; only a holding failure goes up the ladder (LN385). A loop written
#   before IA that has run a round before its gate is read as past its first reading.
# - A step back the runner would take by itself over work already done is carried: a late note, an ask on the next
#   stop page with the `pnpm yard back` line that sends it, and the stage's row names it (LN384).
# - `pnpm yard play --game <id>` serves the newest playable copy whatever the trunk holds (LN386, builder B).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)/yard"

# ---- only-skating -------------------------------------------------------------------------------------------------
# At 2026-12-15T04:32:46.024Z T5 round 3's result asked to step back to T3 (a ride never risks a bail) and the runner
# took it: T3 opened round 3 (wf_d8e72c50-98b, since stopped by the session), T4, T5 and T7 were reopened, and T7
# round 1 (wf_5064ef57-6f1, still building in the graphics lane) was marked unread. Withdrawn: T3 back to round 2
# (done, passed), T4 to round 1 (done), T7 to round 1 running with wf_5064ef57-6f1 its own again, T5 at its round 3
# gate, the bound given back. The withdraw parks T3 in the gameplay lane (its round 3's work stays on its branch) and
# gives the lane back to T5, whose gate the next advance reads again in its lane: its measures were made for that tree,
# so they stand. Under the new rules T5's result's ask is carried (T7 has run): a late note at A1, the first Act 1 stage
# that changes rules, and an ask on stop 1's page. Its fights.every-fight-ends holds only on a fight that never ends or
# a soft lock, and round 3's verdict holds a soft lock: T5 opens a fix round for it (its ladder had spent no fix round),
# and what else still fails and does not hold (players.wins-through, the band content.counts-explained) is carried at
# once as late notes, since T5 is past its first reading. Once the soft lock is mended T5 passes.
pnpm yard withdraw --game only-skating --from T5 --why "LN384: the runner sends no game back by itself when that undoes work; the mechanic finding is carried to A1 and asked on the first stop's page" --dry
pnpm yard withdraw --game only-skating --from T5 --why "LN384: the runner sends no game back by itself when that undoes work; the mechanic finding is carried to A1 and asked on the first stop's page"
pnpm yard advance --game only-skating
# If the withdraw printed that T3 is not parked (a process of its stopped round left in the gameplay lane, or work
# outside its paths), stop that process by its id (it is this session's: the T3 round 3 workflow it launched), then run
# the two lines above again; the second does nothing but the lanes.
# When wf_5064ef57-6f1 returns, advance reads its result and its gate as for any round (nothing more to run).

# ---- beast ----------------------------------------------------------------------------------------------------------
# T5 round 9 is done (merged at regate5 with three checks carried, LN388 to LN390; the stage's row now keeps them).
# T7 round 10 (wf_6e148294-f21, following) is running: when it returns, advance reads its result and its gate. Its loop
# was written before IA and it has run nine rounds before, so it is past its first reading: what still fails and does
# not hold is carried (a screen gate to G2 or the first later stage whose gate reads it) and T7 passes; only
# page.credits-shown or page.every-card-renders failing holds it.
# The v0.5 the owner played (the tag beast-v0.5, commit dc11ed96e) is registered as a playable copy, built in a
# scratch checkout outside every lane, so `pnpm yard play --game beast` serves it. First stop the server this session
# started by hand from the worktree yard-beast-v05 (by its own pid): it may hold the play port. The line below builds
# the copy (an install and a build, minutes), serves it, and prints the address and `kill <pid>`, which stops it.
pnpm yard play --game beast --register beast-v0.5
# From then on, the owner or any session plays the newest playable copy (v0.5 until T7's end builds stop 1's copy) with
# `pnpm yard play --game beast`, once the server the line above started is stopped (both take the same port).
# The hand-built worktree can then go (refused for its untracked node_modules: remove that folder, then prune):
#   git worktree remove ../../yard-beast-v05
pnpm yard advance --game beast

# ---- last-train ---------------------------------------------------------------------------------------------------
# T5 round 2 (a fix round, wf_71c3bf77-f5c) and T7 round 1 (wf_14c63637-552) are running. Nothing to run but advance
# when each returns. At T5's gate: its loop has spent a fix round, so it is past its first reading; what still fails
# and does not hold is carried (its bands and advisories to A6 or F3, its gates to the first later stage that reads
# them) and T5 passes, unless fights.every-fight-ends fails on a fight that never ends or a soft lock. At T7's gate:
# its first reading, so a failure that does not hold opens one look-fix round, and at that round's gate it is carried.
pnpm yard advance --game last-train

# ---- delve -------------------------------------------------------------------------------------------------------------
# A3 round 1's gate waits on its measures job. At its gate: its first reading, so a failure that does not hold opens
# one critics-revision round (no second, no fresh drafts, no premise attack), and at that round's gate what still
# fails is carried (its bands and advisories to A6, its gates to the first later stage that reads them) and A3 passes.
# Only content.fire-census on a census crash, fights.every-fight-ends on a fight that never ends or a soft lock, or
# page.every-card-renders holds it.
pnpm yard advance --game delve
