# A3 r1 p1: author-7-p-lamplight, the lamplight road

Seat `author-7-p-lamplight`, part `P-lamplight` of the contract, stage A3 (the pool) of `delve`, round 1, part 1, shape
`author`. Lane: `yard-trunk-lanes/gameplay` at `f364e58e6`, uncommitted (the stage's end commits). Notes:
`run/notes/A3-r1p1-author-7-p-lamplight.md`. Scratch: `yard-trunk-lanes/delve/scratch/A3/r1/p1/author-7-p-lamplight/`
(the measure scripts and every run's JSON and log in `measure/`, the probe copies `probe*/`, the joins in `joins.patch`).

## 1. In short

- **Written.** The eleven lamplight cards in `content/pool/lamplight.ts`; the ops `spread` (S35) and `reveal` (S39) and
  the port's `reveal` in `mechanics/course/ops/lights.ts`; their face lines in `client/ops/lights.tsx`; 22 tests in
  `test/pool/lamplight.test.ts`. Every card matches its skeleton (the contract test names none of mine).
- **Light the Room.** Built as B3, measured as LN167 R2 asks, and moved to the referee's other way: it now goes beside
  the course after its Work and lifts every card laid, a count that needs no block. That way needs one line in
  `work.ts` (P-roads's), which the integrator joins (section 5).
- **The measure is read through a player that misses the road's play (LN90).** The searching player laid a
  Lampstone in 10% of the turns it held one and Light the Room in 42%. A lamplight term in the leaf, built as the
  other roads' terms are, lifted the lamplight best deck from 36 to 59 of 100 Hard runs. The integrator joins it.
- **Night Eyes is never laid** by the measuring player: 0% of the turns it was held, in every arm. Cause: the leaf
  does not price what the card does. That is `value.ts`'s, P-roads's (section 6).

## 2. What each card is

Numbers are draft; M is the card's magnitude at its tier (stone 5).

| Card | Rarity | What it does |
|---|---|---|
| Light the Room | rare, spike | A light. Every card to its right gains rise(L - 1) tiers, L the other lights set this fight: none with one other light, 1 with two, 3, 6, then 10 with five. `from` is 3 because family `counts` counts Light the Room itself as a light. It rings at every Work. It goes beside the course after its Work, and from there lifts every card laid once the join lands. |
| Glowworm Jar | common | A light that goes beside the course after its Work, and draws a card next turn as it is built (`onBuild`). |
| Moonstone | uncommon | A light that keeps its block. At every Work the front foe gains Blinded 1. Blinded counts turns, so one stack at every Work keeps the front foe blinded. |
| Lamp Niche | common | A light that keeps its block. At every Work the next card gains a tier. |
| Mirror Stone | rare | Not a light. Every light counts twice while it stands, Light the Room's own count among them. A second Mirror doubles again (R3: copies add; the referee's finding 9). |
| Dazzle | common | As built: hits every lit foe for M+1. |
| Lamp in the Eyes | common | B5: one hit on the front foe of M for each light set this fight. |
| Bright as Noon | uncommon | Every foe gains Blinded 1 for each light set this fight. |
| Cast the Light | uncommon | Whatever the next card does to a foe, it does to every foe (S35). |
| False Dawn | uncommon, used up | Every night thing loses its next move and takes 2M. It is now sized by M (cap 6): 10 at stone, as before. |
| Night Eyes | common | For the rest of the fight, every foe's next move shows, even in the dark (S39). |

The words come from the ops. At stone: Light the Room 45 words, Glowworm Jar and the Lampstone 39, Moonstone and
Lamp Niche 35, the rest 8 to 35. `cards.words` reads 40. Light the Room is over it. Its words are `tierPer`'s
(P-counts) and the light's and the beside sentence (P-roads).

## 3. LN167 R2: the lamplight best deck in whole runs

Method. Each run starts with the best deck of synthesis 10.3 as its starting deck (`--content starterDeck=[...]`), with
no keepsakes. The player is the measuring player (`harness/jobs/ladder.ts` `measuringRung`: p4 with the fitted policy,
the hub rollouts, probes on). Runs are whole and on Hard, over dev seeds 0 to 99, paired by seed. Temper is never
taken (`--omit delve_temper`), because while a Temper stood `value.ts` threw "tier 1.75 is not a tier" (P-roads's
work in progress, `temperTiers(t, Math.min(right, inHand))` with a fractional `inHand`). Scripts:
`measure/run.sh`, `measure/grown.sh`, `measure/probe*.sh`. A run cost 2 to 13 s on one thread.

| Arm | Won of 100 | 95% | Stalled |
|---|---|---|---|
| bare starter, drafting as it likes | 19 | 13 to 28 | 0 |
| cairn best deck | **100** | 96 to 100 | 0 |
| smith best deck (probe copy, Temper fix) | 97 | | 0 |
| lamplight best deck, Light the Room on its block (B3 as built) | 36 | 27 to 46 | 0 |
| the same, beside the course (probe: the reach join) | 49 | 39 to 59 | 3 |
| B3 with a lamplight leaf term (probe) | 59 | 49 to 68 | 4 |
| beside with the leaf term (probe, the build proposed) | **72** | 63 to 80 | 1 |

Paired by seed: beside beat B3 by 24 runs gained and 11 lost. The leaf term beat no term by 33 and 10. Beside with the
term beat B3 with the term by 18 and 5. Each of the two changes adds on its own.

Reading:
- B3 does not win within the cairn's interval, so it takes the referee's other way. Beside the course, it lifts the
  whole row, and the block it held goes back to the payloads.
- The largest cause is the player, not the card. With the term, Light the Room was laid in 87% of the turns it was held
  (42% without), and the Lampstone in 30% (10% without).
- Theory: the leaf prices a light only once, for the moves it shows (`lightWorth`). It prices Light the Room's lift by
  the lights standing now. So a second or third light, whose worth is what Light the Room will read, costs its block
  and is worth nothing.
- Even beside and with the term, the lamplight best deck stays under the cairn's 100 and the smith's 97. Those two
  look overtuned: the bare starter wins 19. Section 7 lists it.
- The grown arms (the starter with the scaler, and every road card taken when offered) were lamplight 3 and cairn
  10. Both read deck dilution, as LN104 says, and decide nothing here.
- The stalls are the player's. Each is a fight of 100 turns that lost no health in its last 10 (`harness.ts`
  `endAtCap`). Seeds 1000087, 1000164 and 1000570 stalled in the beside probe. The leaf-term probe paid the term
  outside the stand cap at `ROAD_BONUS`, so the integrator sizes it with the cap's discipline (section 5).

The smith test of ask T5-lightroom-want is read on a deck with lights (LN167 R2). The smith best deck with Light the
Room, a Lampstone and a Glowworm Jar won 99 against 97 without them (3 runs gained, 1 lost). That arm is at the
ceiling and cannot read a want. It needs reading again once Temper's size comes down (R1).

Finding 15 (can a run reach the best deck). The lamplight best deck removes 6 cards. At the door's price (75, +25 a
removal) that is 825 gold. A run holds about 715: a start of 99, plus 15, 30 and 100 a fight from `content/index.ts`,
over about 15 plain fights, 3 harder ones and 3 bosses. So the deck is not reachable whole. Four removals (450 gold)
are reachable, keeping a Pick and the Drystone Wall. The cairn deck's 7 removals (1050) and the smith's 4 (450) read
the same way.

## 4. Tests (`test/pool/lamplight.test.ts`)

In the lane, 20 of 22 pass. On the probe copy with the joins of section 5, 22 of 22 pass. The two red tests are the
joins' regression tests:

- `S39 reveal: in the Old Country's dark no foe's move is hidden once Night Eyes has fired`: the integrator wires
  `revealed` into `intentHidden`. It is red on `expected true to be false`.
- `Light the Room beside the course lifts every card laid, the first block's too, a count that needs no block`: the
  integrator adds the `reach` line. It is red on `[5] to equal [24]`.

The rest play each op and card once on the Work:
- spread: the next card only, and an empty next block;
- reveal: on the fake port and on the real port, and the mark survives a clone;
- Light the Room: its data, leaving its block, and the count by other lights at 0, 1, 2, 3 and 5;
- a light built to its left in the same Work counts, and none to its right; it lifts nothing to its left;
- Mirror Stone, once and twice;
- Lamp in the Eyes, alone and after Cast the Light;
- Bright as Noon, Moonstone, Glowworm Jar, Lamp Niche, Dazzle, and False Dawn at stone and bluesilver;
- the words of Night Eyes and Cast the Light;
- the lights that stay open on other words than the lights that leave (T12).

Checks run in the lane: `engine.text-from-data` passed (examined 137), `engine.player-text-words` passed (504), and
`content.owner-numbers` passed. `mechanic.contract` threw on P-neutral's `drawPer` words while they were a stub, and
was not run again. `tsc` is clean on the game and its client.

## 5. Joins for the integrator

These are lines in other parts' files that my build needs. Each is tested on the probe copy. The patch is in
`scratch/.../author-7-p-lamplight/joins.patch`:

1. `mechanics/course/work.ts` `reach` (P-roads): a thing beside the course reaches every block at `right`:
   `if (end < 0) return at === "right" ? Array.from({ length: len }, (_, i) => i) : [];`. Nothing else beside reads
   `right`: the Lampstone and Glowworm Jar hold only `light`, and Temper stands on its block under B1.
2. `mechanics/course/index.ts` `intentHidden` (P-rules): `if (lit(c, dataFn(es.game)) || revealed(c)) return false;`,
   with `revealed` from `ops/lights.ts`. Also add `revealed?: true` to `CourseState` in `types.ts` (the contract's), and
   drop the local `Revealed` type in `lights.ts`. `COURSE_EVENTS.revealed` should read "for the rest of the fight".
3. `mechanics/course/value.ts` (P-roads): the lamplight road's term. A light standing while the deck holds a Light the
   Room, and a Light the Room standing while the deck holds a light, as the cairn's and mason's terms do. The probe
   paid `ROAD_BONUS` outside the stand cap and drew 4 stalled runs in 100, so it needs sizing.
4. `mechanics/course/ops/counts.ts` (P-counts), not measured: `reachedAtLeaf` gives 0 for a thing beside the course.
   So the leaf prices Light the Room's lift from beside at nothing; at `right` from beside it is the course's length.
   `tierPer`'s words could say "every card you lay" while `s.beside` holds.

## 6. Fire census theory (P6), for the integrator's `pnpm sim:coverage`

- **Night Eyes**: no player chooses it. It was laid in 0% of the turns it was held, in all ten arms (1,000 runs). Its effect works:
  the port marks the course, and the course reads the mark once join 2 lands. But the leaf reads nothing of it, so laying it
  scores what leaving the block empty scores. The fix is `value.ts`: price `revealed` as `lightWorth` prices a light's
  reading. That is the reading share of each hidden foe's hits, bounded by its fall as `lightWorth` bounds it, and it
  is added before the early return for an empty course. Until then the census will list it as never fired.
- **Light the Room**: before the term, the player waits to lay it until the lights already stand, and lays a second
  light in few turns. That is join 3.

## 7. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Light the Room goes beside the course after its Work (the referee's other way) | B3 on its block | LN167 R2: B3's best deck 36 of 100 against the cairn's 100; beside 49 (+24/-11), and with the leaf term 72 against 59 (+18/-5) | drop `beside: true` in `lamplight.ts`; the stays test comes back |
| Light the Room `from` 3 | `from` 2 | family `counts` counts Light the Room itself as a light; 3 keeps "nothing with one other light" (the referee: the starter's one Lampstone gives 0) | set `from` 2: it gains a tier with the starter's Lampstone alone |
| Mirror Stone doubles Light the Room's own count too, and two Mirrors double again | double the others only | the count as P-counts built it; R3 | change `countOf`'s doubling in `counts.ts` |
| Night Eyes shows the moves for the rest of the fight | "this turn" | the Work fires at the end of the turn, so a move shown "this turn" shows only while the foes act | make `reveal` a turn mark read against `enc.turn` |
| Moonstone and Bright as Noon give a flat Blinded 1 (a count's worth for Bright as Noon) | sized by M | Blinded counts turns (types.ts; the referee's finding 1) | size their stacks by M |
| False Dawn is 2M | flat 10 | cap 6 | `s(0, 10)` |
| The best deck is the run's starting deck in the measure | a road grown in the run | the grown arms read dilution (3 and 10, under the bare 19) | read `measure/grown.sh` arms |
| Temper never taken in every arm | allow it | `value.ts` threw on a standing Temper (fractional tier) | rerun without `--omit` once fixed |
| T5-lightroom-want and T5-first-minute left open | answer T5-lightroom-want now | its answer depends on joins 1 and 3 landing; T5-first-minute is the second fight's cairn, mason and smith decks, not this part's | answer with the text below once joined |

Text for T5-lightroom-want once joins 1 and 3 land: "Light the Room is the lamplight road's scaler. It counts the
lights set this fight from the second other light, and goes beside the course after its Work, lifting every card laid.
A deck of lights wants it: the lamplight best deck won 72 of 100 whole Hard runs with it against 19 for the bare starter
(measuring player, dev seeds). The smith with lights read 99 against 97, at the ceiling, to be read again after
Temper's retune. The cairn road takes it through Waymark, a Cairn that is a light. Results:
run/results/A3/r1/p1/author-7-p-lamplight.md section 3."

## 8. Open, worst first

1. The lamplight best deck wins under the cairn's and the smith's best decks: 72 of 100 with the joins, against 100 and
   97. The other two read overtuned beside the bare starter's 19. Once they come down (R1, the cairn's part), the
   lamplight reading is taken again.
2. Night Eyes is never laid until `value.ts` prices `revealed` (section 6).
3. The two tests of section 4 stay red until joins 1 and 2 land.
4. Light the Room's words are 45 at stone, over `cards.words` 40. The cut is in `tierPer`'s words (P-counts) and the
   beside sentence (P-roads).
5. Moonstone and Lamp Niche keep their block and wear the Lampstone's `lamp` glyph once laid, so `page.look-alike`
   flags them (advisory). `client/table.tsx` `lookOfData` and `windowGlyph` draw every light that is not a spike as
   `lamp`. P-roads gives the lights that stay their own look (T12).

## 9. Left

- Light the Room's reading at the tiers a run reaches is the routes measure's (`T3-routes-tier`).
- `plan.ts` promises 5, 12, 20 and 33 still describe the old Light the Room. The integrator rewrites them. These tests
  show them now: "leaves its block after the Work..." (5, 33), "B3 the referee's other way..." (12), and "lifts every
  card to its right rise(L - 1)..." (12, 33). Promise 20 is P-rules's first-hand rule: it deals Light the Room as any
  other card (`index.ts`).
- LN30: the pool's answers to hidden moves are Night Eyes from the first Work (once join 2 lands and the leaf prices it)
  and every light. No card in the row answers the Hall's first turn, because the Work comes at the turn's end; that is
  Pocket Mirror's (P-keepsakes) and `firstMoveShown`'s.
- The fire census, the loop finder, the routes, the dud census and the growth measure run on the joined pool. They are
  the integrator's.

## 10. Late notes

144 rows, LN1 to LN168, read at the start, at each append to the notes, and before this report. The result lists every
row.
