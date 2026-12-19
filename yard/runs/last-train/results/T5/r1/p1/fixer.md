# T5 r1 p1 fixer: last-train's probes

The lane is `yard-trunk-lanes/last-train/gameplay`, from `f4a2596dd`, uncommitted. I took the triage's thirteen findings
(`run/results/T5/r1/p1/triage.md`), wrote the settled forks into the plan, the pack and `bible/forks.json`, and acted on
the job's readings where the triage named an act. The triage's 15 failing tests pass, beside 6 I added to its file and
the tests named in the result. `vitest` on `games/last-train/test`: 411 pass, and the soak's 11. Core, protocol, the
client's facts test and delve's tests: 1637 pass. The sim's tests: 621 pass (`bench.test.ts` and `game-arg.test.ts`
timed out at about 190 s under the machine's load and passed run alone). The game, core and sim typecheck.

## The gate's checks that read no lab file

| Check | Class | Before | Now |
|---|---|---|---|
| `content.board-ways` | gate | pass | pass |
| `content.act-seams` | gate | fail | pass |
| `fights.harder-pays` | gate | pass | pass |
| `content.card-words` | band | pass | pass |
| `content.count-twice` | band | pass | pass |
| `content.counts-explained` | band | fail | fail: Heat, Drag, free flatcars, models built and the hardest car (ask `T4-counts-reading`) |

The nine lab checks are stale against this tree: the gate remakes them, and every whole-run reading now measures a
player that takes cards on a train that grows.

## Findings, as mended

1. **The measuring player takes cards** (worst 3; LN90, LN288). Cause: every card's face is one `mech` operation, so
   the run policy priced each at its cost and the take, below a skip. Mend: core's `Mechanic.cardWorth` (beside
   `relicWorth`), read by the run policy into `misc`; `firedByModule` now holds a face of `mech` operations only, so a
   fit gives each card its own weight. The train states each card's worth (`mechanics/train/worth.ts`): the better of
   its Played face once and its Coupled face over a fight, at the prior's prices. Before repricing Heat, 8 dev runs took
   every Heat maker and passed Rivet Gun 11 times in 12; Heat is now priced at a quarter of a spender's yield. The same
   8 runs: 0 won, 4 lost to the Hangman Express, 4 to the Company Town; every run reached its act's boss (on the starter
   alone the census's runs won 0 of 200). `players/search.json` gets no beam: `player-cause` has not been read on the
   mended policy.
2. **The pack's run grows the train** (worst 3; promise 22, LN213, LN223). A Pick-up as the first fight won in each act
   closes, and the second in Act 1 (`TrainTuning.pickUps`, `runstate.ts`), told as "riders climb aboard with a flatcar".
   The forks' runner grants none of its own now. A1's stop replaces the stand-in by emptying `pickUps`.
3. **A car holds at most its Hold** (worst 3; promise 12). Block takes its share, the car at most `hold` (10) of what
   passes, under both arms, and Daisy the rest. Promise 12, its rule's words and its example change with it; a break
   plants the old rule and is caught.
4. **Each seam plays its scenes** (gate `content.act-seams`). `content/seams.ts`: Act 1's closing and Act 2's opening,
   Act 2's closing and Act 3's opening, from the story's seams, two lines a picture. Clinker and Buck are the pack's
   first people.
5. **A car sitting out for Drag hears nothing** (promise 6). The opening draw is heard at the pass's pace
   (`acts.ts` `hearOpeningDraw`), in the module and in the leaf's next pass.
6. **The highball is shown before it is blown** (promise 16). The pack exports `forecastWork`
   (`mechanics/train/forecast.ts`, on a copy drawn from public information). Each end of the turn names its price:
   "End turn and highball (2 energy, 3 Cinders)"; `read` takes the price off a typed name.
7. **The hook names its price**: "hooks your rear car; the Hangman Express gains 3 Strength for each card on the hook".
8. **A hit names no car its foe does not stand on.** Core's `hitWords` member is given the fight and the foe on an
   intent (optional, so no other game changes); the train says "it stands on no car, so it hits you".
9. **Lines a player misread.** One pass of the train is a "pass" in every card, fitting, rule, count and plan phrase
   (`SCALES_SAID`, `SCALE_COUNTS`); a coupling names the card at its tier; a card or car that makes Heat says so; the
   first model is "a model"; a car's share of a hit is "taken by your car", after Block (ask `T5-car-took-words`, this
   lane's, is done).
10. **Armour Plate** (fork armour-plate). Theory: at 2 energy its 13 Block is 6.5 an energy against the Cowcatcher's
    8, so it was played rarely. 6 Block a named car in place of 3 moved nothing (Aboard 30.8, Alongside 19.2), so the
    cost was the cause. Now cost 1, Play 10 Block, Couple 4 a named car (13 and 5 a tier up). The fork's population on
    this tree, 40 dev seeds, 120 fights a mark: Aboard 33.0 against the Cowcatcher's 31.4, Alongside 20.6 against 20.4,
    Ahead 61.5 against 62.0. The direction holds.
11. **The Ash route** (fork hopper). A traced fight (scratch `probe/ash-trace.ts`) showed two causes: the route's stock
    is about one Cinder a turn, so a hopper dealt 7 where a Rivet Gun deals 9, and none with no Cinder; and the fork's
    highball player highballed on no turn, as it highballed only with the energy the reference player left. The hopper
    now deals 12 a Cinder burned and 4 with none when played (15 and 5), and 10 a Cinder coupled (12). The highball
    player keeps its highball's energy (`players/decks.ts`). The Ash deck over the Rivet Gun deck: +5.51 a turn by the
    highball player (12.92 against 7.41), +0.06 by the reference player (14.61 against 14.55); it was -1.38 and -1.28 on
    this tree before.
12. **The forks are written in** (below).
13. **Small screen words.** The run line says the fight's own flatcars, Long Siding's counted, and each Berth's card
    ("Berth 2: Steam Hammer"; core's `run.carried` is given the run); a boarding says it takes the nearest car; Incoming
    says "after your Block and cars"; the Cinder says what it burns with Asbestos Gloves; each flatcar line names its
    paint, which Pressure Gauge counts; a Runaway Boiler burn is told once. Two are left open (below).

## The forks

Eleven closed, one open, each with its `settled` in `bible/forks.json` and its numbers from the triage's table. A closed
fork's picked arm stands first with no sets; where it was not the built arm (chain, flying-switch, hopper) the arm that
sets the old rule back keeps the old arm's name.

| Fork | Settled | In the pack |
|---|---|---|
| first-fire | `at-coupling` | as built |
| highball | `two-and-cinders` | as built |
| plays-itself | `berths-rare` | as built; LN287 read again by the gate's job |
| car-hit | `loose` | and finding 3 under both arms |
| dining-car | **open**: variant `past-hand` | `variants/past-hand.ts`, "Dining Car Counts Extra Draws" |
| hook | `for-fight` | as built, its price now said |
| stacking | `as-built` | as built |
| chain | `loop` | `chain: "loop"`; promise 7 is "in one chain a card sets a given car firing at most once, and a car a Coupling Rod fired fires no Coupling Rod" |
| flying-switch | `flatcar` | `flyingSwitch: "flatcar"`, its words with it |
| hopper | `every` | Ash Hopper's car burns every Cinder; finding 11 |
| armour-plate | the card retuned | finding 10 |
| town | `none` | as built |

The pack's variants are `variants/` (as decided, past-hand), wired as `game.tunings`. `past-hand` is settled by the job
again on both arms with this measuring player: Dining Car's pick share and payback against the other jade cars.

## The job's readings

- **Strength.** Nothing moved on it (the triage's reading). Ash Hopper and Armour Plate rose on their forks'
  measures; the gate's strength measure reads them again.
- **Census.** Its player took no card, so nothing moves on it. It is remade on a player that takes cards.
- **Player cause.** Read "trusted" on a run policy that skipped every card; ask `T5-cause-run-policy` stands.
- **Growth.** Read again with finding 1 and 2.
- **Boss.** All five threatened from their first turn. The 8 runs lost to the Hangman Express and the Company Town.
- **Fights that end.** Every fight ended; no rule moves.

## Promises play broke, now kept

Promises 6, 12, 16 and 22 are mended above. Promises 23 and 24 wait on A1's stops (ask `T2-scene-stop`).

## LN289

Waiting is read by `fights.safe-wait` at the gate. Stacking closed as built (L26 holds with Whistle Stop). Dining Car as
worded is the open fork. The joined rules on confirm seeds: the measuring player's 12 runs on `confirm[0..12)` lost
every run, 7 in Act 1 (the Hangman Express killed 7 of 12) and 5 in Act 2 (the Company Town killed 5 of 5), with no
fight left unended.

## Open

- The measuring player wins no run yet (gate `players.wins-through`): 0 of 8 dev runs and 0 of 12 confirm runs, every
  one lost to the Act 1 or Act 2 boss. Theory: its drafting is the prior's guess at each card alone, blind to pairs (a
  Heat maker beside a spender; it took Cowcatcher 1 time in 14) and to Semaphore against the Town, and its fight search
  misses plays the seats made at sight (the triage's finding 1). The pilot stage's fit (`pnpm sim:fit`) can now weigh
  each card by its own feature.
- `content.counts-explained` (band; ask `T4-counts-reading`).
- "deck 32" counts the fight's Cinders: the observation's card view carries no lifetime, and the run line is every game's.
- Open Her Up's highball is told at the whistle, not as it is played: the ash hears only the turn end's events.

## Late notes

48 rows at my last read; LN374 came in while I worked (T7's, the art handed to Codex). Each row's handling is in the
result's `late_notes`.

## Done

Findings 1 to 9, 12 and 13 mended with tests; 10 and 11 retuned on their forks' measures; eleven forks closed and one
kept open as a variant; the highball player made to keep its highball's energy; the joined rules run on confirm seeds.
