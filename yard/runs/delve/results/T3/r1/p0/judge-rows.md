# T3 r1 p0, judge-rows: the five mechanics through the owner's rows

Stage T3 (mechanic) of `delve`, round 1. Lens: the owner's rows the brief names (`L13-story`, `L13-style`, `L17`;
the lines `L5`, `L80`, `L133`, `P1`, `LN4`), the late notes placed at this stage (`LN2`, `LN3`, `LN10`, `LN17`,
`LN19`) with `LN7` and `LN14` where a mechanic touches them, and the stage's checks: the gate's three parts and
DESIGN 5.5's spike in data. Nothing else is judged here: not boldness, not engine cost.

Line numbers are lines of `docs/yard/delve/mechanic/<draft>.md` in the gameplay lane, uncommitted, as read on
2026-12-08. Every number below is a draft's own, from its simulation's saved output. I checked the headline numbers
of drafts 1 to 4 against their saved JSON and reran draft-codex's simulation (same output). I reran no other.

## The ranking

1. **draft-2, Dusk.** No row at risk. The turn is the story's hook, and it leaves the reference turn by structure.
2. **draft-1, the course.** The only draft that tested the copy check by play. Its spikes are not spikes yet.
3. **draft-3, the face.** Digging and crafting are the turn. Building and surviving are nearly absent in strong play.
4. **draft-4, Ground.** The best-measured against the story. It keeps the reference turn's skeleton and did not test it.
5. **draft-codex, Held Stroke.** Clean on the copy checks, best on P1. The block world is not in the turn.

No draft is another game's turn under new names, so none is ranked last by that rule.

## First key: the simulations

| Draft | Search over greedy | Does a turn hold a real choice | Does a spike go off |
|---|---|---|---|
| draft-1 | 92.1% against 68.8%, 4,000 fights each; bosses 56.8% against 12.7% | Yes, measured on the mechanic itself: the worst order of the same cards costs 5 or more health in 54.8% of turns; a slots-as-energy player lays a different set in 73.9% (lines 491 to 496) | Not shown. No with-and-without arm. The spike was laid in 76% and 66% of the Salt's and the Hall's fights (line 502) |
| draft-2 | 85% against 43%; search on 1,760 fights, greedy on 8,800. Greedy is a fixed script that works every card (lines 354 to 355), so part of the gap is the script | Yes, one large one each hour of the day: every pair's best dusk is inside the range (lines 395 to 402). It is sharp: a median of 2 hours within 10% of the best. By night a median of 4 legal actions | Yes for two: 58% to 85% (Fold Wall), 44% to 96% (a tier, not a card). The Cairn 66% to 73% (lines 404 to 411) |
| draft-3 | 98% against 78% on two pools. Search is at the ceiling, and a one-ply player wins 94% to 95% | Partly. A median of 10 first cuts, greedy's cut is the search's in 22% to 28% (lines 420 to 424). The order of cuts adds little over one-ply (lines 446 to 448) | Yes, on the right measure: starter plus one card, growth lifts for all three on both pools (lines 426 to 439). On the dev pool the starter alone already wins all 40 |
| draft-4 | 93.7% against 68.9% (starter), 190 fights a cell, Act 1 and one Act 2 fight | Yes by its ablation: ground binds 60% to 76% of turns, and lifting the pace rule is the largest change (lines 408 to 428). No measure of close choices | Yes: starter plus one card, wins 60% to 93%, 83%, 87%; growth lifts for all three (lines 276 to 296) |
| draft-codex | 111 of 160 against 44 of 160 | Unclear. Its measure reads 73% to 75% for the random player too (lines 153 to 157). Search differs from greedy on 47.7% of turns | Two of three. Wide Lamp fired in none of its 8 isolated games (line 163). Search won 0 of 8 against Maren |

By the simulations alone: draft-4 and draft-2 answer all three questions; draft-1 answers two best and one not at
all; draft-3 is at its ceiling; draft-codex has the smallest sample and two dead parts (the seam, Wide Lamp). Order:
draft-4, draft-2, draft-1, draft-3, draft-codex.

## Second key: the rows

H holds. G holds with a gap named below. R is at risk.

| Row or check | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| `L13-story`: built on the story | H | H, strongest | G | H | G |
| `L13-style`: built on the picked print | G | G | G | G | H |
| `L17`: one defining mechanic, tied into the rest | H | H | H, strongest | H | H |
| `LN2`: not the reference turn | G | H | H | R | H |
| `LN3`: no typed list filled by matching | H | H | G | H | H |
| `LN4`: dig, craft, build, survive each have a place | H | G | G | G | R |
| `LN7`: nothing from "Belongs to one game" | H | G | G | R | H |
| `LN10`, `LN19`: the parts every draft owes; its own scarce thing | H | H | H | H | H |
| `P1`: a compounding payoff has a steep cost of its own | G | H | R | G | H, strongest |
| Gate: the contract fits | G | H | G | G | G |
| Gate: the count of growth systems (`plan.growth-systems`) | H | H | H | H | G |
| Gate: the risk module and the defining module's state | H | H, cleanest | G | G | H |
| DESIGN 5.5: a spike in data, proved by play | R | G | H | H | G |

`L5`, `L80`, `L133`, `LN1`, `LN12` and `LN17` hold in all five and separate none: each reads the reference for its
reasons, quotes no reference number as a line, keeps the snowball, carries no title or hook in an identifier, and was
made in its harness seat. `L139` is the session's. `P7`: no draft changes code and I found no defect in code, so no
test is owed. `P17` is held by how this report ends.

Why the rows move the order. `LN2` is the owner's instruction placed at this stage. draft-4 keeps the reference
turn's skeleton (draw five, set about 2.5 cards that strike or guard against shown strikes, end the turn) and its
simulation never asks the copy check's question, so it drops below draft-3, which leaves the skeleton by structure.
draft-2 has no row at risk and draft-1 has one, so draft-2 leads.

## Each draft: what to take, what to drop

### 1. draft-2, Dusk

Take:

- **The fight's day as the splinter uncovered** (lines 41 to 47). The hook is "somebody buried the sun"; here Wren
  lets the dark in by her own hand. No other draft puts the hook in the turn. It also keeps the story's one unchanging
  night (story 5.3), so nothing reads as a timer.
- **The price shown before it is paid, and nothing forcing dusk** (lines 72 to 78, 96 to 99). This is `P1` in the
  mechanic itself: the long day compounds and its cost is the crowd it calls (lines 266 to 271).
- **Noise that bills in later fights only** (lines 140 to 147). It is the story's rule (story 6.1) word for word, and
  the cleanest answer to the gate's third part: the risk module never touches the phase, the call, the works or the
  hours.
- **Song at the last fight shortens Stowe's call list** (line 184): a kit piece that changes the defining decision.
- **The with-and-without spike arms** (lines 404 to 411) and the dial measure (lines 395 to 402), as the form any
  winner's proof takes.

Drop or change:

- **Edge's spike living off the deck** (lines 292 to 296). The card tried for it failed (44% to 53%). LN10 allows the
  last tier's jump as the spike, but DESIGN 5.5 reads a spike as the starter plus one card, and an Edge deck has
  nothing in Acts 1 and 2. Edge needs a card spike that survives a short day.
- **The Cairn as written** (line 129): a flat doubling, the weakest lift, in play in under half the fights.
- **The seam as one more hour** (lines 137 to 139). The searching player dug in 14% of fights (line 372). Digging is
  the theme's first verb (`LN4`) and here it is nearly unused. draft-1's seam was dug in 88%.
- **"Whetstone"** (lines 125, 488 to 490). It is on "Belongs to one game". The draft says so; take draft-1's "Hone".
- **The crowd on the stage** (`L13-style`). Seven things wait at the edge and five stand in the light in the example
  (lines 212 to 221). The packet says three figures crowded the Noon Hall at 1024x768 (packet section 7). A composed
  screen of a full night is owed before this is picked.
- **`progress` as two measures joined at dusk** (line 446): works built by day, called things stopped by night. The
  contract's lint reads one number that no penalty lowers; say which it reads.

### 2. draft-1, the course

Take:

- **The course whole** (lines 32 to 62): width as cost, left to right, next and to the right, built things keeping a
  block. LN10's sketch is worked out honestly, with each departure and its reason (lines 403 to 415).
- **The slots-against-energy probe** (lines 493 to 496). It is the copy check asked of the play, not argued. Run it on
  whichever mechanic wins.
- **The seam's face as the last block** (lines 101 to 109). Digging is live: 88% of fights, and 21.4% of digging turns
  are the winning turn (lines 504 to 507).
- **One bill for the run's digging and the fight's** (lines 252 to 255), which fits the story's run layer.
- **"Hone" for the story's whetstone**, and the cap of eight blocks, not nine (lines 36 to 38, 195). The best `LN7`
  work of the five.
- **Walls that stand in the way** (lines 93 to 98): the story's own line, "takes what is aimed past it" (story 13).

Drop or change:

- **The four spikes as flat, used-up statics** (lines 174 to 177, 282 to 293). Temper raises edges one tier once.
  DESIGN 5.5 asks for an effect that fires every turn and adds to a scaling stat, and the draft ran no arm for any of
  them. Line 414 calls this "Demon Form's shape"; it is not. Take draft-4's or draft-3's per-turn form and prove it.
- **The spikes' own cost** (`P1`, lines 285 to 290). Two blocks once is not steep. Struck Lode's endless noise is the
  one real cost; take draft-codex's rule that every spike carries a bill.
- **The starter and the Fell's numbers** (lines 142, 179 to 181). Four hits, four guards, one modifier and one other
  card, five drawn, three blocks to fill with widths of one to three: that is close to the reference game's opening hand
  and budget. The probes are over all turns, not the Fell's. `LN2` holds overall by measurement; it is not shown for the
  first act, which is what the owner plays first. Print the two probes by place, and change the starter.
- **Two hooks the contract does not list** (line 372): a damage step and a fight's end. The draft does not say so.
  They are asks to the harness (X4), as draft-4 says of its own.
- **Laid cards on up to eight block faces along the floor** (lines 434 to 440). The packet keeps the figures' band
  clear of all but figures, built things and light (packet section 6), and LN18 records two fights over the busy line.
  Measure a composed screen.

### 3. draft-3, the face

Take:

- **Making from what came loose, with rival uses** (lines 103 to 124). It answers LN14 (4), crafting that is more
  than a smith with a price, inside the fight. No other draft crafts in the turn.
- **No card touches an enemy** (lines 281 to 282): the strongest `LN2` answer of the five.
- **The layer's cell is the fight's face** (lines 472 to 473). One mechanic at both scales is `L17` at its best, and
  the print already draws the dig grid in code.
- **Spikes that stay and fire every turn** (lines 205 to 216), and their proof by growth on two pools (lines 426 to
  439). This is the form DESIGN 5.5 reads.
- **The confirm pool run beside the dev pool** (lines 381 to 382).

Drop or change:

- **The seam that pays only when all of it is packed** (lines 77 to 79, 465 to 466). It is a count to complete across
  turns, the nearest any draft comes to a list being filled (`LN3`), and the searching player completes it in 7% to
  9% of fights.
- **Spikes with no cost of their own** (lines 215 to 216). `P1` asks for a steep one.
- **Building and surviving as they play** (lines 422 to 424, 451 to 452). The expert lays wall on 15% of turns and
  a prop on 7%, and wins in three to six turns. Two of the theme's four verbs are on paper only until health carries.
- **Act 1's light, spent by the arrival it turns back** (line 168). The story's lampstone shows what is coming (story
  5.3). And a billed arrival that uses up a built thing is close to the gate's third part: the write is the face's own
  hook, but the bill lands on something built.
- **The arrival hook** (lines 235 to 237) is not in the contract's list; say so as an ask.
- **"Whetstone"** (line 133).

### 4. draft-4, Ground

Take:

- **The four verbs written across story, mechanic and screen** (lines 337 to 344). It is the form `LN4` asks for;
  the synthesis should write its own in this table.
- **The kit measured at the last fight** (lines 354 to 367) and the house's lantern measured (line 421). LN19 asks the
  winner to fit the kit's jobs; only this draft shows which piece matters to which build.
- **Light that night things will not step into** (lines 458 to 461): the story's "Keep a light by you" made a rule.
- **The `P1` table** (lines 298 to 305) and **spikes that fire at each turn's start** (lines 246 to 250), proved on the
  starter (lines 276 to 296).
- **Naming the contract's gap outright** (line 202).
- **The list of what the simulation broke in the first rules** (lines 447 to 471).

Drop or change:

- **One card a pace as the whole turn, untested against energy** (lines 58 to 62, 309 to 312). Every card costs one
  pace, the hand is five, about 2.5 are set, most strike or guard against a shown strike, and the rest are discarded.
  The ablation lifts the budget; it does not ask whether a player who treats paces as energy plays the same. Run
  draft-1's probe here before this mechanic is picked.
- **The whetstone, by that name, sharpening the tool set next to it** (lines 78 to 79, 89). That is the listed item's
  name and its job together (`LN7`).
- **The bill paid in ground** (lines 50 to 54, 125 to 127, 145 to 147). The noise module writes only arrivals, but
  every arrival takes paces, and ground is the defining module's limit. DESIGN 6.1 says a risk module writes none of
  the defining module's "state or limits". The session should read whether this passes.
- **The vein** (lines 432 to 434): dug in 19% of fights and worth 0.3 health. Digging has a rule and no pull.
- **The population**: Act 1 and one Act 2 fight. Nothing here shows the Salt or the Noon Hall.

### 5. draft-codex, Held Stroke

Take:

- **Every spike carries its own rising bill** (lines 74 to 80), and Ring's bill grows faster than its payoff (line
  22). The best `P1` of the five, and it fits any winner.
- **Wind and Release on Wren's two painted attack poses** (line 37). The mechanic uses the motion plan the style
  already has (`L13-style`).
- **One whole blank, several outputs at the forge** (line 100): a making with rival uses and no recipe.
- **The promise fixtures** (lines 120 to 126), above all comparing the defining module's JSON before and after a bill
  (line 112). That is the gate's third part as a test.
- **"Set the Edge"** as the card's name, with the whetstone left a plain object (line 188).

Drop:

- **Structures with no place** (lines 37, 45): "Stone and light have no placement input." A wall, a prop and a lamp
  are counters. In a block world the built thing should stand somewhere (`LN4`, LN14 (3)).
- **The seam as a target** (line 30). No player cut one in 480 games (line 159). Digging is dead in the turn.
- **Noise as a loan of health** (lines 22, 26). The story's noise is what comes to the edge of the light (story 6.1).
  The story lets T3 choose the form, but two currencies under one word will not read.
- **The deck as a growth system at one card a turn.** A fight is a median of five decisions (`output.txt`), so most of
  a deck is drawn and never played, and the forge's ladder is not in the prototype (line 70).

## The gate, part by part, for each draft

The gate's words are in `yard/harness/graph.ts` (T3). No check is registered; this is for the session's judgment by
hand. `packages/core/src/mechanic.ts` does not exist yet (X4), so every fit is on paper.

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits (DESIGN 6.1) | Every member mapped (lines 365 to 401). Needs a damage-step hook and a fight's-end hook the contract does not list (line 372), unflagged | Every member mapped (lines 434 to 462). Uses only listed hooks. `progress` is two measures joined at dusk (line 446) | Every member mapped (lines 218 to 257). Needs an arrival hook (lines 235 to 237), unflagged; `secondWay` left undeclared, which 6.1 allows | Every member mapped (lines 195 to 212). Needs an enemy-turn hook and says so (line 202) | Every member mapped (lines 102 to 118). Needs ordered start phases and facts passed between modules (lines 109 to 110), not listed |
| The count of growth systems (`plan.growth-systems` in `targets.ts`) | Five named, the product worked in numbers (lines 260 to 278). Meets the line | Three named, the product measured (lines 258 to 271). Meets the line | Four in the fight, three in the run (lines 190 to 203); keepsakes are named and not described. Meets the line | Five named, ground in every product (lines 252 to 274). Meets the line | Four named (lines 69 to 72); the ladder is not in the prototype. Meets the line on paper |
| The risk module writes none of the defining module's state, and bills later | Holds: reads one event, writes waves (lines 239 to 258, 382 to 383) | Holds, and bills only in later fights (lines 140 to 147, 453 to 457) | Holds as written (lines 148 to 160, 248 to 251); an arrival spends an Act 1 light (line 168) | Holds as written (lines 145 to 147, 211 to 212); the bill lands on ground, the module's limit | Holds: the bill is health and an arrival, never the held card or its force (line 116) |

## Late notes

As `run/late-notes.md` stood at my last read: LN1 to LN19, 19 rows, unchanged from my first read.

| Row | | How |
|---|---|---|
| LN1 | taken | Checked that each draft serves three acts; all do. draft-4's simulation covers Act 1 and one Act 2 fight only, noted |
| LN2 | taken | A row of the lens. draft-4 at risk, draft-1 held with a gap, the other three hold |
| LN3 | taken | A row of the lens. draft-3's seam is the one gap |
| LN4 | taken | A row of the lens, with each verb's use read from the simulations |
| LN5 | not mine | Four Dollars' figures' motion |
| LN6 | not mine | T1's research; I read its copy checks and its "Belongs to one game" list and repeated no reading |
| LN7 | taken | Checked "whetstone" against the list in all five |
| LN8 | not mine | T2's story; I read each draft against the run layer it wrote |
| LN9 | not mine | T6's look |
| LN10 | taken | Checked each draft carries every part it names, and that draft-1 is the bench worked out. Ranked by simulations first |
| LN11 | not mine | T1's round 2 |
| LN12 | taken | Checked the module ids: `course`, `dusk`, `face`, Ground, `held-stroke`. None carries the title or the hook |
| LN13 | not mine | T2's draft shape |
| LN14 | taken | Its (3), (4) and (5) read in each draft: built things with a place, making from what was dug, light spent in each act |
| LN15 | not mine | T6's draft shape |
| LN16 | taken | Its (4): each draft's use of the row the style left free, read against packet sections 6 to 8 |
| LN17 | taken | Judged in the harness's seat; wrote only this report and my notes |
| LN18 | not mine | T6's round 3 files |
| LN19 | taken | Checked the five scarce things differ and that each fits the run layer and the kit; compared on the same three questions |

## Decided in my seat

1. **draft-3 above draft-4, against the simulations' order.** Alternative: keep draft-4 third. Evidence: `LN2` is the
   owner's instruction at this stage, and draft-4 keeps the reference turn's skeleton with no probe of it. Overrule:
   run draft-1's slots-against-energy probe on draft-4; if a pace-as-energy player plays differently on most turns,
   draft-4 goes above draft-3.
2. **draft-2 above draft-1.** Alternative: the bench first, since it holds `LN4` best and measured the copy check.
   Evidence: draft-2 has no row at risk; draft-1's spikes meet neither DESIGN 5.5's form nor any proof, and its Fell
   opening has the reference's hand and budget. Overrule: weigh `LN4`'s digging (14% against 88% of fights) above the
   spike check.
3. **DESIGN 5.5's spike in data read as one of "the stage's checks".** Alternative: leave it to the bold judge.
   Evidence: LN10 puts "one unconditional spike per archetype" in this stage's rows. Overrule: strike that row of the
   table; draft-1 then has no row at risk and ties draft-2.
4. **"Or limits" in DESIGN 6.1 read as covering ground in draft-4.** Alternative: only the module's own writes count.
   Evidence: 6.1's sentence. Overrule: the session's reading at the gate.
5. **I trusted the saved outputs of drafts 1 to 4 and reran only draft-codex's.** Alternative: rerun all five.
   Evidence: the headline numbers match the saved JSON; the longer simulations take a slot of the worker lock.
   Overrule: each report gives its command.

## Done

The five drafts read whole, with their reports and saved simulation outputs. Ranked by the simulations, then by the
rows. For each draft, what to take and what to drop, by line. The gate's three parts read for each draft.

## Open, worst first

1. No draft holds every row. The draft ranked first, draft-2, has digging used in 14% of fights, no card spike for
   Edge, and an untested crowd on the picked print's stage.
2. `LN2` is unproved for draft-4, and for draft-1 on the Fell's three blocks.
3. Whether a bill that lands on ground (draft-4) or spends a built light (draft-3) passes the gate's third part is
   the session's reading.
4. Four of five drafts need a hook the contract does not list. Two say so. Whichever wins files the ask to the
   harness.
5. "Whetstone" stands in the story's synthesis as a plain word and is on "Belongs to one game". Three drafts kept it.
