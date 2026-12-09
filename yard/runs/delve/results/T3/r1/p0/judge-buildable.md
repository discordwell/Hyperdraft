# T3 r1 p0, judge-buildable: can each mechanic be built in this engine and proved by its checks

The drafts are in the gameplay lane (`yard-trunk-lanes/gameplay`, head `c4aa686c`), `docs/yard/delve/mechanic/draft-*.md`.
Line numbers below are theirs. The engine's facts come from `docs/yard/delve/research/engine-costs.md` (§1, §3, §4)
and from the code where the ranking turns on it: `core/src/actions.ts`, `ops.ts`, `statuses.ts`,
`engine/waves.ts`, `sim/src/turn-search.ts`, `sim/src/encounter-search.ts`. The checks are the contract's own
(`mechanic:check`, design-generic A.2), Tier 0, T4's "an example for every promise", A2's behaviour tests and DESIGN
5.5's spike and channel rules. I changed no file in the lane.

## Ranking

| Rank | Draft | Its simulation | Engine size, as I read it | The player it needs | What its checks would say today |
|---|---|---|---|---|---|
| 1 | draft-1, the course | Search 92.1%, greedy 68.8%, 4,000 fights a player. Direct probes of the turn. No spike measure | M for the fight, no L part. Reuses the end-turn payload, card operations and the cost field | The turn search's leaf slot, with a new enumerator. Not measured leaf-only | Examples are easy (one deterministic resolution). Spikes and `progress` fail as written |
| 2 | draft-3, the face | Search 98 to 99%, greedy 78%, 400 fights a player on two pools. Spikes measured in the harness's own terms | L, as it says: the grid. Contained in the module and its panel | The turn search as it is: cuts in the tree, makes at the leaf. Measured at beam 10 | Spike shape passes. One damage channel. The search reads near its ceiling |
| 3 | draft-2, Dusk | Search 85%, greedy 43%, the largest margin. The margin is a rollout player's | M, the smallest but one. One core rule in its way | Rollouts to the night's end. Its own check shows the loss without them | Two of three spikes have the wrong shape. Stalls with no clock. `progress` fails |
| 4 | draft-4, Ground | Search 93.7%, greedy 68.9% (starter), 190 fights a player and deck. Ablations and a search-cost measure | L, as it says, and across core's enemy turn | The turn search as it is. The only draft that measured it as such | Spike shape passes. The most rule interactions to hold. `progress` fails |
| 5 | draft-codex, Held Stroke | Search 69.4%, greedy 27.5%, 160 fights a player. The seam is never cut; one boss is never beaten | M for the fight. The cost is the player | A search several turns deep, which it says itself | Spike shape passes. The proof is the thinnest of the five |

No draft is another game's turn under new names by its own copy checks: none keeps energy, and none completes a
typed list. Whether one reads that way in play is the other judges' lens. I rank none last on that ground.

## The simulations first

**They cannot be compared across drafts by win rate.** LN19 asks for the same fights. Each blind draft wrote its own
twenty fights at its own numbers, so only a draft's own margin and its own probes can be read.

**All five reproduce.** I replayed each without writing in the lane: draft-codex's whole run is byte-identical to its
`output.txt`; draft-3's `--example` is identical to `example.txt`; the traces of drafts 1, 2 and 4 end as their
documents say.

| Draft | Population | Random, greedy, search (won) | What the searching player is | Does a turn hold a choice | Does a spike go off |
|---|---|---|---|---|---|
| draft-1 | 20 fights × 4 decks × 50 dev seeds: 4,000 a player | 44.8, 68.8, 92.1% | Every arrangement of the turn by a one-turn leaf; the best five reranked by six rollouts to the fight's end | Yes, measured two ways: order is worth 5 health or more in 54.8% of turns; a player who ignores order lays a different set in 73.9% (l.491 to 496) | Not shown. It reports how often the spike was laid (l.502 to 503), with no arm without it and no growth figure |
| draft-2 | 44 fight-deck pairs: 8,800 random, 8,800 greedy, 1,760 search | 12, 43, 85% | Flat Monte Carlo, eight rollouts an action to the fight's end, with a dial lookahead by day | Yes for the dusk call: no pair does best at either end (l.395 to 397). The call is narrow (l.399 to 401). A night hour has a median of 4 legal actions | By wins, with and without: 44 to 96%, 58 to 85%, 66 to 73% (l.406 to 411). No growth figure. The first is a tier, not a card |
| draft-3 | 20 fights × 20 seeds, dev pool and confirm pool: 400 a player each | 36, 78, 98% (one-ply 94 to 95%) | A beam of 10 over one turn, each line ending in its best make | Partly. A median of 10 first cuts, and greedy's cut is the search's in 22 to 28% of turns (l.420 to 424). But one-ply nearly matches the search (l.446 to 448) | Yes, in DESIGN 5.5's measure, starter plus one card, both pools (l.426 to 439) |
| draft-4 | 19 fights × 10 seeds: 190 a player and deck; 18 of the fights are Act 1's | Starter: 1.6, 68.9, 93.7% | A model of the engine's turn search: one turn, beam 10 | Yes, by ablation: lifting one card a pace cuts health lost from 10.8 to 4.0 (l.413, 426 to 427) | Yes, in 5.5's measure, starter plus one card, 30 fights an arm (l.278 to 293) |
| draft-codex | 20 fights × 8 seeds: 160 a player | 1.3, 27.5, 69.4% | Three turns deep, with perfect information inside each sample (l.149) | Not shown. Its measure reads 73 to 75% for all three players, the random one too (l.155 to 157) | Late against early damage 2.98 for the search. Alone, eight seeds an arm; one spike fired in none (l.163) |

By the simulations alone: draft-1, draft-2, draft-3, draft-4, draft-codex.

- draft-1 leads on population and on the two probes that answer "is a turn a real choice" directly.
- draft-2 has the largest margin and a dial with an inside in every pair.
- draft-3 has the best spike evidence, on two pools. Its search adds little over one-ply, and a search at 98 to 99%
  sits above the line `verdict.blind` sets, so its top reading is blind.
- draft-4 has the most honest player and the fewest fights outside Act 1.
- draft-codex has the smallest sample, a dead optional objective (no player cut a seam, l.159) and 0 of 8 at Maren.

**Where my lens moves that order: the face goes above Dusk.** Dusk's margin belongs to a player that rolls every
action out to the fight's end. Its own check says what a nearer-sighted player does: without the dial lookahead it
covers sooner and wins less, the Great Tor 8% against 38% (l.251 to 256). The engine's reference player searches one
turn. The face's margin was made by a one-turn beam of 10, the engine's own shape.

## What holds for all five

- **X4 is not built.** `core/src/mechanic.ts` does not exist in the lane. Its hooks, as design-generic A.2 lists them,
  are `turnStart`, `turnEnd`, `cardPlayed`, `cardDrawn` and `enemyDefeated`. Every draft needs one or more hooks beyond
  those. Delve is X4's first client, so each is an ask to the harness, not a blocker (LN17). They are listed below.
- **Every draft drops energy.** So every draft needs the turn search to expand `mech` actions where it expands plays
  today, and the deck lab's "never play" mask (it sets the energy cost out of reach) needs a new handle. Only
  draft-1 keeps one: a width no course can fit.
- **The run's parts cost the same for all:** the pack as a run stock (M, a schema step), the forge screen (M),
  per-enemy hidden intents (S to M), generated noise waves (S to M). Sizes below leave these out.
- **Rule 180 is in the way of three drafts.** `checkCleared` in `engine/waves.ts` brings the first wave still to come
  in at once when the room is empty, and passes an ordinary fight only when no wave is left. draft-1 (l.122) and
  draft-3 (l.155 to 156, l.371) cancel told arrivals when the fight is won. draft-2 keeps the room empty all day.
  draft-4 (l.151) and draft-codex (l.26) agree with the rule as it stands.
- **"Skips its move" is content today.** `changeIntent` to Hesitate is a card operation (`ops.ts`), so a held thing, a
  sleeper and a thing turned to stone need no new status behaviour. Stone as draft-4 writes it (l.107 to 108) fits the
  status table by its types.
- **No Block stands across turns today.** A wall as standing Block needs one static (S).
- **No draft ran `engine/probe-search.ts`.** It needs a pack, which T4 builds. Only draft-4 modelled its four numbers.
- **One name is unsettled.** Drafts 2, 3 and 4 keep "whetstone"; draft-1 (Hone, l.195) and draft-codex (Set the Edge,
  l.188) rename it off the "Belongs to one game" list. The synthesis picks one.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts` (T3). For each part: where each draft answers it, and whether the
answer holds against the code.

| Draft | The module's contract fits (6.1) | The growth systems (L9) | The risk module writes none of the defining module's state (L62) |
|---|---|---|---|
| draft-1 | Mapped member by member (l.367 to 380). Holds, with two hooks the contract lacks (the damage step, the fight's end, l.372) that the draft does not name as gaps, and a `progress` that can fall (l.374) | Five named, three shown multiplying in one Work with worked numbers (l.262 to 278). Enough | Holds by structure: one event in, waves out (l.243 to 249, l.382 to 383). A lint can check it |
| draft-2 | Mapped (l.439 to 457). Holds, with one core rule in the way (the empty room, rule 180) and a `progress` that changes meaning at dusk (l.446) | Three named, their product measured at 20.8 (l.260 to 271). Enough | Holds: one count, waves out, at a later turn's start (l.140 to 147, l.453 to 457) |
| draft-3 | Mapped against A.2 (l.220 to 257). Holds on paper, with two gaps it names (a play with a cell target; a hook on arrival, l.236 to 237) | Four in the fight, three in the run (l.192 to 203). Enough | Holds: reads the face's events at the turn's end, bills at the next start (l.152 to 158, l.248 to 251) |
| draft-4 | Mapped (l.197 to 212). It names its own gap: an enemy-turn hook (l.202). That gap is the largest of the five | Five named, written as products (l.256 to 274). Enough | Holds: adds `WaveDef`s only (l.145 to 147, l.211 to 212) |
| draft-codex | Mapped, with `check` and `rules` too (l.106 to 114). Holds. It asks for labelled phases inside the turn start (l.110), which the hook list does not have | Four named (l.69 to 72). Enough | Holds, and it gives the test: compare the defining module's JSON before and after a bill (l.112) |

## draft-1, the course: rank 1

**Why first.** It is the only draft whose turn fits a shape the engine already has. Today's `endTurn` carries an
ordered list of hand cards (`actions.ts` l.17), and the turn search values "the best spend of what is left in hand" at
every leaf, outside its tree (`turn-search.ts`, header). The course's Work is that payload with a block beside each
card. That is the engine's shape reused, not the first game's rule: nothing is matched and no list is filled (LN3).

**Size.** M for the fight: the row (M), built things (S), walls (M), width as cost (S to M). No part is L. The draft
gives no total; with tiers, the pack and the forge it is several M units, as every draft is.

Take:

- **One arrangement, resolved once at Work** (l.12 to 14, l.49 to 52). Deterministic and public, so every promise
  (l.389 to 401) is one executable example and the forecast is exact.
- **Build Work as `endTurn`'s payload, not as `lay` and `lift` actions** (against l.370 to 371). Laying changes
  nothing a rule reads until Work (l.44 to 45). As engine actions, lay then lift is a loop with no end.
- **Only forward position words: "next" and "to the right"** (l.56 to 58). A prefix of the row then has a final
  result, so a left-to-right beam is exact and the search need not try every arrangement.
- **Width in the card's cost field** (l.351). The deck lab's "never play" mask keeps working.
- **Walls in the way, never a target** (l.94 to 96, l.409). `attack` still hits the player; one step asks the module
  before Block.
- **Card numbers by tier through the chassis's own operations** (l.77 to 89, l.156 to 173). The damage census and the
  lab's tags keep reading them.
- **The order probe and the slots-against-energy probe** (l.491 to 496) as T5's measures.

Drop or change:

- **"Beside"** (l.59). No card in the simulation uses it, and it breaks the forward-only rule.
- **`progress` counting built things standing** (l.374). A foe that breaks a wall lowers it, and `mechanic:check`
  fails a `progress` that falls on a penalty. Keep ore dug.
- **"If the fight is won first, nothing comes"** (l.122; its decision 5). Rule 180 does the opposite. Taking the rule
  as it stands costs nothing and closes the last-turn dig, which is 21.4% of its digging turns (l.504 to 507).
- **Spikes as used-up cards that set one static** (l.174 to 177, l.414). DESIGN 5.5 asks for a lasting effect that
  fires every turn and adds to a scaling stat. Temper and Light the Room add once. Struck Lode fires only on a dig.
  Take the shape of draft-3's (l.205 to 213) or draft-4's (l.248 to 250): it stays, and each Work adds. Tiers already
  have no top (l.88 to 89).
- **The tail of the tree** (l.508 to 511): a median of 151 arrangements, 4,096 at the 90th percentile, 5.9% at the
  cap. The left-to-right beam answers it; so does a course that stops short of eight.

What its proof still owes: a figure for the searching player with no rollouts (its 92.1% reranks the leaf's best five
by rollouts, `sim.json` `search`), and a spike measured as growth on the starter plus one card.

## draft-3, the face: rank 2

**Why second.** It costs the most to build of the top three, and it says so (L, l.22, l.265 to 275). But the L stays
inside the module and its panel: the contract gives a module one panel with its own gestures (A.2), and no figure
stands on the face (l.265). Core's enemy turn changes by one flag. Its proof is the most complete in the harness's own
terms.

Take:

- **Spikes that stay and fire at every turn's start** (l.205 to 213), measured as growth on the starter plus one card,
  on the dev pool and again on the confirm pool (l.426 to 439). This is the form `bold.spike-proved` reads.
- **The wall as Block that does not clear, with "over the wall" on a hit** (l.117 to 119, l.267). The cheapest standing
  wall of the five: one static and one flag.
- **Makes settled at the end of a line** (l.394 to 396). That is the leaf's allocation, the slot the turn search has.
- **Two rules its simulation forced:** the seam pays only when packed whole (l.465 to 466); a whetstone sets from the
  next turn (l.463 to 464).
- **Dev and confirm pools, and the paired count** (l.381 to 382, l.417 to 418).

Drop or change:

- **The grid itself** (l.45 to 72): exposure, falls, hollows, the advance and seeded columns to come. It is the L.
  Columns beyond the next are a new hidden field the public sample must redraw (l.243).
- **"No card hits, blocks or draws"** (l.14). Every card's text and tag becomes module vocabulary, and the chassis's
  card operations, triggers and lab tags go unused.
- **Makes "any time, any number of times" as `mech` actions** (l.105, l.232). Inside the tree they multiply it. Keep
  them to the turn's end.
- **Temper** (l.115, l.269): an M overlay for a make the simulation never played (l.454).
- **The hook on a chassis arrival** (l.236 to 237): not in the contract's list.

What its proof still owes: a second damage channel that a strong player uses (the strike is nearly all of its damage;
Rampart's wall blows are the only other channel, on a wall the search lays in 15% of turns, l.422 to 424, and DESIGN
5.5 counts channels), and a harder set of fights, since its search wins nearly all of them.

## draft-2, Dusk: rank 3

**Why third.** It is cheap to build (M, l.236 to 246): no cell target, no structure health, no new stage. It is the
hardest of the five to prove. Its central choice pays ten turns later, and the reference player searches one.

Take:

- **A phase the player ends, with each hour's price shown before it is paid** (l.74 to 78, l.93, l.98). It meets L75
  with no clock, by the route engine-costs names.
- **The ladder as one tier on Wren's edge** (l.161 to 163). One number in the run's state, S, where a tier on every
  card is M. Any winner can take it.
- **The no-dial check** (l.251 to 256) as A2's first behaviour test for any mechanic with a late payoff.
- **The stall lint** (l.481 to 483).

Drop or change:

- **The empty room by day** (l.87 to 88, l.93). Rule 180 brings the first waiting wave in at once. The day needs a
  core gate that the size table (l.236 to 246) does not count.
- **One play a turn through nights of ten hours** (l.423; Stone's 90th percentile is 28). The turn search is then one
  play deep, so the whole player is its leaf or a rollout. `sim/src/encounter-search.ts` can roll out, and its header
  calls it slow.
- **Edge's spike as a tier** (l.278 to 281, l.292 to 296). `bold.spike-proved` reads the starter plus one card. The
  Cairn (l.129) is a flat static. Only the Fold Wall (l.128) has the shape.
- **`progress` by phase** (l.446): works built by day, a share of things stopped by night.
- **Leapers and the Fold Wall's strike back** (l.123, l.128). Both make the damage step know the wall, which the
  "wall is only Block" row (l.240) leaves out.
- **Stalls** (l.424 to 426): a mender can hold a night open, and no clock may end it.

## draft-4, Ground: rank 4

**Why fourth.** Its proof is the most honest and its build is the heaviest. Creatures that step, reach and strike the
first standing thing (l.112 to 118) rewrite core's enemy turn: `attack` always hits the player today, and the
forecast, the intents and Tier 0's fold assume it (engine-costs §3, structures). The draft says L (l.183) and names
the missing hook (l.202). Its count leaves out the stage moving figures between marks.

Take:

- **The search measured as the engine's own** (l.187 to 193): plays at the root, leaves, and beam 10 against beam 50.
  Every draft owes these numbers; this one has them.
- **Ablation as the proof of the scarce thing** (l.408 to 427).
- **Spikes at every turn's start, with growth and damage by channel** (l.246 to 250, l.278 to 293).
- **Stone** (l.107 to 108): damage over time that does not fade. A row of the status table, no engine change.
- **Its six rule defects, each with the rule that replaced it** (l.449 to 471), as T4's deliberate breaks.

Drop or change:

- **Creatures with a pace, and blocks as strike targets** (l.176 to 177). The L, and the costliest row in the research.
- **The press and the ways in** (l.120 to 127). Three of its six defects came from them (a sealed room, a plugged
  mouth, a pushed boss). Each is a stall the engine must hold.
- **`progress` as arrivals beaten over arrivals planned** (l.204). Noise adds to the plan, so it falls on a penalty.
- **"The largest channel differs between builds"** (l.402 to 403). In that table tools lead all three decks. It is
  true only with the spikes in: `results.json` `spikes` has cut over tools for walls (48.3 against 36.7) and Stone
  over tools for lights (62.3 against 35.4).
- **"`addCard` is allowed on cards"** (l.181). It is not in the card slot's list (`ops.ts` `OPS_ALLOWED_IN`). The dig
  is a module action, so this stays S.

## draft-codex, Held Stroke: rank 5

**Why last.** The fight module is small (M, l.41): one held card and one number. The cost moves to the player. Each
action is a whole turn (l.13), and a Lean pays turns later. The draft says a one-turn search values it too late
(l.51). Its simulation is the thinnest: 160 fights a player, a searching player that sees each sample whole (l.149),
no seam cut by anyone (l.159), 0 of 8 at Maren, and one spike that fired in none of its own probe (l.163).

Take:

- **"A noise reinforcement is extra opposition only after it comes in"** (l.26). The one draft that squares generated
  waves with rule 180 in words.
- **Promises with their proof fixtures** (l.120 to 126), and the L62 test: the defining module's JSON before and after
  a bill (l.112).
- **Pledges keyed by action, so a replay cannot charge twice** (l.116).
- **Installed powers that grow at each start, each with its own rising bill** (l.76 to 80): the spike shape with P1's
  cost built in.
- **The forge as one whole blank in one transaction** (l.47, l.100).

Drop or change:

- **One action a turn with the payoff turns later** (l.16 to 22), unless the pilot searches several turns.
- **The seam as a target with hardness** (l.30). No player finished one, so the objective that always pays never paid.
- **The real-choice measure** (l.151): it does not separate a random player from a searching one.

## What the winner would ask of the harness

None is filed. A losing draft's ask would be noise; the synthesis files the winner's.

| Draft | Asks to X4 or core |
|---|---|
| draft-1 | A step before Block that asks the module (walls). A hook at the fight's end (ore to the pack). The end-turn payload carrying the arrangement. A tier on the card in place of `upgraded` |
| draft-3 | A play with a cell target. A hook on arrival. A static that keeps Block. A flag on a hit ("over the wall"). A hidden field for columns to come |
| draft-2 | A gate on rule 180 while a phase holds the room. Hand kept, one play a turn, no draw, no reshuffle, as turn rules. A flag on a hit (leapers) |
| draft-4 | An enemy-turn hook. A step intent. An attack that lands on a block. The forecast and Tier 0's fold for both |
| draft-codex | Labelled phases at the turn's start. A turn that ends on one action. A search several turns deep |

## The rows and the late notes

| Row | Through this lens |
|---|---|
| `L13-story`, `L13-style` | Held by all five: each builds on the story's synthesis and leaves the style's row for the turn. |
| `L17` | Held by all five: one defining module each, before content. |
| `L5`, `L80` | Not judged here; the rows judge reads them. |
| `L133`, `P1` | Read only as the spike's shape under DESIGN 5.5: drafts 3, 4 and codex have it; draft-1's and two of draft-2's do not. |
| `L139` | Not mine: the session's choice of models. |
| `P7` | No defect found in the harness or the game. I changed no code, so no test is named. |
| `P17` | This report ends with what was done and what is open. |
| `LN4` | Each draft gives every verb an engine part. The dig is dead in draft-codex's simulation and a wash in draft-4's (0.3 health, l.432 to 434). |

Late notes LN1 to LN19, as the file stood at my last read, are in the result. LN2, LN3, LN10, LN17 and LN19 are
placed at T3 and are taken; the others are taken where they touch a mechanic's build, or are another stage's.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The final order follows the lens where it differs from the simulations: the face above Dusk | The simulations' order | Dusk's own no-dial check (l.251 to 256); the face's search is a one-turn beam of 10 (l.394) | Swap ranks 2 and 3 |
| I replayed each simulation's example and the whole of draft-codex's, to stdout. I did not rerun the four full tables | Rerun every table | The full runs of drafts 1, 3 and 4 write result files into the lane, which this seat may not write; every replay matched | Rerun with an output path outside the lane |
| I filed no ask for the contract's missing hooks | File each now | Four of five would be a losing draft's | The synthesis files the winner's from the table above |
| I ranked no draft last as another game's turn | Rank one last on a copy reading | Each draft's copy checks; the reading is the other judges' lens | Their reports decide it |

## Done

- Read the five drafts, their reports and their simulations' outputs. Replayed all five.
- Ranked them by their simulations, then through this lens, and said where the two orders differ.
- Said for each draft what to take and what to drop, by line.
- Read the gate's three parts against each draft and against the code.

## Open, worst first

1. No draft's margin was measured with the engine's own turn search. draft-1's 92.1% has rollouts in it, and there is
   no figure without them. If the leaf alone does not find the row, rank 1 rests on a player the engine lacks.
2. Rule 180 against "won first, nothing comes" (drafts 1 and 3) and against Dusk's empty day. The synthesis must say
   which gives way.
3. The spike of whatever wins must have DESIGN 5.5's shape and a growth figure on the starter plus one card. Only
   drafts 3 and 4 have both today.
4. `progress` fails `mechanic:check` as drafts 1, 2 and 4 write it.
5. The simulations share no fights, so no number here compares one draft's balance with another's.
6. "Whetstone" or "hone": three drafts keep the word that is on the "Belongs to one game" list.

Not done: the four full simulation tables were not rerun; `engine/probe-search.ts` was not run on any draft (no pack
exists); no ask was filed.
