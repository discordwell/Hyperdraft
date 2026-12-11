# Why delve played the way it did

What you said, what we found, and why. **Measured** means we ran it. **Guess** means we argued it and have not run it.

- **Light the Room "didn't disappear sometimes."** It never leaves its block; you laid it once and it stayed. The light that sometimes left was the Lampstone, which in your build left only on the meadow, 1 of the 5 times you laid it. Guess: the two read as one card. We also caught the screen promising that Light the Room would clear the meadow's last block; a fix and a test are ready.
- **"A dud, taking up space."** Measured: the space is your opening hand. Each fight deals two built things first, and Light the Room counts as one, so it pushes out the Cairn or the Wall. That drops the computer's wins, playing well, from 88 in 100 to 74, the same as a dead Rubble. Dealt like any other card, it wins about as often as with no Light the Room at all: it pays for its place, and no more.
- **"Cairn first."** You did, 49 times in 50. The computer built its row one card at a time, so it could not see two cards that only pay together, and took what paid now. Let it try each card in every block, and its wins go from 61 in 100 to 88 (measured).
- **"Small decks are stronger."** Measured, and steeply: any one card added costs that good player about 14 wins in 100, a Rubble or a Pick alike. Taking the first card offered at every reward drops it from 88 to 9.
- **"Empty rubbles" (we read: the Rubble card) and "weak basic starters."** Delve's starter is not weak basics: half its ten cards raise or count the others, and the deck wins when they meet. One added card cuts the last act's turns where four of them meet from 60 in 100 to 41 (measured). So a bigger deck never softens the Rubble. Guess: a starter of plain hits and guards would.
- **"Struck Lode is weak but okay for ore."** Measured, and you have the reason: its worth is the raises its ore buys. A computer that digs well raises 16 times a run anyway, so Lode adds nothing. One that digs badly raises 5 times and wins 3 in 100; with Lode it raises 16 times and wins 56.
- **Why, in one line.** The run grows at the forge, not in the deck: the ten starter cards, raised, are the engine, so every added card dilutes it, and a spike also takes the engine's place in the opening hand.

---

## For the maintainer and the next stages

### Footing

- **Code.** The trunk `yard-trunk` at 9cbd0289a. `yard/games/delve` is unchanged since f4ed0f17b, which the readers used. The owner played builds 2e351b61 and 3842eef2 (one content hash, the older rule). This seat changed nothing in the trunk or a lane, and did not read the gameplay lane.
- **Readers.** Four readers (fault, dud, plain, decks) and an independent check, which reran each reader on seeds it had not used. The readers' reports are `check/in/<reader>-report.txt`. The check's report is `page/check-result.txt`, taken from the workflow journal (row 10).
- **Paths.** A path is under `/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-why-scratch/` unless it starts with `yard/`, `games/` or `docs/`, which are in the trunk.
- **Three players, three instruments.** They disagree, so every number names its player.
  - *Shipped expert* (`sim:runs --skill expert`, T2 at beam 10, ore priced at 1): wins 0 of 500 Hard runs with the starter and takes no reward card. The dud reader therefore measured fights won a run and Act 1 cleared.
  - *Strong player* (`notes/delve-balance/drive.ts --beam 60 --ore-share 3`, round 5's): wins 61.0% of Hard runs with the starter under the trunk's built rule (forge order FD, dev seeds 0 to 199).
  - *Mended player*: the strong player with insertion growth (`plain/insertion-search.patch`), 88.5% on the same seeds. LN90 says a measure from a player who misses the plain play is not trusted, so this seat read the cards again with it.
- All runs are Hard and paired by seed. Intervals are 95%. "Points" are points of runs won out of 100.

### What each reader found, and what survived the check

| Reader | Its cause | Held on new seeds | Did not hold |
|---|---|---|---|
| fault | A client fault: the page keeps its own rule on which light leaves its block. F1: Light the Room on the meadow's face. F2, trunk only: the Lampstone in the caves and the Old Country. Reading of his words: he expected Light the Room to leave as the Lampstone does. | Test red 3 of 6 on a clean trunk, green 6 of 6 with the fix. The client suite fails the same 44 tests before and after. Delve's engine tests pass 396 of 396. | The reading is ranked too high: only the Lampstone ever left in his play (1 of 5), so "sometimes" fits it. "Taking up space = its block" is measured against. He never met F1 in his recorded runs. |
| dud | Light the Room costs about a fight a run (shipped expert). Its block is not the cost. The expert lays it where the Cairn goes. Struck Lode is the strongest card, through its ore loop. | -0.89 [-1.14, -0.65] fights on dev 500 to 999. Placement reproduced from stock run logs (the Cairn held in 66 of 83 first Works where Light the Room went down beside it). The `--card` tier defect. | "The player is the largest part" holds on 1 seed set of 3, about 40% on the other two. "56% of Act 1 fights end within 3 Works" is 61% bare and 70% with the card. "Ore is scarce for the owner": he ended runs holding 21 to 35 ore he could not spend. Struck Lode's strength is the shipped expert's alone (this seat, below). |
| plain | The strong player lays its Cairn in the plain place 86.5% of the time. Misses are mostly ties under the leaf's cap. Rows grown only rightward prune set-up cards. Insertion lifts the starter from 60.5% to 86.0%. | 86.4% on dev 0 to 199. Insertion +27.5 [+21.3, +33.7] (55 gained, 0 lost). A deck with no set-up card plays the same. At an equal leaf budget insertion still wins, +13.5 [+8.6, +18.4]. | "Only rightward" is a special case: leftward-only growth gains +5.0 [-2.6, +12.6]. The cause is growth along a single order, which prunes any pair whose worth is joint. The cap as the reason for ties was shown on 3 Works. |
| decks | Delve's starter is the engine, not weak basics, so LN77's premise is false here. "Empty rubbles" is the Rubble card. | Its sources quote exactly, and its local citations say what it says. Taking every first offer collapses under the mended player too (88.5% to 9.0%). | Starter copies were 40% of his offers, not 47%. His 39% skip rate is a whole-run rate; Baalorlord's is about 30%, not 13%. Several claims of design intent have no source. "The best deck is the starter" was never set against a selective drafter. |

### The theory, and the tests that hold it

**The theory, in five parts.** Parts 1 to 4 are measured. Part 5 is argued, beside a measured fault.

1. **The run grows at the forge.** The strong player raises the starter 16.55 times a run and wins 61.0%. The same player pricing ore at 1 raises it 4.74 times and wins 3.0%.
2. **The starter is an engine of named cards, so every added card costs.** Five of its ten cards raise, double or count the others: Cairn, Read the Grain, Chisel, Swing Through and Drive Home (`games/delve/mechanics/course/kinds.ts:29-74`). A turn's worth comes from them meeting in one hand. One card added, live or dead, makes them meet less often and costs the mended player 14 to 15 points, mostly in Act 3.
3. **The opening-hand rule deals a spike in the engine's place.** Each fight's first hand takes up to two cards that stand or are spikes, in the shuffle's order (`games/delve/mechanics/course/index.ts:145-151`, `firstHand: 2` in `tuning.ts:19`). The starter has three such cards (Cairn, Drystone Wall, Lampstone). A Light the Room or Struck Lode in the deck takes one of the two places. That is most of Light the Room's cost for the mended player: 14.5 of 14.5 points on dev seeds, 13.0 of 18.0 on confirm seeds.
4. **The planning player as built cannot see joint value.** It grows a row one card at a time along one order and keeps the best partial rows. A set-up card is worth nothing until the cards it lifts are laid after it, so it is pruned. This doubles the cost of every added card.
5. **Argued: the two lights read as one card.** In his build the Lampstone left its block only on the meadow, and Light the Room never leaves. Laid, both wear the lamp glyph, and their words open with the same sentence. **Measured beside it:** the page's own copy of the rule was wrong (F1, F2).

**The tests.**

| Part | Test | Result | Player | By |
|---|---|---|---|---|
| 1 | Ore priced at 1 instead of 3, starter | 61.0% to 3.0% (-58.0 [-65.1, -50.9]); raises 16.55 to 4.74 a run | strong | page |
| 1 | Struck Lode added, ore priced at 1 | 3.0% to 56.0% (+53.0 [+45.7, +60.3], 109 gained, 3 lost); raises 4.74 to 16.02 | strong | page |
| 1 | Struck Lode added, ore priced at 3 | raises 16.55 to 15.29; it costs runs (below) | strong | page |
| 2 | One card added: a second Rubble, a Pick, Light the Room, Struck Lode | each -14.0 to -15.0; none differs from a second Rubble (Light the Room -0.5 [-7.8, +6.8]; Pick -1.0 [-3.8, +1.8]; Struck Lode 0.0 [-6.8, +6.8]) | mended | page |
| 2 | Where that cost lands | runs lost in Act 3 (fights 17 to 19): 20 of 200 bare, 37 to 47 with a card added | mended | page |
| 2 | Works whose hand holds the Cairn, Drive Home, Read the Grain and Swing Through (a standing Cairn counts) | Act 3: 59.9% bare; 41.3% with a Rubble or a Pick; 39.7% with Light the Room. Act 1: 16.7%, 11.2%, 10.3% | mended | page |
| 2 | Take the first card offered at every reward | 61.0% to 1.0% as built; 88.5% to 9.0% mended | strong, mended | check |
| 3 | Light the Room not dealt into the opening hand | 74.0% to 88.5%, +14.5 [+8.5, +20.5], 35 gained, 6 lost; equal to the bare starter (+0.0 [-4.6, +4.6]) and +14.0 over a second Rubble. Confirm seeds 0 to 199: 68.0% to 81.0%, +13.0 [+7.6, +18.4], 30 gained, 4 lost; against the bare starter -5.0 [-10.3, +0.3]. | mended | page |
| 3 | Struck Lode not dealt into the opening hand | 74.5% to 86.0%, +11.5 [+6.3, +16.7] | mended | page |
| 3 | What the opening hand holds at the first Work of a fight | Cairn 74.6% bare; 62.8% with Light the Room dealt in; 72.4% with it dealt normally (72.3% with a second Rubble) | mended | page |
| 3 | Health lost in a regular Act 3 fight | 9.6 bare; 11.6 with a Rubble; 13.7 with Light the Room; 10.9 with it dealt normally | mended | page |
| 3 | Light the Room's other parts | beside its block from Work 2: +0.0 [-3.4, +3.4]; Struck Lode silent: -2.0 [-5.1, +1.1]; count from 3: +1.5 [-2.0, +5.0]; from 4: -1.0 [-5.8, +3.8], though it then deals 24.7% of all damage | mended | page |
| 3 | The same parts with the shipped expert | Light the Room -0.89 [-1.14, -0.65] fights a run; beside its block -0.90; silent -0.59; not dealt into the opening hand -0.65; count from 4 +1.72 | shipped expert | dud, check |
| 4 | Insertion growth, starter | 61.0% to 88.5%, 55 gained, 0 lost | strong | check (plain: 60.5% to 86.0% on confirm seeds) |
| 4 | Insertion with no set-up card in the deck | 3.06 fights won either way; first-Work rows differ in 0 of 200 runs | strong | check |
| 4 | The run's first Work, the same state both ways | rows differ in 25 of 200 runs, and 24 of the 25 add a Cairn, Swing Through or Read the Grain. Dev seeds 1000234, 1000360 and 1000374: as built the Cairn stays in hand; with insertion it goes on block 1 | strong | check, page |
| 4 | One card added, as built | -25.0 (Rubble) to -34.5 (Struck Lode); Light the Room -28.0 [-35.5, -20.5]. A Pick is worse than a Rubble by 5.5 [-10.5, -0.5]; with insertion the gap is gone | strong | page |
| 4 | Works with a Cairn in hand, a block free and no Cairn laid | 3.0% of Works bare; 11.8% with Light the Room; 15.8% with Struck Lode | strong | page |
| 5 | His six light lays, replayed in his build with hashes checked | the Lampstone left its block once (meadow, r-ff54ee30 #59) and stayed four times (caves, Old Country); Light the Room stayed (r-23b58354 #527 to #537) | owner | fault, check |
| 5 | F1 and F2, the page's face words against the engine's Work | red 3 of 6 on the trunk; green 6 of 6 with `fault/fix-face-cover.patch` | | fault, check |

**Struck Lode, which the players disagree on.** For the shipped expert it is the best card: +1.78 [1.48, 2.08] fights a run (dud). That player prices ore at 1, so Lode gives it the raises it never digs for. For the strong player it costs 34.5 points as built and 14.0 mended, a second Rubble's cost, because that player digs anyway (15.29 raises with it, 16.55 without). Most of that cost is the opening hand (11.5 points back when it is dealt normally). Taking it only at 70% health or more gave +0.69 ±0.49 fights against +0.60 ±0.29 always (shipped expert, dud), so "a play when ahead" is not seen yet.

**Light the Room, what is left once it is dealt normally.** Dealt normally, it is neutral or close to it: 88.5% against the bare starter's 88.5% on dev seeds, and 81.0% against 86.0% on confirm seeds (-5.0 [-10.3, +0.3]). A higher count does not change that: from 3, 88.5%; from 4, 87.5% (-1.0 [-6.0, +4.0]). Its runs are lost to health in Act 3's regular fights (fights 17 to 19), and more damage does not buy that health back. So the measure says what LN78 asks of it: to be a card a deck wants, it has to give something that saves those runs. **Guess:** its light taking a move from a foe below the meadow, as it already does for night things on the meadow, would do more than a bigger number.

### The page seat's arms

The theory for each batch was written before it ran (`page/notes.md`). Footing: the trunk's built rule, the starter, forge order FD, dev seeds 0 to 199 unless marked, 200 runs an arm, Hard, take none, two workers under the worker lock. The bases reproduce the check's rows exactly (200 of 200 fight rows identical). Scripts: `page/probe/page-batch.sh` to `page-batch6.sh`. Rows: `page/out/runs/`. Summaries: `page/out/arms.jsonl`. Pairs: `page/out/pairs-batch1.txt` to `pairs-batch6.txt`. Tables: `page/out/act3.txt` and `page/out/meet.txt`.

| Added to the starter | As built (strong) | vs bare | Mended | vs bare | vs a second Rubble, mended |
|---|---|---|---|---|---|
| nothing | 61.0% | | 88.5% | | |
| a second Rubble | 36.0% | -25.0 [-31.9, -18.1] | 74.5% | -14.0 [-19.2, -8.8] | |
| a Pick | 30.5% | -30.5 [-37.6, -23.4] | 73.5% | -15.0 [-20.3, -9.7] | -1.0 [-3.8, +1.8] |
| Light the Room | 33.0% | -28.0 [-35.5, -20.5] | 74.0% | -14.5 [-20.8, -8.2] | -0.5 [-7.8, +6.8] |
| Light the Room, beside its block from Work 2 | 25.0% | -36.0 [-43.5, -28.5] | 74.0% | -14.5 [-20.6, -8.4] | |
| Light the Room, count from 3 | | | 75.5% | -13.0 [-18.9, -7.1] | +1.0 [-6.1, +8.1] |
| Light the Room, count from 4 | | | 73.0% | -15.5 [-21.9, -9.1] | -1.5 [-8.8, +5.8] |
| Light the Room, not dealt into the opening hand | | | 88.5% | +0.0 [-4.6, +4.6] | +14.0 [+8.3, +19.7] |
| Light the Room, not dealt in, count from 3 | | | 88.5% | +0.0 [-4.6, +4.6] | |
| Light the Room, not dealt in, count from 4 | | | 87.5% | -1.0 [-6.0, +4.0] | |
| Struck Lode | 26.5% | -34.5 [-42.1, -26.9] | 74.5% | -14.0 [-20.1, -7.9] | 0.0 [-6.8, +6.8] |
| Struck Lode, silent | 32.5% | -28.5 [-35.9, -21.1] | 72.5% | -16.0 [-22.1, -9.9] | |
| Struck Lode, not dealt into the opening hand | | | 86.0% | -2.5 [-7.8, +2.8] | +11.5 [+5.7, +17.3] |
| nothing, ore priced at 1 | 3.0% | -58.0 [-65.1, -50.9] | | | |
| Struck Lode, ore priced at 1 | 56.0% | +53.0 [+45.7, +60.3] over ore-at-1 bare | | | |

The opening-hand finding again, on confirm seeds 0 to 199 (mended):

| Added to the starter | Won | vs bare | vs a second Rubble |
|---|---|---|---|
| nothing | 86.0% | | |
| a second Rubble | 69.5% | -16.5 [-22.5, -10.5] | |
| Light the Room | 68.0% | -18.0 [-24.5, -11.5] | -1.5 [-7.9, +4.9] |
| Light the Room, not dealt into the opening hand | 81.0% | -5.0 [-10.3, +0.3] | +11.5 [+6.3, +16.7] |

The Cairn is in the first Work's hand in 74.1% of fights bare, 61.8% with Light the Room dealt in, and 72.2% with it dealt normally.

### Notes to file

Each sentence is ready for `pnpm yard note --game delve --by maintainer --placed <stage> "<sentence>"`. They are in stage order: T3, T4, T5, T7.

| # | Stage | Note | Evidence |
|---|---|---|---|
| 1 | T3 | The mechanic's document says the run grows at the forge and not in the deck: the strong player raises the starter 16.55 times a run and wins 61.0% of Hard runs, the same player pricing ore at 1 raises it 4.74 times and wins 3.0%, and with the insertion search any one card added costs 14 to 15 points of runs won, so a reward card has to buy back a deck place before it can lift a road (LN77, LN84, LN86). | `page/out/pairs-batch1.txt`, `page/out/pairs-batch2.txt`, `page/out/act3.txt` |
| 2 | T3 | The mechanic's document says the starter is the row's engine and not weak basics, since five of its ten cards raise, double or count the others and one added card cuts the Act 3 Works in which the Cairn, Drive Home, Read the Grain and Swing Through meet from 59.9% to 41.3%, so LN77's 'a card taken is better than the cards it sits among' cannot hold until the starter or the draw changes (LN75, LN77, LN84). | `page/out/meet.txt`; `check/in/decks-report.txt` section 5 |
| 3 | T3 | LN89's Cairn first is written in the mechanic's document as the wider play LN90 names, a card that lifts the cards to its right laid before them, because forcing only the Cairn first changed 138 Works and 0 of 200 runs for the strong player, while letting the search lay any card on any free block gained 55 runs and lost none (LN89, LN90). | `plain/notes.md` (F4 force, B0-bare); `check/out/arms.jsonl` (C-B0-bare, C-B5-bare) |
| 4 | T4 | The first hand that T4 builds from round 6's 2.12 ('two built things, a spike first') does not deal Light the Room or Struck Lode first, because with the insertion search Light the Room dealt into the opening hand by the trunk's rule costs the starter 14.5 and 18.0 points of Hard runs won on two seed sets and dealt like any other card costs 0.0 and 5.0, Struck Lode gets 11.5 points back the same way, and a spike-first rule would deal them into every opening hand they reach (LN78, LN88, LN92). | `page/out/pairs-batch4.txt`, `page/out/act3.txt`, `page/out/pairs-batch5.txt` (confirm seeds); `docs/yard/delve/mechanic/synthesis.md` line 96 |
| 5 | T4 | LN92's question whether Light the Room keeps its block or leaves it as a Lampstone does is answered by measure against LN88: moved beside the course after its first Work it wins the same 74.0% of Hard runs with the insertion search as when it keeps its block (+0.0 [-3.4, +3.4]), so its block is not what it costs, and it keeps its block (LN78, LN87, LN88, LN92). | `page/out/pairs-batch3.txt`; for the shipped expert, `check/out/dud/analysis-vs-bare.txt` |
| 6 | T4 | The course module's turn search grows a row by laying the next card on any free block, before, between or after the cards laid (grownInto in yard-why-scratch/plain/insertion-search.patch), since growth along one order prunes a set-up card before the cards it lifts are laid; with the strong player on Hard it takes the starter from 61.0% to 88.5% of runs won (55 gained, 0 lost) and leaves a deck with no set-up card as it was, and its regression test is that on dev seeds 1000234, 1000360 and 1000374 the run's first Work lays the Cairn on block 1, where the search as built keeps it in hand (LN89, LN90). | `plain/insertion-search.patch`; `check/out/arms.jsonl`; `page/out/runs/P-B0-bare.works.jsonl` and `P-B5-bare.works.jsonl` (fight_1, Work 1) |
| 7 | T4 | The Lampstone's words stop opening with 'Stays on its block and fires at every Work', the sentence Light the Room's words open with, since the Lampstone leaves its block after the Work it is laid, and Light the Room's words say that it keeps its block for the fight (LN87). | `check/in/fault-report.txt` section 1 (`words.ts:93-118`, `:112`) |
| 8 | T5 | Light the Room is retuned from its measured cause (LN78, LN85, LN86, LN88): with the insertion search, dealt into the opening hand it costs the starter 14.5 and 18.0 points of Hard runs won on two seed sets, a second Rubble's cost, and dealt like any other card it costs 0.0 and 5.0, while moving it off its block and starting its count at 3 or 4, dealt either way, change nothing, so its retune starts from the opening-hand rule and then gives it something that saves health in Act 3's regular fights, where its runs are lost. | `page/out/pairs-batch3.txt`, `pairs-batch4.txt`, `pairs-batch5.txt`, `pairs-batch6.txt`, `act3.txt` |
| 9 | T5 | Struck Lode stays as built (LN80) and the weak-card measure counts its ore by the raises it buys (LN81): a player that digs makes 16.55 raises a run without it and 15.29 with it, so with the insertion search it costs 14.0 points of Hard runs won, a second Rubble's cost and 11.5 of them from the opening hand, while the same player pricing ore at 1 goes from 4.74 raises and 3.0% to 16.02 raises and 56.0% with it, so its worth is the digging a player does not do. | `page/out/pairs-batch1.txt`, `pairs-batch2.txt`, `pairs-batch4.txt`, `act3.txt` |
| 10 | T5 | LN93's trial of a starter of plain hits and guards is read with the insertion search, because with it one added card of any kind costs the starter 14 to 15 points of Hard runs won and taking every first offer drops it from 88.5% to 9.0%, so a deck place's price is the game's and not only the player's (LN75, LN77, LN93). | `page/out/pairs-batch1.txt`; `check/out/arms.jsonl` (C-B5-bare-any) |
| 11 | T5 | No card or road number from the shipped expert, or from the strong player as built, is carried into tuning until it is read again with the insertion search and ore priced at 3, since those two alone move the starter from 3.0% to 88.5% of Hard runs won, halve the cost of every added card, and turn Struck Lode from the shipped expert's best card into a second Rubble's equal (LN86, LN90). | `page/out/pairs-batch1.txt`, `pairs-batch2.txt`; `dud/notes.md` |
| 12 | T7 | The fight page reads what will stand on the seam's face from the forecast's own Work, through a new Outcome.onFace, and keeps no copy of which light leaves its block, so Light the Room laid on the meadow's face is said to cover it and a Lampstone laid there in any place is said to leave it open; the fix is yard-why-scratch/fault/fix-face-cover.patch and its regression test is client/test/light-leaves.test.tsx from yard-why-scratch/fault/test-light-leaves.patch, red 3 of 6 on the trunk and green 6 of 6 with the fix (LN87). | `fault/fix-face-cover.patch`, `fault/test-light-leaves.patch`, `check/fault-test-red.txt`, `check/diag-face.test.patch`, `check/client-unblocked-fixed.txt` |
| 13 | T7 | The fight page renders a hand that holds Drive Home again: client/table.tsx opLine has no case for the hitStanding op that T4 round 3 gave Drive Home (bbf921057), so the page goes blank whenever Drive Home is drawn, and 44 of the delve client suite's 268 tests fail on the trunk at 9cbd0289a, those 44 being its regression test. | `check/client-before-fails.txt`; `fault/shots/trunk-4913-drive/002-rest.png` |
| 14 | T7 | A built Light the Room is drawn as a light that keeps its block, not as the crystal Temper and Struck Lode wear, and the laid lamp glyph is no longer shared by the light that stays and the light that leaves, so a player tells the two apart at a glance (LN87). | `check/in/fault-report.txt` section 1 (`client/table.tsx:1007`, `:1153`, `:1160`); `fault/shots/r4-cage/` |

Notes 6 and 12 are the fixes for faults a person reported (LN89, LN87), each with its regression test named. Note 13 is not a reported fault, but the page it breaks is the one he plays.

### Asks for the harness

Each is a check or a player change that would have found this before a person did, for every game. Most useful first.

1. **Mend the planning player before it measures anything (LN86, LN90).**
   - *Player change:* the harness's turn search grows a row through many orders (insertion growth), as a step any game's module can take. Delve's `grownInto` is the first.
   - *Check:* at every stage that reads whole runs from a search player (T3, T5, A3 and A4, the routes measure), rerun the stage's headline arm with a wider player (insertion growth, or the same growth at five times the beam), paired by seed, and read the per-turn record.
   - *Fails when* a wider search, scored by the same leaf, beats the row laid by more than 1 HP in more than 2% of turns, or when the headline arm moves with a 95% interval that excludes 0.
   - *Cost:* one more arm per headline, about a minute for 200 delve runs at beam 60 on two workers. Insertion scores about 1.6 times the leaves a Work.
   - *Would have found:* the held Cairn (LN89), that round 5's road ranking was the player's, and that every added card's cost was doubled by the player.
2. **A measuring player that uses the run's growth, held against a person (LN86).**
   - *Reads:* the measuring player's bare-starter rate and raises a run, beside a person's recorded runs on the same difficulty.
   - *Fails when* the measuring player wins less than the person (the shipped expert: 0 of 500 Hard runs; the owner: 2 of 5), or makes far fewer raises a run than the strong player.
   - *Cost:* reads the base arm and the recorded runs. Nothing new runs.
   - *Would have found:* that the shipped expert skips the forge (ore priced at 1: 4.74 raises a run, 3.0% for the strong player), and so why it rates Struck Lode its best card.
3. **A dud census for every offered card, with its parts (LN79, LN81, LN85, LN86, LN88).**
   - *Reads:* at T5, and at T3 for each new card, three arms paired by seed with the mended player: the deck; the deck and the card; the deck and a never-laid card. Pay = (deck and card) - (deck and dead card). Price of a place = deck - (deck and dead card).
   - *Fails* a card whose pay is not above zero, unless the run resource it gives (ore, gold) is mostly spent by the act's end and the deck ends the act stronger (LN81).
   - *Prints, for a failing card:* the same arm with the card not dealt into the opening hand, beside its block, and silent; its pay by Works stood against the fight-length table; whether the player lays it in a set-up card's place; the act where its runs are lost.
   - *Cost:* the pool plus two arms, plus three per failing card: under an hour for delve's 22 kinds at 200 runs.
   - *Would have found:* Light the Room's dud and its cause (the opening hand) before the slice was played, and that a deck place costs 14 points.
4. **Two players on every card number, with a sign check (LN86).**
   - *Reads:* the census with the mended player and with the shipped expert.
   - *Flags* a card whose effect changes sign between them. The stage explains it before tuning.
   - *Cost:* doubles the census.
   - *Would have found:* Struck Lode (the shipped expert's best card, a Rubble's equal for the mended player) and the disagreement between round 5's referee and the dud reader.
5. **Growing a deck pays (LN75, LN77, LN84, LN93).**
   - *Reads:* at T3, arms that take none, take every first offer, and take only what the census says lifts the deck. The last needs a selective drafter, which the harness lacks. Also the cost of the eleventh, twelfth and fifteenth card, live and dead, and the share of Works in which the starter's named cards meet, by act.
   - *Fails when* the selective drafter does not beat take-none by the second act's boss.
   - *Cost:* four to six arms, and the drafter.
   - *Would have found:* in round 1, not round 6, that almost no reward is worth taking.
6. **Any rule that deals cards first names the cards it may deal (T3, T4).**
   - *Reads:* every rule that moves cards to the top of the pile (delve's first hand), with the census rerun with each rare card both dealt first and dealt normally.
   - *Fails when* dealing a card first lowers the deck by more than the interval.
   - *Cost:* one arm per rare card that the rule can reach.
   - *Would have found:* that the first hand, not the card, made Light the Room a dud.
7. **The page keeps no copy of an engine rule (T7).**
   - *Reads:* a generated client test. For every card kind, in every place, on every block (the seam's face included), lay the card, read the page's words on what will stand after the Work, run the engine's Work, and compare.
   - *Fails on* any disagreement.
   - *Cost:* seconds.
   - *Would have found:* F1 and F2.
8. **Every card renders, and the trunk refuses a red client suite (T7 and the merge).**
   - *Reads:* the fight page rendered with each card kind in hand; and each game's client suite at the merge into the trunk (11 s for delve).
   - *Fails on* a throw, or on a red suite.
   - *Would have found:* the Drive Home blank page, which reached the trunk with 44 red tests.
9. **Look-alike cards (T4, T7).**
   - *Flags* two cards that share a laid glyph or an opening sentence and differ in a rule the player watches, such as keeping or leaving a block.
   - *Cost:* a compare of strings and glyphs.
   - *Would have found:* the Lampstone and Light the Room pair, the argued cause of LN87.
10. **A run that stalls is not scored as a loss.** A run that ends at the stall cap with no health lost in its last 10 Works fails the measure. Seed 2000094 (plain): the player waited 57 Works because the leaf prices the next wave lower while it waits.
11. **Fix: `--card` deals the starter a tier down.** `packages/sim/src/harness.ts:56-61` (`startingDeck`) gives no tier, and `core/run/new-run.ts:128` then makes each card tier 0. So every `sim:runs --card` and `card-arms` arm plays delve's stone starter at wood (`check/out/dud/tiercheck-report/`). The fix is `dud/card-tier-fix.patch`. Its regression test: a `--card` run's first hand shows the starter at the game's `starterTier`. Recheck any delve number made with `--card`.

### Still not known, and the cheapest test for each

1. **Which light "didn't disappear sometimes."** The Lampstone's place-keyed leaving fits "sometimes" and "even when it did"; the expectation that Light the Room leaves fits "didn't disappear". The logs cannot settle it. *Cheapest test:* one question to him, with two pictures: `fault/shots/owner-fell-lamp/013-work.png` (the meadow Lampstone leaving) and `fault/shots/r4-cage/` (Light the Room standing). Or wait: the trunk now moves the Lampstone in every place, so if the words come back, they are about Light the Room itself.
2. **Why a spike in the opening hand costs Act 3 health.** Measured: 13.7 health a regular Act 3 fight against 10.9 dealt normally, and the Cairn, Wall and Lampstone each start fewer fights in hand. Not known: which missing card does the harm. *Cheapest test:* read the first hands of the Act 3 fights in `page/out/runs/P-B5-lightroom.works.jsonl` against health lost; no new runs.
3. **Does a starter of plain hits and guards make a taken card pay (LN77, LN93)?** *Cheapest test:* two starters (as built; Cairn, Read the Grain, Swing Through and Drive Home swapped for Picks and Braces and offered as rewards), each with take-none and take-every-first-offer, insertion search: four arms, about five minutes.
4. **Is the starter still the best deck against a selective drafter?** The harness has none. *Cheapest proxy:* take only cards that, dealt normally, beat a second Rubble in this seat's table (today Light the Room, +14.0, and Struck Lode, +11.5), with the opening-hand switch on: one arm.
5. **Is the price of a place set by Hard's Rubble and the draw rule?** *Cheapest test:* the five one-card arms on Regular (no Rubble), and again with the draw at blocks plus three: ten arms, about fifteen minutes.
6. **Is Light the Room on block 1, left of a Cairn, a miss?** Argued not: its hit reads no tier (`work.ts:273-276`), so a Cairn left of it raises nothing there. The mended player lays it on block 1 in 47% of its lays. *Cheapest test:* force the Cairn first in rows that hold both, insertion search: one arm.
7. **Ties under the leaf's cap.** The cap as the reason for the strong player's Cairn ties was shown on 3 Works. *Cheapest test:* rescore the 140 tie breaks in `check/out/runs/C-B0-bare.works.jsonl` with the uncapped leaf; no new runs.
8. **Struck Lode "a play when ahead."** Only the shipped expert measured it, and the intervals overlap. *Cheapest test:* the strong player with ore priced at 1, taking Struck Lode only at 70% health or more against always: two arms.
9. **How far this seat's arms travel.** The opening-hand finding holds on two seed sets (dev and confirm, 0 to 199). The other new arms are on one seed set (dev 0 to 199) and one rule (the trunk's built rule, not round 6's). *Cheapest test:* rerun `page/probe/page-batch.sh` on confirm seeds (about fifteen minutes), and the opening-hand pair once T4 has built round 6.

### What this seat ran, and what it left

- A detached, sparse worktree of the trunk at 9cbd0289a in `page/wt`, with the check's probe patch (`check/plain-probe-plus-check-controls.full.patch`). The dud reader's three switches were merged into it by hand: `DUD_BESIDE` and `DUD_START` in `work.ts`, and `DUD_NOFIRST` in `index.ts`. They are saved as `page/page-dud-switches.patch` (on top of the check's patch). The whole tracked diff is `page/page-scratch-tracked.patch`. The worktree is removed.
- 26 arms of 200 runs and two smoke runs of 2 runs, in six batches, on two workers under the worker lock (`probe/locked.ts`). Readers: `page/probe/card_place.py`, `meet.py`, `act3.py`, and the check's `pair_runs.py`.
- No server was started, and no port from 4832 to 4870 was touched. Every process this seat started has exited. Nothing was committed.
- The progress log is `page/notes.md`.
