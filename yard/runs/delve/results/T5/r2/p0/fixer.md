# T5 r2 p0: fixer

Stage T5 (probes) of `delve`, round 2. LN27 gave this round one piece of work, the Fell's first minute, and one line of
words, a lead's text. Both are done: fork fell-turn's two lines now hold on the real module. I also fixed the round's
lookers' findings that are this lane's and cheap at their cause, and left the rest open with where each belongs.

All work is in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted, on `b53f57e11`. Paths below are from its
`yard/` folder unless they start with `docs/`.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All nine forks in `games/delve/bible/forks.json` keep T4's `measure`
  and `direction`; I changed neither. The runner now counts fell-turn's (b) as its measure words it: a Lampstone
  beside the course is not "standing on the course" (looker-rules F1; `players/record.ts` `courseFacts`). I added this
  round's numbers to the `settled` notes of fell-turn, fell-light and seam-pay.
- **At most two forks stay open.** One is open: `spike-bill`, as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`). `test/variants.test.ts` holds it. No closed fork's pick moved past the
  job's interval (below).

## The Fell's first minute (LN27 (1))

Fork fell-turn's own population and runner (`players/forks.ts`, arm as decided): the Fell's 7 fights x the bare
starter and the Fell's four decks x 20 dev seeds, the reference player, under the worker lock.

| | (a) order beats a random order by 5 | (b) a budget turn could stand in | Fights won | Health lost a fight |
|---|---|---|---|---|
| Plan's line | at least 44.8% | under 8% | | |
| Before (`b53f57e11`) | 17.9% | 22.9% (17.5% the old count) | 97.9% | 15.7 |
| **After** | **46.8%** | **3.4%** | 100.0% | 8.2 |
| Fight 1, the bare starter, before | 17.1% | 9.1% | 100% | 1.9 |
| **Fight 1, the bare starter, after** | **65.9%** | **0.0%** | 100% | 2.1 |

**What changed.**

- **The starter.** A Cairn and Drive Home take the two Braces' places: two Picks, a Mattock, a Chisel, a Swing
  Through, a Read the Grain, a Cairn, a Drive Home, a Drystone Wall and a Lampstone (`mechanics/course/kinds.ts`).
  - *Cairn*: stands; every card to its right gains a tier, at every Work. Where it stands decides the fight.
  - *Drive Home*: hit M, and M more for each fire before it this Work (a new op, `follow`). It reads what lies to its
    left. It wants the last block, which is also the seam's face.
- **The first foes.** A Starving Wolf struck by a card while no wall stands on the course snaps back 6 at once, a hit
  through Wren's Guard (`CourseFoeData.snaps`, rule `course.snaps`). A wall laid to the left of the hits turns every
  snap. A foe the hit fells, or turns to stone, does not snap. Wolves are fight 1's and fight 5's foes and the Fell's
  arrivals.
- **The leaf's worth of a thing that stands now reads where it stands.** `value.ts` priced "the next card" and "every
  card to the right" by an average place, so a Hone on the last block was worth as much as one with a block after it.
  This changed no number of the old starter's population. Without it the reference player seldom builds the Cairn,
  and fight 1's test fails.

**For T7's slice (LN31 (3)).** The encounter where the row's order decides the turn is fight 1, Wolves at the Fold:
two Starving Wolves, the front one lit, the one behind in the dark, each snapping 6. The starter's first hand holds
two of the Cairn, the wall and the Lampstone, and four of the other seven cards. The order the fight asks for: the
Cairn leftmost, the wall before the hits, the Lampstone before the killing blow, and Drive Home last, against the
face's dig.

**The drafts (L11).** Each was measured on the same population, with the wolves snapping 6 unless said. Drafts 1 to 4
were measured before the leaf read the thing's place; that change moves no number of a starter without a Cairn or
Hone.

| Draft | In the Braces' places | (a) | (b) | Won | Health lost |
|---|---|---|---|---|---|
| 1, walls (no new card) | a second wall, one Brace kept | 18.8% | 8.2% | 99.0% | 11.5 |
| 2, drive | Drive Home, one Brace kept | 34.3% | 24.0% | 100% | 11.1 |
| 3, haft (reads its block) | Long Haft: M for each block from Wren's feet | 32.9% | 26.8% | 99.9% | 11.2 |
| 4, drive and walls | Drive Home and a second wall | 34.1% | 11.4% | 100% | 7.6 |
| 5, cairn | a Cairn, one Brace kept | 26.8% | 1.9% | 99.4% | 11.6 |
| 6, cairn and haft | a Cairn and Long Haft | 44.9% | 4.4% | 100% | 8.5 |
| **7, cairn and drive (taken)** | a Cairn and Drive Home | **46.8%** | **3.4%** | 100% | 8.2 |
| 8, cairn, drive, a Brace | a Cairn and Drive Home for a Brace and a Pick | 41.8% | 3.5% | 100% | 5.6 |

Draft 7's wolves, by snap: none 45.0% and 4.8% (fight 1: 50.8% and 11.3%); 4, 46.2% and 3.1%; 6, 46.8% and 3.4%
(fight 1: 61.2% and 2.5%); 8, 46.9% and 3.2%.

The old cards, stronger, reached about 30% at most. These were tried: a second Swing Through, 18.9%; a Hone, 19.3%; a
second Read the Grain, 19.2%; Read the Grain at two tiers, Chisel at two and Swing Through firing three times
together, 31.5%. At slate a tier is 3 damage, under the comparator's 5 of Wren's health. A gap shows only where order
decides a kill, or where a card's size grows with its place. That is why the new cards are what moved (a).

**The cost, and how robust the lines are.** The Fell is easier for the reference player: 8.2 health a fight where it
was 15.7. Some first fights are won on turn 1. I did not re-size the Fell's later foes: LN27 limits the change to the
starter and the first foes, and O4 is A3's. A probe that is not shipped multiplied every Fell foe's health and hits.
At 1.5 times health and 1.3 times hits: 46.5% and 2.1%, 97.0% won, 20.9 health a fight. At 1.8 and 1.4: 46.6% and
1.3%, 89.3% won, 29.1 health. So the lines hold when A3 brings the cost back.

**The closed forks, read again.** Every arm of every fork was played on 20 dev seeds, before (the old starter, no
snap) and after. No closed pick moved past the job's interval (about 7 points). Some numbers moved:

- fell-turn: as decided (flat-wall-leaves) 46.8% and 3.4%. Every arm reads (b) under 8%. fell-five-blocks reads
  48.9% and 2.8%, 2.1 points over: inside the interval, so the pick stands. flat-wall-keeps reads 40.7%.
- fell-light: no arm meets its direction, before or after. Against a Brace in its slot the light costs 2.05 health
  before and 3.71 after; the new starter has no Brace of its own. lamp-free stays ahead of lamp-keeps-its-block on
  both controls. This predates my change: A2's (LN29 (2)).
- spike-bill (open): the Pick deck now clears 100% of Fell acts, where it cleared 5%. No arm meets the direction. A2
  settles it on the run in order (LN29 (3)).
- walls: guard-first 45.4% of turns with a wall standing, walls-first 39.7%. Mason fights 5.04 turns against 5.15. The
  pick stands.
- seam-pay: as decided, fights with no dig rose from 39.8% to 53.1% (pays-whole 61.1%). As decided is still nearer the
  middle on every share.
- draw: on four blocks the blocks bind in 67.3% of turns as decided, 56.2% at a fixed five. The pick stands.
- dig-price: every policy now clears 100% of Fell acts; the best takes 33.4% of the Fell's ore. The Salt and the Hall
  are unchanged. The pick stands.
- won-fight: digs on the winning turn 5.25% to 7.04%. course-length: unchanged (the Salt and the Hall only).

The scratch probes are in this session's scratchpad (`probe/fell.ts`, `probe/forks-all.ts`) with their outputs. They
call the runner's own functions; only the starter, the snap and the Fell's sizes were set by them.

## A lead's text (LN27 (2))

A lead's text names its foes, with counts and any written wave: "Wolves at the Fold: Starving Wolf x2", "Salt-Eels:
Salt-Eel x2, then Salt-Eel" (`content/acts.ts`).

## The lookers' findings

| Finding | What was done |
|---|---|
| rules F1: (b) counted a Lampstone beside the course | Fixed in `record.ts`; `forks.test.ts` now holds the measure's words. |
| rules F2: the first minute | Above. |
| rules F3, screen S3, first-timer F2: no forecast source | `mechanics/course/forecast.ts`: the Work dry-run through the module's own port, recording each fire (block, card, tier, which fire). Asks T5-course-screen-r3 (graphics, to draw it) and T5-forecast-member (harness, a contract member for the shell). The text game still prints no forecast: open 4. |
| rules F4: closed forks not in the synthesis | `docs/yard/delve/mechanic/synthesis.md`: the opening, 2.2, 2.4, 2.5, 2.8, section 3 (table and starter), 4.1, the theme table, 6.1's `beforeBlock`, 16.2 (rows 5, 6, 18, 23, and new 24, 25). Ask T5-course-screen-r3 supersedes T3-course-screen-r2's flat drystone wall. |
| rules F5 (1): a wall that leaves told as "lies flat" | A new event `broke` ("A wall breaks and goes to the discard pile; its block is free"); `flat` is the Fold's alone. |
| rules F5 (2), first-timer F3: guard-first told as walls-first | `Words.takenAfterBlock` (core); the narration puts the walls' share after Block when a game names it; delve says "taken by your walls". |
| rules F5 (3), first-timer F1: the Fell's dark hid its hit | The dark line says the hits pass Guard, not walls. A new line marks each foe: front, lit or in the dark, night thing, snap. |
| rules F5 (4): the noise's bill text | It says an arrival is unread when the place's dark hides it. |
| rules F6: promise 18's test set a drystone wall flat | It now uses the Fold; the Topple part throws down a drystone wall. Renamed. |
| rules F7, first-timer F11, screen S13: lead text | Above. |
| first-timer F4: "Rings." | "Rings: one noise at every Work, which the dark hears"; Struck Lode's says its ore is heard as ore is. |
| first-timer F5: a covered face, one text for three causes | The seam line names the cause: covered by a built thing, under rime, no digging card, or no digging card of the metal. |
| first-timer F9: rime | "rimes the 2 rightmost free blocks of the course through your next turn". |
| screen S2: "Incoming: 0" under the glare | `protocol/src/text.ts`: a fight whose every intent is hidden prints "unknown". |
| screen S7: notes did not name their status | Rise's and Ravenous's notes open with their names. |
| screen S8: a rimed face listed as reached | `observe` lists no reach when the face is not free. |
| screen S12: no foe marked front or lit | The foes line above. |
| screen S15: two cards on one block | "block N is taken by card #M". |

**Tests added**, each checked to fail without its fix:

- `games/delve/test/first-minute.test.ts`:
  - "promise 25: hits M, and M more for each fire before it this Work..."
  - "the same row in another order is worth less..."
  - "promise 24: each hit on a foe that snaps, while no wall stands..."
  - "a foe the hit fells does not snap..."
  - "on the pack's fight 1, the front wolf snaps at Wren through the engine's own hit..."
  - "a Hone with a block after it is worth more than one on the last block..."
  - "the starter holds a card that changes the cards to its right..."
  - "Wolves at the Fold with the bare starter, 20 dev seeds...": fork fell-turn's lines on the first fight.
  - "no lead's text is its title, and each names the foes of its fight".
- `games/delve/test/first-minute.soak.test.ts`: the whole population's lines, 700 fights (`pnpm game:soak`).
- `games/delve/test/probes-r2.test.ts`: S8, F5 (1) twice, F5 (2), F5 (3), F5 (4), S12 twice, S7, F4, F9, F3 (the
  forecast), S2, S15.
- `games/delve/test/forks.test.ts`: "a flat wall and a thing beside the course are not counted as standing on the
  course; a standing wall is (T5 r2 looker-rules F1)".

These tests changed to the new behaviour: `course.test.ts` (the card words, rime, a spike's ring); `work.test.ts`
(promise 18); `pair.test.ts` (the first hand holds two of three built things); `noise.test.ts` (the dig is read on the
longer fights: some short ones are won on turn 1, before any dig); `row.test.ts` (a taken block's words); and
`promises.test.ts` (the count).

**Verification.** The delve suite passes: 300 tests and 1 todo. Its soak tests pass too: the first minute, and whole
runs on both difficulties, every one ending. The fast tests of core, players, mechanics, lint, sim and protocol pass: 769. `pnpm typecheck` passes. The first
game's text is unchanged. It has no module share and no per-foe hidden intent, the only two paths my protocol change
reads. One first-game soak test timed out at 60 s, run in the suite and again alone, with the machine's load average
near 50 ("the fight log's drinking", `packages/sim/test/fight-log-runs.soak.test.ts`). It plays the first game, which
none of my changes reach. The trace soak waited past its time for worker slots that other runs held.

## Promises the plan made that play broke

- **Kept now: LN20 (1) and LN23 (1), the Fell's first minute.** Above.
- **Promise 3, the forecast.** The source exists. No screen shows it yet: T7's.
- **LN20 (3), a spike's bill.** Still unmet in every arm (spike-bill open, A2's).
- **LN20 (4), the dig is sometimes right.** On the Fell every policy now clears every act, so the dig decides no Fell
  act until A3 re-sizes. In the Hall the best policy takes about 5%, as before.
- **fell-light's direction** is met by no arm on the fixed tree (A2's).

## Decisions

- **The starter: a Cairn and Drive Home in the two Braces' places (draft 7).** The alternatives are drafts 1 to 8. It
  is the one draft that holds both lines, and the one with the largest swing in what a turn does: a Cairn on block 1
  raises the whole row at every Work, and Drive Home on the last block of four fires at 4M. It leaves the starter
  with no Brace: Wren's defence on the Fell is built (the wall, the light), not played. To overrule, set `STARTER` in
  `mechanics/course/kinds.ts`. Draft 6 (Long Haft in place of Drive Home) reads 44.9%; its op was removed and is in
  this report.
- **The first foes: wolves snap 6.** The alternatives were 0, 4 and 8. 6 is a slate Pick's hit plus one, so two picks
  in the open cost what a wolf's bite does. It is also what took fight 1's (b) under the line (11.3% to 2.5%). To
  overrule, change `snaps` on the wolf in `content/foes.ts`.
- **The Fell's later foes are not re-sized.** The alternative was 1.5x health and 1.3x hits on every Fell foe, which
  holds the lines (46.5%, 2.1%) and puts the cost at 20.9 health a fight. LN27 limits this round to the starter and
  the first foes, and O4 is A3's.
- **The leaf reads a standing thing's place.** The alternative was the average place. It is the honest price, and
  without it the reference player does not build the Cairn. It moved no number of the old population. To overrule,
  revert `opYield`'s `reached` in `value.ts`.
- **Two promises added to the plan** (24, the snap; 25, Drive Home), so the plan holds what the module does. To
  overrule, drop them from `bible/plan.ts` with their test titles.
- **The walls' share is told after Block through a game word** (`Words.takenAfterBlock`). The alternative was a field
  on the hit's answer. The word is one line and leaves the first game's text unchanged.

## Done

- The Fell's first minute: both lines hold on the whole population and on the first fight, measured before and after
  by the fork's own runner on 20 dev seeds under the worker lock. The cost and its robustness are reported.
- A lead's text names its foes.
- Sixteen of the lookers' findings are fixed at their causes, with tests. The synthesis, the plan and the forks'
  notes are written back. Two asks were filed.

## Open, worst first

1. **(4) The Fell is easier with the new starter**: 8.2 health a fight against 15.7, 100% won, and some fights won on
   turn 1. A3 re-sizes (O4); the lines hold at 1.5x and 1.3x.
2. **(4) Screen S1: a fight that never ends once built things fill the course** (the Salt, four spikes added). It is
   O1's family, arrivals outgrowing a long fight, by a new way in: no block left, and only an empty Work to take. For
   A3 with O1.
3. **(3) fell-light's direction holds in no arm on the fixed tree.** A2 (LN29 (2)).
4. **(3) The text game shows no forecast, and the Work's lines name no card or block** (rules F3, first-timer F2,
   screen S3). The source is `forecast.ts`. A text command to show it, or a client, is still to come: asks
   T5-course-screen-r3 and T5-forecast-member.
5. **(2) Block and Guard are two words for one number** (first-timer F7, screen S5). Core `Words` has no entry for
   Block.
6. **(2) The first game's furniture on delve's fight screen** (first-timer F6, screen S6, S10, S14): Scene "does
   nothing", Window, rule numbers, "[cannot play: ...]" on every card, Exhausted. This chassis text is shared with
   the first game's pinned text, and T7's screen draws its own.
7. **(2) Hard's Rubble is called Junk and not explained** (first-timer F8). The pieces of the morning print as flag
   ids (screen S11).
8. **(1) A row that names a card not in the hand reads "unknown command"** (screen S15, its first half).

## Left (routed by LN27 (3) and the late notes)

- Asks T4-won-fight, T4-mend-enemy, T4-tier-word and T5-contract-members: harness unit X4c. A card's tier on its face
  (screen S4, first-timer F10 and F12) waits on T4-tier-word.
- T5-client-forge: T7. T5-wiki-hint: W1.
- The forks' numbers on the fixed tree, and spike-bill's run-in-order population: A2.
- O1, O3, O4, O5 and O6: A3 and A6. O2: A2. O7: W1. O8 (screen S9's "the last of them are in"): not reopened.
- The game's own run layer: A1.
