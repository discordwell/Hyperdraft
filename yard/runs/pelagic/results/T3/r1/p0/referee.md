# T3 r1 p0, the referee: Pelagic's mechanic held to the gate and the owner's rows

Seat `referee` of the mechanic stage for `pelagic`, round 1, 2026-12-19. The document read is
`docs/yard/pelagic/mechanic/synthesis.md` in the gameplay lane, with its report `run/results/T3/r1/p0/synthesis.md`.

**The result.** One finding fails the gate's own words, and it is small: the hand's limit is written against two
members of the engine that do not do what the document says. Fifteen findings are tuning for T4, T5 and A3. Eight
readings are for the owner. The simulation was run: this seat ran it again and got the same output, line for line.

## What was run

Nothing was written in the lane. Copies and outputs are in this seat's scratch folder (`pnpm yard stage scratch T3
--game pelagic --round r1 --part p0 --seat referee`), under `sim/`. Every run held one slot of the worker lock. Seeds
are the simulation's own dev and confirm pools; no frozen seed was read. 200 runs or fights a cell.

| Run | Result |
|---|---|
| The synthesis seat's joined simulation, whole (`jj.mjs`, J1 to J4) | Equal to its saved `out/final.txt`, every line. 90 s |
| The example fight (`ex.mjs a1-shark`, dev seed 282) | Equal to the document's section 9, turn by turn. The button's line is the simulation's own |
| `probe.mjs A`: whole runs, read for Heat, Bold and the first ink | `out/probe-AED-asplayed.txt` |
| `probe.mjs E`: Maren's Bite on the turns Bold would rise | the same file |
| `probe.mjs D`: a slow line, one striker a turn | the same file |
| `probe.mjs C`, and `A` and J3 again, with Spout and Hot Plume at the pay the document writes | `out/probe-AC-pay4.txt`, `out/J3-pay4.txt` |
| `probe.mjs F`: the three bosses, and Carmine with the whale's food and the crowd changed | `out/probe-F.txt` |
| `probe.mjs G`: how many followers stand on the floor; `keep.mjs`: keepsakes a run holds, and wins with five on the floor | `out/probe-G.txt`; printed |
| `share2.mjs`: each core mechanic the plan names, by the cards that act on it, against `share.strict` and `share.relics` | printed |
| The engine, read in the lane's `yard/packages/core/src` | `engine/zones.ts`, `mechanic.ts`, `engine/intents.ts`, `ops/changeIntent.ts` |

The probes use a copy of the simulation with three switches added. With the switches off its output is unchanged.

## The gate, part by part

The gate's words are T3's `gate` in `yard/harness/graph.ts`. No check is registered, so this is read by hand.

| Part | What was done | Where | Verdict |
|---|---|---|---|
| The module's contract fits | Two modules, `fall` (defining) and `ink` (risk), each member named with what it does. Read against `docs/yard/harness/X4-contract.md` and the code. The order of a turn's start and end is the contract's. `ink`'s halving fits `runBeforeBlock`, which takes the smaller pass. The skipped Feed can be built with `showEnemyIntent`. The hand's limit does not fit | section 6 | **Fits but for finding G1** |
| Three or more growth systems | Six: sources, the floor, grown, the deck, practice, keepsakes. Each says how it grows and what it multiplies with | section 7; 14.1 | Holds |
| The risk module writes none of the defining module's state | `ink` writes `["ink"]`, a status on Maren, a flagged hit and hits on kin. Its bill is a draw and health on the next turn. `fall` reads the ink flag from its own payload for Blot and for the refused ink. A kin killed by Squirt sinks because `fall` reads the dead itself. T4's test is named (promise 17) | section 5; 6.2 | Holds as written |

## List 1: what fails the gate's own words

**G1. The hand's limit is written against two members that do not do it.** Worst 2.

- The document: "Above eight cards (seven from Act 3) the extra are spent" at the turn's end (3.2, step 6g; promise 3,
  whose test is "a hand of ten at a turn's end"). Section 6 builds it as "`economy.handCap`, eight, and seven from
  Act 3 through `rulesAt`".
- The engine: `economy.handCap` stops a draw at a full hand (`engine/zones.ts`, `drawCards` and `toHandOrDiscard`).
  It never spends a card at the turn's end, so a hand is never above it and promise 3's test cannot be staged.
  `rulesAt` gives a module's rule words for a tuning. It changes no number and does not know the act.
- The buildable judge gave the build: the cap is `economy.handCap`, and "seven arms after Glim is the module's
  `draw`". The synthesis wrote a different member.
- The mend is the fixer's choice of one of two. Either the rule becomes the engine's (at a full hand Maren draws
  nothing, and `draw` reads the act for seven). Or `handCap` stands above the limit and `fall`'s `turnEnd` spends the
  extra with `toDiscard`. The second must also say which cards go: the player's pick in the payload, or a rule on the
  screen. The simulation spent the newest. Rule 6g, promise 3 and section 6 then say one thing.

Nothing else fails the gate's words.

## List 2: tuning for later stages

Each has its cause as a theory and the test that would show it. The round stands on all of them.

**T1. Carmine, the last fight, is the easiest boss.** For T5. Worst 3.
- Read: every run that reached him won, 43 of 43 and 37 of 37. Alone as a fight, with the starter and six pool cards:
  99.5% won, 22.7 health lost. Broadbill costs 34.4 health and Auntie Glim 33.1.
- Cause, as a theory: the whale's 20 food goes to Maren's side. She eats at step 6a of every round and the hunt at
  6f. The crowd stands ready on turn 1 with Gulp. Carmine's first Feed comes on his third act. Her side eats 19.4 and
  his 7.9. Grown power is 55% of her damage there.
- Tested here: the whale at 0 with the crowd, 19.0% and 17.0% won. The whale at 10 or 40, 99.5%. The whale at 20
  with no crowd, 37.5% and 34.5%. So the fight swings on two set-up facts and sits at the easy end of both.
- For T5: the crowd joining new; Carmine's ring showing Feed on turn 1; the whale's food at a number between 0 and
  10.

**T2. The race for the fall is seldom a race.** For T5. Worst 2.
- Read: Maren's side eats 3.22 bites a fight and the hunt 0.60 (J1). Bold stands at 0.03 a fight. So "enemies that
  grow" is true on the page and thin in play.
- Cause: the same order. She eats first every round, and a Feed over an empty fall is skipped.
- Test: the hunt's bites a fight and the share of fights in which the hunter's strikes grew, with a shown Feed
  resolved before step 6a.

**T3. Maren's Bite on a quiet turn is always taken, so Bold is a tax and not a choice (LN319, LN2059b).** For T4,
then T5. Worst 2.
- Read: on the turns Bold would rise without it, the searching player bites on 98.8% (318 of 322) and 96.1% (296 of
  308). Bold is taken 4 and 12 times in about 2,000 turns. One turn in six is such a turn.
- Cause: 2 health once is always cheaper than every later strike growing and going Through. Bold also rises when
  strikers kill kin and none reaches the hunter, so the turns are common.
- What it means: two rules and one count read to the player as "a turn that does not hurt the hunter costs 2
  health". A strong player meets Bold in one fight in fifty, so the count may not be one a person can explain
  (LN172).
- Test: fork F3 gains a measure, the share of quiet turns bitten, wanted well between none and all. Arms: a Bite
  whose price rises with each bite of the fight; or the game takes the Bite by rule and Bold is what happens at 2
  health or less.

**T4. The first ink is always taken, mostly on turn 1 (LN319).** For T5. Worst 2.
- Read: 93.8% and 93.5% of fights hold an ink. The first is on turn 1 in 77% of them and by turn 2 in 91%.
- Cause: on turn 1 the floor is empty, the hand holds seven cards and one mana, and nothing else stops a strike. The
  draw it costs is worth nothing then. The document lists this among things left for players to find (section 13).
- Test: fork F2 gains a measure, the share of fights whose first ink is on turn 1. Arms: a first bill that bites on
  turn 2 (a card spent from the hand); or every fight opens inked and the first choice is the second ink.

**T5. Spout and Hot Plume were played at half the pay the document writes.** For T4. Worst 2.
- Found: the simulation's tricks pay 2 a food (3 with Warm Stone). Only the Vent Keeper pays 4. The document's rule,
  promise 22 and `amountNow` say 4 for every Vent.
- Tested here at 4: runs won 21.0% and 17.5%, against 21.5% and 18.5%. Vent is 1.0% and 1.5% of damage. Hot Plume
  with partners reads 1.17 and 1.16, still under its partners without it. So the document's claims about Vent hold.
- One thing moves: at 4, one Hot Plume dealt as any other card ends Carmine by turn 5 in 9 and 7 fights of 200, and
  two copies in 20 and 12. That is a spike the owner's rows welcome, and it rides T1's whale.
- T4 builds 4, as written, and names Hot Plume as the pool's strongest card on the whale.

**T6. Vent is not ridden, and the cause is not its pay.** For T5. Worst 2.
- Read: no win rides Vent at either pay. Yet 46.5% and 54.0% of runs end with a Heat source, and 18 and 17 of the
  wins hold one. LN2041's fear that Heat may never be playable is answered better than the document says. Heat is
  taken for Scaly Snail and Jet, not for Vent.
- Cause, as a theory: a food eaten is +1/+1 for the rest of the fight, and a food vented is a fixed sum once. In a
  fight of ten turns the eater wins early. The Keeper counts only what her side sank in her own turn, so a guard
  that dies in the hunt's turn feeds nothing.
- Test: the Keeper counting what her side sank since her last turn began; Vent read in fights that are nearly over,
  not by damage a turn.

**T7. The Pelican Eel pays for what every deck does (LN297).** For T5. Worst 2.
- Read: 1.77 and 1.79 at three copies alone, 1.96 and 2.03 with partners. Two judges said drop it as written.
- Cause: eating is the defining mechanic, so "bites your other followers eat" is something no deck goes out of its
  way to have. The document says so (17.1).
- Test: fork F5 holds the form already tried and refused. Add the buildable judge's count as a third arm: bites of
  food her side put down this turn.

**T8. Two of the plan's four core mechanics have no cards (LN177).** For T4. Worst 2.
- Read: the fall has 16 of 37 kinds and clears `share.strict`. The ink has 3, and none makes or pays it. Bold has
  none, and no keepsake. `content.core-share` reads a mechanic from each count's name and will fail both at F1.
- Mend at T4: name as core what the pool acts on, or give the ink cards that make and pay it. The second is also
  open item 2 of the document.

**T9. The plan tells T4 to write 32 pool cards; the document's slice and LN2063a ask 56.** For T4. Worst 2.
- 14.5 says the probe pack is the pool the simulation played. 11.4 sizes the slice at 14 a colour, six bridges and
  eight of Maren's own, and LN2063a asks that number built whole.
- Not yet designed: 24 cards. Three of six bridges exist, and Glow and Heat have none between them (LN2014). The six
  sources beyond the basic ones are named and unplayed.

**T10. One card looks at the deck; twice cannot be better than once (L26).** For T4. Worst 2.
- The first pool holds Whisk alone. The second look is fork F9's other arm, behind a switch. Build two in the first
  pool, so the fork can be read at all.

**T11. The deck foe's hunter grows on a turn count (L75).** For T4. Worst 2.
- Section 10: "1 more every third turn". It is the fork's second arm, and T4 builds it behind a switch. Its ramp
  should ride a deed, as Bold does.

**T12. The keepsake pool is not sized (LN340).** For A3. Worst 2.
- 11.4 sizes cards only. The pool is ten, and two boss keepsakes.
- Read: a winning run holds 4.6 and 5.2 of the ten, eight at most, and is shown more, since a Treasure shows three.
  A player can count on meeting most of them in a run.
- Test, at A3: the share of the keepsake pool a run shows, beside the reference's, as `balance.pool-seen` reads cards.

**T13. The floor's limit has no number.** For T4. Worst 1.
- `canPlay` refuses "a follower with the floor full". No section says how many. The simulation played no limit.
- Read: in a fight with the starter and six pool cards, the widest the floor gets is three followers at the
  median. With Shoal's cards, 38% of fights pass five and 7% pass seven, to ten at most.
- So the limit decides Shoal's height, the only route that reads strongly, and what T6's floor must hold.

**T14. Rules the document leaves unsaid or says two ways.** For T4. Worst 1.
- Maren's health. The runs were played at 80; the document gives 60, in the example only.
- The refused ink: against her health now, or after the hunt's turn. The simulation refuses none.
- The kept hand's static needs a carrier the run always holds. None is named.
- A hunter felled by Black Water, `ink`'s own card: the kin must flee at once and not at `fall`'s next call.
- Three terms have kinds the kit does not list (order, intent marks, intents; LN2039).
- "None hands over a card" (kept from draft-2) beside "an Unknown's pick of three" (11.3).
- Jet reads "a foe" and was played at a kin only. The button's "short" fact never fires in the simulation, so that
  line is written and not run. Bring everyone through was played as "no follower died".

**T15. Win in a crowd is Shoal's deed alone.** For T5. Worst 1.
- Read: 5 fights of 200 are won with five followers on the floor, the starter and six pool cards by seed. The deed
  also pays for a wider floor at the win, which a slower win reaches (L76).
- Test: the share of wins that hold five with and without a Shoal card in the deck, and whether a win held back a
  turn reaches it.

## The turn is no other game's

- **Not the reference's.** No energy that refills, no hand thrown away, no Block that fades. The hand is kept,
  mana comes from sources laid one a turn, and bodies stay.
- **Not a yard game's.** Read against each game's mechanic page: Four Dollars spends cards on a case; Delve lays a
  row on a course; Beast frightens into a cage; Last Train couples cars; Only Skating builds a line; Mothlight chains
  an order. None has sources, followers that take orders, or food both sides eat.
- **Magic's in its rules, with nothing of Magic's own** (LN2057a): section 3.5, row by row. Card titles were not
  checked against Magic's list; the document says so.
- **Pelagic's own, in one sentence:** the fall. It is more than the mana button.

## The simulation was run

- It is a real program and it reproduces. Its numbers in the document are its output.
- It plays its own searching player, not the harness's strong policy. The document says so (15.5).
- It does not play: the deck foe under these rules, the practised forms, sources beyond the basic, the shop's lean,
  a one-colour, a splash and an even deck apart. The document lists each.
- Where it differs from the document: T5 and T14 above.
- One reading is weaker than its sentence. "The button reads as worth half the runs" compares the button with a
  player who never adds a source. It shows that a mana base matters, not that the button's answer is the best one.
- The slow line (LN180), added here: one striker a turn wins 90.0% and 83.5% against 90.5% and 87.5%, loses three
  more health and takes two more turns. Waiting is not safer.

## The story's built things

| The story's thing | Its place | Verdict |
|---|---|---|
| Maren, Bosun, Whisk | the player; two starter followers (11.1) | placed |
| The three depths | three colours and three acts of hunts (3.5; section 10) | placed |
| The eight hunt families and three bosses | section 10, kept from draft-2 section 9 | placed |
| The whale | 20 in the fall as Carmine's fight opens (section 12) | placed; see T1 |
| The kit | followers on her side at the last fight (section 12) | placed; see T1 |
| The deeds | three, re-read (section 12) | placed; one is re-read, see the readings |
| The Unknowns | twelve, two a page (section 12) | placed |
| Rest, the cleaners, Treasure, the den | stops and one scene (draft-2 section 11, kept) | placed |
| Boss keepsakes | two; none from Carmine (8.3) | placed |
| Maren's lost arm | the hand's limit, seven from Act 3 | placed; see G1 |

## The bold rows

- **Power that spikes.** Nothing has a cap. What Falls doubles the fall; Hot Plume spends all of it. Measured: Shoal
  with partners reads 3.96 and 4.06; Hot Plume on the whale ends the last fight by turn 5 (T5).
- **Scaling that combines.** Shoal with the Lantern Shark and Lantern Shard; grown with Gulp and the Eel. Shoal is
  shown. Gorge is weak as a route and Vent low (T6, T7).
- **Enemies that grow.** Feed, Grow, Call, Bold. On the page, yes. In play the hunt seldom eats and Bold is seldom
  met (T2, T3).

## The owner's rows, one by one

| Row | Verdict | Where, or what |
|---|---|---|
| `L13-story` | answered | the story's things each have a place (table above) |
| `L13-style` | answered | 3.1 names T6's kept look for each thing; a guard is a line |
| `L17` | answered | one defining mechanic, the fall (sections 1, 4) |
| `L5` | answered | the reference read for reasons (3.5, 11.5); one pool |
| `L21` | answered | Hollow Stone lifts the act an eater gives up |
| `L25` | partly | four lines; wins ride two; Vent is low and Ink is no route (15.3) |
| `L26` | partly | one look in the pool; the second is a fork's arm (T10) |
| `L27` | answered | nine statuses, each applied and read (8.4) |
| `L28` | answered | Comb of Light pays for colours among the sources |
| `L75` | contradicted in one arm | the deck foe's hunter grows every third turn (T11). Bold rides a deed |
| `L76` | partly | nothing outlasts a fight (promise 18); Win in a crowd pays for a wider floor at the win (T15) |
| `L80` | answered | 11.5 gives the reference's figures as from memory, to be verified |
| `L133` | answered | no cap anywhere (section 4) |
| `P1` | answered | no height lowered (section 2, F5); each cash-in spends what it counts |
| `P17` | answered | the document ends on what is open and offers no automation |
| `B5.14-office` | answered | Rest, cleaners, Treasure and Unknowns are stops, the same in every act |
| `B5.25-kind` | answered | Magic's verbs, run of a deckbuilder; see the readings |
| `B1.4-risk-relics` | answered | Old Shell softens the bill; Squirt and Blot raise what an ink pays |
| `LN74` | partly | bosses act on turn 1 and ramp; Carmine does not threaten in play (T1) |
| `LN75` | answered | no route is failed because more copies add less |
| `LN77` | partly | the starter is weak and plain (11.1); the means that lessens a larger deck's cost is not named |
| `LN85` | answered | weak lines are kept as data (17.1 to 17.3) |
| `LN86` | partly | each weak line has a theory; Vent's was not tested (T6) |
| `LN88` | partly | the floor's limit has no number, so a place cannot be weighed (T13) |
| `LN90` | partly | the simulation's player casts a set-up first; it is not the harness's player |
| `LN137` | answered | every follower takes an order every turn, late too; not measured |
| `LN139` | partly | scalers hold a place; Lantern Shard and Hollow Stone hold none and were not read apart |
| `LN141` | answered | a guard never wounds the hunter; practised Sea Cucumber gulps as it guards, to watch |
| `LN154` | answered | Maren's Bite; nothing heals; no fight of 6,278 at the turn cap |
| `LN172` | partly | six counts, each with its sentence (14.4); Bold is rarely met (T3) |
| `LN174` | answered | 14.4's last column gives each count its own decision |
| `LN177` | partly | the fall clears; the ink and Bold do not (T8) |
| `LN180` | answered | the never-striking player wins 0 and 2 of 200; the slow line is not safer |
| `LN238` | answered | five synergies kept unnamed (section 13) |
| `LN297` | contradicted | the Pelican Eel counts eating, which every deck does (T7) |
| `LN319` | partly | the redeal is given and the killing ink refused; the Bite and the first ink are always taken (T3, T4); the button is read another way |
| `LN323` | answered | the simulation's player leaves an offer under its bar |
| `LN324` | answered | the player that takes everything wins no run; it also fights worse, so the two are not apart |
| `LN325` | answered | keepsakes stand behind a hard fight or come one of three |
| `LN332`, `LN334` | partly | the pool is sized with a reason (11.4), not measured |
| `LN340` | partly | keepsakes are not sized (T12) |
| `LN2002` | answered | hunts, the fall, the three depths: the fight is the deep sea's |
| `LN2003` | read another way | three readings, below |
| `LN2004` | answered | fourteen cards (11.1) |
| `LN2005` | answered | free, on the Gang page (11.2); waits on ask `T3-settings` |
| `LN2006` | read another way | a button, never pressed for her; below |
| `LN2007` | answered | the formula and the table are the research's (`research.md` 3.1); checked figure by figure |
| `LN2008` | answered | weights 3, 2, 1, never 0 (11.3) |
| `LN2011` | answered | section 13; three kinds to map (T14) |
| `LN2013` | answered | each count many cards read has makers at common (8.1) |
| `LN2014` | partly | three bridges and one keepsake; none joins Glow and Heat (T9) |
| `LN2015` | answered, by T2's reading | a card may come from an Unknown at a price; the words disagree in one place (T14) |

## Readings the owner should see before they are built

1. **The defining mechanic is the fall: what dies is food, and either side's creatures give up their act to eat it
   and grow.** The three judges each ranked a different draft first. To overrule: the document's section 2 says how
   to build draft-codex's falling card in its place.
2. **LN2003, the words.** Creature, spell and land are called follower, trick and source, the story's words.
   Defensible: the layout is Magic's and the story passed with them. It costs some of "knows on sight", and T1's list
   does not call those three words Magic's own. To overrule: use creature, spell and land.
3. **LN2003, what is cut.** No instants and no stack. Tricks are played in her own turn. She names her guards on her
   turn against strikes already shown, and the hunt blocks by a fixed rule drawn on the screen. All orders resolve
   when the turn ends, so there is no second main phase. Defensible under LN2028. To overrule: fork F1's deck foe is
   the nearer game, and it costs a core change.
4. **LN2029, the foe.** Shown intents are built. The foe that plays from its own deck is a fork's second arm and was
   not played under these rules. To overrule: build the deck foe first.
5. **LN2006 beside LN319.** The button never presses itself. The simulation reads a mana base kept right as worth
   about half the runs, so a player would always press it. Defensible: the owner asked for a button. To overrule: the
   game balances after every change and says its line, and the player moves sources by hand to overrule it.
6. **The starter is always Glow and Drift.** Heat is always the colour a run turns to. Defensible: the button and the
   lean need two colours to read. To overrule: a starter of one colour, or a pick of starter at the den.
7. **LN2042, Bring everyone through.** Read as Bosun and Whisk on the floor at the win. The story asked that nobody
   die. Defensible: trades feed the fall. To overrule: section 12.
8. **A quiet turn costs 2 health.** That is how Bold and Maren's Bite play together (T3). If the owner wants the
   hunter's growing nerve to be met in play, the Bite's price must rise.

T2's readings of LN2015 stand as they were and are not listed again.

## Late notes

Read at the start, at each append to `run/notes/T3-r1p0-referee.md`, and before finishing: 65 rows, LN2001 to
LN2065. The file did not change while this seat worked. The result lists each row.

## Done

- The mechanic held to the gate's three parts, by the contract page and the engine's code.
- The simulation run again whole, and eight probes added to it.
- Every owner row the brief names held, one by one.
- No ask filed. No file written but this report and the notes.

## Open, worst first

1. G1, for the fixer.
2. The routes claims are read by the simulation's own shape. The harness's measure cannot read them until asks
   `T3-stress-hunter`, `T3-routes-board-growth` and `T3-wait-first-strike` are answered.
3. Ask `T3-hand-kept` is still open in `run/asks.jsonl`. The document says it is not needed.

## Left

- Drafts 1, 3, 4 and codex were not read whole; only what the synthesis and the judges took from them.
- No probe used the harness's strong policy. Each used the simulation's searching player.
- The arms proposed for T3, T4 and T7 of list 2 were not played. Each is a test named, not run.
- No card title was checked against Magic's list, and no catch range against the reference's wiki.
- The deck foe was not played.
