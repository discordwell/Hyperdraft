# The encounter model, version 2: the one to build

Judged 2026-12-04 from the three designs in this folder (`model-scene.md`, `model-rules.md`, `model-pace.md`), for the maintainer to rule on. Nothing is built. No file under `yard/packages`, the bible or the UI spec changed.

**The goal.** The owner has seen the running game (BRIEF 5.4). He wants no timer. He wants more or harder enemies around turn five, and a way through by fighting that pays nothing extra. People stand where the action puts them, and a person a step names is in the picture and plainly out of the fight. A talk happens before the fight, not inside it. Each case says whether its steps go in order or together, and the combat screen is read by eye. Fights must still last a few turns and sometimes hurt (BRIEF 5.2, `act1-rulings.md`).

Labels: **measured** is read off a simulator run named in section 1.5; **inferred** is reasoning from one; **guess** is neither. **(owner)** binds.

## 0. The answer on one page

- **The base is `model-rules`.** It meets the owner's sentences with the fewest rules (three added, six deleted). It keeps the owner's "defeat the elite and also resolve the symbols" (BRIEF 1.4). It is the only design in which an open case never has an empty board, because an elite's or boss's last wave comes back each time the room is cleared.
- **Taken from `model-scene`: the staging.** The landlady's talk becomes the opening line. Big Sal waits behind his desk, and the step in his office is *Talk terms*, not a door the plate does not have. The boss's cage is reached by a reverse shot (the plate flipped), not by moving the fight line. The fire's number changes only when something happens in the picture. Each step names Augie's pose. Waiting figures, and the aim preview that says what clearing the room will do, also come from it.
- **Taken from `model-pace`: the evidence and the sizing.** The structure gives the length, and the enemies' numbers give the cost. The hard wave's turn decides the tail. A step that asks for the symbol on a blocker makes the trade bite. The wine cellar's bottle goes to 3. The fist goes at the end of the case band. And the bots must learn to fill a step that brings an enemy.
- **Changed from all three: each later wave states its own turn.** It is "turn 2", or "turn 4 or 5" by a coin tossed when its tell would first show. A cleared room pulls in only the next wave, and the room's trickles (a drain, a chute) stay the Scene's. A wave's timing stays local and no hidden roll is added. Clearing the room brings in only the next wave, so an earlier wave that came early never drags the hard wave's own turn forward.

The model in eight lines:

1. **No timer.** Heat, Stalling, the turn track, Survive steps and meters the Scene fills are deleted; nothing on the combat screen counts turns.
2. **Escalation.** Every case with enemies has a last wave. In an ordinary case it is in the room on turn 4 or 5, in an elite's on turn 5 or 6, sooner if the room is cleared. A boss's comes when his room is cleared. An elite's or boss's comes back each time the room is cleared.
3. **The way through by fighting.** An ordinary case whose room is cleared with no wave left to come is passed, with the same rewards as cracking it. Elites and bosses are never passed.
4. **Length.** No rule sets it. A case asks about three turns of the day's symbols, someone is always swinging, and the cost comes from the enemies' numbers in two tiers.
5. **Beats.** Steps come in beats. A beat's steps are open together and beats come one after another, so "in order" is one step per beat. Defeat steps belong to elites and bosses, beside a symbol step.
6. **Staging.** Each step names where Augie works it and how he stands. A beat may change the picture. Bystanders and waiting figures stand behind the fight line with a slow idle and nothing to target. A talk is the opening line, never a turn.
7. **Data.** A case is its first wave, its later waves, its Scene, its beats, its picture and its people. The observation carries the stage, the beats, the room's intents, what clearing would do and the fist.
8. **Deleted.** Rules 36, 50, 153 and 159 go, twenty-three others are reworded, and every Act 1 case is rewritten (section 6).

## 1. Breaking the three designs

### 1.1 How

Each design's five rewritten cases were played on paper four ways: the fastest line, the greediest line, the fight-through line and the line that waits. Each was also played as a careless player who kills whatever is in reach. The search was for a degenerate play, a rule that needs a second sentence, a scene that still makes no sense, a timer under another name, a case where fighting through beats cracking, and a fight that still ends in a turn or two.

Where overrides could test a claim, the simulator tested it. The strongest bot (T2) replayed real encounters under content overrides, using `model-pace`'s probe tool on dev seeds, one thread per arm and four arms at a time. Section 1.5 has the tables. The engine has none of the new rules, so every arm approximates them. "Open together" runs in order, a wave comes on a fixed turn, and the empty-board pull is not modelled. Damage is read by source because today's bots stall on an empty board.

### 1.2 `model-scene`

What holds: its staging is the best of the three, and section 0 takes most of it.

What breaks:

1. **The leader rule shortens the fight path to two turns.** In the wine cellar a fighter who clears the three rats on turn 1 pulls in the Big One at once (M4). Killing the Big One makes every rat flee (M9), and with no group left the case is passed (M7). A deck that deals about 25 a turn passes on turn 2, for one enemy turn of Lunge 7 and some bites. That is cheaper and faster than cracking for any boot deck, and it is the one-or-two-turn fight the rulings forbid. M9 is cut.
2. **An elite can still have an empty board.** Big Sal falls, his boys are down and the ledger is unread. No group is left, so nothing comes, and the player spends in peace. M2 ("a threat every turn") does not hold in the one tier where it matters most.
3. **The plaque counts what is coming.** One dim chip per group still to come is a running count. The owner said the hard enemies need not be made explicit. Together with the "around" roll it reads like a fuse: when one chip is left, the hard group is near.
4. **The "around" cue is a new hidden roll,** made as the case starts and sampled by every bot. A coin tossed at the moment the tell would first show gives the player exactly the same information and keeps rule 48's promise that a random choice is made when it is shown.
5. **It gives length and stops there.** Its own proof plays cost the expert 2, 0 and 1 HP in the three ordinary cases. `model-pace`'s probes confirm that the structure alone leaves the expert under 1 HP a case.
6. **It is heavy.** It has three cue kinds, groups kept apart from the room, beats with an order flag, crops of at least 70% that no proof case uses, and named marks in the art manifest with a lint to keep them in step. That is about twice the concepts of `model-rules`.

### 1.3 `model-rules`

What holds: three rules, no Heat anywhere, and the elite's returning last wave. Beats as open sets, the Grit lint for elites and bosses, and the Scene's intent as the only tell are all kept.

What breaks:

1. **Positional calls cascade.** The Scene's `call` brings "the next wave". In Somebody's Been in Her Room, a fighter who kills the first picker on turn 1 pulls in the second at once. The Scene's call scheduled for enemy turn 1 then brings the hard wave, so the "around turn 5" wave arrives at the end of turn 1. A careless player who kills by accident gets the same, and so "leave one standing" becomes close to the whole of expert play, which is the design's own risk 2. Per-wave turns fix it: a cleared room pulls in only the next wave, and the hard wave keeps its own turn.
2. **Trickles become waves.** The cellar becomes seven list entries with random lineups, and it has no harder arrival at all. "More or harder around turn 5" is met only by the count rising.
3. **Three scenes still make no sense.** Augie's pose is read from the symbol spent, so a boot spent on *Get her out* is a kick at the maid. Big Sal's door is played on the Flats plate, which shows a viaduct and no door. The Ledger Cage puts Augie on the right and the enemies on the left, a layout the client has never had, when flipping the plate does the same with no new layout.
4. **Deleting rule 37 kills the Ragman's Cart.** Its one idea is "pick the right man: kill the picker and leave the bull", and that needs a Defeat way beside a symbol way.
5. **The fire grows by +2 a turn,** which is a clock under another name. The design names that risk itself.

### 1.4 `model-pace`

What holds: the probes (section 1.5 re-tabulates them and gets the same numbers), the finding that structure gives length and numbers give cost, the trade, the fist marker, the wine cellar's bottle at 3, and the bot finding.

What breaks:

1. **Elites and bosses pass by fighting.** That breaks the owner's "Elite encounters: defeat the elite and also resolve the symbols" (BRIEF 1.4) and rulings item 11. It is the one binding sentence any design broke.
2. **Every clear buys a free enemy turn.** The empty board brings the last wave "during the coming enemy turn", so nobody hits Augie in that turn. In Somebody's Been in Her Room, kill the first picker on turn 1. The Scene's intent already shows the second, so nothing is pulled, and enemy turn 1 has no hits. Kill the second on turn 2 and the wave walks in during enemy turn 2, so again no hits. A fighter gets alternating free turns. The fight-through arms measured "wait for the wave, then kill", not this rule, so they overstate what fighting through costs.
3. **Two arrival mechanisms sit side by side.** There are the Scene's summons and the last wave, with `window`, `weights`, `orAtHp`, `caller`, `swaps`, a `callOffWave` op and a summon target that names a bystander. It is heavier than it reads.
4. **Three scenes still make no sense.** In the Ledger Cage, Augie works the wire cage from 0.16 while the cage is painted at 0.70 to 0.95, behind the enemies. Big Sal's "desk" mark (0.90) is the safe. And *Past the door* is still played inside the office, which has no door. That last one is the thing the owner pointed at.
5. **The boss loses "Out the rag chute"** as "a free turn on an empty loft". That is true only because its last wave never comes back.

### 1.5 The probes

**Re-tabulated** (`model-pace`'s outputs, read again with its own tool): the numbers in its section 9 are what the runs say. Deleting Heat and Stalling leaves every figure for 892 ordinary fights unchanged (2 turns, 15% closed in one turn, 0.5 HP, 85% clean), and takes Big Sal from 7.5 to 6.7 HP (measured).

**Probe A, the last wave's turn under sized enemies.** This uses `model-pace`'s "tough C" arm: regulars at about twice today's HP and damage, the longer steps, and the three mid-act cases (wine cellar, Ninth Street, Water Tower), with the expert's grown decks over 392 fights. In the wine cellar the "no wave" arm keeps today's endless trickle and the others stop it after the drain, so read that row with care.

| Last wave | Turns, med / mean | Closed in 1 | HP mean / med / P90 | Clean (0 to 1) | 11+ HP | Water Tower HP mean | Ninth Street HP mean |
|---|---|---|---|---|---|---|---|
| None | 4 / 3.5 | 1% | 4.0 / 2 / 10 | 46% | 9% | 2.9 | 1.8 |
| In the room on turn 5 | 4 / 3.5 | 1% | 3.8 / 2 / 10 | 46% | 9% | 3.2 | 1.8 |
| In the room on turn 4 | 4 / 3.6 | 1% | 4.9 / 2 / 13 | 45% | 13% | 5.9 | 2.1 |
| *Rulings' target* | *3 / 3.3 to 3.7* | *5% at most* | *about 4 / near 2 / 11* | *30 to 40%* | *about 10%* | | |

So a last wave first in the room on turn 5 does nothing to the expert, and on turn 4 it adds about 1 HP a case and four points of the 11+ tail (measured). A coin between the two should land near the rulings' mean of 4 and one in ten at 11 or more (inferred, as the average of the two arms).

**Probe B, what replaces the landlady's step.** This plays the cold open with the starter deck at today's numbers, which are the easy pool. It uses 300 dev seeds whose cold open is Somebody's Been in Her Room. The second picker comes on turn 2 and a Mugger and a Ragpicker on turn 5, the landlady's step goes, and "open together" runs in order.

| Arm | Steps | Turns, med / mean | Closed in 1 | HP mean / P90 | Clean |
|---|---|---|---|---|---|
| Today (Heat off) | landlady 1 lips; floorboard 2; stairs: Defeat all, or 3 | 3 / 2.6 | 15% | 0.7 / 3 | 84% |
| `model-pace` | floorboard 2 lens or book; *Dot's tin* 1 key; stairs 3 boot or key | 3 / 3.2 | 0% | 1.1 / 3 | 73% |
| `model-scene` | floorboard 2; *Who sent you* 1 lips or boot; stairs 3 boot or key | 3 / 3.3 | 0% | 0.7 / 2 | 88% |
| `model-rules` | floorboard 2; *Who sent them* 2 lips or boot; stairs 2 boot or key | 3 / 3.4 | 0% | 0.4 / 1 | 96% |

All three end today's one-turn closes, which came from "Defeat all" filling on a board the starter had emptied on turn 1 (measured). The step that asks for the Duck's key costs the most HP, so the trade is real, though small at the easy pool's numbers (measured).

The arm files and the cold-start generator are in this session's scratchpad, `scratchpad/judge/` (`gen.py`, `cold.ts`), next to `model-pace`'s `probe/probe.ts`. A cleanup may clear them. `gen.py` rebuilds every arm from `model-pace`'s generator.

## 2. The model: eight decisions

### 2.1 No timer

**Rule.** Nothing in an encounter counts turns toward a penalty, and the combat screen shows no turn number. Pressure comes from the people in the room.

**Reason.** The owner: "I don't want a timer." Heat and Stalling were never the pace. Deleting them changes nothing in 892 ordinary fights (measured, section 1.5). The two jobs they did move to the waves:

| Job | Today | Under this model |
|---|---|---|
| Make lingering cost | Heat: +1 Grit a turn from turn 5 | the last wave on turn 4 or 5, and enemies that grow (2.2) |
| Make an empty board cost | Stalling | an open case never has an empty board: a cleared room brings the next wave, passes an ordinary case, or brings back an elite's or boss's last wave (rules 180 to 182); a case with no enemies has a room that burns every enemy turn |
| End every fight | rule 159 | an ordinary case's waves run out and the Floor (rule 29) moves a symbol step every turn two cards are spent; an elite or boss gains Grit at least once in every four actions (lint 17), so a stall only gets worse |
| Tax tempo on Hard | Heat 1 turn earlier | every wave 1 turn earlier |
| Make a soured lead harder | Heat 1 earlier, +1 symbol | every wave 1 earlier, +1 symbol |

Two more things count down on today's screen, and they go too. A Survive step's pips fill one per enemy turn. A rival meter the Scene fills every turn is a fuse. Sorkin's runner becomes a person you can stop, and the Paddy Wagon's meter becomes its last wave. The Butler's meter stays, because an enemy fills it and the player can kill or Bluff him.

The turn number stays in the state for rule 12, the log, the bots and three relics. The screen never draws it. Ward Boss's Card ("at the start of turn 3") shows its own count on its icon. Slay the Spire does the same for every relic that counts (Pen Nib, Happy Flower). It needs no turn counter because the player reads the count where the effect lives.

**Checked on the wine cellar.** Today the band shows "1 2 3 4 →H" and "HEAT ON 5", and T2 never reached Heat there. Under the model the band shows the four steps and the fist. The pressure past turn 3 is the drain backing up.

### 2.2 Escalation

**Rule.** Every case with enemies names a last wave, larger or harder than its first. In an ordinary case it is in the room on turn 4 or 5, and in an elite's on turn 5 or 6, or sooner if the room is cleared. A boss's comes when his room is cleared. An elite's or boss's last wave comes back each time the room is cleared.

**Reason.** The owner: "Maybe around turn 5, more or harder enemies show up." Probe A says why the window is 4 or 5 and not "about 5". A wave first in the room on turn 5 never touches an expert who closes in a median of 3 to 4 turns. On turn 4 it adds the tail. The coin puts half of all slow cases on each side.

**When.** A later wave comes in on whichever happens first:
- **Its turn.** A set turn ("turn 2", which stages today's arrivals so turns 1 to 3 stay inside lint 8's band). Or "turn 4 or 5" by a coin. The coin is tossed as the intents of turn 3 are shown, by its own keyed roll. If heads, the wave is in the room from turn 4 and the tell shows during turn 3. If tails, it is in the room from turn 5 and the tell shows during turn 4. Nothing about the wave is decided before the screen could show it, so rule 48's promise holds and no bot samples a hidden roll. An expert can work out on turn 3 that a quiet room means turn 5. That is a deduction from a shown intent, not a clock.
- **A step's on-fill calls it.** Big Sal stands up when the talk is done.
- **The room is cleared.** The first wave still to come, in the case's order, comes in at once. Only that one: the hard wave keeps its own turn unless it is next.

**The tell.** During the turn before a wave comes in on its turn, the Scene's intent shows a door with the faces of who comes and their count. A cleared room has no tell of its own. The aim preview shows what a killing blow on the last enemy will bring (section 5).

**Why this way, against Slay the Spire.** Spire has no fight clock. A fight that drags hurts more because the thing in front of you grows: the Cultist's Ritual, the Gremlin Nob's Enrage, the Book of Stabbing's extra stab. The player can see the cause on the enemy and answer it, and two fights ask two tempos. It shows exactly one move ahead because the turn's real decision, Block or hit, needs that move. Hiding the rest keeps fights from becoming solved scripts. So here the pace lives in the people (a wave you see coming a turn ahead, enemies that grow), never in a number on the screen. Spire's summoners lose their summons when they die (the Gremlin Leader, the Reptomancer) so a swarm can be answered by choosing a target. We do not borrow that (section 1.2, break 1). Our answer to a swarm is the case track.

**By tier.**
- *Ordinary.* One last wave, turn 4 or 5. It is the tail, and the end of the way through by fighting.
- *Elite.* The elite grows itself (lint 17) and calls its own help (Call the Boys). Its last wave on turn 5 or 6 is the risk of a slow elite fight, and it comes back each time the room is cleared, so the symbols still have to be done under fire.
- *Boss.* Escalation is by beat: a filled step swaps his pattern (rule 139), and his last wave comes when he falls and comes back after that.

**Checked on the Jungle.** Today T2 kills both Buzzards by turn 2, "Defeat all" fills on the empty board, and the yard bulls never come (196 of 199 plays; `model-scene`'s run). Under the model the bulls are the last wave. *Not a bull* sends the Buzzards off and so clears the room. Killing them clears it too. Every line meets the bulls, which is the set piece rulings item 8 asks for.

### 2.3 The way through by fighting

**Rule.** When an ordinary case with enemies has its room cleared and no wave left to come, it is passed. It closes as if its last step had filled, with the same rewards, and an optional step left unfilled pays nothing. Elites and bosses are never passed.

**Reason.** The owner: "If you beat them you don't get anything extra but you can pass just by fighting." For elites, BRIEF 1.4 (owner): "defeat the elite and also resolve the symbols". So an elite's last wave comes back instead of letting the case pass.

**What passing gives.** The heal, the gold, the card, `caseClosed` relics, the case's on-close flags and its follow-up leads. The owner's docks route says it outright: "go to the docks and beat it out of him". *letter_found* is set by passing the Anchor.

**What it does not give.** Nothing for kills (rule 59 stands). Nothing from the on-fill of a step never reached. Nothing from an optional step left unfilled.

**Why cracking stays the better line for a deck that can.** The pay is equal, so the difference is health and turns. The fighter must beat every wave, the last one included, and a cleared room brings the next one early. The cracker keeps the first wave on its feet and usually closes before the last wave comes. Under sized enemies, fighting through costs 16.6 HP over 7.9 turns against cracking's 3.8 HP over 3.5 (measured, `model-pace`'s tough C arms). With today's enemies it costs 1.5 against 0.9 (measured), so the numbers decide which line is hard, not the rule.

**When fighting is right.** A boot deck in a lens case. A sweep deck against a swarm. Remaining steps that are far off against a small cast. The Bruiser gets an identity from this: it is the deck that takes the fight path, at the last wave's price.

**Checked on the landlady.** The fight path is four pickers' worth: picker, picker, then a picker and the yard man, 68 HP at today's numbers. Each kill brings the next in at once. For the starter that is about 4 to 5 turns and 10 to 20 HP (inferred from the intents), against 0.7 HP cracking it (measured, probe B).

### 2.4 Length and chip damage

**Rule.** No rule sets a length. A case asks about three turns of the symbols the day's deck makes, the board is never empty while it is open, and its steps ask for the symbols on the cards that block and hit. The cost comes from the enemies' numbers, which come in two tiers: the cold opens and the act's first cases at the starter's numbers, and the rest at the grown deck's.

**Reason.** Spire's Act 1 hallway fight lasts a median of 3 turns because of numbers, not a rule. The easy pool's enemies hold 40 to 54 HP, about three turns of a starter that deals 12 to 18. Energy is shared between Strike and Defend, so every Defend played adds part of a turn. Intents swing, so a big hit lands on whatever hand you drew. Enemies grow, so a slow fight hurts more. And a fight pays the same however long it takes, so nobody lingers. The first three fights come from an easy pool so a starter survives, and the rest from a harder one so a deck that has not grown pays. The rulings' Table 2 is the result: 40% of fights clean, a median of 3 turns, and a long tail.

Our game does the same with four parts:
1. **The case is the length.** Six or seven symbols in two to four steps is three turns at about two placed symbols a turn. Symbols that a beat cannot use are lost (rule 28), so a case cannot be front-loaded. A beat of open steps loses fewer symbols, so it is sized one symbol larger than the same steps in order (inferred).
2. **Someone is always swinging.** The first wave acts on enemy turn 1 (lint 16). A cleared room brings the next wave at once, and an empty board is never a free turn.
3. **The trade bites.** A step that asks for keys or lips takes the cards that would have blocked. The starter's keys are on both Ducks and Gumshoe, its lips on Sweet Talk and Shot of Rye. Probe B measured it at the easy pool's numbers: the key step costs 1.1 HP against 0.7 for a lips step.
4. **The tail is the last wave.** A hand with the wrong symbols drags to turn 4 or 5, where the wave meets it.

Nothing forbids a fast finish. Both, Grease Palm, Hunch, Fill and Press Card close sooner, and that is what building for them is for.

**The cost is the numbers (measured, `model-pace`).** With today's enemies the structure takes the expert from 2 turns to 3 or 4, and one-turn closes from 13% to between 1 and 3%. HP barely moves: under 1 a case. With regulars at about twice today's HP and damage in the cases after the cold opens (tough C), the mid-act cases land on the rulings' shape. That is 3.5 turns, a mean of 3.8 HP, a median of 2, a P90 of 10, 46% clean and 9% at 11 or more. The cold opens at today's numbers cost the starter about 1 HP a case, which matches Spire's easy pool (a median of 0% for its first three fights). The encounter model fixes the shape. The retuning sizes the tiers from tough C as its starting point, and lint 8's bands are re-derived against the expert's Block.

### 2.5 Beats: in order or together, and where Defeat stands

**Rule.** A case's steps come in beats. Every step of the open beat takes progress in any order, and the next beat opens when they have all filled. A Defeat step belongs to an elite or a boss, in a beat beside a symbol step. In an ordinary case a Defeat is only ever a second way on a symbol step, naming one enemy.

**Reason.** The owner: "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel." One structure says it. In order is one step per beat, and together is several steps in one beat. The beat is also the unit of staging (2.6), so the data that says what is open also says who stands where.

**How a case chooses.** Steps go in order when one makes the next possible: the bottle before the stairs, the door before the room behind it. They go together when they are two jobs in one place: questioning the picker and searching the floorboard, killing Big Sal and reading his ledger. Every case in section 6 says which and why.

**Placement.** Rule 27 works over the open beat. Symbols go to finish the most steps, then to leave the most progress, and ties go to the leftmost step. Leftovers move on to the next beat. The order the player picks cards in still never matters.

**Defeat.** "Defeat Big Sal" fills once its beat is open and Sal has been defeated, before or after the beat opened. That clause deletes the Survive step Twelve Dollars needed only so its Defeat step would not fill before the Peacoat arrived. "Defeat all enemies" ways are gone, because the case-wide pass replaces them. Two ordinary cases keep a Defeat way on one named enemy, because picking the target is their idea: the Ragman's Cart and the Water Tower.

### 2.6 Staging: beats, bystanders, waiting figures, the background

**Rule.** Each step names the spot where Augie works it and his pose there. Each beat may change the picture and who stands where. Bystanders and waiting figures stand behind the fight line with a slow idle, and nothing marks them as a target. Enemies hold the right of the fight line. A talk that would not happen in a fight is the case's opening line, never a turn.

**Reason.** The owner: "the characters will need to change their positions relative to what they're doing"; a person mentioned should have "slight animation ... while still being clear that they're not interactable"; "it might make sense to simply start the confrontation afterwards"; "often this might mean changing the background"; "it should still make sense".

- **Augie** stands at the spot of the step he last put symbols on, in that step's pose. When he plays an Attack he steps to the target and back. A Drink plays the drink pose and a hit plays the hurt pose. The pose is authored per step from his eight existing ones, not read from the symbol spent. *Get her out* takes boot or lips, and the right picture for both is his hand out to Bridget (the lips pose), not a kick. When a beat opens he walks to its first step's spot. His spots always lie left of the leftmost enemy slot (lint 20).
- **Enemies** stand in the right-hand slots (0.62, 0.77, 0.92). They move only when the place changes. Arrivals enter from the right edge, or walk from where they waited.
- **Bystanders** are the people a step names. They stand behind the fight line at about 85% scale with a slow procedural sway (the drunk-sway tween, slowed) and have no floor plate, bar, intent or target ring. The cursor passes through them, and hovering shows a name only. Someone named only in a lead, such as the vendor or the beat cop's dollar, is not drawn.
- **Waiting figures** are enemies of a wave still to come, drawn where they wait: Sal behind his desk, the Peacoat on the viaduct steps, the yard bull leaning on his post. They are bystanders until their wave comes in, and then they walk to the fight line. This is how "Sal gets up" shows without a word.
- **The background** changes only when a beat opens and only when the action moves. There are two ways. *Another plate* is used when the action leaves the room: the Gray Homburg's pier door, then the warehouse; Cable Street's door on the Flats, then the school. *The reverse shot* is the same plate flipped, read as the camera turning round, and it brings the thing Augie works on to his side of the fight: the boss's cage, Big Sal's ledger, Doc's slab, Sorkin's ticket drawers. A case may start mirrored. A change is a 300 ms cut, and play does not stop. Crops are not used.
- **Words.** The opening line and each beat's optional line are at most 12 words each, one line per beat at most. A line is a bubble over the speaker, or at the edge for a voice with no figure, and it fades on the next input and goes to the log. Step names stay at two to four words. Step cards show symbols and pips, and an on-fill effect is a glyph (a figure walking off, a door with a face). Everything else on the combat screen is a glyph and a number. Sentences go to the log and the wiki.

**When the confrontation starts.** On turn 1, always, with the first wave on the board. The opening is a tableau, meaning the first picture, the people and the line, and turn 1 starts on the first input or after 2.5 seconds. Slay the Spire keeps the same line. An event room that leads into a fight (the Masked Bandits) tells its story first and then starts the fight, and it never plays a turn of combat with nothing in it.

### 2.7 Data and observation

The data is in section 4 and the observation in section 5.

### 2.8 What is deleted, and what leans on it

- **Rules:** 36, 50, 153 and 159 are deleted. Twenty-three are reworded (section 3.2).
- **Engine and data:** these go: `CaseDef.heatTurn`, `EncounterState.heatTurn`, `economy.heatGrit`, `economy.stallingEveryTurnFrom`, the Survive goal, the "all" Defeat target, and the `"scene"` actor on rivals. Stalling leaves `damage.ts`, `forecast.ts` and Incoming, and the `heat` event and the `stalling` cause of `hp` go with it. Three are renamed: `economy.hard.heatTurn` becomes `hard.waveEarlier: 1`, `tuning.heatTurnOffset` becomes `tuning.waveOffset` (Fork 6), and `steps` becomes `beats`.
- **Cases:** every Act 1 case is rewritten (section 6). This removes twelve "Defeat all" ways, two Survive steps (Twelve Dollars, Two Drunks), two meters the Scene fills (the Paddy Wagon, Sorkin's runner) and three talk steps that move to openings (the landlady, the desk sergeant, the housekeeper). Scene arrivals that staged openings become waves with set turns.
- **Enemies:** none names Heat or Stalling. The Professor's Hold Forth gains 1 Grit (lint 17). The Nightbird whistles again on her third action, so she is never harmless alone (lint 16). One new definition is the runner, the Pickpocket's art with "Slips for the Door: Advance 1". Big Sal takes ruling 3's numbers.
- **Cards:** none names Heat, Stalling or the turn track. Every Angle loses the free Grit status Heat gave every enemy in a long fight. Part 4 counted that as an upside, so the card is a little weaker past turn 5, and no change is proposed.
- **Relics:** Ward Boss's Card shows its own count. Forged Warrant and Skeleton Key say "turn 1" and need nothing.
- **Client and UI spec:** the turn track, "HEAT ON n", the Stalling chip, the clock glyph and its cue, the `heat` cue and acceptance shots S7 and S8 all go. Spots, poses, bystanders, waiting figures, the mirror, plate changes, the room's door-with-faces intent, the fist and the aim preview come in.
- **Wiki:** the Heat and Stalling pages and their examples go. Pages for Waves, Passing by fighting, Beats and Bystanders come in. The wine cellar example changes (section 6.1).
- **Simulator:** `stalemate.test.ts` becomes the Tier 0 check in lint 1. `metrics.heatTurnsAll` becomes "met the last wave". The closed-by split gains "passed".

## 3. The rules as they would be numbered in the bible

### 3.1 New

175. **Opening.** A case may open with one line of story, said over its first picture before your first turn starts, and the line is never a turn.
176. **Waves.** A case's enemies come in waves: the first is on the board as your first turn starts, and each later wave comes in on its turn, when a step's on-fill calls it, or when the room is cleared, whichever comes first.
177. A wave's turn is the first turn it is in the room: it comes in at the end of the enemy turn before, shows its first intents with the others (rule 53), and first acts in that turn's enemy turn.
178. A wave due on "turn N or N+1" is in the room from one or the other at even odds, by a coin tossed with its own keyed roll as the intents of turn N−1 are shown.
179. **The tell.** During the turn before a wave comes in on its turn, the Scene's intent shows who comes and how many.
180. **The room is cleared** the moment no enemy is on the board, and then the first wave still to come, in the case's order, comes in at once.
181. **Passing by fighting.** When an ordinary case's room is cleared and no wave is left to come, the case is passed: it closes as if its last step had filled, with the same rewards, and an optional step left unfilled pays nothing.
182. An elite or boss case is never passed: when its room is cleared and no wave is left to come, its last wave comes in again.
183. **Beats.** A case's steps come in beats: every step of the open beat takes progress in any order, and the next beat opens when they have all filled.
184. **Bystanders.** A person drawn in the picture who is not in the fight is a bystander, and nothing targets, hits or counts them; an enemy of a wave still to come may be drawn where it waits, and it is a bystander until it comes in.

Each one is a sentence a player can repeat. "Clear the room and the next lot comes in, and if you hang about they come anyway." "Beat the last lot and you're through, except an elite's people keep coming." "The people standing around aren't in the fight."

### 3.2 Reworded

| Rule | Becomes |
|---|---|
| 27 | The game places your spent symbols and wilds so as to finish the most steps, then to leave the most progress on the steps that end up open, ties going to the leftmost step, so the order you pick cards in never matters. |
| 30 | Every encounter has a case: its steps, grouped in beats that open one after another (rule 183). |
| 31 | Only the steps of the open beat can take progress. |
| 33 | When a beat's last step fills, your symbols left this turn move on to the next beat, and they are lost if no step there takes them. |
| 35 | A Defeat step or way fills when its beat is open and the one enemy it names has been defeated, before or after the beat opened. |
| 37 | A step with two ways, such as "Defeat the Ragpicker, or 3 of lips or book", fills when either way is complete, and one of the two ways is always symbols. |
| 39 | Victory: the encounter ends the moment the last step fills and its own on-fill effect has happened, or the case is passed (rule 181), and nothing else happens after that. |
| 40 | (order) The game checks for victory after every hit, every step that fills and every enemy that is defeated or flees, and then whether the room is cleared (rule 180). |
| 47 | "the enemy's Grit after Heat" becomes "the enemy's Grit". |
| 49 | Every encounter has a Scene, which shows an intent each turn, such as "Fire: 4 damage to you" or a wave at the door, and which cards cannot target. |
| 51 | (order) The enemy turn goes in this order: each enemy acts, one at a time from left to right; the Scene acts; and then the wave whose turn comes next, if any, comes in. |
| 53 | (order) After the Scene acts and any wave comes in, every enemy's Exposed and Shaken drop by 1, and then every enemy and the Scene show their next intents. |
| 54 | Enemies that arrive join the right end of the row, a waiting figure walking there from where it stood; one that arrives during your turn shows its intent at once and acts in the enemy turn that follows, and one that arrives during the enemy turn shows its first intent with the others (rule 53) and first acts in the next enemy turn. |
| 60 | A rival has a meter of boxes shown beside the case, and the Advance intents of the enemies its case names fill those boxes. |
| 69 | (order) After each hit, the game checks whether you are at 0 HP, removes defeated enemies and fills any Defeat step they complete, checks for victory, and then checks whether the room is cleared. |
| 79 | "such as Heat's Grit" is dropped. |
| 95 | (order) An encounter starts in this order: the opening line, if any, is said; your deck is shuffled; your Drunk, Block and statuses are cleared; start-of-encounter effects happen; every enemy and the Scene show their first intents; and your first turn starts. |
| 134 | On Hard, every wave's turn comes 1 turn earlier, never before turn 2. |
| 138 | An on-fill effect may also bring in the next wave (rule 176), or nothing if none is left. |
| 141 | "and in turns survived on a Survive step" is dropped. |
| 148 | The harder version of a soured lead is its case with every wave's turn 1 earlier, never before turn 2, and its largest symbol step asking for 1 more, on top of any Hard changes. |
| 154 | Incoming is the shown hits of the Scene and of every enemy that will live to act, given in all and after your current Block absorbs what it can. |
| 155 | An arrival's intent shows who arrives and how many, never a name or a sentence. |

### 3.3 Deleted

Rules 36 (Survive), 50 (the shown Heat turn), 153 (Stalling) and 159 (late Stalling). Bible section 1's encounter paragraph and section 3.3's "Heat turn" row (which becomes "Last wave: ordinary turn 4 or 5, elite 5 or 6, boss when cleared") are rewritten to match.

### 3.4 Lints

- **Lint 1:** every case can be closed by a deck of one symbol, through the Floor or by passing. The Tier 0 check behind it is that a bot that only spends closes every case or dies within 40 turns, and a bot that only attacks passes every ordinary case with enemies.
- **Lint 2:** a case's last beat asks for 2 or more symbols or holds a Defeat step. The owner's wine cellar stays the exception.
- **Lint 8:** over turns 1 to 3, with no wave pulled early, incoming stays in the act's band. Each later wave on its own sits at most half above the band's top.
- **New lint 14:** every case with enemies has a last wave, no earlier than turn 4 or 5 in an ordinary case and turn 5 or 6 in an elite's. At most one wave comes in on any one turn.
- **New lint 15:** every ordinary step has a symbol way, and a Defeat way names one enemy that appears once in its case. Only elite and boss cases have Defeat-only steps, each in a beat with a symbol step and never in the first beat.
- **New lint 16:** no enemy is harmless. Each attacks, calls help or fills a meter at least once in every two of its actions, or leaves by its fourth. At least one first-wave enemy acts on enemy turn 1.
- **New lint 17:** every elite and boss gains Grit at least once in every four of its actions.
- **New lint 18:** a rival's meter is filled only by enemies.
- **New lint 19:** a case with no enemies has no waves, and its Scene deals damage every enemy turn.
- **New lint 20:** every person a step names is in the picture during that step's beat. Augie's spots lie left of the leftmost enemy slot by at least his width. Every line has at most 12 words, and a beat has at most one.
- **Standing constraint (wiki, not a lint):** no card or relic heals or grows the player by the turn inside an encounter. Lingering earns nothing, which is why the model needs no anti-stall rule, exactly as Spire's hallway fights need none.

## 4. The content data shape

In `core/src/content.ts`, `heatTurn` and `steps` go, and `place`, `opening`, `people`, `waves` and `beats` come in. `enemies` stays as the first wave, so most cases change little.

```ts
/** x as a share of the plate's width, as stage.detectiveX (0.17) is; `lift` raises it, as a share of the plate's height, for stairs and sills. */
export type Mark = number | { readonly x: number; readonly lift: number };

/** A bystander figure: one painted image in the art manifest ("bridget", "landlady"). */
export type PersonId = Brand<string, "PersonId">;

/** Augie's eight poses, as the art manifest lists them. */
export type AugiePose = "idle" | "boot" | "lens" | "lips" | "key" | "book" | "drink" | "hurt";

export type Place = {
  /** "bg/case/<id>" or "bg/district/<id>". */
  readonly plate: PlateKey;
  /** The reverse shot: the plate drawn flipped left to right. */
  readonly mirror: boolean;
};

/** At most 12 words (lint 20). A voice with no figure in the picture shows its bust if it has one. */
export type Line = { readonly who: PersonId | EnemyId | "augie"; readonly says: string };

export type Person = { readonly who: PersonId; readonly at: Mark };

export type WaveDef = {
  readonly enemies: NonEmpty<EnemySlot>;
  /** Rules 177-178: its turn, or [N, N+1] by the coin; null comes only when a step calls it or the room is cleared. */
  readonly turn: number | readonly [number, number] | null;
  /** Rule 184: where it stands as a waiting figure; null waits out of sight. */
  readonly waits: Mark | null;
  /** Rule 55 for its enemies: none comes once this many of that enemy stand (the drain's rats, up to 6). */
  readonly upTo?: number;
};

export type CaseStepDef = StepDef & {
  readonly key: StepKey;
  /** Where Augie works it, and how he stands there. */
  readonly at: Mark;
  readonly pose: AugiePose;
};

export type BeatDef = {
  /** Rule 183: open together. */
  readonly steps: NonEmpty<CaseStepDef>;
  /** A new picture as the beat opens; omitted keeps the one before. */
  readonly place?: Place;
  /** Who stands where from this beat on; omitted keeps the ones before. */
  readonly people?: readonly Person[];
  /** Said as the beat opens; play does not stop. */
  readonly line?: Line;
};

export type CaseDef = {
  readonly id: CaseId;
  readonly name: string;
  readonly act: ActNo;
  readonly tier: CaseTier;
  readonly street: boolean;
  readonly place: Place;
  /** Rule 175. */
  readonly opening: Line | null;
  readonly people: readonly Person[];
  /** The first wave: on the board as turn 1 starts. */
  readonly enemies: readonly EnemySlot[];
  /** Later waves in the case's order; the last is its last wave (rules 181, 182). Empty exactly when `enemies` is. */
  readonly waves: readonly WaveDef[];
  /** The room's own actions: fire, cold water, a drain's rats, the lights going out. Never the case's people. */
  readonly scene: SceneDef;
  readonly beats: NonEmpty<BeatDef>;
  readonly optional: OptionalStepDef | null;
  readonly rival: RivalDef | null;
  readonly onClose: Effect;
  readonly followUps: readonly LeadId[];
};
```

Goals shrink:

```ts
/** Rule 35: one enemy, by type (appearing once in its case, lint 15) or by fixed cast name. */
export type DefeatGoal = { readonly goal: "defeat"; readonly enemy: EnemyId | { readonly cast: string } };
export type Goal = SymbolsGoal | DefeatGoal;
/** Rule 37: one goal, or a Defeat way beside a symbol way. */
export type StepGoals = readonly [Goal] | readonly [DefeatGoal, SymbolsGoal];
```

Four other changes:
- A new op for on-fill effects, `{ op: "call" }`: the next wave comes in now, and nothing happens if none is left.
- `ActionDef` gains `how?: "fist" | "knife" | "club" | "hook" | "bite" | "bottle" | "gun" | "flame" | "water"`, so the screen can draw the owner's weapon symbols. Whether the glyphs stay distinct or merge is the UI design's call, and the data keeps the distinction either way.
- `RivalDef.advancedBy` takes enemies only.
- The economy gets `hard.waveEarlier: 1`, and the tuning `waveOffset: 0` for Fork 6.

The art manifest gains `people` (one image each, with height, canvas, baseline and anchor like `characters`). The office plate gains one occluder, the desk cut, drawn in front of a waiting figure.

The wine cellar, written out:

```ts
const rat: EnemySlot = { enemy: SEWER_RAT, cast: null, ownStep: null };
const bridget = (at: Mark): Person => ({ who: BRIDGET, at });

export const wineCellar: CaseDef = {
  id: WINE_CELLAR, name: "Down in the Wine Cellar", act: 1, tier: "normal", street: false,
  place: { plate: "bg/case/wine_cellar", mirror: false },
  opening: { who: BRIDGET, says: "It locks behind you, mister." },
  people: [bridget(0.07)],
  enemies: [rat, rat, rat],
  // The owner's: 1 or 2 more rats every turn, up to 6.
  scene: { name: "The Drain", pattern: pick([], [{ action: ONE_RAT, weight: 1, notTwice: false }, { action: TWO_RATS, weight: 1, notTwice: false }]) },
  // The drain backs up: more, around turn 5 (lint 14).
  waves: [{ enemies: [rat, rat, rat], turn: [4, 5], waits: null, upTo: 6 }],
  beats: [
    { steps: [step("calm_her", "Calm her", [symbols(1, "lips")], { at: 0.15, pose: "lips" })] },
    { steps: [step("find_the_bottle", "Find the bottle", [symbols(3, "lens", "book")], { at: 0.28, pose: "lens" })] },
    { steps: [step("the_locked_door", "The locked door", [symbols(2, "key")], { at: { x: 0.53, lift: 0.34 }, pose: "key" })],
      people: [bridget({ x: 0.42, lift: 0.04 })] },
    { steps: [step("get_her_out", "Get her out", [symbols(1, "boot", "lips")], { at: { x: 0.53, lift: 0.34 }, pose: "lips" })],
      people: [bridget({ x: 0.48, lift: 0.22 })] },
  ],
  optional: null, rival: null, onClose: [],
  followUps: [leadId("a1_2_employers_letter")],
};
```

## 5. The observation's new fields

`EncounterView` in `core/src/observe.ts` changes as follows.

```ts
readonly stage: {
  readonly place: Place & { readonly raining: boolean };
  readonly augie: { readonly at: Mark; readonly pose: AugiePose };
  readonly people: readonly { readonly who: PersonId; readonly name: string; readonly at: Mark }[];
  /** Rule 184: enemies of waves still to come, drawn where they wait. */
  readonly waiting: readonly { readonly enemy: EnemyId; readonly cast: string | null; readonly at: Mark }[];
  /** The opening's or the last beat's line, until your next action. */
  readonly line: Line | null;
};
/** Replaces `steps`. */
readonly beats: readonly { readonly state: "done" | "open" | "locked"; readonly steps: readonly StepView[] }[];
readonly scene: { readonly name: string; readonly intents: readonly IntentView[] };
/** What clearing the room now would do: the faces that come in, "passed", or (elite, boss) the last wave again. */
readonly ifCleared: { readonly comes: readonly Arrival[]; readonly again: boolean } | "passed";
/** The fist at the end of the case band; null in an elite, a boss, or a case with no enemies. */
readonly fightThrough: { readonly open: boolean; readonly standing: number } | null;
```

- **`StepView`** loses `current` and `survived`. It gains `at`, `pose`, its goal as data (`{ accepts, count, placed }` and `{ defeat: EnemyUid | EnemyId, done }`) and its on-fill as data (`{ flee?, call?, rewrite?, swap? }`), so the card draws a glyph. The sentence stays for the log and the wiki.
- **`IntentView`** gains `how`, `hits` and `perHit` (drawn as "2×10"), `block`, `applies: { status, stacks, on: "you" | "self" }[]` (the status glyph beside the hit), and `arrives: Arrival[]` with `Arrival = { enemy, cast, count }` (the door with faces). Its `text` stays for the log.
- **Statuses** stay `{ status, stacks }` per character, for the row under each figure. That row is the owner's fighting-game strip, and the UI design draws it.
- **The fist.** `fightThrough.open` is false while a wave is still to come and true once the last has come. `standing` is the number to beat. It shows state, never time.
- **The aim preview.** When a card would kill the last enemy, the client shows `ifCleared` beside the target: the door with faces, a "passed" stamp, or the door again.
- **New events:** `beatOpened { beat, place?, line? }`, `waveIn { enemies, why: "turn" | "called" | "cleared" | "again" }`, `stepWorked { step }` (Augie to its spot in its pose) and `encounterEnded.way: "cracked" | "passed"`.
- **Deleted:** `heatTurn`, `stalling`, Stalling's term in `incoming`, `steps`, and the `heat` event.
- **Kept but never drawn:** `turn`. The coin's result is not in the observation until its tell shows.

The text protocol narrates the same fields in its step lines: "> Beat: the stairs. Bridget follows you." and "> Three rats come up the drain."

## 6. Act 1 under the model

Sizes and numbers are starting values. The retuning measures them against the expert (`act1-rulings.md`) and sizes the enemies in two tiers (2.4). Spots are shares of the plate's width, and enemies stand in the right-hand slots unless a line says otherwise. "Turn 4 or 5" is rule 178's coin. Each case lists who is in the picture, its steps, when more come, its fight-through, and the question it asks.

### 6.1 Down in the Wine Cellar (the owner's example, BRIEF 1.4)

**The scene.** The Ashworths' cellar is whitewashed brick. Barrels stand at the far left and racks along the walls. Stairs climb the middle to a green door, and the wine press stands at the right over the drain. Bridget has been down here an hour with rats between her and the stairs. Augie comes down, and the door swings shut and locks behind him. That is why the door needs keys, which the owner's steps ask for and the old scene never explained.

**Opening.** Augie stands at the stair foot, Bridget among the barrels and three rats at the right. Bridget says: "It locks behind you, mister."

| Beat (in order) | Step | Augie | Bridget |
|---|---|---|---|
| 1 | *Calm her*: 1 of lips | 0.15, lips, crouched beside her | 0.07, among the barrels |
| 2 | *Find the bottle*: 3 of lens or book | 0.28, lens, at the rack with a match | 0.07 |
| 3 | *The locked door*: 2 of key | at the door, top of the stairs, key | the stair foot |
| 4 | *Get her out*: 1 of boot or lips | at the door, lips, hand out to her | on the stairs behind him |

**In order** because the owner wrote it "in the right order": she has to be calm enough to say which bottle, and the door is at the top of the stairs. The picture holds, and only the people move. The scene is one room, and the change is that they are leaving it.

**One change to the owner's numbers.** *Find the bottle* asks 3, not 2. The owner opened the door to this in 5.2 ("it's way too easy to just blitz through resolving fights"), and the maintainer ruled that the example fixes the mechanism, not the pace. At 2 the expert closes in a median of 2 turns and 11% in one turn. At 3 the median is 3 and 4% close in one (measured, 119 cellar fights, `model-pace`'s arms).

**More and harder.** Three rats are on the floor at the start. The Scene (the drain) brings 1 or 2 more each enemy turn, up to 6, as the owner wrote. The last wave is the drain backing up: three rats at once, in the room on turn 4 or 5, or at once if the room is cleared. The tell is the drain glyph with three rat faces, and Bridget turns toward the press.

**The way through by fighting.** After the drain has backed up, clear the room: every rat standing dead in one turn. The trickle keeps coming, so that takes a sweep deck (Bar Brawl) or a lucky turn. This is the owner's "enemies keep coming until the mystery is resolved", and here it means the fight path is the hard way.

**Turn by turn.** This is the starter deck with the bible's stated first shuffle and arrivals of 1, 2 and 1.
- **Turn 1.** Three rats show a bite glyph and "2", and the drain shows one rat face. Jab kills R1 and Rough Up kills R2. Spending Shot of Rye (lips) and Snoop (lens) fills *Calm her*, and the lens moves on: the bottle is at 1 of 3, with Augie at the rack. R3 bites (68). R4 comes up the drain.
- **Turn 2.** Jab B kills R3. Duck B makes 5 Block, and Sweet Talk puts 2 Shaken on R4, which is left alive: killing it would clear the room and bring the backup now. Spending Case File (lens, book) and Gumshoe (lens, key) fills the bottle. The second lens is lost and the key moves on to the door (1 of 2). Augie climbs the stairs and Bridget follows to the foot. R4 bites 1 into Block, and two rats come up.
- **Turn 3.** The coin was tossed as turn 3's intents were shown. Heads shows the drain's three faces now and tails shows nothing, and the example states it. A Duck's key and a Jab's boot fill the door and *Get her out*. The case closes in 3 turns for 2 HP before the drain acts, which is §7's result by a different turn 2.

The executable example in §7.4 is rewritten. Its first shuffle and arrivals stay. It gains a stated shuffle at turn 3, `rng.wave[cellar, drain] = 5`, and the new turn 2.

**Five lines.**

| Line | What happens |
|---|---|
| Fastest (grown deck) | 7 symbols: two turns needs 3.5 placed symbols a turn, which takes a Cross-Reference or a Hunch. Usually 3 turns (measured median 3). |
| Greediest (spend the Ducks) | No Block while 3 to 5 rats bite 2 each: 6 to 10 a turn, about 15 HP over 3 turns (inferred). |
| Waits (no lips or lens early) | The Floor's wild keeps it moving. It drags to turn 4 or 5, the drain backs up, and up to 6 rats bite 12 a turn. This is the tail. |
| Fights through | Clearing three rats on turn 1 pulls the backup in at once. The trickle refills and the starter kills about 3 a turn, so it passes around turn 3 to 5 for 10 to 15 HP (inferred). It is costlier than cracking, and at tough C's 10-HP rats it is far longer. |
| Careless | Kills every rat in reach. Meets the backup on turn 1 or 2 and pays for it. |

**The question.** Can you calm her, find the bottle and get her up the stairs before the drain backs up?

### 6.2 Somebody's Been in Her Room (a cold open)

**The scene.** Dot's rented room sits at the top of a Flats rooming house. The plate has the lamp at the left, the iron bed with its slit mattress at the centre, a loose board on the floor below it, and the window onto the fire escape at the right. The door is off the left edge. The Ragman's people got in by the window.

**What the owner asked.** "Talk to the landlady and then the confrontation starts." Her step leaves the track and becomes the opening. The lips moves to a step that does happen in a fight: questioning the picker, which you can talk or shake out of him.

**Opening.** Augie and the landlady stand in the doorway with her keys in her hand. She says: "Two of them went up an hour ago. Said they were cousins." The door opens on a Ragpicker with his hook in the mattress, and turn 1 starts.

**In the picture.** The landlady stands in the doorway at the left edge (0.04) through beat 1, clutching her keys. When beat 2 opens she backs out of the picture and goes down ahead of him.

| Beat | Steps | Relation | Augie |
|---|---|---|---|
| 1 | *Who sent you*: 1 of lips or boot; *The loose floorboard*: 2 of lens or book | together | 0.40 facing the picker, lips; 0.36 kneeling at the board, lens |
| 2 | *Down the stairs*: 3 of boot or key | after beat 1 | 0.12 at the door, boot |

**Together** in beat 1, because questioning a man and prying up a board do not depend on each other and happen in one room. Beat 2 is the leaving.

**More and harder.** One Ragpicker is at the bed (14 HP; Hook 5, then Rags, a Bruise into your discard). Wave 2 is a second Ragpicker climbing in at the window on turn 2, which keeps turns 1 to 3 at 5, 5, 5 inside lint 8's band, as today. The last wave is a Ragpicker and a Mugger shown as "the Ragman's yard man", up the fire escape on turn 4 or 5. The tell is the landlady turning to the window and their faces lighting at the glass.

**The way through by fighting.** Beat all four (68 HP at today's numbers). Each kill brings the next in at once.

**Turn by turn.** This is the starter, with the screenshot's hand: Jab, Shot of Rye, Case File, Duck, Jab.
- **Turn 1.** The picker shows a hook and "5", and the window shows one picker's face. Duck gives 5 Block, Jab takes the picker to 8, and Case File draws Snoop and Sweet Talk. Shot of Rye gives one more energy for the second Jab, which takes him to 2. He is not killed: the room would clear and the second picker would come in now. Spending Sweet Talk (lips) and Snoop (lens) fills *Who sent you*, and the board is at 1 of 2. The hook lands on Block, and the second picker climbs in.
- **Turn 2.** The first picker shows Rags and the second a hook and "5". Spending Gumshoe (lens, key) fills the board, and the key moves on: the stairs are at 1 of 3, with Augie at the door. The landlady backs out. The other Duck blocks the hook.
- **Turn 3.** A boot and a key finish the stairs. It closes in 3 turns for 0 to 5 HP. Measured over 300 cold opens (in order, as an approximation): a median of 3 turns, a mean of 3.3, 0.7 HP, 88% clean and no one-turn closes.

**Five lines.** The fastest is 3 turns, because the starter has no two-symbol boot or key card for the stairs. The greediest takes about 5 a turn. The one that waits meets the yard man and a picker on turn 4 or 5, at 10 to 15 incoming. The fight-through takes 4 to 5 turns and 10 to 20 HP. The careless player kills the first picker on turn 1 and meets the second one turn early, which is a small, fair lesson.

**The question.** Do you question the picker or search the floor first, and are you down the stairs before his friends come up the fire escape?

### 6.3 Smoke Over Tar Street (the fire, no enemies)

**The scene.** Number 112 is burning, and Lottie Brandt is in the third-floor back. The plate is the third-floor hall: stairs at the left, fire across the top of the wall, a broken window over the fire escape at top right, and Lottie's door at the far right. The fire company is out front arguing about who pays.

**Opening.** None. Augie comes up the stairs into the smoke, and turn 1 is in contact with the fire.

| Beat (in order) | Step | Augie | Lottie |
|---|---|---|---|
| 1 | *Find her*: 2 of lens or lips (look, or call her name) | 0.12, lens, low under the smoke at the stair head | not in the picture |
| 2 | *The jammed door*: 3 of boot or key | 0.80, boot, shoulder to the door | not in the picture |
| 3 | *Out the window*: 2 of boot or key | 0.70, boot, under the window | 0.86 in the doorway, coughing, then beside him |

**In order** because he must find her before the door and get the door open before the window. With no enemies Augie uses the whole stage. *The jammed door* asks 3 (today 2). With it the expert's median goes from 2 turns to 3, mean 2.8, for 1.1 HP (measured, `model-pace`'s longer arm, with that arm's rising fire).

**The pressure.** The fire is the Scene. It deals damage at the end of each enemy turn, which Block absorbs and which is not an attack (rules 64, 66). Its intent is a flame glyph and its number. The number changes only when something happens in the picture: 4 a turn, then 6 from the moment the door is open, since the open door draws the fire (rule 139 swaps on *The jammed door* filling). Today's "2 more every turn" is a clock that grows by count alone, so it goes.

**No later waves and no way through by fighting.** Nobody is there to fight, and cards that target an enemy cannot be played (rule 71), so every Attack in hand is a card to spend. The fire never stops (lint 19), and the Floor's wild moves the steps every turn.

**Five lines.** The fastest closes in 3 turns for about 1 HP. The greediest spends both Ducks as keys and takes 4 to 6 a turn, about 15 over three turns. That is the trade, and it is this case's whole question. The one that waits uses the Floor for 4 to 5 turns at 6 a turn after the door. There is no fight-through. The careless player plays the Ducks for Block, finds no keys, and pays 6 a turn for it.

**The question.** Do you duck the smoke, or spend the Duck on the door?

### 6.4 Big Sal's Back Office (an elite)

**The scene.** Sal's office is behind a Tar Street storefront. The hat stand is at the left, the desk across the middle with the ledger on it, a shark on a plaque, and a safe in the wall at the right. Everybody on Tar Street owes Sal money, and that is how Augie gets in. Today the first step is *Past the door*, played while Augie already stands inside an office whose plate has no door. The door is now the opening, and its lips or key go to talking terms across the desk while his boys lean on you, which makes sense in a fight.

**Opening.** Augie stands just inside. Sal sits behind his desk as a waiting figure: lit, seated, at about 85% scale, the desk cut drawn in front of him to the waist, with no bar. Two Goons stand at the right. Sal says: "Sloane. You come to pay, or to borrow?"

| Beat | Steps | Relation | Picture | Augie |
|---|---|---|---|---|
| 1 | *Talk terms*: 2 of lips or key (ruling 3's size); on fill, the next wave: Sal stands | one step | the office | 0.24, lips, leaning toward the desk |
| 2 | *Defeat Big Sal*; *The ledger*: 4 of lens or book | together | the reverse shot: the desk and its ledger now on Augie's side | 0.33, book, at the desk with the ledger open |

Beat 2's line, from Sal as he walks round the desk to the fight line: "That's enough talk." **Together**, from the owner's sentence and rulings item 11. The ledger can be read while Sal still swings, or Sal put down first.

**More and harder.**
- The first wave is two Goons (14 HP; punch 5, or grab 2 and Exposed 2, never grabbing twice).
- Wave 2 is Big Sal, with no turn of his own. He comes in when *Talk terms* fills or the moment both Goons are down. He starts at ruling 3's numbers (36 HP, Shakedown 8) and is then resized to the expert's elite: Shakedown, then Call the Boys (a Goon, up to 2), Count the Money (10 Block and 1 Grit), and Shakedown again, so he grows (lint 17).
- The last wave is his collectors, a Goon and a Mugger, on turn 5 or 6. After that they come back each time the room is cleared.

**No way through by fighting.** Sal must fall and the ledger must be read. If Sal falls with the ledger unread, the room clears and his collectors come back. They keep coming each time it clears until the ledger is read. That is the owner's "enemies keep coming until the mystery is resolved", held where the owner said an elite must have both.

**Turn by turn.** This is the expert on day 4 with a deck of 13 and 62 HP.
- **Turn 1.** The Goons show a fist and "5", and a fist and "2" with the Exposed glyph. Duck, then Jab on a Goon. Lips and key fill *Talk terms*. Sal stands and shows a fist and "8". Enemy turn: 5 is blocked and 8 lands (54).
- **Turns 2 and 3.** Cut to the reverse shot. Spending lens and book puts the ledger at 3 of 4. Flurry and Jab go into Sal, and Count the Money's Block and Grit show under him. Call the Boys has nothing to do while two Goons stand.
- **Turns 4 and 5.** The ledger fills. Sal's next intent is Shakedown at 9. A drink on the turn he falls is right here, because the bill comes after he is down. The collectors' door may show on turn 4 (a coin for turn 5). The case closes when Sal falls.

`model-pace`'s probe of this shape, with Sal in the fight from turn 1 and the collectors on turn 6, measured 5 turns, 12.3 HP mean and 38% at 11 or more, inside the rulings' elite band of 5 to 6 turns and 10 to 18 HP. Sal waiting until the talk should cost a little less (inferred).

**Five lines.** The fastest takes 4 to 5 turns, gated by Sal's HP. The greediest rushes Sal and leaves the ledger, which brings the collectors back when the room clears and makes the case long. The one that waits kills the boys first: Sal stands at once, the talk is still owed under his fists, and the collectors come on turn 5 or 6. Fighting through is not possible. The careless player kills both Goons on turn 1 and meets Sal at once, which is fair.

**The question.** How long do you talk before Sal stands, and do you read his ledger or put him down first?

### 6.5 The Ledger Cage (the Act 1 boss, default variant)

**The scene.** The Ragman's loft sits over the rag yard. Coats hang on lines like a forest of empty people, bales sit in the middle, and a wire cage of ledgers stands at the right. The Ragman waits by his cage with a ledger chained to his wrist. His Debtors step out from between the coats wearing the faces of people this run met (rule 146).

**Opening.** Augie stands at the loft hatch. A Debtor steps out of the coats (June Lacey if Night Court was played). The Ragman says: "Come about a debt, Mr. Sloane?"

| Beat | Steps | Relation | Picture | Augie |
|---|---|---|---|---|
| 1 | *Read the debts*: 3 of lips or book; on fill every Debtor walks out and his Call in a Debt turns to Count It Twice | one step | the loft | 0.22, lips, facing the Debtors |
| 2 | *The wire cage*: 3 of key or boot | one step | the reverse shot: the cage now on Augie's side | 0.24, key, hatpin in the padlock |
| 3 | *Defeat the Ragman*; *Dot's page*: 3 of lens or book | together | held | 0.12, book, inside the cage at the shelves |
| 4 | *Out the rag chute*: 3 of boot or key | one step | held | 0.16, boot, kicking the hatch in the cage floor |

*Read the debts* comes first because it is the scene's heart. Augie talks the people the run met out of fighting for the Ragman, and they walk past him, one look back. Rulings item 1 also wants the main fight against his second pattern. The cage is a gate, because the page is inside it. Defeat and the page are **together** because the owner's rule asks for both, and the page can be found through the wire while he still swings. Beat 4 is the escape under his pickers. Defeat records a kill made earlier (rule 35), so damage dealt in beats 1 and 2 always counts.

**More and harder, by beat.**
- *Beat 1* has human shields: one Debtor (8 HP, Shove 3) and the Ragman. Open the Ledger brings a second, and Call in a Debt keeps two standing.
- *Beats 2 and 3* have the Ragman alone and growing, at ruling 1's numbers: 140 HP, Hooked Pole, and Count It Twice (7 twice) keeping its Grit (lint 17).
- *The last wave* is his pickers, two Ragpickers, with no turn. They come when the room is cleared, which means the moment he falls with no Debtor standing, and they come back each time it clears. They are what *Out the rag chute* is run against.

**No way through by fighting.** The cage, the page and the chute still have to be done.

**Turn by turn.** This is the expert on day 12 with a deck of 18, three relics and 58 HP after a Rest. On turns 1 and 2, lips and book read the debts while attacks go into the Ragman. June and Leon look at the ledger and walk out. Turns 3 and 4 cut to the reverse shot: keys and a boot open the cage, Hooked Pole lands on Block, and Count It Twice's Grit counts up under him. Turns 5 to 8 are the page and the damage race, with a drink on the turn he falls. On turn 8 he falls, two pickers come up the ladder at once, and they act that enemy turn. On turn 9, boot, key and boot take him out the chute. That is about 9 turns for 15 to 22 HP, the rulings' boss target (inferred).

**The question.** Do you talk his human shields away before you fight him, and can you open the cage and find the page before he grows?

### 6.6 Every other Act 1 case

Unless a paragraph says otherwise, each case loses `heatTurn` and its "Defeat all enemies" way and gains a last wave on turn 4 or 5. Each can be passed by fighting.

**Night Court** (a cold open). The plate is the courtroom: the bench and its empty chair at the centre, a rail across the room. The desk sergeant's step becomes the opening, a voice with no figure: "Your witness is on the bench. Ragman's lawyer's on his way." June Lacey sits behind the rail as a bystander at 0.34. The first wave is a Nightbird and a Pickpocket come for her. The Nightbird whistles up a Mack shown as Leon Hatch, and whistles again on her third action, so a lone Nightbird is never a free turn (lint 16). In order: *June's story* (3 of lips or lens, Augie at the rail, lips), then *Out before the Ragman's lawyer* (3 of boot or book). The last wave is the lawyer's men, a Goon and a Pickpocket. The fight path is beating all of them. The question: do you get June's story before the lawyer's men come through the door?

**Fulton Street at Dawn** (a cold open). The plate is the shuttered street at sunrise. No one is drawn but the fight. "Spot the crew" happened before the scuffle, so the steps are *Which one has it* (2 of lens or lips), then *Corner him* (3 of boot or key), then *What Dot took* (2 of lips or book). They are in order, because you cannot ask what she took until you have cornered the one holding it. The first wave is a Pickpocket and a Mugger, Dot's old crew. The last wave is the rest of the crew, a Pickpocket and a Mugger. Fighting through is beating all four. The question: can you tell which one has it while the crew is still two?

**The Jungle Under the Viaduct** (the midpoint, rulings item 8's set piece). The plate is the Flats, whose viaduct and lean-tos are the jungle. Old Tuesday stands at his oil-drum fire at 0.06 as a bystander. His line opens it: "They don't like your smell, Sloane. Precinct." The first wave is a Jungle Buzzard. A second comes out of the bedrolls on turn 2 as the Scene's action, as today, and is swapped away once *Not a bull* fills. Beat 1 is *Not a bull* (2 of lips). On fill the Buzzards leave, which clears the room and brings the last wave at once. Beat 2 opens *Dot's bedroll* (2 of lens or book) and *Out before dark* (3 of lips or key) together. The last wave is two Yard Bulls at dark (plus a Goon with *fire_unanswered*), on turn 4 or 5 or at once. Every line meets the bulls: talking the Buzzards off brings them, killing the Buzzards brings them, and a slow hand meets them on turn 4 or 5. *Learn the marks* (1 of book, Tuesday's) stays optional. Fighting through is beating the Buzzards and the bulls. The question: how soon do you talk your way in, knowing it brings the bulls?

**Sorkin's Vault** (the boss, *sorkin_tickets*). The plate is the Ragman's vault under the loft, mirrored so its round door is on Augie's side. The first wave is two Debtors the Ragman sent ahead. In order: *The vault door* (2 of key), then *The tickets* (3 of book or lens). *The tickets*' on-fill brings the next wave, the Ragman, down the ladder. Then together: *Read the debts* and *Defeat the Ragman*. Then *The loft stairs* (4 of boot or lips) against his pickers, the last wave, which comes when the room is cleared and comes again. The question: is reading his tickets first worth facing him with his shields still standing?

**The Roofs** (the boss, *ragman_warned*, raining). He has been warned, so he meets Augie on the rainy roofs. Climbing the fire escape happens before the confrontation, so it becomes the opening: the Ragman says "Heard you were coming, Mr. Sloane." The first wave is the Ragman and a Debtor. *Across the pigeon lofts* (4 of boot or key) is a chase over the roof with him in the fight. Then together: *Defeat the Ragman* and *Read the debts*. Then *The ledger's last page* (5 of lens or book) against his pickers, the last wave, which comes when the room is cleared. The question: the warned Ragman is ready, so do you chase or talk first?

**Closing Time at the Anchor** (the docks route of A1-2). The plate is the bar: wheel and anchor on the wall, the counter along the bottom. Haller is a Goon shown as Fritz Haller, drinking alone at the bar. His line opens it: "Bridget sent you? She owes me eleven." In order: *Corner Haller* (3 of boot or lips), then *Who wants the letter* (3 of lips or boot). The old *Defeat Haller* step goes, because the pass is the owner's "beat it out of him", and the route hint stays boot. The last wave is his two friends back at closing time, two Goons. Passing by fighting sets *letter_found* as cracking does. The question: talk or beat it out of him before his friends come back?

**The Ashworth Study** (the house route of A1-2). *Past the housekeeper* becomes the opening, a voice: "Mr. Ashworth dines out Thursdays. You were never here." The first wave is the Butler (rival, meter 4, filled by his Feeds the Fire, so it stays) and a Goon. In order: *Search the study* (4 of lens or key; key keeps the route hint) and *The writing desk* (2 of key). The lights still go out on turn 2 (the Scene's Rewrite to 4 of lens), and *Pocket the cufflink* stays optional. The last wave is the Alderman's driver, a Goon. Fighting through means killing the Butler, which also saves the letter. The question: do you race the Butler to the letter, or stop him?

**Chalk on the Water Tower** (A1-3). This needs its own plate: the tower's legs, the yard office, a fence (section 7). Today it falls back to the Flats plate, which has no tower to chalk. *The brakeman* is talking before the trouble, so he becomes the opening voice: "Didn't see nothing. A gentleman. Buy me another." The first wave is one Yard Bull shown as "the gate bull". Wave 2 is a second bull out of the yard office on turn 2. The last wave is the bulls turning out, a Yard Bull and a Goon. In order: *The mark, by matchlight* (3 of lens or book; *Copy it into the notebook* optional), then *Over the fence* ("Defeat the gate bull, or 3 of boot or key"). This is rulings item 5's "asks for kills": the fence is through the bull or over it. The question: do you read the mark by matchlight and go over the fence, or through the bull at the gate?

**The Gray Homburg** (A1-4). Beat 1 is on the Narrows plate at the warehouse door: *The new padlock* (2 of key), with rats from under the pier. When it fills, the picture changes to the warehouse plate (crates, the open crate of mirrors), the rats are restaged inside, and beat 2 runs in order: *The crates* (2 of lens or book), then *The bill of lading* (2 of book or lips). The Scene's rats come one a turn up to 4. The last wave is the Packard's driver, a Goon. Fighting through means every rat standing and the driver. The question: can you read the bill of lading before the driver comes back for the crates?

**A Clean Pair of Hands** (A1-5). The morgue plate is mirrored, so the slab with the dead man's coat is on Augie's side and the drawers at the right. *The coal door* happened on the way in, so Doc's bust opens it as a voice: "Coal door's open. You didn't get it from me." The first wave is a Ragpicker at the coat. Wave 2 is a second on turn 2, and the last wave is two more back for the coat. In order: *The coat lining* (2 of lens, at the slab), then *Who he was* (4 of lips or book, at the drawers). The question: can you name the dead man before the Ragman's people take his coat?

**Ninth Street Shakedown** (A1-6). The Flats plate. No step names the vendor, so he is not drawn. The first wave is a Mugger and a Pickpocket. In order: *What they took* (2 of lens or lips), then *Run them off* (4 of boot or lips). That is 6 symbols. The probe's version of these numbers measured 3 turns with 1% one-turn closes (tough C), where today T2 closes 86 of 148 plays by kills in 2.2 turns. The last wave is their collector, a Goon and a Pickpocket. The question: run them off by talk and boot, or beat all four?

**Sorkin Writes Everything Down** (A1-8). The pawnshop plate is mirrored, so the brass-labelled ticket drawers are on Augie's side. *Past the denial* becomes the opening, from Sorkin behind his desk as a bystander: "Never heard of her. Never heard of him." The runner becomes a person: a Pickpocket shown as "the runner" whose Slips for the Door fills the meter of 3 (result: *ragman_warned*). Kill him or Bluff him, and the race keeps a face. The first wave is a Ragpicker and the runner. In order: *Twenty-eight years of tickets* (3 of book), then *The silver buyer* (3 of lens or book). The last wave is two Ragpickers back from their rounds. Passing by fighting sets *sorkin_tickets* as cracking does. The question: stop the runner or out-read him?

**Twelve Dollars and a Watch** (the late elite, A1-10). The Flats plate, under the viaduct. The Peacoat laughs on the viaduct steps as a waiting figure. The first wave is the payday crowd, two Pickpockets. Wave 2 is the Peacoat on turn 2, as today, called by *Through the payday crowd* or pulled by a cleared crowd, whichever is first. Beat 1 is *Through the payday crowd* (3 of lens or key). Beat 2 opens *Defeat the Peacoat* and *Who paid him* (3 of boot or lips) together. The Survive step goes, because rule 35 no longer fills a Defeat before he is down. The last wave is his two shipmates off the boat, two Goons, on turn 5 or 6, back each time the room is cleared. The question: do you get who paid him out of him before you put him down, or after?

**The School on Cable Street** (the Hard elite, A1-11). Beats 1 and 2 are on the Flats plate outside: *Trail the pack* (2 of lens or lips), then *The cellar door* (2 of key), against two Pickpockets on watch, one shown as Stanley Kowalczyk (rule 146), so no new art. *The cellar door*'s on-fill brings the next wave, the Professor, who waits out of sight. Beat 3 changes to the school plate (blackboard, the coat on its hook, the bench) and opens *Defeat the Professor* and *Talk Stanley out* (2 of lips; on fill Stanley leaves) together. Hold Forth gains 1 Grit. The last wave is class letting in, two Pickpockets, on turn 5 or 6, back each time. The question: do you talk the boy out before you take the teacher down?

**The street cases** (walking the beat; each keeps its one idea).
- **The Shell Game.** *Watch his hands* (2 of lens or key; on fill the dip leaves), then *The muscle* (3 of lips or key). The beat cop, a Yard Bull shown as "the beat cop", leans at the corner as a waiting figure and is the last wave: he takes a dollar a day to like card tricks. The question: watch his hands before the cop decides whose side he's on.
- **Rats in the Coal Cellar.** *The furnace* (2 of boot or key), then *Block the chute* (3 of boot or key). The chute's rats come one a turn up to 4. The last wave is the chute emptying, three rats. The question: block the chute or out-kill it?
- **A Truck Off Pier Nine** (no enemies, raining). In order: *The cab door* (2 of boot or key), *The driver's belt* (2 of lens or lips), *Up the ladder* (2 of boot or book). The cold water does 3 a turn, and 5 once the cab door is open and the water floods in. The driver is painted in the plate. There is no fight path, and *The glovebox* stays optional. The question: do you take the glovebox's ten dollars with the water this cold?
- **Two Drunks Swinging** (raining). *Get between them* (2 of lips or key), then *Break it up* (3 of lips or boot). The Survive way goes, and with it the case's outlast hook, so it is a talk case now. The last wave is the crowd's champion, a Goon. The question: talk them apart, or flatten both before the champion steps in?
- **The Paddy Wagon** (raining). The drifter stands against the boxcar as a bystander, drawn with the Jungle Buzzard's idle image at bystander scale, so no new art. *The drifter's story* (2 of lens or lips), then *Out past the boxcars* (3 of boot or key). The wagon's meter goes, and the wagon pulling up is the last wave, a Yard Bull and a Pickpocket. The question: hear his story before the wagon comes?
- **The Ragman's Cart.** The yard bull leans on his post as a waiting figure ("the yard bulls don't trouble him") and is the last wave. *Which cart* (2 of lens or book), then *The good coat* ("Defeat the Ragpicker, or 3 of lips or book"). Kill the picker before *Which cart* is done and the room clears: the bull comes in now, and the coat step fills the moment its beat opens (rule 35). The question: when do you take the picker, knowing the bull steps in the moment you do?
- **Coffee in the Jungle.** The Flats plate. Old Tuesday at his fire is a bystander. The first wave is the new man, a Jungle Buzzard, and a Pickpocket. Wave 2 is a rat in the bindles on turn 3. The last wave is the new man's partner, a second Buzzard. *Ask after the new man* (2 of lips or book), then *Off his bindle* (3 of boot or lens). *Share the coffee* stays optional. The question: ask Tuesday or lean on the new man?
- **Dips on the Trolley.** *Spot the dips* (2 of lens or lips), then *Before the next stop* (3 of key or book). The car barn's Rewrite to 4 of key or book stays the Scene's on turn 3. It is a fixed story stop shown a turn ahead and changes no damage, so it is not a clock. The last wave is the motorman's friend, a Goon at the barn. The question: spot them before the stop, or settle it at the barn?

## 7. Art

Kept to what a step names and what the scenes need.

**Bystander figures, 6.** Each is one full-length image in B's style at Augie's scale, drawn to read as a step further back and animated only by the procedural sway. Keys follow the manifest's pattern.
- `person.bridget`: the Ashworths' maid, cap and apron, frightened, standing. Matches `bust.bridget`. Used in the wine cellar.
- `person.landlady`: new, with no bust and none needed. Middle-aged, housedress and apron, a ring of keys. Used in Somebody's Been in Her Room.
- `person.lottie`: Lottie Brandt coughing, a hand at the door frame. Matches `bust.lottie`. Used in Tar Street.
- `person.june`: June Lacey seated on a court bench. Matches `bust.june`. Used in Night Court.
- `person.tuesday`: Old Tuesday at an oil-drum fire, eyepatch, greatcoat, chalk behind his ear. Matches `bust.tuesday`. Used in the Jungle and Coffee in the Jungle.
- `person.sorkin`: Abe Sorkin behind a pawnbroker's desk. Matches `bust.sorkin`. Used in Sorkin Writes Everything Down.

**Backgrounds, 1.** `bg/case/chalk_on_the_water_tower` shows the Kessler yards at night: a water tower's legs with a chalk mark, the yard office, a fence. The key is already in the manifest and the catalogue, but the image was never made. Today the case stands on the Flats plate, which has no tower to chalk. The other four cases without their own plate stage correctly on the Flats plate: the Jungle, Coffee in the Jungle, Twelve Dollars (all under the viaduct) and Ninth Street (a Flats street).

**One derived cut, no new painting.** The desk from `bg/case/big_sals_back_office` is an occluder drawn in front of Sal while he waits.

**Reused, with no new art.** Waiting figures are the existing sprites, darkened and at 85%. The drifter is the Jungle Buzzard's idle at bystander scale. The beat cop and the gate bull are Yard Bulls. The runner and Stanley are Pickpockets, and the yard man is the Mugger, each under a cast name. Mirrored plates are a transform. Gray Homburg and Cable Street change between existing plates.

**Code, not art.** The bystander sway, Augie's walk between spots (a slide with a bob), the 300 ms cut, the reverse-shot flip, a waiting figure standing and walking to the fight line, the flame overlay at two strengths, and the drain, window and door tells.

**Not drawn, by choice.** The desk sergeant, the housekeeper, the brakeman and Doc speak opening lines as voices, Doc with his bust. Someone named only in a lead is never drawn.

## 8. What the simulated players must learn

1. **The waves are part of the board.** The leaf must count every wave still to come (its HP, its threat and when it can come) and price a kill that clears the room as "the next wave now", not as a free kill. The engine's `step` plays the pull, so search sees it within the turn. The expert habits to find are keeping the last weak enemy standing while cracking, and committing to the fight path when the steps are far.
2. **The coin is public odds.** Before its tell shows, sample "turn N or N+1" at even odds. After the tell it is known. Nothing is hidden beyond what intents already hide.
3. **Passing is a terminal win** in ordinary cases. The distance to closing is the smaller of the symbols left and the enemy HP left through the last wave.
4. **A step that brings an enemy is still progress.** `model-pace` measured today's T2 refusing to fill a door step whose on-fill summoned Big Sal. It stood on an empty board for about 100 turns. The progress term must outweigh the enemy it brings, since the step has to be filled anyway.
5. **Beats.** Progress counts over every open step, not one current step. The engine already places symbols across them. Fork 9's grouping keys on the open beat.
6. **Elites and bosses.** A Defeat records a past kill. The last wave comes back, so clearing the room after the elite falls buys nothing.
7. **The empty-board stall cannot happen any more** in a case with enemies. It now costs the next wave, or passes the case, instead of Stalling. Read damage by source anyway, and re-read the other run's bot changes under this model.
8. **The run policy** reads a case's waves and enemy HP where it read the Heat turn, and is refit before any number is trusted.
9. **New measures per case.** Cracked against passed, by archetype (the Bruiser should pass most of its cases and pay more for it than a mixed deck pays to crack them). HP by source (first wave, later waves, the room). The turn the last wave came, and why (turn, called, cleared). One-turn closes. Turns that end with exactly one enemy standing, to watch the keep-one habit. Above about a quarter of expert turns, that habit is the whole game and the fallback in decision 3 applies.

## 9. The owner's sentences that read two ways

1. **"You gain nothing by continuing to fight enemies but the hard enemies, we don't need to make it explicit."** (a) Kills earn nothing, and the hard enemies' coming needs no label or count. (b) The only thing staying in a fight gets you is the hard enemies, and that need not be spelled out. (c) "But the hard enemies" means you do gain from them, as elites pay relics. *Built on (a) and (b), which agree.* Kills pay nothing (rule 59). Lingering meets the last wave, and its only announcement is the one-turn tell every intent has. (c) already holds through the case's own reward and needs no rule.
2. **"Maybe around turn 5, more or harder enemies show up."** (a) A turn near 5 that varies. (b) A fixed turn 5. *Built on (a):* turn 4 or 5 by a coin, sooner if the room is cleared. Probe A shows a fixed 5 does nothing to the expert, and a fixed 4 is a clock the expert counts in his head.
3. **"If you beat them you don't get anything extra but you can pass just by fighting."** (a) Beating the last wave passes the case with the same rewards, nothing extra and nothing less. (b) Fighting keeps you alive until you crack it, which is BRIEF 1.4's "enemies keep coming until the mystery is resolved". *Built on (a)* for ordinary cases. Elites and bosses keep (b), because BRIEF 1.4 says "defeat the elite and also resolve the symbols".
4. **"The characters will need to change their positions relative to what they're doing."** (a) Augie and the people a step names move with the action. (b) Everyone, enemies included, moves with every action. *Built on (a).* Enemies hold the right of the fight line so combat reads at a glance, and move only when the place changes.
5. **"If someone's mentioned in the background, like the maid or the landlady."** (a) Named by a step or a line. (b) Named anywhere, lead text included. *Built on (a)*, to keep the art to six figures. (b) would put the vendor, the motorman and the fire company on stage.
6. **"It might make sense to simply start the confrontation afterwards."** (a) The talk is a line of story before turn 1. (b) A quiet turn of play, then the fight. *Built on (a).* A turn with no one swinging is a free spend, the non-event the rulings forbid, and Stalling existed only to punish it.
7. **"Whether the actions need to be done concurrently or they can be done in parallel."** The two words mean the same thing, so the sentence most likely meant (a) one after another, or in parallel. It could also mean (b) steps that must be filled in the same turn, such as holding a door while she climbs. *Built on (a).* No Act 1 scene needs (b), and it would add a rule.
8. **"Often this might mean changing the background."** (a) A new plate when the action moves. (b) Restaging the same plate. *Built on both, used sparingly.* A new plate only when the action leaves the room, and the reverse shot when the thing Augie works on is behind the enemies.
9. **"More or harder enemies"** for elites. One more Goon is not harder for an elite fight. *Built on both:* the elite grows by its own pattern (lint 17), and its people come and keep coming.

## 10. Open decisions for the maintainer

1. **The last wave's turn: 4 or 5 by a coin.** The alternatives are a fixed 5 (measured to do nothing for the expert), a fixed 4 (measured to give the tail, but a known clock), and turns 4 to 6 at 1:2:1 (`model-pace`'s). *Recommend the coin.* It lands between the two measured arms, near the rulings' tail, and keeps the expert from planning to the turn.
2. **The elite's and boss's returning last wave.** *Recommend yes.* Without it an elite whose elite has fallen is an empty board with free spends. With it the owner's "enemies keep coming until the mystery is resolved" holds where he also said the symbols must be done.
3. **The fist and the aim preview.** Both make the way through by fighting visible, and the owner said the hard enemies need not be made explicit. *Recommend showing both.* They show state (has the last wave come, what does this kill bring), never time or a count of what is left. The fallback if the owner reads either as a fuse: drop the fist and keep the preview. If measurement shows keeping one enemy standing has become the whole of expert play, the fallback is that a cleared room's wave comes in at the end of the enemy turn instead of at once. That buys back a little of the empty-board problem.
4. **The wine cellar's bottle at 3.** This changes the owner's example and §7's replay. *Recommend 3.* At 2 the expert closes in a median of 2 turns and 11% in one (measured). The rulings cap one-turn closes at about 5%.
5. **Enemy numbers in two tiers.** The model gives length. Cost needs numbers. *Recommend the retuning start from `model-pace`'s tough C for every ordinary case after the cold opens, and keep today's numbers for the cold opens.* Then re-derive lint 8's bands against the expert's Block and measure the spread per case.
6. **Rule 37 kept, narrowed.** A Defeat way names one enemy beside a symbol way. *Recommend keeping it.* It is the Ragman's Cart's only idea and gives the Water Tower its kills (rulings item 5). The alternative, `model-rules`' deletion, makes both plain symbol cases.
7. **Background changes.** The Gray Homburg and Cable Street change plates. The Clean Pair, Sorkin, Sorkin's Vault, Big Sal's beat 2 and the Ledger Cage's beats 2 to 4 use the reverse shot. *Recommend all.* The pictures exist, and each fixes a scene where Augie would otherwise work on something behind the enemies.
8. **One new plate, the Water Tower.** *Recommend painting it.* Its steps chalk and climb a tower the Flats plate does not show.
9. **Big Sal behind his desk.** This needs one occluder cut. The alternative is Sal standing by the safe, with no cut but crowded among his boys. *Recommend the cut.*
10. **Two Drunks loses its outlast hook,** because Survive steps were a countdown. *Recommend accepting it.* The street pool gains a new hook when Act 2 adds street cases.
11. **Dips on the Trolley keeps a fixed turn-3 Rewrite.** *Recommend keeping it* as a story stop shown a turn ahead. It is the case's own mechanism, and it costs no HP.
12. **Meters only from enemies.** The Paddy Wagon's meter becomes its last wave, and Sorkin's runner becomes a person. *Recommend it.* A meter the room fills every turn is a fuse, and one an enemy fills is a target.
13. **Ward Boss's Card shows its own count** instead of becoming a static bonus. *Recommend the count.* The effect keeps its timing decision, and the count sits where the effect is, as in Spire.
