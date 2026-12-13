# G2 r1 p0, unit-1-fixtures: the keepsakes and the piece on fixtures

Lane: the graphics lane of delve (`yard-trunk-lanes/words`). Paths are from the lane's `yard/games/delve/`. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p0/unit-1-fixtures/`. Notes: `run/notes/G2-r1p0-unit-1-fixtures.md`.

## What was done

### `client/fixtures.ts`

- **Five keepsakes.** Mechanic synthesis 7.1's drafts, as relics. Each has empty passives, and its words are its
  `says`. The three road keepsakes are `boss` rarity, so a boss's one of three gives one road each. The two noise
  keepsakes are the harder fight's two and the find's one.

  | Id | Name | Rarity | Words |
  |---|---|---|---|
  | `delve_keepsake_waymark` | Waymark Stone | boss | Each fight opens with a Cairn on the first block. |
  | `delve_keepsake_line` | Waller's Line | boss | Each fight opens with a Drystone Wall on the first block. |
  | `delve_keepsake_band` | Bluesilver Band | boss | Your first stone edge each fight counts as worked. |
  | `delve_keepsake_fleece` | Fleece Wrap | uncommon | Spikes' rings never go on to the act's count. |
  | `delve_keepsake_rod` | Hazel Rod | rare | Shows the next two things your noise will wake, and ore you dig counts half again at the forge. |

  No name is on research.md's "Belongs to one game" list. Whetstone was dropped because Backpack Hero owns it.
- **The piece.** `PIECE.case` is fight 4, Bear in the Hill, now typed `CaseId` (the frames unit indexes by it). Its
  opening is narrated: "Your pick breaks into a cave, and a bear wakes up." These are story section 7.1's words, 11 of
  them. The bible's own line (`a1.bear`) has 13 words, over the 12 allowed by core's `Line` (lint 20) and
  `CAPTION_WORDS`.
- **`fixtureGame(id, base = game)`.** Adds a fixture's content over `base`. It makes one Game object per base and
  fixture, so core's caches hold.
- **`gameOf(s)`.** Returns `fixtureGame(s.fixture, gameForRun(game, s.inner.run))`. The tuning comes first and the
  fixture is added over it. In the other order, `gameForRun(fixtureGame(id), run)`, a named tuning is rebuilt from
  `tunings.base` and loses the fixture (core `withNamedTuning`).
- **`offerKeepsakes(s, offer, n)`.** Puts a choice of `n` keepsakes at the head of a real reward page's queue, before the
  page's own choice. This is the order the core uses for a relic before the card.
  - `eliteRelic` works only on a harder fight's reward, and `bossRelic` only on a boss's reward.
  - `prizeRelic` works only on a prize stop's page on its own row's day, such as the bench. There it is a find, taken
    or left with the core's `leaveRelic`.
  - Every take and leave is the core's own legal action. Any other page is refused.
  - A choice with fewer than two answers is refused (WORDS.md rule 8). The core gives elite and boss relic choices no
    leave, so a harder fight's single keepsake is refused (see Open).
- **`holdKeepsakes(s, n)`.** The run holds the first `n` keepsakes. `withFixture` refuses a state that is already on
  another fixture.

### `client/engine.tsx`

- Every observe, legal and step goes through `gameOf(s)`.
- `packed` and `relaid` keep the state's fixture. `newRun` and `pack.enter` never set one.
- When a state has no fixture, its JSON is the same as before.

### Tests (all green)

- `client/test/fixtures.test.tsx`, 10 tests:
  - Act 1 is walked on the client's engine (seed 1) to its first fight's reward, a harder fight's reward, the bench and
    the boss's reward.
  - The harder fight's two keepsakes show their words, one is taken, and the card's choice comes next.
  - The boss's one of three; one is taken.
  - The bench's find is taken, or left back to the bench's cards.
  - The refusals.
  - The run bar holds all five.
  - The pack itself is unchanged.
  - The piece's fight opens under its line, where the pack's fight opens with none.
  - Regression: a run under a named tuning observes the keepsakes it holds. This test fails with the
    `gameForRun(fixtureGame(id))` order (checked).
- `client/test/engine.test.tsx`, "a state on a fixture (G2)":
  - A fixture survives a lay, a lift, a Work, a fight played out and the reward's skip. This test fails when `packed`
    drops the fixture (checked).
  - No state of a whole run names a fixture, and the run's keys replay to the same states and the same marks (LN25).
- `tsc` is clean on the client and on its tests, apart from `test/between.test.tsx` (the pages unit's, in progress).
- The whole client suite in the lane: 436 pass and 2 fail, neither of them mine.
  - `rendered.test.tsx` "has a way back to the title": also red with the base `engine.tsx`. The ending page is in
    progress in another unit.
  - `run-page.test.tsx` "marks the stop Wren stands on": passed when run again.

## For the integrator and the other units

- **`facts.tsx` (frames)** calls `pushOffer(FRAME.rewardKeepsake, ..., "eliteRelic", 1)`. That page is refused as
  having one choice. Pass `2` until G2-keepsake-leave is answered: core rule 100, ruling 23 makes an elite's relic a
  choice of two. The `cache` frame on the bench's page and the boss's `3` both work as written.
- **`views.tsx` (pages):** the reward page's `leaveRelic` lands in `rest` (`rewardParts` reads only `skipCard`). The
  find's leave needs a drawn control with its tooltip.

## Asks filed

| Id | To | About |
|---|---|---|
| G2-keepsake-leave | harness | `leaveRelic` exists only on a prize's relics (core run/rewards.ts `rewardActions`). The boss's "or none" and a fight's keepsake "taken or left" need it. |
| G2-piece-lines | gameplay | 21 of 31 pool pieces' opening lines in bible/story.ts hold 13 to 21 words, over the 12 a fight's opening holds. |

## Decisions

1. **The find stands on a prize stop's page (the bench), with no new map kind.**
   - Not chosen: a fixture `cache` kind put on a way ahead and travelled to.
   - Why: `views.tsx` `rewardKind` and `grid.tsx` `mapGlyphs` read the pack's kinds, so a cache would read as a fight
     won, with no glyph. Core's `prizePay` also says "a relic" whatever `Words.relic` is. The frames unit already
     offers the find on the bench's page. A prize stop with relics and cards is core's own shape (`openPrize`).
   - Overrule: add the kind to `withKeepsakes`, and have those two readers take kinds from the observation.
2. **One keepsake with no leave is refused.**
   - Not chosen: a take-only page.
   - Why: WORDS.md rule 8, B5.24-harder-shown, and core ruling 23.
   - Overrule: delete the `answers.length < 2` check in `offerKeepsakes`.
3. **The piece's line comes from the story table's 11 words, not the bible's 13.**
   - Why: core lint 20 and `screen.dress` allow 12.
   - Overrule: read `sceneOf("a1.bear").opening` in `withPiece` once the bible's line fits.
4. **The keepsakes do nothing in play.** A3 writes what they do (G2-keepsakes).
   - Overrule: give them passives in `KEEPSAKE_DEFS`.

## Open

- A boss's "or none" and a harder fight's single keepsake wait on G2-keepsake-leave.
- The fixture's keepsakes claim effects the engine does not have, until A3's pool replaces them (G2-keepsakes).
