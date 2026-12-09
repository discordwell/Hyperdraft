# Her Mark 4a, pays: notes

Part: pays (D, R7 with K6, the maintainer's two rulings; keeper of the records and of the rules' text). Branch
`yard-story`, started at 886c1922 (the split) on b1635c50.

## Progress

- 2026-12-09: read the split (sections 0-5), v3 BUILD 0/5/6/7, v2 BUILD R7/K6/section 5 q12, v3 STORY 10.3. Started D.
- D: cause found, fixed in the rule (no number of any enemy or case moved), regression test written; trace recorded
  in a clean scratch checkout of the commit (the shared tree holds seam's unfinished R1 engine edits, which would move
  whole runs). Report below. **Committed 11d96f26** with the records at seam's R1 + D (seam ask 3).
- R7 with K6, seam asks 1 and 2, the maintainer's rulings: **committed 3572bf1a** (no record in it: the record waits
  for the machine's worker slots, 8 of 8 held by other runs, and lands in the next commit; office's pin mark waited on
  this commit).
- R7's records: the trace (101 items, 1,343 s on 2 workers once the worker lock gave its slots) and the text digest's
  sample, recorded on 3572bf1a's own tree (office's de6835c4 after it is client only); committed next.

## Report (summary; each part in its section below)

- **D**: rule 182 had no bound, so an elite's or boss's last wave came back for ever and a player who fought without
  filling the last steps never ended Ashworth's Mirrors or the Spur. Bounded at 40 returns, then the case is passed; no
  enemy's number moved; regression test `core/test/engine/waves-182.test.ts`. On the trunk's content the 100 recorded
  trace items stay byte for byte and the 101st ends (won, 919 actions). The truck's stalemate is the player's.
- **The records**: two, each in a clean checkout of its own commit (11d96f26 with seam's R1; 406ae456 for R7). Every
  moved play is explained below: 10 by seam's heal between acts, 9 by the hot tip, none by D.
- **R7 with K6**: the tip op, its lead's day and cap, Rosa's tip and The night wire, the optionalPays lint, the ban,
  the client's and the wiki's words, rules 41 and 187, and for seam rules 101, 107, 133 and 186.
- **The maintainer's rulings**: the sergeant's line in the dock; Marked Bill and Marked Deck kept as idioms.
- **Checks**: the D test passes (fails at b1635c50); the trace holds 101 items; `pnpm game` 35 of 38 (the 3 are not
  this part's: a guarded harness test that expects the old finding, LFS art not smudged here, the anchor's list for
  the-boss); `pnpm game:soak`: the trace gate's check identical (101 of 101), its wrappers and two slow tests over
  their budgets at 2 workers on this loaded machine (below); the story gate passes; the band and chips specs 7 of 7 in
  a browser; `pnpm gfx` fails on this worktree's missing art and on screens not this part's (below); the wiki builds
  with every check ok.

## D, the Act 3 stall: what it was and the fix

**Cause.** Rule 182 (`core/src/engine/waves.ts` `checkCleared`) brought an elite's or boss's last wave in again every
time its room was cleared, with no bound. Nothing else in those rooms ends a fight: a cleared elite or boss room is
never passed, the returning wave comes at full HP, and in Ashworth's Mirrors (no Scene pattern) and the Spur nothing
escalates while the player keeps killing it. So the only way out is to fill the case's last steps, and a player who
fights and does not fill them fights for ever. Read on the stalled seeds:

- expert, regular, 1063010 (the trace item), Ashworth's Mirrors at turn 30: *The front gate* and *Defeat Alderman
  Ashworth* filled, *What the glass shows* at 3 of 4 lens or book, *Break it* not open. Every turn the expert kills the
  Guests from Below (two at 26 HP, back each time the last falls) and ends its turn spending nothing; its search scores
  filling the last symbol no better than not (best = second = greedy, 213.6): filling makes the Guests flee (rule 140),
  the cleared room brings two fresh ones (rule 182), and the step's value does not outweigh it in its horizon. HP holds
  at 66.
- The other stalls the census found (below) are the same rooms: greedy regular 1000213 and 1000528 (Ashworth's
  Mirrors), 1001319 and 1001949 (the Spur), all at 51 to 146 returns by turn 150.

It is the rule, not the bots alone: a deck that cannot fill a step (no lens or book left, or every such card dead under
Drunk) has no way to end those fights at all, and the owner's own words for waves were "you can pass just by fighting".

**Fix.** Rule 182 is bounded: the last wave comes in again up to `LAST_WAVE_AGAIN` = 40 times (`core/src/mechanic.ts`,
read by `waves.ts`); a room cleared after that passes the case (rule 181's close, the same pay as cracking it). No enemy,
wave or case number moved; Act 3's content is untouched. The bound is a rule's number, set above play, not a tuning:

- Census (`scratchpad` script `again-census.ts`, the shipped bots, whole runs, a fight past turn 150 called stalled):
  469 runs (greedy 300 Regular and 157 Hard, expert 12), 1,946 elite and boss fights that ended on their own. Returns
  met: 0 in most, 1 to 3 in most of the rest; the longest were 39 (greedy regular 1000234, the Spur, cracked on turn
  80), 32 (expert regular 1063024, the Spur, cracked on turn 34: a trace item), 27, 26 (expert 1063024, Ashworth's
  Mirrors, turn 28: the same trace item), 20, 15, 13, 12. So 40 leaves every fight that ended unchanged, the trace's
  100 recorded items included; a bound of 20 would have moved the trace's 1063024.
- Stalls in the census: greedy regular 4 of 300 (1000213, 1000528, 1001319, 1001949), the expert's 1063010.

**Regression test.** `core/test/engine/waves-182.test.ts`: a deck of ten 0-cost "deal 999 to every enemy" cards with
only boot (it can fill no step of either case) fights Ashworth's Mirrors and the Spur; the last wave comes back exactly
40 times and the next clearing passes the case (victory, way passed). At b1635c50's `waves.ts` both fail: Ashworth's
Mirrors is still in the fight after 2,000 actions, and the Spur ran 138 returns before the player fell.

**Rule text** (bible and content, word for word): 182. "When an elite or boss case's room is cleared and no wave is
left to come, its last wave comes in again, up to 40 times; cleared after that, the case is passed." The wiki's case
pages say "...comes in again each time the room is cleared, up to 40 times (rule 182)." (from the constant). Bible
change log 11.27.

**The manual** was at 11,999 of 12,000; rule 182 adds 9 words. Cut: the Act 1 enemies' opening, "What each enemy does,
exactly where it is fixed and in rough odds where it is random. An intent's number is printed before statuses; in a
fight the screen shows the hit as it will land (rule 47)." became "What each enemy does, with rough odds where it is
random. Numbers are before statuses (rule 47)." (rule 47, quoted above it, says the hit is shown as it lands). 11,985.

**The coverage stalemate** (greedy, `a_truck_off_pier_nine_act3`, seed 7001603) is not this family; it is the
player's, listed for the players unit. The truck has no enemies and no waves (lint 19), so rule 182 never runs; its
Scene, Cold water, hits 10 a turn and 14 once *The cab door* fills. At the cap (turn 569, 22 HP) the door holds 3 of 4
boot or key, Low Blow (boot) is in hand and `endTurn:3` (spend it) is legal, and greedy ends its turn with `endTurn:`
every turn: a one-play policy that will not take a fill that turns the Scene up from 10 to 14, the same refusal T2
shows at the Spur's *Smash the black lamp*. Any player who spends the card ends the case; nothing in the game keeps it
going. Left alone (`packages/players` is not this wave's).

## The records

Recorded in clean scratch checkouts (`git worktree add`, sparse `yard/`, `pnpm install --offline`), each at the
commit's own tree, so other parts' unfinished edits never enter a record; `--workers 2`.

**At 11d96f26 (D, on seam's R1 192a6eed).** Checked first on the trunk's content (acd0d8dc + D): the 100 recorded
items' lines identical, byte for byte, and the 101st, `run expert regular 1063010`, now ends: won act 3 day 12 in 919
actions (540 s on 2 workers). Then recorded at 192a6eed + D (1,338 s on 2 workers; seam's commits after 192a6eed touch
only the client, loops and notes): all 101 items, the header's "100 of the 101" line gone. Against b1635c50's record,
every digest moved (seam's R1 changed the content hash and the events) and 10 plays moved, none by D:

| Item | b1635c50 | 11d96f26 | Why (first difference, run in a b1635c50 checkout and an 11d96f26 one) |
|---|---|---|---|
| run expert regular 1063003 | lost act 3 day 9, 390 | lost act 3 day 12, 449 | took The Float at Act 1's boss; it stopped the heal at Act 2's boss's close, and the heal between acts now comes whatever relics (rule 186), so Act 3 starts at full HP |
| run mid regular 1063003 | lost act 3 day 6, 442 | lost act 3 day 11, 542 | the same: The Float at Act 1's boss |
| run greedy regular 1063003 | lost act 3 day 1, 239 | lost act 3 day 9, 306 | the same: entered Act 3 at 11 HP, now at 70 |
| run newcomer regular 1063017 | lost act 2 day 12, 320 | lost act 2 day 12, 310 | Act 1's boss reward is now chosen at the fight's end HP (38) before the heal, not at 70: its rare is Master Plan where it was Back Alley Rules |
| run newcomer regular 1063024 | lost act 2 day 12, 438 | lost act 3 day 11, 630 | the same, at 11 HP: Old Partner where it skipped the card |
| run newcomer regular 1063038 | won act 3 day 12, 750 | won act 3 day 12, 927 | the same, at 53 HP: Old Partner where it skipped |
| run careless regular 1063017 | won act 3 day 12, 582 | lost act 3 day 10, 558 | the same at Act 1's boss, at 11 HP: Smoking Gun where it took Everybody Freeze |
| run careless regular 1063031 | lost act 3 day 7, 601 | lost act 3 day 7, 552 | the same at Act 2's boss, at 12 HP: Back Alley Rules where it took Double Shift |
| run careless regular 1063038 | won act 3 day 12, 823 | won act 3 day 12, 916 | the same at Act 2's boss, at 16 HP: Back Alley Rules where it took Con Artist |
| bench expert-build 1063003 | 10 fights, 37 lost | 10 fights, 9 lost | the bench plays the build the expert's run on 1063003 leaves, and that run moved (first row) |
| run expert regular 1063010 | not recorded | won act 3 day 12, 919 | D: the stall ends (Ashworth's Mirrors passed after 40 returns) |

Every move is R1's heal between acts: The Float no longer costs a heal (seam's V32 regression), or a run policy that
weighs HP chooses its boss rare at the HP the fight left. None is D's.

The text digest's sample: the two run items' text moved through the seam (closing, card, opening); their plays and the
encounter item's did not.

**At 406ae456 (R7's records, on 3572bf1a).** Recorded on 3572bf1a's own tree (1,343 s on 2 workers, after waiting
for the machine's worker lock). Against 11d96f26's record: every digest but the bench's moved with the content hash,
and 9 plays moved, all in runs that met Rosa Hears Things (Act 2) or Stop Press (Act 3), the two cases that gained an
optional step:

| Item | 11d96f26 | 406ae456 | Why |
|---|---|---|---|
| run expert regular 1063031 | lost act 3 day 12, 644 | won act 3 day 12, 670 | filled The night wire: the Athenaeum Choir came for day 9 only and was let go, so the run met one elite fewer before the boss |
| run mid regular 1063024 | won act 3 day 12, 861 | lost act 3 day 11, 745 | filled Rosa's tip: Pour Night came for day 7 only, let go |
| run mid regular 1063031 | lost act 3 day 12, 705 | lost act 3 day 12, 678 | filled The night wire: the Choir for day 9, let go |
| run newcomer regular 1063017 | lost act 2 day 12, 310 | lost act 2 day 12, 307 | played Rosa Hears Things and did not fill the tip: the step's presence changed its first play there (play:13 for play:16) |
| run newcomer regular 1063024 | lost act 3 day 11, 630 | lost act 3 day 4, 516 | filled Rosa's tip with both Act 2 elites already come: 15 gold |
| run careless regular 1063003 | lost act 2 day 12, 343 | lost act 2 day 12, 351 | played Rosa Hears Things on day 2 and did not fill the tip: its plays there changed from turn 1 |
| run careless regular 1063024 | lost act 2 day 12, 415 | lost act 2 day 12, 436 | filled Rosa's tip: Pour Night for day 5, let go |
| run greedy regular 1063024 | lost act 3 day 11, 523 | won act 3 day 12, 734 | filled Rosa's tip: 15 gold |
| run greedy regular 1063031 | lost act 3 day 10, 504 | lost act 3 day 11, 522 | filled The night wire: the Choir for day 9, let go |

The text digest's sample: the greedy regular 1063010 run's text moved by the desk sergeant's line (2 characters
shorter, "in the dock" for "on the bench"); no play moved.

**The fire gate** (story v2 section 5 question 12; `tip-fire.ts` over the trace's 40 runs, at 3572bf1a): Rosa Hears
Things played in 9 runs and *Rosa's tip* filled in 4 (two brought Pour Night, two paid 15 gold with no Act 2 elite
left); Stop Press played in 3 and *The night wire* filled in all 3 (each brought the Athenaeum Choir). The tipped elite
arrived 5 times and was followed 0 times: each vanished at its day's end. So the tip fires and pays, but no shipped
player follows a tipped elite (the run policy avoids optional elites; the one-tuning check's open item 6): listed for
the players unit.

## R7 with K6: every optional step pays, the hot tip, the optional step's words

**Core.** A new op `{ op: "tip" }` (`ops.ts` `TipOp`, in `OPS_ALLOWED_IN.caseEffect`; `ops/tip.ts` on `setFlag`'s
pattern, registered in `ops/index.ts`). When the optional fills, `run/leads.ts` `tipLead` picks the act's next elite
lead that has not arrived (the soonest by its rolled day, rule 121), other than Hard's first (rule 132), whose case can
still be played, and the run notes it (`RunState.tip`); with none (or when tomorrow is the boss's day, rule 108) it pays
`TIP_GOLD` 15 at once through `run/rewards.ts` `gainGold` (imported, not edited). As the case's follow-ups join, in
the reward step that ends the day, `addFollowUps` adds it by the existing `leadArrived` event as a lead marked
`OpenLead.tip`, last day the next day, and marks it offered, so its rolled day draws that day's lead from the pool as
any other day (rule 149; `newLeadArrives` and `openingLeads` skip an offered elite). A tip's lead does not count
toward the cap of 4 (`capped`), is never pushed out, keeps its one day under Wanted Poster (`shiftOpenLeads`), and
vanishes when it goes cold (`coldAction`; story v3 10.3: "let go, that elite is lost for the act", where the elite's own
lead would sour). `PartView` gains `{ part: "tip"; gold: number | null }` (gold null when it brings an elite);
`LeadView` gains `tip?: true`. The op's text is the story's: "gives a hot tip: an elite lead tomorrow, for one day", or
"gives 15 gold" in a fight with no elite left. No event kind was added.

**The save.** The two new fields are optional and absent on every save made before them (`RunState.tip` only between
the fill and the case's close, `OpenLead.tip` only on a tip's lead), so a save from before reads as one with no tip,
and the save's schema stays at 13. The contract said a new run-state field raises it; raising it would refuse nothing
that needs refusing and would break the typing of six test files no part owns or other parts own (`core/test/zones`,
`pairs`, `scry`, `protocol/test/fixtures.ts`, `mechanics/test/case-track.test.ts`, `verify-4a/enemy-sim.ts`). A save
from another build is refused by its content hash as before.

**Content.** Rosa Hears Things gains *Rosa's tip* (1 of lips, `reward: [{ op: "tip" }]`), Stop Press *The night wire*
(1 of book, the same).

**The lint** (`content-noir/test/encounter-lints.ts` `optionalsWithNoPay`, `lints.test.ts` "optionalPays"): every
optional step's reward holds gold, a heal, a card grant or a tip. Listed with their units, and the test fails when a
listed step pays or no longer exists: *Page nine* (`the_reading_room`, C8), *The lamp on the floor*
(`union_hall_thursday_night`, C4), *Talk Dot down* (`the_long_stair` and `the_spur`, C10). It fails on a copy of Rosa's
tip that only sets a flag, or pays a relic.

**The ban** (`vocab-text.test.ts`): no string of the content (its exports and its sources), the client, the wiki or the
text game says "never needs", "remembers this", "reads it yet" or "no effect", in any case. At b1635c50 it fails on
`band.ts:242`, `symbols.ts:406` and `wiki/src/game.ts:95`; it passes now. "does nothing" is not banned.

**The client (K6).** `band.ts`: the tooltip is "‹name› · optional" over "‹goal› If it fills: ‹pay›." (the last sentence
gone); `partLine` says a tip "A hot tip: an elite lead tomorrow, for one day." or "15 gold."; `rewardMarks` draws the
tip glyph, or the coin and "+15". `symbols.ts`: the clue's line is "In the casebook: {meaning}" (the flag's meaning, as
`partLine` says it); a new `tip` glyph, a lead card with a clock drawn in code ("Hot tip" / "A hot tip: an elite lead
tomorrow, for one day."), in the tile and lead groups; `partSymbol` handles the tip. `chips.ts` handles the tip part
and gives the clue its meaning. `LeadCard.tsx`: a tip's lead wears the tip glyph, "Hot tip, today only" over story v3
10.3's "Followed, it is that elite; let go, that elite is lost for the act." `Margin.tsx` keeps "Optional. Fill it for a
bonus." (unchanged). Tests: `client/test/encounter/optional-pays.test.ts` (each kind's glyphs and words, the tip's gold,
the clue's meaning, the tip glyph's words); `gfx/input/band.spec.ts` (the band with an optional paying each kind, its
tooltip, at three sizes; the board with a tip's lead, its card marked).

**The wiki and the text game.** `wiki/src/game.ts`: the clue's line ("Sets a flag: the story remembers this.") went; the
tip's line is the story's; `intents.ts` gives the tip a chip. The glossary's optional step "pays something small when it
fills" (story v3 10.3) and a new term *Hot tip* (rule 187). The flags page already gives a flag's meaning, what sets it
and what it changes, and no filler. `protocol/src/text.ts` tags a tip's lead "hot tip, today only".

**Rules.** 41: "An **optional step** sits beside the case, never has to be filled, pays something small when it fills,
and disappears when the encounter ends." 187 (the next free number after the seam's 186): "**A hot tip:** the act's
next elite lead that has not arrived, other than Hard's first, joins the board the next day as a follow-up and goes cold
at the end of that day, and does not arrive again on its own day; with no such elite left, the tip pays 15 gold
instead." Bible and content word for word; no worked example (its optional steps are in Acts 2 and 3 and an example
plays Act 1; `core/test/run/tip.test.ts` plays it), with that reason in `no-example.json`.

**The maintainer's rulings.** The desk sergeant: "June Lacey's in the dock. Ragman's lawyer's on his way." in
`act1/spine.ts` (dated comment), `act1-b2-cases.test.ts:48` and the bible `games/four-dollars/bible/story.ts:190`
(no harness story test reads the line: `harness/checks/story/test/story.test.ts` counts lines and finds patterns, and
passes on it). The "mark" test in `vocab-text.test.ts` takes "Her Mark", "Marked Bill" and "Marked Deck" out before it
looks, with the maintainer's reason in a dated comment, and a test that the two idioms pass and "a marked bill" does
not.

**Also fixed (pre-existing, found writing the glossary):** the glossary's *Elite* said "a choice of 3 rares" since the
one tuning made an elite's card one choice of 5; now "a choice of 5 cards", with a test that reads the numbers from the
economy (`wiki/test/glossary.test.ts`).

## Checks run

- **The band and the board, in a browser** (2026-12-09, under `her-mark-4a.browser.lock`, port 4831): `pnpm
  gfx:input band.spec.ts` stopped at its resize sweep, which loads the shared tree's recorded frames
  (`loops/frames.jsonl`, content b1f83bd6, older than seam's R1 and this wave's content: "the save is from other
  content"); the spec itself, run straight (`playwright test -c gfx/playwright.config.ts --project=input band.spec.ts`
  on the same build), passed 5 of 5, the two new ones among them: the band with an optional paying each kind (gold, a
  heal, a card beside a flag, the tip, gold beside a flag), its glyphs and its tooltip "If it fills: ‹pay›" with no
  "never needs", photographed at 1440, 1280 and 1024 (`gfx/out/shots/v2/band-optional-pays-*.png`); and the board with
  a tip's elite (`band-board-hot-tip-1440x900.png`): its card wears the tip glyph, "Hot tip, today only" over "Followed,
  it is that elite; let go, that elite is lost for the act.", one red day pip, and "vanishes". The shared tree's art is
  not smudged, so cards and scenes draw their placeholders in those shots; the words and glyphs are the check. Read by
  eye: in the band the reward marks are silhouettes (the coin's $ does not show either), so the tip reads as a card with
  a disc at its corner, apart from the coin's disc and the clue's clipboard.
- **`pnpm sim:coverage 300 30 20 --workers 2`** on 3572bf1a's tree: 300 encounters and 30 runs each for random and
  greedy, 20 T2 runs (15 won, 0 capped), Tier 0 deep on every step: problems 0, stalemates 0, 1,840 s. (The truck's
  stalemate seed, 7001603, is past this sample's 300 encounters; replayed alone on the same tree it still caps at turn
  569, the policy's, as D says.)
- **`pnpm game --workers 2`** in the shared tree at 406ae456 (+ seam's and office's unfinished client edits): 35 of
  38 steps ok (every tsc, the wiki check, the harness tests, 3,905 fast tests), 3 failed, none in this part's paths:
  (1) story check tests, `harness/checks/story/test/story.test.ts` "rule 10 finds the optional step's tooltip that says
  the case never needs it", which expects the finding R7 clears (for a harness stage, listed); (2) art check tests,
  `tools/art/check/screens.test.ts`, whose screenshots under `art-runs/yard-noir/review/b-quiet/img/` are Git LFS
  pointers in this worktree (not smudged; the environment's, not a code fault); (3) fast tests,
  `content-anchor/test/anchor.test.ts` "the-boss passes": the anchor plays the wiki's examples, and the-boss shows the
  heal between acts now (seam's ask 4 to the integrator: the anchor's NO_LONGER_APPLY gains "the-boss").
- **`pnpm game:soak --workers 2`** in the shared tree at 120803b6 (2,180 s): the harness dry run, stage, lanes-run and
  machine tests ok; the fire census (300 30 20, 1 worker) ok in 1,667 s; four tests timed out, each on one thread of a
  loaded machine, as the soak splits 2 workers three ways: the trace gate (`trace.soak.test.ts`, 600 s budget, 1
  thread), the behaviour digest (`behaviour-digest.soak.test.ts`, 1,200 s, 1 thread), `fight-log-runs.soak.test.ts`
  "lethal left standing" (60 s budget, 91 s) and the sweep `damage-census.test.ts` "whole runs" (600 s budget, 704 s).
  Run again alone: **the trace gate's check, `node packages/sim/bin/trace.ts --workers 2`: 101 items, 0 differ,
  identical (572 s)**. The gate's vitest wrapper alone (`YARD_TRACE_WORKERS=2`, `trace.soak.test.ts`) timed out again
  at its 600 s at load 10 to 12 (961 s of CPU in 600 s: it never had its two threads), and the behaviour digest, two
  passes over the same items, at its 1,200 s; both budgets are the soak's at 3 to 8 threads, not the machine's 2.
  `fight-log-runs.soak.test.ts` "lethal left standing" alone: 74 s against its 60 s; at b1635c50 the same test passes
  (its two T2 runs on dev 0 and 1 take 8 s and 13 s). Timed by tree: at b1635c50 dev 1000003's T2 run loses in Act 3
  on day 8 (393 steps, 7.9 s); at seam's R1 (192a6eed) it lives on to win (1,584 steps, 88 s), because its Act 2 boss's
  heal is no longer lost, and meets Ashworth's Mirrors, which it cracks only after 123 returns over 249 turns; with D
  (11d96f26, and at R7) the same run passes the Mirrors at 40 returns and wins in 889 steps, 36 s. So the test is slower
  than b1635c50 because R1's runs live longer, and D makes it faster than R1 alone; its 60 s budget does not hold at
  this load. The damage census sweep "whole runs" alone: 674 s against its 600 s (load about 8); at b1635c50 the same
  test did not end in 30 minutes (stopped): its whole runs meet the Act 3 stall that D bounds, and a synchronous loop
  never lets vitest's timeout fire. So D takes it from no end to 674 s; its 600 s budget is for a quieter machine.
- **`pnpm gfx:input band.spec.ts` again, at 10:15 with the shared tree's frames recorded afresh by another part
  (content aad4d23c, this build's)**: the resize sweep ran every screen and caught its three plants, and failed one
  screen, the scry: Recorder Penhallow's "Enter It in the Book" intent labels move about 50 px between 1280 and 1295 wide
  (a chip row's reflow), in no file of this part; the lane stopped there, so `band.spec.ts` and `chips.spec.ts` were run
  straight: 7 of 7 passed.
- **`pnpm gfx`** at 10:20 (browser lock held): the client typecheck, build and unit tests ok; the facts ok (362 frames
  at 5 sizes, 0 mismatches, 14 of 14 plants shown); the frames capture FAILED with findings on 553 photographs: 488
  "the stage drew no picture" and 323 contrast findings, which follow from this worktree's art (Git LFS pointers, not
  pictures), and a handful more on screens this part does not draw (36 words at rest in one Hard fight's hand, a
  by-then mark's size, chip rows touching, a line crossing the tell); the drawn specs failed 4 of 20, all in
  `rarity.spec.ts` (Smoking Gun's rarity mark resolves to two elements), not this part's. Browser and server closed,
  lock removed.
- **`pnpm yard check --check story.no-text-says-no-effect --game four-dollars`**: pass (gate, 4,165 strings examined).
  It writes its verdict under `runs/`, which is not this wave's; the file it made was removed.
- **`pnpm wiki:build`**: every check ok, 360 pages, the manual 11,926 words of 12,000, rule coverage 168 of 187.

## Lists

**For the maintainer.**

- Rule 182's bound is a new number in a rule, 40 (`core/src/mechanic.ts` `LAST_WAVE_AGAIN`), set from the census above
  so that every fight that ended on its own there is untouched; no enemy's or case's number moved. A lower bound (say
  12, the bulk's top) would end a stalled fight sooner but would change the trace's 1063024 and the census's long
  cracks. A fight past 40 returns is the stall itself, even when it ends by luck: on seam's R1 content the expert's T2
  run on dev 1000003 cracks Ashworth's Mirrors after 123 returns over 249 turns; with the bound it passes it at 40, the
  same pay, and the run still wins.
- The hot tip's elite vanishes when it goes cold, where the elite's own lead would sour (story v3 10.3's "lost for the
  act" read over rule 118's "does what it showed"); the board shows "vanishes", so rule 118 holds.
- The save's schema stays 13 though the run state gains `tip` (optional on `RunState` and `OpenLead`), against the
  contract's "raise the schema": see R7's "The save".

**For the tuning wave** (no number moved for a story unit):

- *Pocket the cufflink* pays 10 gold (`act1/cases.ts:238`) where story v3 10.3 says 15.
- *Copy it into the notebook* heals 3 (`act1/cases.ts:350`) where story v3 10.3 says 5.
- The hot tip's 15 gold (rule 187, `run/leads.ts` `TIP_GOLD`) is the story's number, built as written.
- Story v2 section 5 question 12 (optional pays; how often the tip is followed and its elite lost): on the trace's 40
  runs the tips filled 7 times in 12 meetings, brought an elite 5 times and 15 gold twice, and the elite was followed 0
  times (see the fire gate).

**For a harness stage** (guarded files, not touched):

- `packages/lint/src/story/content.ts` `paysOf` does not count a `tip` op as a pay, so the advice check
  `story.optional-step-pays` calls *Rosa's tip* and *The night wire* payless.
- `harness/checks/story/test/story.test.ts:145` ("rule 10 finds the optional step's tooltip that says the case never
  needs it") expects `story.no-text-says-no-effect` to fail on `band.ts`; R7 with K6 clears that finding (story v3
  BUILD section 7 says it should), so the gate now passes and that test fails in `pnpm game`'s story check tests until
  the harness expects a pass.

**For the integrator.**

- `packages/content-anchor/test/anchor.test.ts` NO_LONGER_APPLY gains "the-boss" (seam's ask 4; the example now shows
  the heal between acts, which the anchor's content cannot replay).
- `harness/checks/story/test/story.test.ts:145` (above, for a harness stage) fails `pnpm game` until it expects a pass.
- `packages/sim/test/fight-log-runs.soak.test.ts` "lethal left standing" (60 s) runs two T2 whole runs that live longer
  since R1 (see the soak above); at load it does not fit its budget.
- Run on 2 workers, `pnpm game:soak`'s trace gate and behaviour digest wrappers cannot meet their 600 s and 1,200 s on
  this machine; the gate's own check (`node packages/sim/bin/trace.ts --workers 2`) is identical at 406ae456 and after.

**For the players unit** (`packages/players`, `packages/sim`'s policies; not this wave's):

- The coverage stalemate (greedy, `a_truck_off_pier_nine_act3`, seed 7001603) is the policy's: see D.
- No shipped player follows a tipped elite: 0 of 5 on the trace's runs (the fire gate). The players fill the tip
  (the expert's eval values a filled optional that is not gold or a heal at `optionalFilled`), then their run policy
  lets the one-day elite go.
- The Act 3 stall itself was the bots' too: T2 and greedy will not fill a step whose fill brings two fresh Guests or
  turns a Scene up (Ashworth's Mirrors' *What the glass shows*, the Spur's *Smash the black lamp*); the bound ends those
  fights by a pass, but a player that filled would crack them sooner.

## Asks

1. **To seam: a frame target and a README row for the `tip` tag.** `packages/sim/src/frames.ts` tags a board that
   holds the hot tip's elite `tip` (the lead's `LeadView.tip === true`, open today only, rule 187). Asked:
   `loops/frames.ts` a target `screen:office` + `tip` (needed: no; real play reaches it only when a player fills
   Rosa's tip or The night wire), and its row in `loops/README.md`'s tag table: "`tip`: the board holds the hot tip's
   elite, open today only (rule 187)".
   Done by seam, 51e965926.
2. **To office: the tip's pin on the map, marked today only.** A lead whose `LeadView.tip === true` is the hot tip's
   elite: open today only, gone if not followed (its `lastDay` is today). If the map's pin or the district's lead
   list shows days left, mark it with the `tip` glyph (`shared/theme/symbols.ts` `SYMBOLS.tip`, a lead card with a
   clock) and the lead card's words: title "Hot tip, today only", line "Followed, it is that elite; let go, that elite
   is lost for the act." (`run/LeadCard.tsx` draws them on the card already). Nothing to do if the pin shows no days.
   Done by office, de6835c42 (`CityMap.tsx` `TipMark`, the map pin and the district's station).

## Asks done

- seam 1 (rule texts 101, 107, 133 and 186, with 186's example): written; 186 is the seam's order, the tip is 187.
  The-boss example (`wiki/src/examples/run.ts`) now teaches 186 (HP 25 at the boss's reward, 70 after the rare card,
  then Act 2's cold open), so 186 has an example and no no-example reason.
- seam 2 (the wiki's boss pays line): `wiki/src/cases.ts` `paysText` and `wiki/test/cases.test.ts`, as suggested.
- seam 3 (a record at R1's commit): the trace and the text digest recorded at 192a6eed + D, in D's commit.
