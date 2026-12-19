# A4 r2, act one: the light and the starters of Cracks

The act-one author's result for round 2. LN462 gave this seat three things: read Act 1 once against the rows, the
light (LN442, LN444, LN459), and the starters of Cracks (LN452, LN453, LN460). All three are done in the gameplay
lane. My tests pass. The files that only this seat wrote are checkpointed. The files I share with the other seats
are listed below for the integrator's join.

## Carried, changed and dropped since round 1

- Act 1 is carried whole, as LN462 asks. I read it once against the rows. Its light lines ("a Lampstone set down
  makes every one of them shy") are still true under the one count. Nothing in it is about Cracks or 'worked'.
  `yard/games/delve/test/act1.test.ts` passes (13 tests). Act 1 is not changed.
- Nothing from round 1 is dropped.

## The light (LN442, LN444, LN459)

What I found at the lane's head (f4e18c714), before any change:

- The owner reported two faults (LN442). Fault 1 was "because it moves to the side it only activates once per
  battle". The Work does lift from beside the course at every Work: a probe through the real engine and the
  forecast showed Picks fired a tier higher at Works 2, 3 and 4. The fault is in the words and the screen. The
  card's words said it leaves its block "still shining". Its hover beside the course said "its number grows by one,
  and it hits every foe for 0 times its number". That hover described an older design of the card.
- Fault 2 was "it should, itself, count as a light source". This fault was real. The A3 r1 fixer had made the card
  no light.
- The code tested for a light in six different ways: `isLight`, `lit()` in work.ts, `lightStands`, value.ts's own
  `isLight`, `holdsLight` in players/record.ts, and the CountDef "lights standing".

What was changed:

- **One count.** `lightsLit` in `yard/games/delve/mechanics/course/ops/counts.ts` counts every light where it
  stands, on the course or beside it, each by its weight. A fight lit for the fight (Sun-Stone, the King's) counts
  as one light, and Mirror Stone doubles the count. `isLit` is true when the count is above 0. Every reader now goes
  through these two functions: the Work's `lit()`, the course's `lightStands` and `lightsNothing`, the leaf's value,
  the record's `holdsLight`, the client's `rowLights`, and the CountDef, now named "lights lit". The count's name on
  every card is "lights lit".
- **Light the Room is a light.** It has the `light` op. It lights every foe from the Work it is set in. It stays
  lit beside the course for the rest of the fight. It counts in the lights lit, and so do its copies. Its steps are
  unchanged: rise(L - 1) from the second light.
- **Words.** Every light now says "It is a light: every foe is lit." A light that leaves its block says "Leaves its
  block after its Work, still lit all fight." Light the Room's words are now 40 words, which is the most a card may
  hold under `content.card-words`. Its hover beside the course now says it is still lit, that it is one of the
  lights lit, and that it lifts every card laid at each Work. Sun-Stone's words now say its fight starts with a
  light lit.
- **The screen.** The course view has a new field, `lights`. Wren's plate, at the left of the fight page, shows
  the count as a lamp chip, including when it is 0. The tooltip reads "Lights lit: N ...". The lamp is the same
  glyph that card faces use for the count of lights.
- **The bible.** Promises 33 and 36 now describe the one count. rules.json is synced.

Regression tests (each fails before its fix):

- `yard/games/delve/test/pool/lights-lit.test.ts`:
  - Fault 2: Light the Room is a light, and it counts beside the course in `lightsLit`, in `isLit` and in the
    CountDef. Before the fix it was no light.
  - Fault 1: its card says it is a light that stays lit all fight, within 40 words. Before the fix it said "still
    shining" and nothing about being a light.
  - It lifts at every later Work.
  - The one count, LN444: every light says it is one; Moonstone counts as two lights and Mirror Stone doubles the
    count; a lit fight counts as one; `isLit` is true exactly when the count is above 0; the screen's count equals
    the cards' count.
- `yard/games/delve/client/test/lights-lit.test.tsx`:
  - Wren's plate carries the count. A rendered fight shows 0, and then 1 after Light the Room is set and stands
    beside the course. Before the fix there was no chip.
  - The hover beside the course no longer says "grows by one" or "hits every foe".
- `yard/games/delve/test/pool/lamplight.test.ts`: each number changed by the card now counting itself has a dated
  comment. The A3 r1 rule "copies do not count each other" is now the LN442 regression test.
- `yard/games/delve/examples/spikes.ts`, example `light-room`: the foe behind the front one is lit, its move shows,
  and the lights lit stay at 1 a Work later.

## The starters of Cracks (LN452, LN453, LN460)

The quarry road gets three new cards. Each starts Cracks on a foe that has none. There is one at each rarity, and
none of them targets only the front foe. All three reuse the existing ops, so the client needed no new lines.

| Card | Rarity | Kind | Words at stone |
|---|---|---|---|
| Scoring Iron | common | edge | Edge. Hit the farthest foe for 5. The farthest foe gains 5 Cracks. |
| Drill the Line | uncommon | move | Every foe gains 5 Cracks. |
| Freeze and Thaw | rare | stands | Stays on its block. Every foe gains 5 Cracks. (at every Work) |

They are in `yard/games/delve/content/pool/quarry.ts`. Their skeleton entries are in
`yard/games/delve/content/pool/skeleton.ts`, together with the Cracks row's appliers and Feather and Plug's
partners. The plan now holds 104 reward cards (40 common, 42 uncommon, 22 rare).

The A3 r2 rule is kept: Quarryman's Bar and Brittle Ground add Cracks only to a foe that already has them. The
reason for the rule still holds. Alone in the starter, the Bar is dead (below). With any starter it feeds.

Tests are in `yard/games/delve/test/pool/quarry.test.ts`:

- Each card does what its words say, at stone and at bluesilver.
- Freeze and Thaw gives Cracks at the Work it is set in and at each Work after.
- Drill the Line laid to the left of the Bar lets the Bar feed in the same Work.
- The words are checked.
- An LN452 census checks that the starters cover more than one rarity and more than the front foe. Before the new
  cards it failed, because every starter was common. The census also checks that the status table names every
  starter and that the Bar and Brittle Ground still start none.

**Measure** (names and numbers set on it). The t2 bot played whole Hard runs on 120 dev seeds, paired by seed.
Each arm was the starter deck plus the named cards. The table gives the mean change in encounters reached against
the starter alone, with its 95% interval. No arm won a Hard run with this bot.

| Added | Change in encounters | Added | Change in encounters |
|---|---|---|---|
| Wedge (common) | +1.48 [1.23, 1.72] | Plug Drill (common) | +0.71 [0.44, 0.97] |
| Scoring Iron (common) | +2.03 [1.75, 2.32] | Adze (common) | +0.17 [0.06, 0.27] |
| Drill the Line (uncommon) | +3.57 [3.36, 3.78] | Find the Grain (uncommon) | +0.13 [0.02, 0.24] |
| Freeze and Thaw (rare) | +3.64 [3.44, 3.84] | Sap (uncommon) | +0.12 [0.02, 0.23] |
| Quarryman's Bar alone | -1.01 [-1.20, -0.81] | Moonstone (uncommon) | -1.37 [-1.61, -1.12] |
| Feather and Plug alone | -0.03 [-0.11, 0.06] | Brittle Ground alone | -1.01 [-1.20, -0.81] |
| Bar + Wedge | +2.78 [2.54, 3.03] | Bar + Scoring Iron | +2.57 [2.18, 2.96] |
| Bar + Drill the Line | +4.03 [3.76, 4.29] | Feather + Drill the Line | +3.42 [3.19, 3.64] |
| Feather + Freeze and Thaw | +3.64 [3.46, 3.82] | Brittle Ground + Freeze and Thaw | +4.15 [3.88, 4.42] |

The readers are dead alone and come alive with any starter. The new starters are strong for their rarities against
their peers. In this bot's fights Freeze and Thaw reads no stronger than Drill the Line, because the fights it
reaches are short. The numbers stay at M, as every applier's do: the road's own rule is that tuning comes down from
strong. The band is A6's.

**The other statuses and roads (LN460).** I read the pool's own table for the same shape: few starters, many
readers. Cracks was the only case: 2 common starters against 8 readers.

| Status or road | Starters | Readers |
|---|---|---|
| Blinded | 4 cards, all uncommon (Gate Hurdle, Pen Them In, Moonstone, Bright as Day), plus Glowglass | 3 |
| Undermined | 3 cards (Adze common; Sap and Find the Grain uncommon), plus 2 keepsakes | 2 |
| Rise | foes' own moves (on foes); Spit on Your Hands (on Wren) | — |
| Ravenous | the dark's rule; every light takes it off | — |
| Each road's count | 4 to 6 makers | — |

## For act-three's preview function

Light changes a hit only through tiers and counts inside `work()`: Light the Room's `tierPer` over the lights lit,
Lamp in the Eyes' `hitPer`, Bright as Day's `statusPer`, Dazzle on lit foes, and Moonstone's Blinded. The preview
must run that same `work()` over the same course, with the things beside the course and the lit fight included.
Cracks are taken from a foe's health as its turn starts, after the Work, so a preview of the Work alone does not
show them. This is also in my notes file.

## Paths

Checkpointed, written only by this seat (7f84d83cfc37, dec7bf4f0d7f):

- `yard/games/delve/content/pool/lamplight.ts`, `yard/games/delve/content/pool/quarry.ts`
- `yard/games/delve/test/pool/lamplight.test.ts`, `yard/games/delve/test/pool/quarry.test.ts`
- `yard/games/delve/test/pool/lights-lit.test.ts`, `yard/games/delve/client/test/lights-lit.test.tsx`
- `yard/games/delve/examples/spikes.ts`, `yard/games/delve/bible/plan.ts`, `yard/games/delve/bible/rules.json`

Shared with other seats. These are not checkpointed by me, because a checkpoint takes the whole file. The
integrator joins them. Only the parts named here are mine:

- `mechanics/course/ops/counts.ts`: `isLight` export, the `standingWeight` lit fight, `lightsLit`/`isLit`, the
  light nouns, `SCALE_OF`
- `mechanics/course/scales.ts`: light
- `mechanics/course/work.ts`: `lit()`
- `mechanics/course/index.ts`: `lightStands`, `lightsNothing`, the view's `lights`
- `mechanics/course/value.ts`: `isLight`
- `mechanics/course/words.ts`: the light op's words, `standsText`, `CourseView.lights`
- `mechanics/course/keepsakes.ts`: Sun-Stone's words
- `mechanics/course/counts.ts`: the lights CountDef, `throwDownTo`
- `players/record.ts`
- `content/pool/skeleton.ts`: lightroom, scoring, drillline, freezethaw, the Cracks row, the quarry road
- `client/course.tsx`: `besideWords`, `Beside`
- `client/table.tsx`: `heroPlate`, `lightsChip`, `rowLights`, a comment
- `client/fight.tsx`: Wren's plate
- tests: `test/course.test.ts` (the lamp's words, twice), `test/probes-r9.test.ts` (the view's `lights`),
  `test/value.test.ts` (planted strings), `test/pool/counts.test.ts` (words), `test/pool/contract.test.ts` (the counts)

Every path above sits under `yard/games/delve/`.

## Checks run

- My game tests pass: the pool folder, the light-room example, value, rules, act1 and probes-r9. The only failures
  in those files are act-two's Temper and Keld's Stamp tests, which are half-written in the lane.
- My client files pass: lights-lit, light-leaves, look, pool-lines and fight. words.test fails on act-two's edge
  keyword.
- The whole client suite timed out at 20 minutes while the machine was under the other seats' load.
- The game, client and client-test typechecks are clean.

## Done and open

Done: the light (LN442, LN444, LN459), the starters of Cracks (LN452, LN453, LN460), and Act 1 read and carried.

Open, for others:

- The integrator joins the shared files above.
- After the join, rules.json must be synced again. It holds act-two's rule text as of my last sync.
- The art handoff for the three new cards: LN462 gives it to the integrator.
- `pnpm sim:fit` after the join, so the run policy weighs the new cards (LN166).
- A6's bands: Light the Room counting itself and its copies (`bold.spike-proved`), and the strength of the new
  starters for their rarities.
