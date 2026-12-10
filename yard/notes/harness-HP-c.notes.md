# HP-C notes (progress log)

Unit: the stop page's balance read and the checks the next stages wait on. Branch yard-hp-c, cut from the trunk at
75c425f2b. Scratch: yard-hp-scratch/c/ (outside every checkout).

## 2026-12-10

- Read harness-HO.md, harness-HO-check.md, harness-HO-c.md, BRIEF 5.23 and 5.24 whole.
- Base: `pnpm yard ledger check` ok, 254 rows, 72 pending, 13 told meanwhile.
- Open asks to the harness on the trunk: beast T2-plan-settled, T6-scene-line, T6-video-bar (none of delve's are to
  the harness). Not this builder's items (HP-C owns the balance read, the stop page's speakers, the waiting checks).

## Item 1, the balance read: what was found, and the data shape

Found:
- The owner's five delve runs (big-fluffy checkout, `yard/playtests/runlogs`, untracked there) replay on this build:
  content bcb6d3d98d2a7de2, schema 1302, builds 2e351b61 and 3842eef2 (both in the repository).
- `yard owner-runs` reads a shell game's runs as one line each (result, actions); nothing reads where they ended, what
  he took, his damage, hidden intent or the reference on his seeds.
- The play server writes to `~/.yard/runlogs` by default (tools/play-server/serve.ts DEFAULT_LOGS); `humanRunFolders`
  does not list it, nor `playtests/runlogs` where the owner's delve runs are. The balance read reads both.
- Delve's damage: a Work's hits follow the course module's `fired` mech events, which carry no `about` (port.ts passes
  none) but say the card in their words ("Block 4: Pick fires 2 tiers up"). Probe on the five runs: Drive Home dealt
  63%, 23%, 45%, 45% and 60% of his damage (the last, the run with the strategy he worked out, BRIEF 5.24).
- Hidden intent: core `EnemyView.intentHidden`; run 5 ended 26 of 66 turns with a foe's move hidden.
- The reference (the ladder's reference rung; delve has no fitted policy, so `search` on the prior policy) played from
  each of his five starts: lost all five, three in Act 1, in under 200 ms each.

Data shape (harness/stop/balance.ts):

    RunRead     one run replayed: run id, file, when, build, difficulty, seed, result, where it ended (act, the
                fight, fights won), its fights (FightRead), its card offers (Pick), its choices between fights
                (Choice), its damage by source, and the reference's line on the same start
    FightRead   name, act, tier, won or lost, turns, health in and out, the first foe turn's loss, his turn ends
                with a foe's move hidden, the times he lifted one (and what was in play)
    Refused     a record this build cannot replay: its file, build and why, and what the record itself says (its
                result and length), never a guess
    BalanceRead the game, the runs, the refused, who the reference is, the departures from the targets
    Departure   a target (id, what, line) and his reading against it, with how many fights or runs it rests on

Set aside:
- The first game's runs (the chassis's reader, `yard owner-runs`): the balance read reads games the shell draws.
- What lifting a hidden intent costs: needs the game's own knowledge of its light; the read names what was in play.
- A per-card share that credits a scaler's feeders: the share is what each card's own hits dealt.

## Item 1 done (balance read), item 2 done (speakers)

- `pnpm yard balance --game delve --from <big-fluffy>/yard/playtests/runlogs` reads the five runs (37 s wall, 15 s CPU):
  run 1 lost in Act 1 at The Great Tor, run 2 in Act 2 at Watch on the Shelf, run 3 in Act 3 at Two Cage-Tenders, runs 4
  and 5 won. Drive Home 48% of all his damage, 63% in run 1 (60% in run 5). Moves hidden at 93 of 244 turn ends (38%),
  most in Two Cage-Tenders, The Heat-Hungry, The Kept Rooms (100%); 21 shown again by a step of his, 20 as a foe fell;
  Lampstone offered 20 times, never taken. The reference (search, prior policy) lost all five starts; he went further on
  three. Departures: first foe turn over a tenth in 26 of 65 fights; 51% clean ordinary fights (15 to 40%); one healthy
  ordinary fight lost; the reference 0 of 5 on Hard.
- Stop page: "Your play" after "Play"; "For the maintainer" folded shut at the end. B5.23-balance-read rebound to
  stop:Your play (yard note --bind from a scratch copy of runs/delve), its carry entry dropped (a stop part is not carried).
- Speakers: the first game's 34 "Someone" lines (HO counted 36 before its empty-line fix) now 0: 26 speakers, 15 by the
  game's words (line's own, scene's, game's name), 11 by where they first speak. Red before: speakers.test.ts failed
  with 34 Someone lines; green after.

## The trunk merged (delve T4 r3): the owner's runs are now of an older build

- After merging origin/yard-trunk (delve's pack renamed, content 84636afeef3892df), this tree refuses the five runs
  (content bcb6d3d98d2a7de2). The read now reads such a run on the build that wrote it: `run/on-build.ts copyBuild`
  (split out of runOnBuild) makes a scratch copy of the commit, and this tree's reading drives that build's own engine,
  pack, core, sim and ladder (`buildAt`). The five runs read on 2e351b61 and 3842eef2 in 23 s; the same reading as
  before the merge; the copies removed. A run whose commit is missing or built dirty is said so with what its record says.
- Tests: balance.test.ts "a run this build cannot replay" records on the committed head, reads it with another pack, and
  reads it on the head's copy; a made-up commit is refused with the record's words.

## Item 3: checks built and rows closed

- engine.promise-examples (L26; gate T4 A1 A3; plant engine.promise-unshown): delve pass (27 promises after the trunk's
  T4 r3), first game / stub / stub-map / beast blind (no plan). Its `needs` first said "promise 7": the brief suite's
  "restates no number" caught it; reworded.
- engine.text-from-data (L52; gate A1 A3; plant engine.card-text-authored): every game passes.
- L42 to the core's default (encounter.ts: a lost fight ends the run). Its carry entry dropped: intake's apply.test
  holds that only brief- or check-held rows are carried.
- Left: one line each in harness-HP-c.md, ordered by the next live stage (T4 L114 first).
- The trunk at 507ba8764 fails typecheck in games/delve/client (op "follow" removed by delve T4 r3): the delve graphics
  lane's; reported, not touched.

## Item 4

- The SKILL.md row for "He says he played" is in harness-HP-c.md for the checker (the file is not this unit's).

## Finish

- Finish suite (scratch/c/finish): typecheck 31 of 33 (delve's client, the trunk's); ledger ok; harness 371; brief 84 (after
  the needs fix); story 50 + 1 skipped; intake with stop 116; shell 309; dryrun 31 (599 s); text digest the same; pnpm game
  four-dollars ok 352 s, stub ok 366 s, stub-map ok 392 s; trace 101 items, 0 differ (736 s).
- Second trunk merge (d1fa4c423): carry.json conflict resolved (LN70 kept, B5.23 dropped); marks.test.ts failed on the
  trunk's LN70 (another reading on a real row), fixed to read every row's; harness 371, intake 116, brief 84 again.
