# One slam a turn

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 1, draft-4, written blind on 2026-12-10. It starts
from caging (LN12 (3)): a fight is won only by putting things in cages, and nothing in it is ever killed.

The throwaway simulation is `sim.py` in this seat's scratch folder
(`yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-4/`, outside every checkout; standard library, one process, 60 to
85 seconds on a loaded machine). `python3 sim.py --seeds 40` writes `results.json` beside it, and `python3 sim.py --trace eyes --deck
starter --seed 0` plays one fight turn by turn. Every number in sections 5 and 10 is the simulation's, at draft
numbers, with its population. Numbers in brackets are draft numbers for A3 and A4, never targets.

## 1. What is scarce in a turn

**The slam: the Beast shuts one cage a turn, so a turn is spent wearing the right thing down to the chalk line on
its fight without breaking it, and keeping everything else in the room from biting or bolting until its turn
comes.**

There is no energy. The Beast plays as much of his hand as he likes; what he cannot do is cage more than one thing
a turn.

## 2. The turn, in one paragraph

Every thing in the room has a fight bar with a chalk line drawn across it: its cage line. Its class says how low the
line sits. The Beast draws five cards and plays any of them, in any order: shoves and hollers take fight off things,
braces stop bites, prizes make things stop and listen, and some cards raise the lines or chalk days on cages. When he
presses play, the turn ends with one slam: he shuts a cage on one thing at or under its line. It is caged, off the
board, and the slam frightens everything still loose, which loses fight. A thing pushed to zero is not caged: it
bolts out of the door, everything else takes heart, and it comes back in next turn nearly fresh. So the decision of a
turn is an order: who goes in this turn, who is brought to the line for next turn, and how hard to push without
pushing anything over.

**Against the reference and the yard's games.** The reference's turn spends energy on cards against shown intents;
here nothing costs energy and the turn's budget is the one slam. The first game's (`four-dollars`) spends cards for
symbols that fill a case's steps in order; here no card is spent to fill anything. The second game's (`delve`) lays
cards on a row of blocks fired left to right; here cards resolve when played, at targets, and nothing is laid on a
row.

## 3. The rules

These are the rules the simulation plays.

### 3.1 Fight and the line

- Every thing has **fight** (the chassis's health, worded "fight") and a **cage line** (module data on the enemy,
  `mech.slam.line`). Its fight bar shows the line as a chalk mark. A thing at or under its line can be slammed.
- **Class is how deep the line sits**, never a stat line (research 2.3, the house game's check). Safe things' lines
  sit at about half their fight, Euclid at about a third, Keter at about a sixth, bosses lower [hall moth 14 fight,
  line 7; night guard 28, line 9; the thing with a thousand eyes 72, line 12; the Counting Man 150, line 24].
- A line only rises in a fight, never falls: **Sign Here** cards raise the lines of every thing that signs, the block's
  reputation raises every line (3.10), and the no-clock variant of the hundred days raises them too (3.6).

### 3.2 The Beast's turn

- He draws five [5]. There is no energy and no cost on any card. He plays any cards from his hand, one at a time,
  each resolving at once on its target.
- He ends the turn with the play button, which names the slam it will make: "End turn: slam the hall moth" or "End
  turn: no slam" (LN24: the control says what it does).
- The picked style drew energy as sticks of his chalk in a tin (`packet-gloss.md`). With no energy, the tin holds the
  turn's slams: one stick, two with Revolving Door, none while he is netted.

### 3.3 The slam

- **One slam a turn**, the end-turn payload: one thing at or under its line goes into a cage. It leaves the board, its
  cage gets its first chalk mark, and it is caught.
- **The slam scares the room.** Every loose thing loses fight equal to the caged thing's scare, by class [Safe 3,
  Euclid 5, Keter 8, boss 10]. A Keter going in frightens the room more than a moth. The scare can push a thing that
  sits low under its line to zero, and then it bolts (3.4).
- A few cards slam during the turn: **In You Go** slams one thing at once; **Count Them In** slams every thing that
  signed and is at or under its line, and those slams scare no one. A trophy, **Revolving Door**, lets the turn's end
  slam two (L21: it lifts the one-slam limit).
- **Netted.** A guard's net or the Hall Monitor's hall pass stops the Beast's next end-turn slam. It is shown as an
  intent, a turn ahead.

### 3.4 Too far: the bolt

- A thing pushed to zero fight **bolts**: it runs out of the door. Every loose thing takes heart and gains fight equal
  to the bolter's scare. At the next turn's start it comes back in with three quarters of its fight [3/4], and it acts
  a turn after it comes (L117).
- **A bolt never wins a fight.** If the last thing in the room bolts, the room is held open for its return (the
  contract's `cleared.say`, at most `CLEARED_MOST` times a fight; a thing that bolts a fourth time in one fight is let
  go and pays nothing).
- This is the reason not to overkill (capture section 7): every push is weighed against the line below it and zero
  below that, and every slam's scare against the things sitting low.

### 3.5 Cornered

A loose thing at or under its line is **cornered**, and its bites hit harder [+2]. A thing left waiting at its line
costs health until it is slammed, so the order of slams matters.

### 3.6 Chalk marks, and the hundred days

- Every cage carries **chalk marks**, its days. A slam gives the new cage one. Chalk cards add more to the heaviest
  cage: **Chalk It Up** [+4], **Tally** [doubles it], **Another Day** [+1 on every cage].
- **The hundred days, as given** (LN7, the owner's example, built first exactly as given; the module's tuning carries
  the dated comment: `// 2026-12-10, LN7: "you know what happens if I lock this guy in a cage for 100 days"`). A cage
  that reaches **a hundred marks** has done its hundred days, and every loose thing in the room walks into a cage of
  its own at once. Those slams scare no one.
- **The no-clock variant, kept beside it** (L75; DESIGN 1.5 asks for both, logged, the owner's pick at stop 1). No
  rule fires at a hundred; instead every line in the room rises one for every ten marks on the heaviest cage.
- The marks are driven by play, never by turns: waiting adds nothing (L76). The as-given rule counts up to a number
  the player reaches, not down to one the game announces, so it arguably meets L75 as it stands; the variant is kept
  so that the owner decides.
- After the fight each cage's marks go with its thing to its cell on his block, as the days chalked on its door
  (story 12, "a chalk mark").

### 3.7 What the things do

- Intents are telegraphed: a bite and its number, a net, a door, a hide.
- **Steel**: a thing recovers fight (the contract's `mend`). It climbs back over its line if it was under it.
- **Net** (guards, office security): the Beast cannot slam at his next turn's end.
- **Open a door** (the Copier, the Porter): one cage in the room opens and its thing comes back in, at its line plus a
  little [+6], next turn. Only a defining-module enemy operation (`{ op: "mech", id: "slam", ev: "open" }`) does
  this, never the risk module (L62).
- **Hide** (drain hands; things in the fog): the intent is hidden. Section 8 gives the answer.

### 3.8 Promises: the risk module

- **A prize nobody asked for.** Prize cards buy something now and make **promises**: **Wait, There's a Prize!** (one
  thing loses 8 fight, never past its line; 1 promise), **Grand Prize** (every loose thing waits for its prize and loses
  its next move, the chassis's hesitate; 3 promises), **Mystery Box** (draw 2; 2 promises).
- **The bill.** At the next turn's start the Beast pays every promise owed: 2 health each [2]. Promises made on the
  turn that wins the fight are carried to the next fight's first turn, and the run line says so ("owes 3 prizes").
  Nothing forgives them.
- **What leans in** (B1.4): **Too Good to Refuse** reads the promises made this fight (every loose thing loses 4 per
  promise, never past its line); the trophy **Novelty Cheque** bills 1 health a promise; the trophy **Prize Wheel**
  makes every Wait, There's a Prize! also make its thing wait.
- **L62.** `promises` writes its own count and nothing else; its bill lands as a hit on the Beast through the chassis,
  at a later turn's start. It never opens a cage, moves a line, rubs out a mark or frees a thing.

### 3.9 How a fight ends

The room clears when no thing stands, no wave is left and no bolted thing is due back; the chassis then wins the fight
(rule: the cleared room). Every thing that left the room went in a cage. `secondWay` is false: the module never wins a
fight by itself, and a fight cannot be won by bolting.

### 3.10 Between fights

- **The block.** Every caught thing goes to a cell on his block with its marks as its days, the run's collection
  (`run.mech.slam`): its count by class, shown on the run line ("block: 14 cells"). The Site hears about it: every five
  things on the block raise every line by one [1 per 5], the block's **reputation**. A thing that bolted for good is
  not on it.
- **Prize money** is found in a caught thing's cell: each catch pays a little at the fight's close [Safe 2, Euclid 4,
  Keter 8], through `gainGold`. Nan's hatch takes it.
- **The services are the story's** (story 6.4): a Rest room is sleep or Ruth's page (a card's better face), and Nan's
  hatch is the shop. The module sells nothing between fights.

## 4. What the engine must carry

### 4.1 Size

Rows and sizes are `engine-costs.md` section 3's. S is under about 300 changed lines, M 300 to 1,500.

| Part | engine-costs row | Size | What it needs |
|---|---|---|---|
| A cage off the board | an enemy taken out without dying | **S** | A cage verb, or a third `how` ("caged") on `defeated`, that the module calls from its turn end; the log, the fold and the narration tell a cage from a flight |
| A bolt that is not a death | the same row | **S** | At zero fight the chassis asks the defining module how the thing leaves: `fled` (rule 58's path), never `killed`; the module tells it back with `addEnemy` at a later turn's start, and `cleared.say` holds the room while it is due (X4c, built) |
| The line, the lift, the scare | a hold by a strength | **S** | Module state per enemy uid; a verb that lowers an enemy's fight past its block (the scare is not an attack) |
| The one slam | the payload | **S** | The contract as built: `endTurn.menu` lists "slam X" for each thing at or under its line, and "no slam"; `problem` refuses a thing over its line or a netted turn; `forecast` names who goes in and what the scare does |
| Cards that slam, sign, chalk or promise | an audience meter with a played-card hook | **M** | The contract's left-out `cardPlayed` hook (its first reader), so a card's `mech` data fires when it is played; or these cards carry a core operation per verb. The ask is `cardPlayed` |
| Chalk, the hundred days, the block | a counter; a run-level collection | **S** | Module and run state; `run.close` files each cage in a cell; `carried` |
| Nets, doors, hiders | a hold that can break; intents hidden per enemy | **S** | `enemyOp` (net, open), `intentHidden` (built) |
| Brace kept (Stay Put) | none | **S** | A chassis static "block stays at the next turn's start", or the module re-adds it (it cannot today: Block goes before the module's `turnStart`) |
| The client's cages | a counter on screen; cage slots | **M** | The cage row at the room's side with each cage's marks, the line on every fight bar, the slam on the play button (T7) |

**In all: M**, about 900 to 1,400 changed lines at the rows' middles, most of it `cardPlayed` and the client's cage
row. Nothing here is a board of slots, so the turn search is the card tree the first game already searches.

### 4.2 The contract (`docs/yard/harness/X4-contract.md`)

| Member | `slam` (defining) | `promises` (risk) |
|---|---|---|
| `role`, `secondWay` | defining, false | risk, false |
| `writes` | `["slam"]` and enemies' fight through the scare verb | `["promises"]`; the Beast's health only through a hit |
| `init` | each thing's line and lift from `mech.slam`, the block's reputation; no cages | the owed count carried from the last fight |
| `run` | the block: cells by class, each cell's days; `close` files the fight's cages; `carried` "block: 14 cells" | owed promises; `carried` "owes 3 prizes" |
| `hooks.turnStart` | the turn's slam count to zero | the bill: 2 health a promise owed |
| `hooks.turnEnd` | the payload's slam, its scare, the hundred days | hears the slams; writes nothing of `slam`'s |
| `canPlay` | In You Go and Count Them In refused with nothing they could slam | none |
| `enemyOp` | `net`, `open` | none |
| `endTurn` | `menu`, `problem`, `name` ("Slam the hall moth"), `read`, `forecast`, `search.seeds` (each slam and none) | none |
| `intentHidden` | a hiding thing until a card hits it | none |
| `coming` | bolted things due back | none |
| `progress` | things caged over things met; it never falls (a cage the Porter opens does not take it back) | 0 |
| `value` | each catch at what it pays in the run (prize money, reputation) [8 health]; marks toward a hundred [about 0.12 health a mark] | minus 2 health a promise owed |
| `cardText`, `tierWord` | the words of every card that carries `mech.slam`; tiers worded by the chassis's "+" | the words of prize cards' promises |
| `scales` | Count Them In: "signed things at or under their lines"; Tally Wall: "marks on the heaviest cage"; Last to Leave: "brace kept from last turn"; Too Good to Refuse: "promises this fight" | none |
| `cleared` | `most: 3`: brings back a thing that bolted as the room emptied | none |
| `observe`, `narrate`, `tell` | lines, lifts, cages and marks, the slam; "SLAM. The hall moth is caged." | owed and made; "The prizes come due: 6 health." |

### 4.3 What the search pays, measured

The simulation's searching player is a model of the chassis's T2: one turn, a beam of 10, every prefix scored after
its best slam and the things' turn, hidden bites at their mean, draws unseen. Over 152 of its decisions (starter plus
five random cards, the seven Act 1 fights, dev seeds 0 to 5, the first four turns), a beam of 50 found a better turn in
6 (3.9%), with a median gap of 0.9 health; a decision valued a median 75 leaves (p90 110). Delve's row payload, by the
same measure, lost to the wide beam in 37% (research finding 9); the first game's card tree in 7.5%.

## 5. An example fight, turn by turn

Act 1's hard fight *A Thousand Eyes*: the thing with a thousand eyes (Keter, fight 72, line 12; it bites 10, steels 8,
bites 14, in turn) and two hall moths (Safe, fight 14, line 7; they bite 4, then 5). The deck is the starter (3 Shove,
2 Who Wants In?, 4 Brace, 1 Wait, There's a Prize!) and four cards found: Sign Here, Count Them In, Grand Prize,
Tackle. Health 70. This is the simulation's searching player: `python3 sim.py --trace eyes --deck example --seed 4`.

**Turn 1.** Hand: Wait, There's a Prize!, Grand Prize, Tackle, Shove, Who Wants In?. The eyes intend a bite of 10,
each moth a bite of 4.
- Tackle moth A: 14 to 4. It is under its line.
- Grand Prize: every thing will wait for its prize. Three promises.
- Shove the eyes: 72 to 66.
- Who Wants In? (3 to every loose thing): eyes 63, moth A 1, moth B 11. Moth A sits one point above zero; a second
  holler would have made it bolt.
- Play: slam moth A. The moth's scare, 3: eyes 60, moth B 8.
- The things wait for their prizes. Nobody bites.

**Turn 2.** The prizes come due: 6 health, 64. Hand: Shove, Sign Here, Shove, Brace, Brace. The eyes intend to steel 8;
moth B a bite of 5.
- Sign Here: both sign, both lines rise 5. Moth B's line is 12, so it is under it at 8; the eyes' is 17.
- Shove, Shove on the eyes: 48. Brace, Brace: 10.
- Play: slam moth B. Scare 3: eyes 45.
- The eyes steel 8: 53.

**Turn 3.** Hand: Brace, Brace, Who Wants In?, Count Them In, Tackle. The eyes intend a bite of 14.
- Brace, Brace: 10. Tackle: 43. Who Wants In?: 40.
- Count Them In is held: the eyes have signed but stand over their line.
- Play: no slam is open. The eyes bite 14 into 10 brace: 4 health, 60.

**Turn 4.** Hand: Grand Prize, Sign Here, Shove, Who Wants In?, Brace. The eyes intend a bite of 10.
- Brace: 5. Shove: 34. Sign Here again: the eyes' line is 22. Who Wants In?: 31.
- Grand Prize is held: three promises would cost 6 health to stop a bite that 5 brace halves.
- The eyes bite 10: 5 health, 55.

**Turn 5.** Hand: Brace, Shove, Shove, Wait, There's a Prize!, Grand Prize. The eyes intend to steel.
- Shove, Shove: 31 to 19, under the line of 22.
- Play: slam the thing with a thousand eyes. The room is clear and the fight is won.

Five turns, 15 health lost, three things caught, nothing bolted. Over 40 dev seeds the same player takes a median of
7 turns here with the bare starter (13.5 health lost) and 5 with this deck (16.4: the prizes' bills). What the player
weighed: the second holler that would have bolted moth A, a moth slammed first so that its scare lands on the Keter, a
second Sign Here that pulls the Keter's line up to meet the shoves, and a Grand Prize kept back because its bill was
larger than the bite it would stop.

## 6. Growth: systems that multiply, and a route for each archetype

### 6.1 Five growth systems, and how they multiply

1. **The deck**: cards found, and cards Nan takes off his hands.
2. **Ruth's pages**: a card's better face, at a Rest room (tiers). A page raises a card's number: Sign Here +5 to +7,
   Tally doubles to triples, Last to Leave 3 times to 4 times, Grand Prize 3 promises to 2.
3. **Trophies** (relics), one for each archetype that lifts a constraint of the mechanic (L21) or leans into the
   risk (B1.4): Revolving Door, Chalk Bucket, Novelty Cheque, Folding Chair (6.2), and others of their kind.
4. **The block**: every thing caught raises the reputation, and every five raise every line by one (3.10).
5. **The room, inside a fight**: the lines as raised, the marks on the cages, the promises made, the brace kept.

They multiply because each route's payoff reads a count that another system enlarges. A slam's reach is the line, and
the line is the thing's own plus its lift (the deck's Sign Here, raised by a page) plus the reputation (the block): one
more point of line puts every thing in a crowd one point nearer the slam, so Count Them In slams more of them, and
Revolving Door doubles the end-turn slam. Marks are Chalk It Up's adds times Tally's doubling (a page makes it
tripling) on a base the Chalk Bucket sets. A Grand Prize's promises feed Too Good to Refuse (a page raises it) and
cost less with the Novelty Cheque. In the simulation, three more points of reputation on Act 2's fights moved the
hundred deck from 55% to 66% of fights won and the baseline not at all (section 10.4).

### 6.2 The archetypes and their routes

Four archetypes, each a format the hero sends up (LN10; names are the formats' generic words, never a real video's).
For each route: the scaler (the count it grows with), what the player arranges to feed it, the cost it keeps (P1), and
the trophy that lets a player go all in. Section 10.3 reads each scaler three ways.

| Archetype (format) | Payoff | Scaler | What the player arranges | How it breaks the game a little | Its own cost (P1) | Trophy |
|---|---|---|---|---|---|---|
| **Count Them In** (counting very high, a crowd counted in) | Count Them In: slam every thing that signed and is at or under its line | signed things at or under their lines | Sign Here before the payload, on every thing in the room, and the crowd worn down together | A crowd caged in one turn: the gate's queue of hard rooms left behind (story 6.2) falls in one count | Sign Here does nothing to fight: a turn spent signing is a turn of bites; a thing that comes in later has not signed | Revolving Door: the turn's end slams two |
| **A Hundred Days** (a hundred days in a box) | the hundred-day rule; Tally Wall (brace for half the marks on the heaviest cage) | marks on the heaviest cage | a cage first, then Chalk It Up before Tally, on the same cage, over two or three turns | A Keter or a boss walks into its cage the moment one cage reaches a hundred | Chalk cards take no fight off anything: the deck takes the most damage of the four in hard fights | Chalk Bucket: every cage starts with 5 marks |
| **A Prize Nobody Asked For** (the absurd prize) | Too Good to Refuse: every loose thing loses 4 per promise this fight, never past its line | promises made this fight (the risk resource) | prizes early in the fight, Too Good late, and the bills paid out of health | Grand Prize stops a boss's turn; Too Good brings a whole room to its lines at once | 2 health a promise at the next turn's start, carried into the next fight | Novelty Cheque: 1 health a promise |
| **Last to Leave** (last to leave wins) | Last to Leave: one thing loses 3 times the brace kept from last turn, never past its line | brace kept from last turn | Stay Put to keep the brace, and big braces under it | A Keter worn to its line in one card, with hardly a bite landing | Stay Put and braces take nothing off anything; the deck is slow | Folding Chair: half the brace stays at each turn's start |

None reaches its height alone or beside any cards: no payoff grows by itself over turns, and no payoff pays for
being played last behind any card. Count Them In counts only things that signed, Tally Wall only marks the chalk cards
added, Too Good only promises, Last to Leave only brace that Stay Put kept.

### 6.3 Buffs, debuffs, and what pays for variety

- **Statuses** (L27), each with cards that apply or read it: Spooked (takes more; Spotlight applies it), Muzzled (bites
  less; Muzzle), Jitters (loses fight at its turn start, which can bolt it; a risk the player places), Pumped (the
  Beast's shoves hit harder), Signed (a raised line; Sign Here applies it, Count Them In reads it), Waiting (loses its
  next move; Grand Prize), Hiding (intent hidden; Found You! and any hit end it), Netted (no slam next turn; guards
  apply it).
- **What pays for variety** (L28): **Variety Hour**, every loose thing loses 3 for each different class among this
  fight's cages, and the block's census by class, which A3 can make a trophy read. It is the pool's answer to
  trophies that push one status: it pays for caging things of several classes.

## 7. The copy checks (research 2.3), each in a line

- **Pokémon.** No ball, no throw, no shakes, no chance: the line is exact and the slam is certain; caught things never
  fight for the Beast.
- **Palworld.** Nothing is thrown, there is no open field, and caught things do no work.
- **Cassette Beasts.** No recording, no turn that protects the target, no transformation.
- **Monster Hunter.** The nearest: wear a thing down below a threshold, then catch it. Kept is only that generic
  idea; there is no trap item or tranquilizer, the limit is one slam a turn rather than one trap on the field,
  overkill makes a thing bolt and come back, and every slam scares the room.
- **Luigi's Mansion.** No light stun and no tug of war.
- **Ghostbusters** (capture-7). No beam, no wrangle, no rifts as lives.
- **Undertale.** No act menu and no spare; one rule for every thing.
- **Shin Megami Tensei.** No negotiation by personality and no fusion; a promise is billed in the Beast's health.
- **Dredge.** No shaped hold.
- **Lobotomy Corporation** (capture-11). No work types, no per-thing counter, no meltdown: the block raises lines and
  never breaches.
- **Library of Ruina.** Caught things never become books or pages.
- **Cult of the Lamb.** Caught things need no upkeep and never dissent.
- **Inscryption.** No caught thing becomes a card; his camera makes nothing (capture-14).
- **Magic** (capture-15). A cage is tied to no holder card.
- **Hearthstone** (capture-16). Nothing wakes after a count of turns; the hundred days count marks the player adds.
- **Pandemic, Arkham and Eldritch Horror, Horrified, Ghost Stories.** No seal, no outbreak chain, no doom track, no task
  per monster, no colour match.
- **Content Warning** (comedy-34). The views are never a resource; nothing here feeds or spends them.
- **The Cabin in the Woods** (comedy-28). Nothing frees every cage at once; a door opens one cage.
- **Monsters, Inc.** The scare is a crowd effect of a slam, not a power harvested.
- **Secret Laboratory; Contain and Extract.** No respawn tickets; the block is read as reputation, not a
  collect-them-all goal.
- **A system host of a lethal dungeon** (format-38). The Beast hosts his own video; no system speaks.
- **The share-or-take finale** (format-29). Not used.
- **The reference.** No energy; the decision is which thing to bring to its line and which to slam, not attack against
  block.
- **The yard's own games.** The hero wants to cage, which neither earlier hero wanted; a cage is what he makes and
  fills; the turn is neither symbols filling steps nor cards on a row fired left to right; the run moves on the
  floor's plan (T2's).
- **The house SCP game** (house-36, house-37). No public tokens raced to a threshold, no class as a stat line (class
  sets how deep a line sits: what a thing takes to hold), no breach clock, no duel.

## 8. Hidden intent, and its answer (B5.23)

Hidden intent is used in two places, each with an answer the player sees and chooses:

| Where | What is hidden | The answer |
|---|---|---|
| Act 1's drain hands, and anything the Counting Man calls | the hiding thing's bite: "?" | Any card that hits a hiding thing finds it, and its intent shows at once; Found You! hits and finds. The player sees which things hide and chooses which to find |
| Act 3's fog (the story's hard room *the fog*) | every intent in the room | Spotlight lights one thing; a caged floodlight moth in the fight lights the room for the rest of it |

`fights.hidden-answered` measures how much is hidden and how often the answer is taken; until it exists, the module's
`intentHidden` names each hidden thing and the observation names its answer.

## 9. The built things of a fight, and what is made from what was found

| Thing the story names (12) | Its place in the mechanic |
|---|---|
| a cage | What the slam makes: a frame and a few bars round a thing, off the board and drawn at the room's side with its marks; at the fight's close it goes down to a cell |
| a chalk mark | A cage's days. One for the slam, more for chalk cards; a hundred is the hundred days (3.6); they go on its cell door |
| a door | The things' verb: the Copier and the Porter open one cage, and its thing comes back in. In the last fight the hard rooms left behind come in through the Porter's doors |
| his camera | Set down in the room; it does nothing in the rules (capture-14, comedy-34) |
| a net | Guards' and office security's intent: no slam next turn |
| a shelter door | Marked on the plan, never fought (A4) |

| Made | From |
|---|---|
| a cell, and a day chalked on its door | every cage, at the fight's close (story 12: "any door he shuts") |
| reputation | the block's count of cells |
| prize money | what each caught thing has in its pockets, paid at the fight's close |
| a card's better face | Ruth's page, at a Rest room |
| Nan's stock | prize money, up the tray lift |
| a trophy | a hard room, a store room, a boss's room |
| the last fight | the Porter, who goes through last: he can be slammed only when nothing else in the room is loose, and the room is the hard rooms the run left behind (a suggestion for A4) |

## 10. The simulation

### 10.1 What it is

`sim.py` plays single fights. Content: twelve kinds of thing (Act 1 and Act 2) and eleven fights: four ordinary,
two hard and a boss in Act 1; one ordinary, two hard (one of them *the queue*, a crowd of six and then three) and a
boss in Act 2. Health 70 in Act 1, 80 in Act 2, each fight from full. Three players over the same fights: **random**
(plays each card with a chance of 85% at a random target, slams a random thing it may), **greedy** (beam 1) and
**search** (beam 10), both scoring a leaf after the best slam and the things' turn, with hidden bites at their mean
and unseen draws. Dev seeds 0 to 39. Population per row below.

### 10.2 The players

Act 1's seven fights, 40 dev seeds: 280 fights a row.

| Deck | Player | Won | Median turns | Health lost (mean) | Share caught (not bolted) |
|---|---|---|---|---|---|
| starter | random | 95.0% | 8 | 22.3 | 44.7% |
| starter | greedy | 100% | 5 | 10.8 | 94.9% |
| starter | search | 100% | 5 | 9.9 | 94.7% |
| starter + 5 random | random | 92.5% | 7 | 26.7 | 53.6% |
| starter + 5 random | greedy | 94.6% | 5 | 17.2 | 95.0% |
| starter + 5 random | search | 96.4% | 5 | 15.3 | 94.7% |

A careless player bolts about half of what it pushes and takes twice the health; the line asks something of every turn.
Act 1's single fights from full health are won by nearly everyone, so A1 and A4 owe the run's carried health its say.

### 10.3 Each route's scaler three ways, and with its trophy

Search player, all eleven fights, 40 dev seeds: 440 fights a reading. **Alone**: the starter and two payoffs.
**Partners**: the same and its partners (Count Them In: 3 Sign Here; A Hundred Days: 2 Chalk It Up, 2 Tally, Another
Day; Prize: 2 Grand Prize, 2 Mystery Box; Last to Leave: 2 Hands on the Cage, Stay Put). **Random**: the starter, two
payoffs and as many cards drawn at random from the pool as the partners. **Trophy**: partners with the route's
trophy. **Peak** is the highest count the payoff read in a fight (played or held), its mean over fights.

| Route | Scaler | Alone | Random | Partners | Trophy |
|---|---|---|---|---|---|
| Count Them In | signed things at or under their lines, peak | 0 | 0.28 | 1.44 (max 5) | 1.26 |
| | the lines' lift, peak | 0 | 2.1 | 19.1 (p90 45) | 18.4 |
| A Hundred Days | marks on the heaviest cage, peak | 0.89 | 2.47 | 27.8 (p90 76, max 174) | 35.2 |
| A Prize | promises this fight, peak | 0.96 | 1.39 | 4.51 (p90 9, max 15) | 4.54 |
| Last to Leave | brace kept from last turn, peak | 0 | 0.43 | 7.68 (p90 18) | 10.3 |

Every scaler reads near nothing alone, little among random cards, and many times that with its partners: each asks
the player to arrange it.

What each route does, against the baseline (the starter and five random cards, the same 440 fights):

| Deck | Won | Health lost | Ordinary: turns | Hard: won, health lost | Boss: won, turns | Its height |
|---|---|---|---|---|---|---|
| baseline | 89.3% | 24.6 | 4 | 99.4%, 27.9 | 42.5%, 12 | |
| Count Them In, partners | 90.2% | 23.4 | 3 | 100%, 23.1 | 46.3%, 12 | three or more caged in one turn in 24% of hard fights (baseline 1.3%); *the queue* in 6 turns, not 11, with 4.2 caged in its best turn (max 6) |
| A Hundred Days, partners | 83.6% | 31.3 | 5 | 80.0%, 43.3 | 50.0%, 10 | the hundred days in 29% of its fights, 52% of hard ones, 50% of bosses |
| A Prize, partners | 98.2% | 19.9 | 4 | 100%, 22.2 | 90.0%, 9 | bosses won 90%, more than twice the baseline |
| Last to Leave, partners | 91.1% | 15.9 | 4 | 100%, 14.2 | 51.2%, 12 | hard fights at half the baseline's health lost; with Folding Chair 8.3 |

- **The prize route is the strongest at draft numbers**, and Grand Prize's wait is most of it. It is fork F1.
- **The hundred deck pays its cost**: it loses one hard fight in five that the baseline wins, and wins half the bosses.
- **Count Them In's height is the crowd**: on Act 1's fights of three it saves a turn; on *the queue* it halves the
  fight.

### 10.4 The variant, and the block

- **The hundred days as given against no clock** (440 fights each, search): the hundred deck won 83.6% as given and
  83.9% without the rule (health lost 31.3 against 33.1); the rule fired in 29.1% of its fights. The baseline is the
  same either way (89.3%, 88.9%). Either is buildable; the owner picks.
- **The block's reputation, three more on every line** (Act 2's four fights, 160 fights a row): the baseline 74.4%
  to 74.4% won (health lost 43.2 to 40.7); A Hundred Days 55.0% to 66.2%; Prize 95.0% to 96.9%; Count Them In 75% to
  75% (turns 6 to 5); Last to Leave 75.6% to 75.0%.

### 10.5 What the simulation does not show

- Runs: every fight starts at full health; nothing carries health, promises or the block between fights.
- Act 3, the Porter, the gate's queue by count, and fights of more than nine things.
- Trophies other than the four, tiers other than the starter's, and Nan's removals.
- How a person reads a fight bar with a line on it, which is T7's and the cold read's.
- Whether the scare's numbers make Act 2's crowds bolt too often for a careful player; the careful players here bolt
  about 5% of what they push.

## 11. Promises (the examples T4 owes)

1. A fight is won only when the room is clear; every thing that left it went into a cage.
2. A thing can be slammed only at or under its line, and only one a turn at the turn's end, unless a card or a trophy
   says otherwise.
3. A slam scares every loose thing by the caged thing's scare.
4. A thing pushed to zero bolts, every loose thing gains its scare in fight, and it comes back at the next turn's start
   with three quarters of its fight and acts a turn later; a bolt never clears a room.
5. A loose thing at or under its line bites harder.
6. A line only rises in a fight.
7. Count Them In slams only things that signed; its slams scare no one.
8. A cage with a hundred marks: every loose thing goes into a cage at once (as given; the variant: every line rises one
   for every ten marks on the heaviest cage).
9. Marks rise only by slams and chalk cards, never by turns.
10. A promise is billed 2 health at the next turn's start, and a promise made on the winning turn is billed at the next
    fight's first turn.
11. `promises` writes none of `slam`'s state.
12. A net stops the Beast's next end-turn slam, and says so a turn ahead.
13. A door opens one cage, and its thing comes back over its line.
14. A hiding thing's intent shows from the moment a card hits it.
15. The play button names the slam it will make.
16. `progress` never falls.

## 12. Forks for T5, each with what settles it

| # | Fork | Arms | What settles it |
|---|---|---|---|
| F1 | Grand Prize's price | 3 promises; one promise a waiting thing; bosses do not wait | The prize route's share of the strongest player's wins (`bold.one-route`); a route that rides every win is wrong |
| F2 | The hundred days | as given (a hundred marks, everybody in); no clock (lines rise with marks) | The owner at stop 1 (LN7, L75); both built and logged |
| F3 | What a bolt costs | back at three quarters; back at full; back at its line plus its scare | The share of pushes that bolt for the expert and for a careless player, both between none and all |
| F4 | The scare | by class [3, 5, 8, 10]; by the caged thing's line; none | How often a slam bolts a thing the player meant to keep; how often a slam brings another to its line |
| F5 | The block's reputation | one a line for every five; none; by class | Act 3's crowds at the gate, and whether a strong run's lines outrun Act 3's fights |

## 13. Decided in this seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| A caged thing leaves the board, and a fight ends by the cleared room | Caged things stay on the board until the room is held (a `won` member, M) | engine-costs row 1 (S) against row 4 (M); the story's cage leaves for a cell | Keep cages on the board; add `won`; the search's win bend reads it |
| A bolt brings the thing back and never wins a fight | A bolt takes the thing off for good and costs only the catch | With a clean bolt the searching player bolted the last thing to win at once (the leaf's win bend outranks any catch) | Set F3's arm "gone"; then LN12-cage is held only by the catch's worth |
| No energy; one slam a turn is the budget | Energy, with the slam as a free extra | The reference's turn is energy against intents (research 2.3) | Give cards a cost and keep the slam |
| The hundred days count marks the player adds | Turns in a cage | L76: lingering earns nothing; L75 | Count a mark per turn a cage stands |
| Prize cards are the risk resource | Bolts, or a caged thing's strain, as the risk | L62: a risk that frees a cage takes progress already made | Make the risk a told arrival (delve's noise), against its copy check |
| Count Them In counts only signed things | Every thing at or under its line | It read as high among random cards (2.8 in *the queue*) as with partners (3.7) | Drop "signed"; the scaler then asks nothing of the player |
| The services stay the story's (Rest room, Nan's hatch) | A module act at home | Story 6.4 passed T2 | A module `hub` act (B5.14) |

## 14. The owner's rows and late notes, met

| Row | Where |
|---|---|
| LN12-cage, LN12 (3) | 3.3, 3.4, 3.9: caged or not out of the room; a bolt comes back |
| LN7 | 3.6: built as given with its dated comment; the variant beside it; 10.4 |
| LN10 | 6.2: each archetype a format, named by the format's generic words |
| LN19 | 3.3: the slam's scare is the room afraid of him; the old things' scare is the largest |
| L9 | 6.1: five growth systems that multiply |
| L62 | 3.8, 4.2: `promises` writes only its count and bills later |
| L13-story, L13-style | Built on the story's synthesis (its built things, its plan, its services) and the picked style, gloss: a beaten thing's defeat pose is the thing sat in its cage with his tag, a filled cage keeps its tag on screen, and the style's tin of chalk sticks holds the turn's slam (3.2) |
| L17 | This draft is the game's one defining mechanic, before any content |
| L21, B1.4 | 6.2's trophies: Revolving Door lifts the one-slam limit; Novelty Cheque and Prize Wheel lean into promises |
| L25, L27, L28 | 6.2 (four archetypes), 6.3 (statuses with cards; Variety Hour) |
| L133, P1 | 6.2: every payoff keeps its height and a cost of its own |
| B5.16-own-turn | 2 |
| B5.23-hidden | 8 |
| B5.25-kind | Every verb is a challenge-video host's (sign here, count them in, the prize, last to leave, a hundred days) on an SCP breach's things, by class |
| B5.14-office | 3.10: the story's rooms on the plan; the module adds no service |
| LN13 | 6.2, 10.3: each route, what it asks, and its scaler read three ways |
| LN14 | 4.2: `scales` for every card the module fires |
| LN17, LN24 | 3.2: the play button names the slam |
