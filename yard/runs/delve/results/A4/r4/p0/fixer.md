# A4 r4 p0: fixer

Lane head `5286d0010`. The fix changed nothing this round, and the integrator left the trader's page over its word
budget. This seat mended three faults in what the player reads, with a test each. It also extended one test so it
covers Tansy's own shelf, and ran one probe. Nothing is committed: the stage's end commits.

## What was done

**F1. The trader's page held more words than its budget** (LN34, `B5.21-words`; found by `pnpm gfx`). At rest the
page read 32 words against 30 with her removal in reach, and 31 with it out of reach. Her line now drops "with gold":
the prices under her wares already say it is gold. It reads "Buy a card, or pay to take one out of your deck." and
"Buy a card. Taking one out of your deck costs 75 gold." (`yard/games/delve/client/views.tsx` `traderLine`, with a
dated comment). The test's `wordsAtRest` helper now skips `[data-card]`, as the graphics walker does. Before, it
counted the cards' names.
Test: `yard/games/delve/client/test/between.test.tsx` "the trader's page > keeps its words at rest inside the service
page's budget, with her removal in reach, used or out of reach". It fails at head (32, 31) and passes after the mend.
`yard/games/delve/client/test/map-run.test.tsx` line 172 now expects the new line.

**F2. The gold's tooltip and Tansy's said less than the gold buys** (L102, LN443). Both said she sells cards and takes
a card out. She also sells three keepsakes a visit (economy `fence.relics`), and since round 3 some events cost gold
(the Bench, the Tinker, the well, the Cups). Both lines now say so:
- `yard/games/delve/client/bar.tsx` `GOLD_LINE`: "Spend it at the Trader on cards and keepsakes, or to take a card out
  of your deck. Some events cost gold too."
- `yard/games/delve/client/views.tsx` `HOSTS.trader`: "She sells cards and keepsakes for gold at your door, and for
  gold she takes a card out of your deck."

Test: `yard/games/delve/client/test/bar.test.tsx` "the run bar's numbers > says everything the run's gold buys: the
trader's cards and keepsakes, her removal, and the events that cost gold". It reads each source from the pack. It fails
at head on "keepsake" and passes after.

**F3. With no keepsake carried, the stats drawer said "A fight won can give you one."** (L102). A plain fight gives
no keepsake. Hard fights, bosses, the Trader and some events do. The line is now "You carry no keepsake yet. You get
them from hard fights, bosses, the Trader and some events." (`yard/games/delve/client/stats.tsx` `EMPTY_KEEPSAKES`).
Test: `yard/games/delve/client/test/stats.test.tsx` "says where a keepsake comes from while Wren carries none, each
source the pack has". It reads each source from the pack. It fails with the old line put back and passes with the new.

**LN439 over Tansy's own shelf.** `yard/games/delve/test/late-offers.test.ts` `tiersIn` now counts her second shelf
too. It holds, because both shelves go through core `offerTier`. This adds coverage. It does not mend a defect.

**Probe.** Round 2's Deep Echo loop was retried with Claim Cairn in place of Dowsing (Claim Cairn adds ore at every
Work while it stands). The marks climb like Dowsing's: 1, 2, 3, 6 and up to 367 by Work 30. There is no loop.

**Against the carry.** Each changed file was merge-tested in scratch against `yard/delve/A4-carry`, with no conflict.
The carry's trader hunks change style only and no words, so the word count holds after it merges.

## The judges, row by row

- LN319: No change this round adds a choice. The removal and the keepsakes cost gold, and every event choice costs or
  bets. Holds.
- LN325: Keepsakes stand behind a hard fight or a boss, or cost gold at the Trader, or come from an event choice that
  costs or bets. F3's line now says this. Holds.
- LN439: Holds on both of Tansy's shelves (test extended, passes).
- LN442: Not touched. Light the Room's light stays lit in the one count.
- LN443: F2 and F3 mended three lines to match the pack. Tansy's 8 cards are inside the pool-wide reminder-words test,
  which passes.
- LN444: One count, `lightsLit`. Tansy's light cards and the lit foes read it, and nothing else counts light.
- LN445, LN449, LN450: No player string says "worked". `engine.player-text-words` passes (849).
- LN446: `yard/games/delve/client/test/preview-is-the-fight.test.tsx` covers every kind, Tansy's included, and passes.
- LN447: `yard/games/delve/client/test/later-fires.test.tsx` covers every kind and passes.
- LN452, LN465: Not touched. Wedge, Scoring Iron and Spalling Hammer are commons that start Cracks. Shale Wall and
  Look for Flaws add two on Tansy's shelf.
- LN464: Holds. No offer reads the deck (`yard/games/delve/test/pool/offers-untied.test.ts`).
- LN466: Holds. The late-arrival census (`yard/games/delve/test/late-arrival.test.ts`) passes.
- LN467, LN468: The three bridges built for LN467 stand (Waymark, Lamp Niche, Wedge Cairn). Tansy's 8 each join two
  roads under ADDENDUM-12. A two-road deck is still worse than a one-road deck. That is open for A6.
- LN469: Holds: 11 events, each with two choices and Walk on, every choice costing or betting. The gold's tooltip
  now names them.
- LN470: Not touched. No counter is shown.
- LN538: The Trader shows 7 cards (5 plus 2 of her own) and 3 keepsakes, against 3 cards on a reward. Holds.
- LN540: Gold is a range for each kind of fight, with more for an elite and more again for a boss. Holds.
- LN541: The start gold, card, keepsake and removal prices follow Spire's in proportion. Holds.

## Asks filed

- `A4-walker-covered` (harness): the walker counts words at rest that sit under an inert part covered by an opaque
  panel. The frame `trader-removing` reads 42 words after F1 (44 at head), of which the player sees 12.
- `A4-fence-says` (harness): `yard/packages/core/src/run/map.ts` `doesSays` names no relics at a fence, but delve's Fence sells three
  keepsakes.

## Measures

- Client suite in the graphics loop: passes (325.8 s). Before the stats test was added: 36 files, 666 passed, 1
  expected fail.
- `yard/games/delve/client/test/stats.test.tsx` 8 passed; `between` and `map-run` 50 passed; `bar` 11 passed;
  `yard/games/delve/test/late-offers.test.ts` 8 passed.
- `tsc` is clean for `yard/games/delve`, its `client` and its `client/test`.
- Checks pass: `engine.player-text-words` (849), `story.no-text-says-no-effect` (1684), `content.owner-numbers`,
  `story.pieces-read-as-intended` (121).
- `pnpm gfx --game delve`: typechecks, unit tests, build and facts pass. Frames: 120 drawn, 1 failing:
  `trader-removing @1440x900`, 42 words on service over 30 (ask `A4-walker-covered`). The three `trader` frames pass.
  Its browser and server are closed.

## Decisions

- I mended the trader's line here instead of leaving the page to the carry, as the integrator had planned. The
  carry's diff touches the page's markup and not this line, and the trial merge is clean. To overrule: put back the
  two "with gold" words in `traderLine`.
- I filed `A4-walker-covered` instead of changing the removal deck's markup. The carry rewrites that markup, and the
  fault is in how the walker reads a covered page. To overrule: draw the page under the deck only while the deck is
  shut.
- I kept the fix's choices: no scenes at the seams and `opens: "fork"` (owner's ask `A4-seam-scenes`). I did not run
  the reader stage, because it writes the graphics lane's `readers/`.

## Open, worst first

1. `content.act-seams` (gate) fails on both seams. It waits on `A4-seam-scenes` (owner) and `A4-story-row` (harness).
2. `pnpm gfx` is red on `trader-removing` at 42 words, all but 12 of them under the deck (`A4-walker-covered`).
3. `content.core-share` (band): no keepsake acts on the Cairns or on light. For A6.
4. `content.counts-explained` (band): `noise.toward` shows nothing it does in play. For A6.
5. The bridges do not bring a two-road deck level with a one-road deck (LN467, LN479, LN136). For A6.
6. The run policy has no weight for the round-3 cards or Tansy's 8, so the sims never take them. For A6.
7. The map's Trader stop says only cards (`A4-fence-says`).
8. `yard/games/delve/client/turn.tsx` `scalesOf` runs a Work of its own (`A4-preview`).
9. Keld's Good Stone and Keld's Tongs are not in the pool (`A3-bench-keepsakes`).
10. The first morning offers Drive Home and never a Cairn (`A4-first-morning`).
11. `words.cold-read-list` examines nothing until the reader stage runs (`A4-machine-browser`).

## Left

- The reader stage for `words.cold-read-list` was not run.
- The whole-game loop was not run here. Only an integrator runs it.
- No art handoff was needed: no card, relic, foe or place was added, renamed or dropped.
