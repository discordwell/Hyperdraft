# A3 r1 p0 fixer: the referee's gate findings, mended

Seat `fixer`, stage A3 (the pool) of `beast`, round 1, part 0, shape `several`. Lane: the gameplay lane of beast (branch
`yard/beast/A3`, base `be1a998f6`), with the synthesis's three edits and this seat's two, uncommitted for the stage's
end. Paths are from the lane's root or the run folder. Notes: `run/notes/A3-r1p0-fixer.md`.

The pool is still a design: the author part builds it. So each mend below is an amendment to the synthesis
(`run/results/A3/r1/p0/synthesis.md`), by its section, that the contract seat and the authors build as written here
in place of the synthesis's words. Where a lane file holds the design (`bible/plan.ts`, `players/census.ts`), the mend
is in the file, with a test. Where the mend is a card not yet built, the test that holds it is named for the part that
builds the card, in the same edit as the card. Every number is a draft number, as the synthesis's are.

## What changed, finding by finding

### F1. The caps list, completed (synthesis 2)

Section 2 gains these removals, each with a number of its own:

16. **Mixed Bag** (built): "A cell pays its prize money once more for each class in it past the first." Two classes pay
    twice, as built; five pay five times.
17. **Folding Chairs**: "A door leaves 2 bars standing for each head it shuts on." Two heads leave 4, as drafted; six
    leave 12.
18. **The Stick of Chalk** (built): "When a door shuts, your next card also gives every loose thing 3 Fright for each
    head past the first." Two heads give 3, as built; six give 15.
19. **Special Guest takes a number.** Special Guest N: in the cage the thing counts as N more heads. Plus One and Name
    Tags each add 1. Collector's Shelf becomes "Each Special Guest counts as two more heads, not one." Velvet Rope is
    unchanged: a guest of any number pushes half. Sentence: "My Plus Ones made it a guest. In the cage it counts one
    more head for each." It now has a number, so it gets a `CountDef` (mechanic "the cage").
20. **On Camera takes a number.** On Camera N: each card whose Fright or Loud reaches it gives Hype +N. Thumbnail Face
    and Like and Subscribe each add 1. Live Stream reads the stacks ("for each On Camera on a loose thing"). Sentence:
    "Thumbnail Face put it on camera. Every card that reaches it gives me Hype, one for each." `CountDef` mechanic "the
    show".
21. **Premiere Night is not used up** (kind A, not A X). It spends all the Hype it reads, so the count limits it. The
    Giveaway's maker list in 8.1 loses it; 12.1's used-up kinds are 20; section 11's used-up row is 40.

Section 2 gains a list of caps kept, each with its reason:

- **Starstruck softens by one share at any number of stacks** (core's `dealsLess`). A softening that compounded per
  stack would fall toward a hit of nothing. That is the safe wait LN180 forbids and `fights.safe-wait` reads. The
  stacks pay elsewhere: Short Circuit cashes them in as Fright, and Never Seen This Before and Prop Box count them.
  No ask to core.
- **Five readers used up, once a fight.** Each reads its whole count with no ceiling. Being used up also feeds the
  Giveaway's count, the price ordinary cards pay (LN189).
  - Squeeze In (built): as a returning card it would pay the cage's whole bill every cycle. That removes the Crowd's
    price (LN296, no cruise).
  - Bury the Tape: it gives one card away and counts itself, so it is the Giveaway's maker and reader in one card.
  - Empty the Warehouse: it uses up the hand. A returning copy would give the deck away by its third cycle and leave
    a fight with no card to finish it (B5.29-fights-end).
  - Solid Gold Bars (waiting, F6): it spends the run's prize money, so a second play has nothing left to spend.
  - Training Montage (waiting, F6): its act lasts the fight, as a power's does.
- **Sticky Note keeps one card** (core `endOfTurnKeep` leftmost). Keeping the whole hand is core's `pocket` on every
  card. That blanks the Volume's two pocket readers (Air Horn, Wall of Sound), whose keeping is that route's own move:
  two things would do one job (judge-sameness).

Item 15 now reads: "A source of scaling once a fight: six used-up readers. Premiere Night's limit is removed; the
other five are kept above."

Test: none can hold a design list. The integrator's report gives the caps removed and kept, and it reads this list.
Tests for 16 to 20 come with their cards: P-trophies (Mixed Bag, Folding Chairs, the Stick of Chalk, Collector's Shelf),
P-crowd (two Plus Ones on one thing count three heads at the door) and P-show (two Thumbnail Faces on one thing give
Hype 2 for one card).

### F2. Promise 17, made true for every reader (synthesis 5, 9 and 12.2)

**The roles.** The contract seat widens `RouteRole` (`mechanics/types.ts`) to the synthesis's roles.

- A **reader** pays from a count and leaves the count standing. Every reader does something at no count beyond its
  Loud: its floor, in its own coin.
- A **converter** spends what it reads.
- A **multiplier** grows its own count in place, for example Go Viral, Double Take, Double Up and Megaphone.

**The four misnamed converters**, called by what they do:

- Speaker Stack: a reader (bars from big cards).
- Superfan: a reader (Hype into Loud).
- Ghost Story: a reader (Fright into Creeped Out).
- Peer Pressure: a reader, spread. A thing's push is its own, so nothing can spend it.

**Carry the Set** is a converter. Half your Block becomes bars, and the Block falls by that much, so it does not pay
twice (LN141).

**Floors** (base / better; every other operation as in section 5):

| Card | Base face | Better face | Role |
|---|---|---|---|
| Speaker Stack | `bars 4, *stack 100` | `bars 6, *stack 150` | reader (P) |
| Superfan | `hype 2, *hypeLoud 1` | `hype 3, *hypeLoud 1` | reader (P) |
| Live Stream | `*stream 1, hype 2` | `*stream 1, hype 3` | reader (P) |
| Contagious | `*contagion 100, *creepLoose 1` | `*contagion 100, *creepLoose 2` | reader (P) |
| Double Feature | `*doubleTick, *creepLoose 1` | `*doubleTick, *creepLoose 2` | multiplier (P) |
| Help Me Out | `bars 4, *barsOnRun 50` | `bars 6, *barsOnRun 75` | reader (P) |
| Deluxe Cage | `*barsUp 50, bars 4` | `*barsUp 50, bars 6` | multiplier (P) |
| Biggest Giveaway Ever | `scareLoose 2, *giveaway 3` | `scareLoose 3, *giveaway 4` | reader (P) |
| Ghost Story | `*creepLoose 1, *creepByFright 50` | `*creepLoose 2, *creepByFright 75` | reader |
| Ringing Ears | `*creepLoose 1, *creepLooseByNoise 33` | `*creepLoose 2, *creepLooseByNoise 50` | reader |
| Packed House | `bars 4, *barsByHeads 4, shutNow` | `bars 6, *barsByHeads 6, shutNow` | reader (an empty cage keeps the 4) |
| Squeeze In (built) | `bars 3, barsByPush 100` | `bars 5, barsByPush 150` | reader, used up |
| Mixed Company (built) | `bars 3, barsByClasses 6` | `bars 5, barsByClasses 9` | reader |
| Check the Locks (built) | `draw 1, drawByBars 8` | `draw 1, drawByBars 6` | reader |

With these floors, every reader among the pool's 56 cards with a "Reads" count has a floor at no count. Every
converter spends what it reads: Mosh Pit, Rattle the Bars, Behind the Bars, Cage Match, Carry the Set, Lights
Flicker, Reaction Shot, Short Circuit, The Front Row, Premiere Night, The Big Reveal, Cool Down and Solid Gold Bars.
Empty the Warehouse makes its count from the hand it gives away, so the hand is its floor.

**Promise 17's words** once the floors land: "A converter spends what it reads, and a route's reader has a floor."
These are the synthesis's words. P-rules writes them with the floors. Its example (`test/rules.test.ts` `promise17`)
plays every `reader` at no count and reads its floor, and plays every `converter` at a count and reads the spend. The
example fails on any reader built without a floor.

### F3. Status words the pool's answers make false (synthesis 7 and 10)

The notes, as the pack's cards make them true:

- Cornered: "Cornered: it got out of your cage, and each of its hits lands half again as hard for each time, until it
  is caged. There, There takes it off. Cut to Black skips it for one move."
- Starstruck: "Starstruck: its hits are a quarter softer until it is caged. Short Circuit cashes it in."
- Counted: "Counted: every hit lands harder by the count. Lose Count lowers it. Cut to Black skips it for one move."

**How.** Each lowering operation (`uncorner`, `unstar`, `uncount`, `unbonus`) names, in `mechanics/types.ts`, the
statuses it acts on and its verb. P-marks renders each note's last sentences from the pack's cards that carry such
an operation (TT-0.4: a list comes from the list the rule reads). So a note says what the pack holds, and a pack with
none of these cards reads as today.

**The test, in the same edit as each card.**

- The contract seat adds a `cage.check` rule: a card with a lowering operation whose status's note does not name it
  is a fault. It also adds a planted break that the rule catches: a pack with There, There and the old note.
- P-marks writes a test that plays each answer card and reads the note: There, There on a Cornered loose thing,
  Short Circuit on a Starstruck one, Lose Count and Cut to Black on the count.

### F4. The copy rule for powers (synthesis 9, new item 16)

"Every power adds per copy, with no exception. A second copy down does its act again on top of the first."

- A power with a number adds its number. Night Shift draws one more card for each copy. Live Stream, Overnight
  Challenge, Nightmare Fuel, Superfan and Biggest Giveaway Ever add their n. Speaker Stack, Contagious, Help Me Out and
  Deluxe Cage add their percent. Everybody Back In's echo and The Crowd Goes Wild's wild add as built.
- The Front Row gives Block equal to the Hype times its copies, and spends the Hype once.
- Make Some Noise!, Scaffolding and Double Feature work as section 3 says (B2, B5, B13).

**The test.** The contract seat makes every field of `Powers` (`mechanics/types.ts`) a number, never a `boolean`, so
the types cannot hold a switch. Its test plays two copies of every `power: true` kind on one fake room and reads twice
one copy's act past its floor. The test fails on the probe's `amp` and `scaffold` until B2 and B5 are in.

### F5. The Build's count (synthesis 8.1)

The Build row of 8.1 changes as follows.

**Scaler (count).** "Your bars", which Double Up, Rattle the Bars, Behind the Bars, Check the Locks and Cage Match
read. Every door takes every bar (promise 5), so the count's height comes from the keepers. The player arranges them:

- Scaffolding keeps the bars for the fight.
- Measure Twice keeps them for the turn.
- The Old Padlock and Folding Chairs keep what a door leaves standing.
- Toolbox puts bars up at the fight's start.
- Gaffer Tape and Steel Bars' weld limit what a cut takes.

**Starter fills it?** "A turn's worth." The starter's three Put Up Bars put up 6 bars each. A hand holds 1.5 of them
on average, which is 9 bars, and the next door takes them. A starter deck banks more only on a turn with no door: an
empty cage keeps its bars. That turn costs the room's hits, which `fights.safe-wait` reads.

**First reading for the routes measure's "alone" arm.** These are the draft faces, at a starter turn's 9 bars:

| Card | Result at 9 bars |
|---|---|
| Double Up | 24 bars standing |
| Rattle the Bars | 4 Fright on every loose thing, 5 bars left |
| Behind the Bars | 4 Block, 5 bars left |
| Check the Locks (F2's floor) | 2 cards |
| Cage Match | 9 Fright on one thing, no bars left |

The Act 2 spike's bank is 36 to 75 (8.3), so the starter fills an eighth to a quarter of it.

**If `discover:routes` calls a Build reader self-starting**, its mend is a count the player arranges, never a cap.
The readers are re-pointed to the bars a door left standing: a `kept` count in `CageState`, set by each door and read
by the readers.

The plan's archetypes comment says this (`yard/games/beast/bible/plan.ts`).

### F6. Seven things with no operation (synthesis 12.1, 13; done in the lane)

**What waits.** Three cards and four trophies wait on asks to the harness:

- Instant Replay waits on `A3-replay`.
- Training Montage waits on `A3-tier-up`.
- Solid Gold Bars waits on `A3-spend-money`.
- Ruth's Bookmark, House Account, Knitting Basket and Tea Cosy wait on `A3-run-trophies`.

**What the plan does.** The plan counts them out. `yard/games/beast/bible/plan.ts` gains `WAITING`, with each of the
seven by key and its ask, and `DECIDED`, the synthesis's sizes. The counts are derived from the two:

| Count | Value | What it holds |
|---|---|---|
| `cards` | 122 | the starter's 4 kinds and 118 reward kinds: 35 common, 53 uncommon, 30 rare |
| `relics` | 56 | 17 common, 19 uncommon, 11 rare, 9 boss, none on Nan's shelf |
| `scalers` | 55 | Solid Gold Bars reads prize money, so it is counted out |

**What changes in the synthesis.** Section 12.1's "written with its data and its test marked to wait" is replaced:
none of the seven is written until its ask lands. When an ask lands, its author removes the thing from `WAITING`,
writes the thing and its played test, and the counts take it back. The boss offer is three of nine. Section 8.5's
lines 2 and 12, and Solid Gold Bars in line 4, wait with their cards. A3's integrator turns `POOL_IN` true against
these counts, so the pack can equal the plan with no stub (L52, P6).

**Tests** (`yard/games/beast/test/plan.test.ts`):

- "counts out what waits on an ask, and the pack holds none of it".
- "break: a stub of Instant Replay or Tea Cosy in the pack, caught by the waiting list".

A planted copy of the plan that counts the three cards back in fails the first test.

### F7. Not You (synthesis 5.8 and 9)

**What `releaseOne` does.** The thing in the cage that pushes least goes back out at half its nerve. On a tie, it is
the first one in.

- Its panic is gone, as when a burst lets a thing out.
- It is not Cornered, and its escapes do not rise.
- The release is not a burst. No trophy that reads a burst hears it: Catch and Release, Glow Stick, The Padded Cage.
- On an empty cage, Not You lets nothing out, and its bars still go up.

**Why it stays out.** Not You's own `loud` step is quiet. There the run-in finds the thing at half its nerve, so it
stays out. It runs in again only when it is frightened to its nerve (promise 3).

**Words:** "The thing in the cage that pushes least goes back out at half its nerve. Put up 4 bars."

**Test (P-build).** Not You on a cage of two things at their nerve:

- The least pusher stands loose at half its nerve, with no Cornered and no escape counted.
- The other thing stays in.
- Both are unchanged after the card's `loud` step.
- A Surprise! that lifts the released thing to its nerve runs it in.

### F8. `players/census.ts` has an owner (synthesis 12.3)

P-rules owns `yard/games/beast/players/census.ts`. It writes six route decks, each holding the route's makers and
readers from its Act 2 deck in 8.3, one copy each:

| Route | Deck |
|---|---|
| show | the built eight, plus `thumbnail` and `megaphone` |
| volume | the built seven, plus `mosh_pit` |
| dread | `under_bed`, `cold_spot`, `overnight`, `night_terrors`, `boo`, `flicker` |
| crowd | `pile_in`, `bump`, `plus_one`, `last_one`, `squeeze_in`, `head_count`, `lean_in_hard` |
| build | `scaffolding`, `steel_bars`, `double_up`, `rattle`, `measure`, `check_locks` |
| giveaway | `give_away`, `gift_card`, `prize`, `bargain_bin`, `bars_house`, `free_samples`, `last_to_leave` |

Two existing tests hold this:

- `test/census-routes.test.ts` holds `censusRoutes`' ids equal to `ROUTES`. It fails as soon as the contract seat sets
  `ROUTES` to six, until the six decks are in. P-rules extends its per-route checks to the six.
- `test/plan.test.ts` holds `plan.archetypes` equal to `ROUTES` once `POOL_IN` is true.

### F9. Cut to Black leads with its answer (synthesis 5.2)

The faces are `unbonus, scare 8, star` and `unbonus, scare 11, star`. Its words open with "Its next move takes no hit
bonus", not "Frighten a thing 8". So it no longer opens as Surprise! and Over Your Shoulder do (B5.29-look-alike).

Test: P-marks' words test reads the first clause. `page.look-alike` reads it at the gate.

### F10. The Padded Cage: why its act changed (synthesis 6.2)

**As built:** "The first burst each fight leaves nothing Cornered."

**In the pool:** "A burst lets things out at three quarters of their nerve, not half."

**Why** (LN85). With "first" removed, the built act would let a player burst the cage every turn at no rising cost.
The burst's Cornered is what makes a repeat cost more (B5.29-fights-end; the soft lock of LN152 and LN154). So the
trophy keeps a softening, a cheaper cage again, and leaves the escalation whole.

**Its price.** Things let out nearer their nerve also run back in sooner, onto the bars the burst took. Promise 7's
"half its nerve" is a trophy exception while it is held, as section 9 lists.

## Not this seat's

**O1 to O7** are readings for the owner, and **T1 to T4** are tuning data for A6 (`run/results/A3/r1/p0/referee.md`
3 and 4). Nothing here changes them. Two of this seat's mends bear on them:

- F1's numbers on Special Guest and On Camera add no new count to the screen (O1). Each mark was on the screen already;
  each now shows a number.
- F5 gives T1's self-starting reading a first number for the Build.

## Verification

- `vitest --project game` passes on the plan's dependents: `plan`, `promises`, `census-routes`, `scales`, `story`,
  `rules`, `pilot`, `game`, `rules-file` and `dare` (10 files). `tsc -p games/beast/tsconfig.json` is clean.
  `pnpm yard check --check mechanic.contract --game beast` passes (examined 8).
- The planted copy of the plan that counts the three waiting cards back in fails "counts out what waits on an ask".
  The break test catches a stub card and a stub trophy.
- I did not run `pnpm game --game beast`, the gate or any measure: only an integrator runs the whole-game loop, and
  the pool is not built.
- No card, trophy, foe or place is added, renamed or dropped in the content, and none is dropped from the design (the
  seven are counted out of the plan, not out of the pool). So the art handoff is not written again.

## Decided in this seat

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The seven waiting things are counted out of the plan (F6) | Write them and keep them out of every offer, named in `plan.unfired` | A stub's words promise what the engine does not do (L52), and counting them out lets `POOL_IN` hold the pack equal to the plan | Empty `WAITING` in `bible/plan.ts` and name the seven in `plan.unfired` |
| Starstruck softens by one share at any number of stacks (F1) | Core `dealsLess` by stacks | A softening that compounds per stack is a safe wait (LN180); `dealsLess` is core's for every game; the stacks pay through Short Circuit | Add a per-stack `dealsLess` to core and reword the note |
| Premiere Night is no longer used up (F1) | Keep it used up for the Giveaway's count | It spends all the Hype it reads; caps are removed by default | Make it kind A X again |
| Five used-up readers and Sticky Note's one card are kept (F1) | Remove each | The reasons in F1 (LN296, B5.29-fights-end, judge-sameness) | Remove one, through the tuning stage's proposal gate |
| Floors on all fourteen readers (F2) | Name some makers and leave them floorless | Promise 17's purpose: a route card drawn without its count is not a blank (LN79) | Drop a floor and give the card role maker or multiplier |
| Carry the Set spends the Block (F2) | It keeps the Block | LN141: turning defense into more defense while both protect pays twice | Keep the Block, and read it first under LN141 |
| The Build's count is named "your bars", banked by keepers (F5) | Re-point the readers now to bars a door kept | Every door takes every bar, so the starter fills one turn's worth; the routes measure decides | Build the `kept` count now |
| Not You lets a thing out at half its nerve, not Cornered, and is no burst (F7) | At its Fright (it runs straight back in), or Cornered | Promise 3's run-in at the card's own loud step | Give it the burst's Cornered |
| No exception to the per-copy rule; The Front Row's Block is times its copies (F4) | The Front Row works once | A copy that does nothing is a switch (B2 to B5) | Name The Front Row as the exception in 9.16 |
| `T5-second-route` stays open for the author part | Answer it from the design | The ask closes on a reading of the built pool on the trusted player | Answer it with synthesis 14's design |

## Late notes

`run/late-notes.md` held 131 rows (LN6 to LN416, S1-Q1, S1-Q2) at the start, at each append to the notes and before
this report. No row came while I worked.

| Row | | How, or why not |
|---|---|---|
| LN30 | taken | No name is added or changed by this seat. The titles list stays filled and linted, as the synthesis left it. |
| LN176, LN183 | taken | Every card stays. Special Guest and On Camera gain numbers, and fourteen readers gain floors (F1, F2). |
| LN247 | taken | The plan counts the pool less the seven waiting things: 122 cards and 56 trophies, well past the probe's floor (F6). |
| LN256 | taken | The Build's and the Crowd's census decks are given to P-rules (F8). The Build's count is named, with its partners (F5). |
| LN364 | not mine | The opening's ten wait on ask `A3-nan-draw`. That is the author part's work; no finding of the referee's bears on it. |
| LN152, LN154 | taken | Not You does not run a thing straight back in (F7). The Padded Cage keeps the burst's escalation (F10). Empty the Warehouse stays used up, so a fight keeps cards to finish it (F1). |
| LN172, LN174, LN229 | taken | Special Guest and On Camera each get a number, a sentence and a `CountDef` (F1). The status notes name their answers (F3). |
| LN177, LN189 | taken | The used-up readers are kept as the Giveaway's price, and section 11's used-up row is 40 (F1). |
| LN179, LN180 | taken | Starstruck's softening is kept at one share so it is no safe wait. The Build's banking turn is named for `fights.safe-wait` (F1, F5). |
| LN7, LN12, LN194, LN195 | taken | Caging stays the only way out of a fight, and Not You only lets a thing out of the cage. The hundred is untouched. |
| LN14 | taken | Each reader's `scales` is unchanged. The floors are adders and say no count. |
| LN384 | taken | Nothing is discarded. The seven waiting things are counted out of the plan, not out of the pool. |
| LN385 | taken | This is the one fix round. What is left is named for the part and the stage that own it. |
| LN412 | taken | No rule, finding or question about a name. |
| LN153 | not mine | No finding bears on it. Duck stays kept (synthesis 9.7). |
| LN170, LN171, LN173, LN175 | not mine | The owner's readings (referee O1 to O3). The cage has no pot. |
| LN10 | not mine | The owner's reading (referee O6). |
| LN246, LN252 | not mine | T4's and T5's twins of LN247 and LN256, which are taken above. |
| LN6, LN9, LN178, LN188 | not mine | T1's: the theme and the research. |
| LN8, LN11, LN15, LN18, LN19, LN21, LN192, LN196, LN197, LN198 | not mine | T2's: the story. |
| LN13, LN31, LN32, LN33, LN35, LN199, LN201, LN386 | not mine | T3's mechanic rounds. |
| LN36, LN38, LN232, LN248, LN249 | not mine | T4's module. |
| LN37, LN41, LN42, LN250, LN251, LN253, LN254, LN255, LN354 | not mine | T5's slice and its tuning data. |
| LN16, LN17, LN22, LN23, LN24, LN25 | not mine | T6's style and screen. |
| LN26, LN27, LN28, LN29, LN34, LN40, LN43, LN115, LN116, LN119, LN124, LN127, LN151, LN155, LN156, LN160, LN163, LN165, LN169, LN181, LN182, LN184, LN185, LN193, LN200, LN203, LN204, LN205, LN206, LN207, LN208, LN230, LN356, LN367, LN383 | not mine | T7's screens, art and client. |
| LN39, LN125, LN161, LN415 | not mine | A1's. |
| LN44, LN293 | not mine | A2's. |
| LN388, LN390 | not mine | A6's tuning. |
| LN389 | not mine | F3's. |
| LN126, LN399, LN400, LN401, LN402 | not mine | G2's and G4's screens. |
| LN403, LN416 | not mine | G1's and G3's art. |
| LN202 | not mine | G5's audio. |
| LN231 | not mine | W1's wiki. |
| LN20, LN186, LN187 | not mine | The harness's and the run's. |
| S1-Q1, S1-Q2 | not mine | The owner's questions on the licence and the hook. |

## Done and open

**Done.** All ten of the referee's gate findings are mended.

- F1 to F5 and F7 to F10 are amendments to the synthesis for the author part. Each says what changes and the test
  that its builder writes with it.
- F6 is in the plan, with two tests.
- F8 is held by two tests that already exist.

**Open**, worst first:

1. `T5-second-route` is open. It needs the author part's integrator to read the built pool on the trusted player
   (synthesis 14).

**Left.**

- The author part builds every amended row in the same edit as its test: F2's promise 17 words and example, F3's
  `cage.check` rule and notes, F4's `Powers` type and copy test, F7's Not You test and F9's words.
- The seven waiting things wait on asks `A3-replay`, `A3-tier-up`, `A3-spend-money` and `A3-run-trophies`.
- A3's integrator turns `POOL_IN` true in `test/plan.test.ts` once the pool is in.
- No measure was run: the pool is not built.
