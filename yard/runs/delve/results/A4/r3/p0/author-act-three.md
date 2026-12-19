# A4 r3 p0 author-act-three

Round 3's parts for this seat (LN482): the events (LN469, LN480), the King's keepers' things with their drawing
(LN470, LN481, LN491), and Act 3 read once against LN464 to LN468.

## Done

### Events (LN469, LN480)

- The pool is `yard/games/delve/content/events.ts`: 11 events, each with two choices that cost or bet and a third,
  Walk on. Act 1 can meet 5 of them, Act 2 7, Act 3 5. No choice hands over a card: every choice but Walk on pays
  health, gold, ore or a card from the deck, or is a gamble whose words name the odds ("2 in 3: 35 gold; 1 in 3: lose
  6 health").

  | Event | Acts | Choices besides Walk on |
  | --- | --- | --- |
  | Keld's Cottage | 1 | Dig out her anvil (health) / Look for her money tin (gamble) |
  | A Lampstone Seam | 1 | Chip out one piece (health) / Take the whole seam (gamble) |
  | Keld's Bench | 1, 2, 3 | Have her make a Cairn (gold) / Have her make a Drystone Wall (gold) |
  | The Tinker | 1, 2 | Buy something (gold) / Swap him a Brace for something (a card) |
  | A Dry Well | 1, 2 | Climb down for the coins (gamble) / Throw a coin in and wish (gold, gamble) |
  | Marl's Chalk | 2 | Dig where it points (health) / Follow the arrow down (gamble) |
  | An Old Camp | 2 | Sleep a while (gamble) / Carry the pan up to Tansy (health) |
  | Tansy's Cups | 2, 3 | Bet 30 gold / Bet 80 gold on her best piece (gambles) |
  | Keld's Fire | 2, 3 | Give her a Pick / Give her a Mattock (a card) |
  | A Laid Table | 3 | Sit down and eat (gamble) / Take the silver (health) |
  | The Low Sky | 3 | Dig out one star / Dig out two stars (health) |

- The events the acts held before are in the pool. Keld's bench gave a Cairn, a Drystone Wall or a Lampstone for
  nothing; it now makes a Cairn or a Drystone Wall for gold, and the Lampstone comes out of the Lampstone Seam for health
  or a gamble. The story's pieces with nobody to fight (`bible/story.ts`: the cottage, the seam, Marl's chalk, the old
  camp, the tinker) are events with their scenes' own words.
- How a run meets one: the map's `bench` stop (`content/map.ts`) is now `{ does: "event" }`, word "Event". Its kind id
  and weight are kept, so every seed's map and every save stand as they were. Core gained the stop kind `event`
  (`packages/core/src/content.ts` StopDoes; `run/map.ts` travel ends the day and opens the board) and the rng key
  `event`. The course module draws the event (`mechanics/course/events.ts` `eventHere`) from the act's pool, leaving out
  events the run has met and events with no choice it can pay, by a hash of the act's map and the stop. The board then
  lists only that event's choices, best first; after one, the page says what came of it and Go on; then the way on.
  What the run met is kept in the course's run state (`mechanics/types.ts` `CourseRun.met`).
- Old saves open: a released save standing on a bench stop is marked as met there (`client/engine.tsx` `benchBehind`,
  called by `migrateSave`), so it goes on from the board. Test: `client/test/map-run.test.tsx` "opens a released save
  standing on the bench with its event behind it".
- The client: the event page (`client/views.tsx` `EventPage`, read from `client/event.ts`): the event's name, its keeper
  where it has one, its picture, its opening line, each choice with what it costs and gives, greyed with why where it
  cannot be paid. The map draws an event glyph (`client/glyphs.tsx`, `client/grid.tsx`). The pictures are voxel
  vignettes from `client/skin/cards.ts` (`event/<id>`), no picture file (LN491). The frames the graphics loop reads stand
  at an event (`FRAME.bench`) and after a choice (`FRAME.cache`); `client/parity.ts` and `bible/screens.json` (the Event
  row) say so.
- The sim's route policy scores an event stop as it scored the prize stop it replaces (`packages/sim/src/policy.ts`).

Measured (scratch scripts on dev seeds):

- Pool size: 11 (5, 7 and 5 an act).
- Event stops: every act's map holds one on 200 of 200 seeds, 1.8 a map. A route through an act meets 0.57 events on
  average: half the routes meet one, none more than two. So a whole run's route meets about 1.7, at most 6.
- The reference player (T2 with the fitted run policy, `players/run-policy.json`), 16 dev seeds:
  - Regular: 8 won. It met 1.13 events a run (0 to 3; most runs that lost ended in Act 1). It took 18 choices across 10
    of the 11 events.
  - Hard: 3 won, 0.88 events a run.
  - It never walked on, and it took both kinds of choice: priced ones (a Drystone Wall for gold, a Brace swapped, an
    anvil dug out for health) and gambles (Tansy's 30-gold bet, the well's coins, Marl's arrow).
  - How it chooses: it takes the first choice the board lists (`packages/sim/src/run-policy.ts` HUB_FIRST). The course
    lists them best first by their worth on the run's state, so what it takes changes with its health, gold and deck.
- The lookahead player (P4), which weighs the listed choices by rollouts, on 6 dev seeds, Regular: 2 won, 3 lost, 1
  stalled. It met 2.17 events a run (1 to 4) and took 13 choices across 7 events, none of them Walk on. It took Keld's
  Fire's Pick where the reference took the Mattock, and the Low Sky's two stars.

### The King's keepers' things (LN470, LN481)

- No counter anywhere. The run bar's "n/4" is gone (`client/bar.tsx`). Each thing held is a chip on the bar, on every
  page and in every fight: its voxel picture, with its name and what it does in the tooltip. The statistics drawer says
  "Keepers beaten: n", with no "of 4" (`client/stats.tsx`).
- Each thing is shown as it is gained: the reward of the fight that gave it shows its picture, "You took the menders'
  bucket." and what it does (`client/views.tsx` `KitTaken`). It is never a control.
- What each does is one sentence (`content/kit.ts` `KIT_DOES`, dated comment), read off the King's own moves: the
  bucket stops his menders, the horn stops his call, the sack lights his hall and shows what each foe will do, the
  shield takes his opening blow.
- No words, tips or wiki page count the things out of four. Searched: the lane's game words, the client, the bible's
  screens and the wiki package. Only the story drafts in `docs/yard/delve/story/` speak of four, as design history.

### Act 3, read against LN464 to LN468

- No change. No Act 3 card or offer waits on a road's scaler (LN464). The events offer their cards for gold, with no
  tie to Drive Home. Act 3 holds no common that cracks (LN465) and no bridge card (LN467, LN468).
- LN466: the sack lights the King's hall as a room (`litWhen` sets `litAlways`), so a Hall Miner his call brings later
  is lit too.

## Tests

- `yard/games/delve/test/events.test.ts` (35):
  - the pool's rules, with dated comments for LN469 and LN480;
  - the events' cards are the bench's cards; the gambles' words;
  - stops per seed;
  - the board waits on the event, then Go on;
  - every event is drawn on some seed in each of its acts, stable across reloads, never twice in a run;
  - each choice does what its words say; each gamble falls both ways;
  - a choice the run cannot pay is not offered, and an event with nothing payable is not drawn.
- Regression (LN469), "no act there adds a card to the deck for nothing". It fails on the content before the change:
  on 20 seeds, Keld's bench as a prize stop gave 321 cards for nothing, and the head gives 0 (scratch script).
- Changed with the bench: `test/map.test.ts`, `test/late-offers.test.ts` (the bench's tiers, read through its paying
  choices), `test/runs.test.ts`.
- Client: `bar.test.tsx` (no counter, a chip per thing), `stats.test.tsx`, `between.test.tsx`, `map-run.test.tsx`,
  `facts.test.tsx`, `fixtures.test.tsx`, `peek.test.tsx`.
  - `between.test.tsx` now holds every event's page, before a choice and after one, and the reward with each of the
    four things, to their budgets of words at rest. Writing that test found my own pages over budget: the Dry Well's
    page had 33 words and a reward with a thing had 34, against 30. The choice lines and the thing's lines are now rules
    and story words, as the shell's `Offer.tsx` marks what a thing does.
- Run:
  - the whole client suite: 28 files, 600 tests pass, before the last change; `between.test.tsx` again after it;
  - `games/delve/test`: 65 files pass;
  - `packages/core/test/run`: 241 pass; `packages/sim/test/contract`: passes;
  - tsc is clean for core, sim, delve, its client and client tests, harness, wiki, shell and the scaffold client.

## Carried from round 2, dropped

- Carried whole: round 2's one function for the preview and the fight (`mechanics/course/forecast.ts` `preview`), the
  hits on a laid card's face, the later firings' ruling and words, and their tests (`preview-is-the-fight.test.tsx`,
  `later-fires.test.tsx`). Also Act 3 as round 1 wrote it.
- Dropped, because the bench was their one user: the reward page's prize path (`rewardKind` "prize", `FIND_LINE`, Keld's
  bust on a reward) and the `prizeRelic` fixture's prize offer (`client/fixtures.ts`).
- Dropped: Keld's line "makes you things", which promised a free card. Her line now says what she makes costs.

## Open

- Prices, odds and the order the course lists choices in are drafts: keepsake 15, raise 10, card 8, gold at a fifth,
  ore 2.5, health lost counted double under half health. None is measured against win rates. For A6.
- The reference player takes the first choice listed, so its pick is the course's order on its state, not its own
  weighing. The lookahead weighs them, on 6 seeds only. Neither walked on once.
- Keld's Good Stone and Keld's Tongs still wait on ask A3-bench-keepsakes. The bench is now the course's own event, so
  the course could read them in `mechanics/course/events.ts`. Not built this round.
- From round 2, still open:
  - `client/turn.tsx` `scalesOf` runs a Work of its own;
  - `client/table.tsx` `digFires` and `faceSoft` copy the dig's rules;
  - a thing standing from an earlier Work shows its hits on no face;
  - ask `A4-preview` to the harness.
- I did not rerun the art handoff: no card, relic, foe or place was added, renamed or dropped. The event pictures are
  voxel vignettes. The integrator writes it again at the join.

## Decisions

- An event is drawn by a hash of the act's map and the stop, not by the run's random stream. The lookahead player
  resamples seeds and reloads replay, and both must see the same event. To overrule: draw in `eventHere` from the run's
  seed and keep the draw in `CourseRun.met`.
- The map kind keeps its id `bench` and its weight. Every seed's map and every save stand. To overrule: rename the kind
  in `content/map.ts`, with a save migration.
- After a choice the board waits on Go on, so the page can say what came of it. To overrule: drop `GO_ON` from
  `eventMenu` and travel on after the choice.
- A health price never takes the last health. To overrule: the `hp` case of `change` in `mechanics/course/events.ts`.
- Walk on is a choice of its own. The course's hub has no `leave`, and the board lists the choices best first. To
  overrule: give the hub a `leave` with each choice's worth, and the run policy weighs them itself.
- The Lampstone moved from the bench to the Lampstone Seam, so the bench keeps two paid choices. The Lampstone now
  comes from an event in Act 1 only. To overrule: give the bench a Lampstone choice in place of one of the two.
- An event stop is scored as the prize stop it replaces when the policy picks a route. To overrule: give it its own
  feature in `packages/sim/src/policy.ts` and refit.
- A choice's price line and a thing's two lines are rules and story words, not counted at rest. To overrule: shorten
  them to fit 30 words, which `between.test.tsx` holds.

What was done: the events are a pool of 11, met about once or twice a run, with every choice paid or a gamble. The
keeper's things carry no count and are shown when gained and while held. Act 3 needed no change. What is open: the
draft prices for A6, the bench's two waiting keepsakes, and round 2's four open items.
