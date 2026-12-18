# A3 r1 p1: author-3-p-marks (P-marks)

Seat `author-3-p-marks`, part P-marks of the contract (`run/results/A3/r1/p1/contract.md`), stage A3 (the pool) of
`beast`, round 1. Lane: the gameplay lane of beast (branch `yard/beast/A3`), uncommitted for the stage's end. Notes:
`run/notes/A3-r1p1-author-3-p-marks.md`. Scratch: `pnpm yard stage scratch A3 --game beast --round r1 --part p1 --seat
author-3-p-marks` (the fire census, the suite's output, the art handoff against the stage's base).

## 1. Done

- **The marks family whole** (`yard/games/beast/mechanics/cage/ops/marks.ts`). All 15 words of `POOL_WORDS.marks`, each
  with its act, its words, its worth and what it grows with:
  - **Jittery N** (`jitter`, `jitterLoose`). Each card aimed at the thing frightens it N more, once a card, at the cage's
    `aim` point. The stacks add and stay until it is caged.
  - **Starstruck's readers** (`starLoose`, `scareByStar`, `unstar`).
  - **Cornered and the count answered** (`scareByEscapes`, `uncorner`, `uncount`, `unbonus`).
  - **The rest.** `spookLoose` puts one more Spooked on every loose thing. `findAll` finds every hider. `weld`: the
    `cut` point gives nothing until his next turn. `hushNext` acts at the contract's new `hush` point, after every
    lift. `drawMore` is a power whose copies add (F4). `barsByHundreds` counts the block's cells read at `init` and
    this fight's.

  Its state is `MarksState`. It keeps two counts on the screen (`jittery`, `starstruck`; mechanic "the cage") and prices
  its state at the leaf. It exports `jitteryOn`, `jitteryTip` and `hundredsShut` for the view and for TT-0.4's list.
- **The cards, at the skeleton's shape** (`yard/games/beast/mechanics/cage/pool/plain.ts`, 18;
  `yard/games/beast/mechanics/cage/pool/marks.ts`, 16).
  - 34 cards, all at the synthesis's draft numbers: 18 of the probe's rewritten and 16 new.
  - Never Seen This Before and Prize Nobody Asked For take their four-word names.
  - Cut to Black leads with its answer (F9).
  - Instant Replay and Training Montage wait on `A3-replay` and `A3-tier-up`, as `bible/plan.ts` `WAITING` says.
- **The statuses** (`yard/games/beast/content/statuses.ts`).
  - Starstruck never ticks and has no cap (B6). P-rules' `star` words already say "until it is caged".
  - Each note ends with the pack's answer cards, made from the cards that carry an answer word (`ANSWERS`; F3, TT-0.4):
  - "Cornered: … until it is caged. There, There takes it off. Cut to Black skips it for one move."
  - "Starstruck: its hits are a quarter softer until it is caged. Short Circuit cashes it in."
  - "Counted: every hit lands harder by the count. Lose Count lowers it. Cut to Black skips it for one move."
- **Tests** (`yard/games/beast/test/pool/marks.test.ts`, 70, all pass). They cover:
  - each word played on a fake room;
  - Starstruck lasting past a move, Steel Bars against a guard's Cut the Bars, Night Shift's six-card hand (promise
    12's five and one more), and Free Samples refused when it would do nothing, each played on the engine;
  - F3: each answer card played, the notes, and a planted pack with no answers;
  - F9's opening;
  - Quiet on Set! under Up to Eleven;
  - Trick or Treat and Final Round played with their other families' words;
  - the readers' growth and each word's worth.

  Mutation checks: with the weld, the hush and Night Shift's draw taken out, 5 tests fail; with the old weld words, 2
  fail; with a word that makes the state on read, 1 fails.
- **The cards' words** were read as the engine renders them (`cageCardText`, which the text game prints). The longest is
  Cut to Black, at 35 words.

## 2. Defects found and fixed here (regression tests in `test/pool/marks.test.ts`)

1. **Steel Bars and the look-alike check.** The weld said "no move takes them down". `page.look-alike`'s reader reads
   "move" as words of what leaves, so Steel Bars read alike with Put Up Bars, Double Up and Lean In Hard. It now says
   "nothing can cut them". Test: "a card of this part that opens as another card of the pack does …".
2. **Bookkeeping read as an act.** A word that only read this family's state created that state. The dry run that
   refuses a used-up card doing nothing (index.ts `spentForNothing`) compares the state as JSON, so it read the new
   state as an act. Only words that write the state create it now. Test: "Free Samples, used up, is refused when it
   would do nothing".

## 3. Checks and readings (run in the lane, on the pool as the parts stood)

- **Pass:** `tsc -p games/beast/tsconfig.json` for my files, the client's tsconfig, `mechanic.contract`,
  `engine.text-from-data`, `engine.player-text-words`, `content.card-words`, `mechanic.scales`.
- **`mechanic.scales-said` fails** on other parts' cards only (Going Live, Live Stream, Superfan, Ringing Ears,
  Contagious and more).
- **`page.look-alike`, `content.count-twice` and `content.counts-explained` threw**, on P-giveaway's `useUpHand`
  ("removeFromHand: card N is still resolving").
- **The fire census**, a small one in my scratch (600 encounters and 60 runs each for random and greedy, 60 T2 runs,
  2 workers):
  - Every P-marks card fires in sampled encounters (21 to 124 plays each).
  - In 60 whole runs most are not yet taken. The pool is 120 cards, so each is offered rarely. The integrator's full
    census reads the gate's runs.
  - All 54 problems are P-giveaway's `useUpHand`.
- **The beast suite** has 27 failures, none in my file. The ones my cards cause are other parts' tests reading the
  probe's numbers (section 5, item 8).

## 4. Asks, the handoff, late notes

- **Filed to graphics** (`run/asks.jsonl`):
  - one ask a new card: `A3-card-cardboard-box`, `-over-shoulder`, `-sneak-peek`, `-quiet-set`, `-night-shift`,
    `-peekaboo`, `-musical-chairs`, `-short-circuit`, `-free-samples`, `-got-you`, `-there-there`, `-lose-count`,
    `-cut-to-black`, `-tally-marks`, `-final-round`, `-trick-or-treat`;
  - `A3-card-renames`: the client plays "A Prize Nobody Asked For" by name, and that fails `client/test/facts.test.tsx`;
  - the counts the screen must draw (TT-0.6): `A3-jittery-count`, `A3-starstruck-stacks` and `A3-hundreds-count`;
  - `A3-marks-terms`: Jittery, and "A Hundred Days" inside Tally Marks, are unmarked capitalised terms
    (`client/test/words.test.tsx`).
- **Answered:** `T7-name-five`.
- **Art handoff** written again (`pnpm art:handoff --game beast`). Its change list against the stage's base (commit
  `5e3c89b62`), for this part's cards:
  - added: `card.beast_cardboard_box`, `card.beast_over_shoulder`, `card.beast_sneak_peek`, `card.beast_quiet_set`,
    `card.beast_night_shift`, `card.beast_peekaboo`, `card.beast_musical_chairs`, `card.beast_short_circuit`,
    `card.beast_free_samples`, `card.beast_got_you`, `card.beast_there_there`, `card.beast_lose_count`,
    `card.beast_cut_to_black`, `card.beast_tally_marks`, `card.beast_final_round`, `card.beast_trick_or_treat`;
  - dropped: none;
  - renamed: none (keys kept; `beast_never_seen` and `beast_prize` take new names).
- **Late notes:** 131 rows, read at the start, at each append to the notes and before this report. None came while
  this seat worked.

## 5. For the integrator and the other parts (paths not mine)

1. **`CagePort.counted(uid)`**, the count's stacks, is needed in `mechanics/types.ts` (the contract), in `port.ts`'s
   real and dry ports, and in `test/helpers/fake-room.ts` (P-rules). Cut to Black reads it through an optional member
   (`ops/marks.ts` `countedOf`). Until it exists, Cut to Black takes Cornered's bonus off but leaves the count on, which
   its words claim it takes. The test plays the count part with the read added.
2. **`counts.ts` `cornered`** (P-rules) claims `loweredBy: []`. There, There lowers it now, so the claim should be
   `["card"]`.
3. **`content/index.ts` `words.statusCounts`** (P-rules) gives Starstruck `"none"`. Its stacks now count.
4. **`rules.ts` `STATUS_LIST`** (P-rules, TT-0.4) can take Jittery from `jitteryOn(s, uid)`.
5. **`words.ts` `MORE`** (P-rules) could join `scareByStar` and `scareByEscapes` to a `scare` before them, and
   `barsByHundreds` to `bars`, so each reads as one clause. It would also stop Tally Marks opening "Put up # bars.".
6. **Sneak Peek** prints core's "Scry 3.". That is the chassis's word, not the game's (cageCardText's core clause).
7. **F3's `cage.check` rule** (a lowering card its status's note does not name) was not written by the contract. The
   notes are made from the pack, and my test holds that.
8. **Tests and examples reading this part's old numbers** (P-rules' paths):
   - `examples/{cards,dare,door}.ts`: Steel Bars at 9 and 14, Jump Scare at 10 with 2 on every loose thing, and
     Selfie's Starstruck lasting until caged. They fail 19 cases of `test/examples.test.ts`.
   - `test/helpers/cage-fixture.ts`: its STATUSES still tick Starstruck.
9. **page.look-alike (advisory).** Used-up cards or cards with fate words that open "Put up # bars." (Squeeze In, Help
   Me Out, Packed House, Bars on the House) pair with Put Up Bars, Steel Bars, Cardboard Box and Tally Marks.
10. **`T5-second-route`** is left to this stage's integrator, as the contract decided.

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Cut to Black reads the count through an optional port member until `CagePort.counted` lands | mirror the cage's count rule in this family's state, or word Cut to Black "from Cornered" alone | the contract forbids a family copying the cage's rules; the port has no read; the words are the synthesis's and the fixer's F3 | add `counted` (section 5, item 1), or change its words |
| Starstruck's status (never ticks, no cap) changed in `content/statuses.ts` | leave B6's status to P-rules | the file is this part's alone; P-rules' `star` words already say "until it is caged" | set `ticks`/`cap` back in `statusTable` |
| Night Shift draws at the contract's `turnStart` point, before core's deal | an `afterDraw` point | the number of cards is the same; the deal's five stands (engine test: a hand of six) | add an after-draw point and move the draw there |
| Counted is not declared as a count of this family | a `CountDef` for it | the synthesis keeps it "as built", a chassis chip; a second hit-bonus count on a foe beside Cornered reads as one job to `content.count-twice` | add it to `counts()` |
| Jittery's Fright is credited to the card aimed, not to Peekaboo | credit the maker (`loseNerveFrom`) | the kit's `frighten` carries panic and the run-in; a family may not copy it | give the kit a `frightenFrom` |
| `starLoose` and `spookLoose` add one stack to each loose thing | a number of stacks | `star` and `spook` add one (B6, B7); the synthesis gives no number | give the words an `n` |
| Tally Marks counts the run's cells and this fight's ("this run") | this fight's alone | types.ts says "on the block"; The Tally Wall reads the block | read `s.cells` alone and drop "this run" |

## 7. Open, worst first

1. Cut to Black does not take the count off until `CagePort.counted` exists (section 5, item 1). Its words say it does
   (L52).

## 8. Left

- Instant Replay and Training Montage: they wait on asks `A3-replay` and `A3-tier-up`.
- The stage's measured readings on the joined pool (the full fire census, routes, the dud census, growth, pool-seen,
  fights end) are the integrator's.
- LN30's titles list fill before names are checked is the integrator's. This part's new names are listed in section 4.
