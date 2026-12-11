# T3 r5 p0, judge-buildable: can each draft be built in this engine and proved by its checks

The drafts are in the gameplay lane (`yard-trunk-lanes/gameplay`, head `b466a9722`), `docs/yard/delve/mechanic/draft-*.md`.
Line numbers below are theirs. I changed no file in the lane and ran no measure of my own. I read each draft, its
report, its probe's changes against the lane's module, and its own output files in its scratch folder. The engine's
facts are from `yard/games/delve/mechanics/course/` (`work.ts`, `standing.ts`, `scales.ts`, `data.ts`, `kinds.ts`,
`index.ts`), `yard/packages/discover/src/routes.ts`, `yard/harness/checks/bold/` and `yard/harness/targets.ts`.

## Ranking

| Rank | Draft | Its routes by the harness's measure | Whole runs on Hard, the strong player | What its checks would say today |
|---|---|---|---|---|
| 1 | draft-1, a kind built for each road | 3 arranged at the tool's seed. Read at all twelve seeds: over the line at seed 3 (all three) and seed 7 (Temper) | Confirm seeds, 200 runs: cairn 27.5%, mason 22.0%, smith 4.0%, bare starter 3.0% | `bold.routes` passes. `bold.spike-proved` passes on its three cards at 10 of 12 seeds. `bold.one-route` fails by construction |
| 2 | draft-3, three stones, no scaler in the starter | 3 arranged at the tool's seed. Of 4 seeds read, 3 hold a failure, and seed 6 reads one route | Confirm seeds, 500 runs: cairn 9.2%, hone 6.2%, mason 4.2%, bare starter 0% | The only draft whose three route checks can all pass at the tool's seed. It moves the starter, two rarities and the meadow, and leans on an opening choice that is not built |
| 3 | draft-4, three stacks | 2 arranged, Temper dead. The printed table is two runs joined | Confirm seeds, 200 runs, another forge list: cairn 73.5%, Temper 22.0%, mason 17.0% | `bold.routes` passes at the line's edge. The third route cannot be proved. `bold.one-route` fails by construction and in fact |
| 4 | draft-codex, gates on growing spikes | 3 arranged at a quarter of the lab's shape. 2 at the lab's shape, on the rule one edit earlier | Confirm seeds, 100 runs, prepared decks: Hones 47, mason 19, Temper 11. From rewards: 2, 5, 1 | The smallest patch, and `bold.one-route` can pass. Two of its scalers still grow at every Work, and the bare starter clears Act 1 in 74 of 100 |
| 5 | draft-2, three engines | 2 arranged. Its own Temper reads self-starting | Dev seeds only, 200 runs: cairn 16.0%, mason 6.5%, Temper 0 of 800 | `bold.spike-proved` fails on a card this draft changed. `bold.one-route` fails by construction. No confirm seed |

No draft is another game's turn under new names. All five keep the course whole, with no energy and no typed list. I
rank none last on that ground.

## The simulations first

All five measured on the real module in a scratch copy, so the fights are the same game. Their strong player is the
balance read's in all five. Two drafts changed how it is run, and their win rates do not compare with the others':
draft-4 raises the wall early at the forge (l.408 to 412: the bare starter as built reads 60.5% where the read's list
gives 33.5%), and draft-codex starts its route arms with prepared decks (l.192).

| Draft | Random, greedy, search | Does a turn hold a choice | Does a spike go off |
|---|---|---|---|
| draft-1 | 3,600 fights: 0 to 11%, 63 to 88%, 88 to 100% (l.460 to 474). Greedy is the search at a beam of 1 | Order beats a random order in 40.5% of the meadow's turns, 100 confirm seeds (l.577), under LN30's line | Yes, three: 15.05, 8.79 and 10.85 with partners (l.493 to 495); the Act 2 boss in 2 to 4 Works (l.303 to 321) |
| draft-3 | 100 dev seeds a route: Act 1 0%, 1 to 5%, 88 to 99% (l.238 to 244). Greedy is the beam of 1 | 32.7% on 20 dev seeds (l.285), the lowest read | Yes at the tool's seed: 9.92, 12.85, 6.33 (l.199 to 201). Each wins under one run in ten |
| draft-4 | 40 fights a deck: random 0 to 5%; greedy and beam 10 identical; beam 60 wins 97.5 to 100% with partners against 82.5 to 92.5% (l.515 to 534) | Not read under its rule | Two by the measure (15.05, 25.23). Temper reads dead (l.488). One route wins three to four times as often as the others (l.425 to 430) |
| draft-codex | A separate toy: 40.5%, 61.0%, 90.0% (l.151 to 155). A random player that wins two fights in five is not this module | Not read on the module (l.210) | With a prepared deck, yes. From rewards the routes are found in 1 to 5 runs of 100 (l.204 to 206) |
| draft-2 | Random 0%; the shipped greedy players clear Act 1 in 74.5 to 88.0%, the search 97.5% (l.399 to 402). Not the same fights | 35.4% on 20 dev seeds (l.403) | Two. Temper wins no run of 800 (l.370 to 371) |

By the simulations alone: draft-1, draft-3, draft-4, draft-codex, draft-2. My lens does not move that order. It
widens the gap at the top and says what the first two still owe.

## What holds for all five

- **The gate's three parts are met by each.** Every change sits in `games/delve/mechanics/course/` (I compared each
  copy with the lane: 22 to 48 changed lines of `work.ts`, a counter or two in `standing.ts`, words in `scales.ts`,
  terms in `value.ts`). None adds a contract member, none touches `noise`, each keeps the five growth systems.
- **Each is S to build.** The dear part is not the rule. It is the reference player's leaf, which each draft changed
  to make its routes playable, and the meadow's and Hard's sizes after it.
- **`bold.spike-proved` cannot pass for any of them at A3.** Light the Room and Struck Lode add one at every Work and
  read self-starting in every draft's own run. LN71 leaves them. The count each should read instead is in three
  drafts in the same words: Light the Room the lights set this fight, Struck Lode the ore dug this fight (draft-1
  l.666 to 669, draft-3 l.428 to 430, draft-4 l.182 to 186).
- **The measure's filler holds the partners.** A count of a common built kind reads over the line at any seed whose
  draw holds two of that kind. Draft-1's seed 3 reads no arranged route at all (`out/routes/rH/f3.md` in its scratch
  folder); draft-3's seed 6 reads one. Ask `T3-filler-partners` is open on it. Until it is answered, LN63's "at every
  one of the tool's seeds" cannot be shown by any draft of this family.
- **The first minute's order line falls** in every draft that read it (40.5, 35.4, 32.7%), and two did not read it.
  LN65 routes the remedy to T5.

## Routes that ask nothing

| Draft | The route | Why it asks nothing | The count the player should arrange instead |
|---|---|---|---|
| all | Light the Room, Struck Lode | Each grows at every Work by itself | Lights set this fight; ore dug this fight |
| draft-2 | Temper counts itself and the Hones (l.67) | Two tiers on every edge with no Hone; 2.23 alone and 2.51 among filler, self-starting (l.308) | The Hones standing, and nothing alone (draft-1 l.109 to 111) |
| draft-codex | Temper and the Fold keep one more at every fire (l.37, l.263) | The height comes from Works waited. The partner is one card that opens the gate: a Sledge, or a Topple beside the starter's wall (l.69 to 70). Its own `scales` words end in `turns` (l.119) | The Hones or walls standing when the gate card fires. Keep the gate if wanted |
| draft-3 | Temper counts the Hones in the deck (l.49) | The count is set at the draft. In the fight nothing is built for it (l.57 to 58). Two Hones in a filler draw read 3.06 (l.215) | The Hones standing. Draft-3 measured that and lost (l.99 to 102) because Temper held a block; draft-1's Temper beside the course answers it (l.104 to 107) |

Drafts 1 and 4 have no such route among the cards they changed. Draft-1's Drive Home keeps a free 2M from the
starter's own Cairn (l.164 to 165) and sits on the line at seed 3 for it (l.509).

## Draft by draft, through the lens

### 1. draft-1

- **Built how.** Three counters read the course's own `built` list. Ops gain fields (l.210 to 212). Temper moves beside
  the course after its Work, the Lampstone's existing step, and gains a third reach word (l.211). The module's `check`
  must allow a spike that counts and does not grow (l.213); `data.ts` refuses one today.
- **Proved how.** The best of the five: one decided rule (`out/H.json`) read whole, the tool's seeds 1 to 12, dev and
  confirm seeds, as-built controls on the same draft lists, and the promises with their breaks named for T4 (l.680 to
  683).
- **What the checks cannot pass.** `bold.one-route`: the measure counts a deck as riding an arranged route when it
  holds the scaler and one partner (`rides`). The starter holds Drive Home and a Cairn, so every deck rides the cairn
  route. The draft says so (l.670 to 673). The smith at 4.0% is LN71's Temper clause met only just, on leaf terms the
  probe wrote (l.215, l.674 to 675).
- **A build risk.** The probe knows a Cairn, a Hone and a wall by the shape of their ops. A second card that raises
  every card to its right would count as a Cairn.
- **Take.** The whole rule as the base: a kind built for each road, the rise, Folds and Tempers that do not stack
  (l.72 to 107); Temper beside the course; the twelve-seed table as the form of proof (l.505 to 519); section 17.
- **Drop.** The starter holding Drive Home with its Cairn, as it stands (l.162 to 165): it fails one check by
  construction. The smith's whole-run numbers as proof until the leaf is T4's (l.608 to 609).

### 2. draft-3

- **Built how.** The same counters, plus Temper's count set in `init` from the run's deck (l.350; `init` already reads
  `es.run.deck`). It also changes the starter, makes Cairn common and Drive Home rare, and sizes the meadow again
  (l.46 to 52). The first morning's choice of scaler needs A1's run layer, which is not built (l.352); the runs stand
  in for it by putting the scaler in the deck.
- **Proved how.** The largest whole-run population, on confirm seeds. A true greedy player. Seeds chosen to be each
  route's worst, and reported where they fail (l.213 to 221).
- **What the checks cannot pass.** At seed 6 the count of separate routes is one. The Fold alone reads 2.18 with three
  copies, close under the line at the tool's own seed (l.201). The first minute is the lowest read. Every route wins
  under one run in ten, so Hard is sized again below the meadow (l.422 to 424): the widest change downstream.
- **Take.** The reason the starter holds no scaler with its partner (l.81 to 86): it is the rule `bold.one-route`
  enforces. The greedy player as a beam of 1 (l.234 to 236, ask `T3-greedy-turn`). The worst-seed method.
- **Drop.** Temper reading the deck (l.49). The Fold at a flat 8 a point (l.50), self-starting at two of four seeds.
  The starter, rarity and meadow changes as one package: LN71 asks every other rule left as it stands.

### 3. draft-4

- **Built how.** The same counters. Temper's number is set each Work from the Chisels laid to its right (l.146 to
  148), read from the row as laid. The Fold's bonus is a flat 32, not the Fold's M (l.95). No starter or meadow change.
- **Proved how.** Not as one rule. `out/r-final/routes.md` in its scratch folder reads the Fold self-starting (4.34
  alone) and one arranged route; `out/r-firstfree/routes.md` reads two, under another first step for Temper. The
  draft's table takes the Fold's row from one and the others from the other (l.495 to 498). The module's `scales` was
  not changed: the measure read a stand-in (l.478).
- **What the checks cannot pass.** Temper reads dead in both runs and the draft did not find why (l.576 to 577), so
  its third route has no proof the harness can read. `bold.one-route` fails by construction, and the whole runs agree
  with it: the cairn stack wins 73.5% and nothing else passes 22%.
- **Take.** The Fold's first drystone wall paying nothing as a measured lever (l.135 to 138): arranged at 1.18 alone,
  at half the wins. The forge-list finding, for A2 (l.408 to 412).
- **Drop.** Temper on Chisels laid this Work (l.146 to 156). The joined table. The wall-early forge list as this
  stage's baseline.

### 4. draft-codex

- **Built how.** The smallest patch (139 changed lines), with the card words and `scales` in it. Its typecheck log is
  empty, as a clean run leaves it. It keeps `grows` on every spike, so the module's `check` does not move. It names
  cards by id inside the Work.
- **Proved how.** Its lab table (l.177 to 186) is 12 fights an arm with a shortlist of 4, which is not the lab's
  shape. The run at the lab's shape, `out/routes-final.md`, was made on the copy before the last change to Drive
  Home's floor; it reads two separate routes, with Temper joined to Light the Room's self-starting one. The final rule
  was never read at the lab's shape. Confirm bands 1600 and 1700 were spent on earlier versions of the rule (l.214).
- **What the checks cannot pass.** LN43: the bare starter clears Act 1 in 74 of 100 and the draft keeps the sizes
  (l.210). A route needs one card and no more: the Fold with a Topple, a common card, and the starter's own wall reads
  13.50 (l.180). No seed whose filler holds a Topple or a Sledge was read.
- **Take.** A starter's scaler that counts a kind the starter does not hold, with a fixed floor outside the
  multiplier (l.68, l.214): `bold.one-route` can pass with Drive Home still in the starter. The plants for T4's
  examples (l.123). The shape of LN70's check (l.137), for the harness seat that builds it.
- **Drop.** Spikes that still grow at every fire (l.37). Folds and Tempers that add up (l.69 to 70). The rule that
  shows a hidden intent when the hand holds no answer (l.86): unproved, and outside LN71. The toy simulation as
  evidence.

### 5. draft-2

- **Built how.** The plainest rule: static counts, spikes stay on the course, no new reach. Card data names the kind
  a card counts (l.225). It sizes the meadow again (l.110 to 114).
- **Proved how.** Dev seeds only, the sizes found on the same seeds (l.468 to 469), the tool's seed 1 only.
- **What the checks cannot pass.** `bold.spike-proved`, on its own Temper (l.308). LN71's Temper clause: no run won.
  `bold.one-route` by construction.
- **Take.** Card data that names the kind counted, parsed and checked, in place of draft-1's recognising a kind by
  its ops. A wall that strikes as it first stands (l.100 to 102), measured from 2.0% to 6.5%. Where each route dies
  (l.375 to 390), for A3.
- **Drop.** Temper counting itself (l.67). The resized meadow. Every whole-run number as proof.

## What the base owes before it can be proved

1. **The starter must not hold a scaler together with its partner**, or `bold.one-route` fails whatever the pool
   does. Two measured ways exist and neither is free: draft-3's (the scaler leaves the starter: Act 2 falls to 0.4%
   for the bare starter and the first minute to 32.7%) and draft-codex's (the scaler counts a kind the starter lacks:
   Act 1 fell to 74 of 100 at the kept sizes). The synthesis picks one and reads Act 1 and the first minute again.
2. **Card data names the kind a card counts as** (draft-2 l.225), so the pool can add a second partner kind for the
   smith without a change to the Work (draft-1 l.613 to 614).
3. **The smith's proof waits on the leaf** T4 builds (LN64). Until then its 4.0% is a number of the probe's player.

## The gate, part by part

No check is registered. For each part of the gate's words, what I did and where it is.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits | Read each draft's change against the module and the contract's `scales`, `init`, `check` and `value`. All five fit without a new member. Drafts 1 to 4 change the module's own spike rule (a spike that counts and does not grow); draft-codex keeps it. Draft-3 adds one field of course state set in `init` | "What holds for all five"; each draft's "Built how" |
| Three or more growth systems | Each keeps the decided five, four of them multiplying in one Work. The round changes only the fourth | "What holds for all five" |
| The risk module writes none of the defining module's state | No draft's probe touches `mechanics/noise`. Draft-1's Temper rings once a fight where it rang every Work, which changes what fork `spike-bill` reads, not who writes | "What holds for all five"; draft-1 |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN71. None was added while I worked.

| Row | | How, or why not |
|---|---|---|
| LN1 | not mine | T0's |
| LN2 | taken | Read each draft for another game's turn under new names: none |
| LN3 | taken | Read each count for a typed list: none completes one |
| LN4 | not mine | The rows judge's lens |
| LN5 | not mine | Four Dollars' figures |
| LN6 | not mine | T1's |
| LN7 | not mine | The rows judge's lens; I wrote no name |
| LN8 | not mine | T2's |
| LN9 | not mine | T6's |
| LN10 | taken | Drafts ranked by their simulations first, not by argument |
| LN11 | not mine | T1's |
| LN12 | not mine | I wrote no identifier |
| LN13 | not mine | T2's |
| LN14 | not mine | T2's |
| LN15 | not mine | T6's |
| LN16 | not mine | T6's |
| LN17 | taken | Judged against the harness's own checks; did nothing by hand that a check does |
| LN18 | not mine | T6's |
| LN19 | not mine | Round 1's starting points |
| LN20 | taken | The base stands in all five; no draft was marked down for keeping it |
| LN21 | taken | Asked nobody; each choice is in the result's decisions |
| LN22 | not mine | The art plan |
| LN23 | not mine | T4's forks |
| LN24 | not mine | T4's |
| LN25 | not mine | T7's |
| LN26 | not mine | T4's |
| LN27 | not mine | T5's round 2 |
| LN28 | not mine | A1's; noted where a draft leans on the unbuilt run layer |
| LN29 | not mine | A2's |
| LN30 | taken | The first minute's two lines used as a measure each draft was read against |
| LN31 | not mine | T7's |
| LN32 | not mine | T5's |
| LN33 | not mine | T7's |
| LN34 | not mine | I wrote no string a player reads |
| LN35 | not mine | T5's |
| LN36 | not mine | A1's |
| LN37 | not mine | T7's |
| LN38 | not mine | A1's |
| LN39 | not mine | T7's |
| LN40 | not mine | A1's |
| LN41 | not mine | A4's |
| LN42 | not mine | A2's |
| LN43 | taken | Act 1 for the strong player with the bare starter read in each draft; draft-codex marked down for 74 of 100 |
| LN44 | taken | Every route read for one that asks nothing, with the count to arrange instead |
| LN45 | not mine | A4's |
| LN46 | not mine | A1's |
| LN47 | not mine | G1's |
| LN48 | taken | A draft that moved more than the scalers is marked for it (draft-3's starter and sizes, draft-2's sizes) |
| LN49 | taken | Each open item carries `ask` and `band` |
| LN50 | taken | The same |
| LN51 | taken | Read in each draft: the bare starter's wins and two drafted decks above it |
| LN52 | not mine | A2's |
| LN53 | not mine | A1's; draft-codex's display exception named as unproved |
| LN54 | not mine | A4's |
| LN55 | not mine | A1's |
| LN56 | taken | Drafts that changed how the strong player is run are named, and their rates not compared |
| LN57 | taken | Checked each probe states `scales` in the module; draft-4 used a stand-in |
| LN58 | taken | No draft cut the scaler's size to pass; none marked up for a lower height |
| LN59 | not mine | A2's |
| LN60 | not mine | T6's |
| LN61 | not mine | T6's |
| LN62 | not mine | Round 4's work, which this round replaces |
| LN63 | taken | Seeds 1 to 12 used as the form of proof; only draft-1 read them all |
| LN64 | taken | The leaf each draft changed is named as the part of its proof that waits on T4 |
| LN65 | not mine | T5's; named as where the first minute's remedy is routed |
| LN66 | not mine | A2's |
| LN67 | not mine | T4's |
| LN68 | not mine | T7's |
| LN69 | not mine | G1's |
| LN70 | taken | Each draft read for one ability carrying a deck not built round it; the check itself is the harness's |
| LN71 | taken | The whole judgment: each route's whole-run wins and shares, and what was left as it stands |

## Decided in my seat

| Choice | The alternative | The evidence | How to overrule |
|---|---|---|---|
| The order: draft-1, draft-3, draft-4, draft-codex, draft-2 | Draft-3 first, as the only one whose route checks can all pass at the tool's seed | Draft-1 is read at twelve seeds and on confirm seeds with two roads above one run in five; draft-3 fails at three of four seeds and moves the starter, the rarities and the meadow | Take draft-3 as the base at the synthesis |
| Draft-codex ranked under draft-4 for spikes that grow at every Work | Read them as arranged, as the lab does, and put it third; LN44's rule lists "turns invested" | The brief ranks down a scaler that grows each turn by itself however well it combines; its own `scales` words end in `turns`; L76 | Swap ranks 3 and 4 |
| Verified from the seats' own output files, and reran no measure | Run the routes measure again for each draft at twelve seeds | The files exist and disagree with two drafts' tables where it matters; a full reading is hours under the worker lock and is the referee's | Send a referee the two readings named under draft-4 and draft-codex |
| `bold.one-route` failing by construction counted against drafts 1, 2 and 4 | Count it against the measure, which reads a route by holding and not by damage | The target's own note: a route the starter carries rides every deck | Ask the harness for a share by damage, then read draft-1 again |

## Done

- Read the brief, the late notes, the five reports and the five drafts whole, round 4's place in them, the course
  module, the routes measure and the three route checks.
- Compared each probe copy with the lane, file by file.
- Read each draft's routes outputs and found two tables that are not one run of the decided rule.
- Ranked, with what to take and drop by line.

## Open, worst first

1. No draft's routes hold at every one of the tool's seeds, because the filler holds the partners. Ask:
   `T3-filler-partners`. Band: `bold.spike-proved`.
2. The first-ranked draft fails `bold.one-route` by construction. Ask: none. Band: `bold.one-route`.
3. Light the Room and Struck Lode read self-starting in all five; LN71 leaves them. Ask: none. Band:
   `bold.spike-proved`.
4. The first minute's order line is under LN30's line in every draft that read it. Ask: none. Band: none.
5. I reran no measure: every number here is a seat's own. Ask: none. Band: none.

## Left

- No measure rerun, and no typecheck of the four copies that did not record one.
- The first minute under draft-4's and draft-codex's rules: unread by them and by me.
- The choice between the two ways to take the scaler's partner out of the starter: the synthesis's.
- The lane's loop was not run: no file of the game changed.
