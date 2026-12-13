# Mothlight card pool: the build (2026-12-13)

The builder's seat in the card-breadth run. It builds `moth-pool-plan.md` as written: 50 new cards, 15 new relics,
Cinder Coat's Exhaust, the wick module's three game-local changes and the client's words and skip chip. No file under
`yard/packages` changed, so no other game changed. Progress notes: `moth-pool-build.notes.md`. Scratch tools and raw
outputs:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/build/`
(called `build/` below).

## 1. What was built

The game now holds 73 playable cards (4 starter, 29 common, 28 uncommon, 12 rare) and 27 relics (6 common, 9
uncommon, 6 rare, 6 boss). The lanterns, the first choice, are Oil Jar, Twin Flint, Hot Coals and Slow Match.

- **`games/mothlight/content/cards.ts`.**
  - `card()` takes Pocket, an upgrade cost and an explicit kind.
  - The 50 cards and 15 relics are added, and Cinder Coat gains Exhaust (dated comment on the line).
  - `build/match-plan.ts` compares every built card and relic with `moth-pool-plan.pool.json`: **1 difference**,
    Kindling's order (section 4). The only field the plan's data lacks is Slack Water's `says`, which carries the plan's
    wanted words. It prints every new face
    in the game's own words (`build/match-plan.out`), and each reads as the plan's section 4 and 5 print it.
- **`games/mothlight/mechanics/wick.ts`.**
  - `cardOp` with `relight` (the card last Exhausted) and `ebb` (the top of the discard pile), each into the hand by
    core's `toHandOrDiscard`. The playing card is still resolving, so neither finds itself.
  - `hooks.turnEnd` fires the turn-end triggers with `fireAtOnce` from `packages/mechanics/src/case/steps.ts` (an
    import, the call the case module makes), after the wick's own check.
  - `cardText` for Echo Chamber, Shatter and Tallow at both tiers.
  - `scales: () => []`. Relight and Ebb Tide carry the module's data, and `mechanic.scales` fails a game whose cards
    carry it without a statement. They grow with nothing. The check passes on Mothlight (`build/runs/`).
  - `writes` names the hand and the discard pile.
- **Client (`games/mothlight/client/`).**
  - Tooltips: Exhaust, Exhausted, Pocket, Temporary and Hesitate (`index.tsx`). Exhausted and Temporary are beyond the
    plan: nine Ash cards say "Exhausted", and Shatter and Hatch say "temporary".
  - A skip chip on a foe whose move a card took: `table.tsx intentOf` and the same chip in `facts.tsx`, so the graphics
    checks hold the screen to it. Its glyph `lost` is a line drawing in `glyphs.tsx`, as the others are.
  - `art.tsx badge()` gives the shield mark to Low Tide, Driftwood, Night Watch, Tallow and Fog Bank.
  - Every other new face is drawn as the present cards are, from its id. The page sweep draws all 73 in hand, laid and
    offered with no fault.
- **`docs/yard/mothlight/README.md`**: a short section on the pool.

## 2. Tests

All run from `yard/`.

| Command | Result |
|---|---|
| `pnpm exec vitest run games/mothlight/test` | 336 of 336 pass: the 12 present tests unchanged, and 324 new |
| `pnpm exec vitest run --config games/mothlight/client/vitest.config.ts` | 7 of 7 pass: the 5 present and 2 new |
| `node_modules/.bin/tsc -p` for `games/mothlight`, `games/mothlight/client`, `games/mothlight/client/test` | clean |
| `pnpm exec vitest run packages/sim/test/deck-policy.test.ts` (it builds on Mothlight) | 5 of 5 pass |
| `pnpm yard check --check mechanic.scales --game mothlight` | pass |
| `node packages/sim/bin/loops.ts 20000 1 --game mothlight` | 0 loops in 20,000 decks, alone and beside starters (22 s, at the final head) |

**`games/mothlight/test/pool.test.ts`** (new):

- **Every card does something.** Each of the 73 cards, at both tiers (146 cases), is played with 1 energy left after
  its cost, 2 Grit, a foe with 2 Bleeding, a Flashbulb Exhausted, a Cocoon in the discard pile and three Cocoons
  beside it, and every pause answered. The test fails a card whose play leaves health, Block, energy, statuses, every
  foe, every pile and next turn's effects as they were, apart from the card itself and its cost.
- **The players can plan every card** (146 cases): no card draws after a choice. It fails on the plan's Kindling
  (section 4).
- **Each new kind of effect**, with its numbers read from the state: Grit from a card and its per-hit bonus (Candle
  End, Tern); Grit from energy, doubled, and read (Kindle, Bellows, Plumb Line); Pyre's burn and count; self-cost (Singe,
  Moth to the Flame); Flotsam's card on top, drawn next turn; next-turn effects (Oil Flask, Low Tide, Nightjar, Night
  Watch); energy conditions (Last Drop, Lamp Wick, Tallow and the wick after it); played-count conditions (Lamp Oil,
  Lantern Swing); Kingfisher's two branches; Sea Fire's and Corposant's status reads; hits per count (Ash Flurry, Moth
  Rain) and draw per energy (Dawn Chorus); Gutter's falling damage; Bleeding reads (Brine Lash, Salt the Wound, Shingle);
  Pocket on three cards; Ship's Bell's skipped move; added temporary cards (Hatch, Shatter), gone after the fight; Cinder
  Coat's Exhaust.
- **The wick's card words.** Relight returns the card last Exhausted and never itself; Ebb Tide the discard pile's
  top; Relight with a full hand sends the card to the discard pile; both do nothing on an empty pile.
- **Relics.** Ember Pot and Wind Chime fire as the turn ends, for the energy left and the cards played; Slack Water
  pays a short turn; Sounding Line; Slow Match on turn 2; Tide Clock; Candle Stub; Lantern Hook; Long Night; Pilot
  Light, Brine Barrel, Glass Chimney, Ash Urn, Ash Pan and Fog Lamp on what they read.
- **Words.** The three faces the wick words, at both tiers, and in hand; Relight's and Ebb Tide's words; Slack
  Water's.

**Proof the tests bite.** With the wick's card words switched off, 5 tests fail, the sweep's Relight and Ebb Tide among
them. With the turn-end firing switched off, the 2 turn-end relic tests fail.

**`games/mothlight/client/test/pool.test.tsx`** (new): the skip chip on the plate and in the facts, with a glyph the
game has; Pocket, Hesitate, Exhaust, Exhausted and Temporary marked on card words.

**Present tests.** None changed. `pack.test.ts` passes as it was: its starter deck, foes and economy are untouched.

## 3. Play

**Every card fires in play.** `node packages/sim/bin/coverage.ts 3000 300 500 --game mothlight --workers 2` (8 min;
`build/coverage.out`): in whole runs by the random, greedy and turn-search players, **every card was played and
every relic fired**, with 0 problems and 0 stalemates. Pocket kept a card 763 times (0 at base). As at base, only the
street lead The Shoal is never offered.

**Whole runs on Hard** (`pnpm sim:damage runs --game mothlight --hard --runs 100 --seeds dev --from 0 --workers 2`),
paired by seed with the map's baseline files on dev[0..100). "Alone" counts the seeds that only one side won.

| Player | Pool won | Base won | Pool alone / base alone | Lantern taken | Normal fights won on turn 1 | Winning-deck likeness |
|---|---|---|---|---|---|---|
| c3 (`--bot c3`) | **38** | 59 | 15 / 36 | Slow Match 100 of 100 | 30.6% (base 83.7%) | 0.300 (base 0.521) |
| c3, Slow Match never taken (`--omit moth_slowmatch`) | 31 | 59 | 9 / 37 | Twin Flint 100 | 74.6% | 0.299 |
| expert (`--skill expert`) | 26 | 43 | 13 / 30 | Slow Match 100 | 30.0% (base 83.6%) | 0.299 (base 0.528) |

Outputs and readings: `build/c3-hard-dev100.*`, `build/c3-hard-dev100-noslow.*`, `build/expert-hard-dev100.*`, read
by the map's `analyze.py` and `build/compare.py`.

What the runs show:

- **Sameness fell.** Winning decks are 0.30 alike against 0.52. Of 38 winning c3 runs, 33 have a distinct top-5 of
  played cards. The relic trio is in 3 of 38 winning runs (59 of 59 at base).
- **The unforced players win less on Hard.** This is not a crash or a dead card: the census found none. Two things in
  the data, neither proved as the cause:
  - Both players take Slow Match in every run. The drafter reads its 2 energy and 2 cards and does not see "turn 2".
    It costs the turn-1 kills, and normal fights cost 2.8 HP against 0.5. Forcing Twin Flint does not bring the wins
    back (31), so it is not the cause of the drop.
  - The cards that carried the old deck are offered a third as often, because each rarity holds about 3.5 times the
    kinds. Fan the Wick was offered 58 times in 100 runs against 207, Marsh Wisp 70 against 236, Bell Buoy 70 against
    206. The drafter fills the deck by its linear table. c3 never took 16 of the 50 new cards, among them the cards of
    the plan's measured pairs: Relight, Hatch, Shatter, Ash Flurry, Brine Lash, Bellows, Salt the Wound, Moth Swarm,
    Last Drop, Lamp Wick and Ship's Bell. It took Dawn Chorus at 93% and the 3-cost Lighthouse at 71%.
  - This is the map's finding 5: a take rate measures the drafter. The plan's forced-route arms (its section 10, item 5)
    measure the pool. Hard is not retuned here; the brief keeps the foes and the economy for the tuner.

## 4. What differs from the plan, and what is not built

Every card and relic in the plan is built. One face differs:

- **Kindling draws before it burns**: "Draw 2 cards. Exhaust up to 2 cards from your hand. Exhaust." (upgraded draws
  3). The plan's face burns first. With it, c3 threw `card 19 is not in the hand` on dev seed 11, Hard
  (`build/repro-c3.ts` finds and prints it).
  - The cause is in the sim. `closingLine` in `packages/sim/src/turn-search.ts` asks whether a play met hidden cards
    before it answers the play's choice. A card that chooses and then draws is planned as if its draw were seen. c3
    replays that line on other shuffles, and the drawn card is not there.
  - The first game's Process of Elimination and Crime Scene have the same shape (`build/pause-then-draw.ts`). Fixing the
    sim would change that game's bot play, which this seat may not do. So the card moved.
  - A test now holds the class in this game: no Mothlight card draws after a choice. It fails on the plan's face.
  - Draw-first is a little stronger, as the player burns with the drawn cards in view. The tuner should read it as
    such.

Beyond the plan, and small: the Exhausted and Temporary tooltips, and the skip chip in `facts.tsx` beside the plate.

Not run: `pnpm game --game mothlight` (the plan's gate, 9 minutes; at this branch's base it fails only on the Beast and
Delve hooks), the mechanic share recount, and the tuner's measures of the plan's section 10.

## 5. Found, for other seats

1. **The sim's closing line plans through a draw that waits on a choice** (section 4). It is latent in the first game
   (Process of Elimination, Crime Scene). The fix is to answer the pause before the chance check in `closingLine`, as
   `searchTurn` already does. That is the sim owner's call, with a test that names the first game's change.
2. **Fog Lamp rarely fires on one Shaken.** Shaken drops 1 at the foe's turn end and, unlike Exposed, spares no fresh
   stack. A foe given 1 Shaken has none when your turn starts. Ghost Light then the next turn left Exposed 1 and Shaken 0
   (`build/probe2.ts`). Fog Lamp needs 2 Shaken (Fog Horn+, Fog Bank+) or Long Night. The Fog makers mostly give 1.
   This is tuning data; nothing was changed.
3. **Ember Pot's damage takes no Grit**, as a relic's hit. So the wick's Grit before it changes nothing today; the
   order would show only with a turn-end trigger that reads Grit.
4. **`mechanic.contract` is blind on Mothlight**, at base as now: the game has no `bible/plan.ts`.

## 6. For the tuner

- The plan's section 10 holds the measures. The numbers in section 3 here are a first reading with the unforced
  players, not the pool's worth.
- Read Slow Match's 100% take as the drafter's blind spot. Twin Flint against Slow Match is the plan's lantern fork.
- Kindling now draws first (section 4).
