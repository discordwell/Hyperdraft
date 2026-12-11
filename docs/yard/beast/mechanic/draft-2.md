# One Door a Night: draft-2

Stage T3 (mechanic) of *Everybody Back In* (id `beast`), round 1, draft-2, written blind on 2026-12-10. This is the
whole mechanic in the story's words. It starts from caging (LN12 (3)): no fight is won by a kill, and nothing in a
fight can be killed. A throwaway simulation plays it, with three players over the same fights (section 14). Its files
are in this seat's scratch folder, outside the lane, and its numbers are in that folder's `sim.json`.

## On one page

- **What is scarce in a turn.** The door: the Beast shuts one cage door a night, so the whole turn goes into getting
  one thing ready for it while everything else in the room comes at him.
- **The turn.** Draw five. There is no energy: play any of them, on any thing or on yourself. Wear a thing's Fight
  down, load it with prizes, scare it, pull it toward the door. Then press the play triangle (End turn) and name the
  thing whose door you shut. It goes in if tonight's Pull on it reaches its Fight plus its Brace. Then the night: what
  is still out acts on its intent.
- **A fight ends in a cage.** A thing's Fight never falls below 1, so nothing is ever beaten out of the room. The room
  is clear when the last thing is behind a door.
- **Why not wear it all the way down.** A thing caged with more than half its Fight left is a fresh catch, a star of
  the video. Its cell pays double at home. Push harder and the door is easier; hold back and the catch is worth more.
- **The hundred days.** Every caught thing goes to a cell on the Beast's block with its days chalked on the door. Ten
  days pass on the block for every fight won. At a hundred days the cell is held for good and pays its prize money
  (LN7, built as given, dated). L75's variant is beside it (section 4).
- **The risk.** Promises. "I'll give you a car!" pulls a thing in tonight. The car is owed. The bill comes at the
  fight's end, out of prize money. If he cannot pay, word gets round, and another of its kind comes at him next
  fight wanting a car.
- **How it differs.** No energy, no row, no symbols. The hand is spent freely, and the one door at the end of the turn
  decides what the hand was for.

## 1. What is scarce, in one sentence

Each turn, the door is scarce: the Beast shuts one cage door a night, so a turn's cards go to the one thing he will
shut in tonight, to a thing he is readying for a later night, or to keeping himself standing.

## 2. The rules, as a player reads them

### 2.1 A thing: its Fight and its class

Every thing in a fight (a monster, a guard, the staff, a boss) has **Fight**: a bar, drawn as the health bar is drawn,
for how hard it is to get through a door. The Beast's cards wear Fight down. **Fight never falls below 1.** Nothing
the Beast does takes a thing out of the room except a door.

Every thing has a **class**, printed on its page in the Site's book: **Safe**, **Euclid** or **Keter**. The class is how
hard the thing is to hold, never how hard it hits (research finding 2). It sets the thing's **Brace**: what a door must
beat on top of its Fight. Safe 0, Euclid 4, Keter 8 in the simulation. A thing's **need** is its Fight plus its Brace,
and the screen shows it on the thing as one number beside the cage icon.

### 2.2 The hand

Draw five cards at the start of each turn. There is **no energy**. Play any card in hand, in any order, on any thing it
names or on yourself. A card not played goes to the discard pile at the end of the turn, as in the reference.

### 2.3 Pull

**Pull** is how far a thing is drawn toward a cage tonight: the lure, the prize, the sheer nerve of the host. Cards put
Pull on one thing. Pull lasts until the night, then it is gone. The screen shows tonight's Pull on each thing against
its need: "Pull 20 of 14".

### 2.4 One door a night

The end-turn control is the play triangle. It says **End turn**. Pressing it asks one thing: **whose door do you shut
tonight?** The answer is a thing whose Pull tonight is at or over its need, or nobody. That thing goes in: a cage drops
over it, the door shuts, and the Beast chalks day one on it. It leaves the room at once (engine-costs row 1). This is
the defining module's end-turn payload.

One door a night is the rule. **Bunk Beds** (a card) shuts a second door tonight, and one trophy shuts two every night
(section 7.4).

### 2.5 The night

After the door, everything still out acts on the intent it showed: an attack, a mend (Fight back, to its max), or a
guard's net (**Netted**: tonight's Pull on every thing is lower by that much, next turn). Guard from the Beast's cards
takes hits first, as Block does. A thing called in by a boss arrives at the night's end and acts a turn later (L117).

### 2.6 A fresh catch

A thing caged with **more than half of its Fight left** is a **fresh catch**: the screen stamps its cage with a star,
and the Beast says so. A fresh catch's cell pays double at home (section 4). This is the reason not to wear a thing
all the way down (research finding 7; `capture.md` section 7): Fight worn is Pull saved, and a star lost.

### 2.7 Statuses: each with cards that apply it and cards that read it (L27)

| Status | On | What it does | Applied by | Read by |
|---|---|---|---|---|
| **Prize** | a thing | Each 2 stacks add 1 to its hits: a thing holding a prize is pleased with itself. Lasts the fight | You Won a House, Unopened Box | The Reveal: Pull 5 a stack |
| **Scared** | a thing | Each 2 stacks take 1 off its hits; each 4 stacks add 1 to its Brace: a scared thing hides in a corner and has to be dragged out | Lights Off, Jump Scare | Coming to Find You: wears 5 a stack |
| **Netted** | the Beast | Tonight's Pull is lower by its number | the Site's people (guards, office security) | Cut the Net (a pool card): Pull equal to Netted removed |
| **Invited** | a thing | It came in because the Beast asked it. It acts as any thing does | Come One, Come All | One of Every Size: counts guests caged |
| **Fresh** | a cage | Caged with more than half its Fight | the door | the block (pays double) |

The two hit statuses use core's own behaviours (adds to hits, deals less); Brace, Netted, Invited and Fresh are the
module's.

### 2.8 Guests

**Come One, Come All** brings a small Safe thing in from the corridor (a hall moth in Act 1). It shows its intent and
acts a turn later (L117). It is a fight the Beast asked for: it hits him, and it needs a door. One of Every Size
counts only guests caged, so a boss's own callers feed nothing a player did not arrange.

### 2.9 The end of a fight

The fight is won when the room is clear: no thing standing and no wave left. A thing calls no one once it is behind a
door. The fight is lost when the Beast's health is gone. There is no second way: caging is the only way through, and
the module's `secondWay` is false.

### 2.10 What is hidden, and the answer to it (B5.23-hidden)

One thing hides its intent, and it is the fear route's own cost: **a thing with 6 Scared or more is hiding**, and its
intent shows only a question mark. The answer is on the screen and is the player's choice: **any Pull on it tonight
coaxes it out**, and its intent shows at once. So a fear deck either keeps a Pull card for the thing it scared, or
takes its hits blind. Nothing else in the game hides an intent. The Counting Man's count is shown in full ("Counting:
40"), and nothing fires when it lands: a count to a hundred inside a fight would be a timer (L75). What is hidden, and
how often the answer is used, are measured at T5 (fork F3).

## 3. The cards

Names send up a challenge-video format, never a real video, product or brand (LN10, LN12 (1)). Every name is checked
with `belongs.py check` and against the SCP Wiki's entry titles (section 9).

| Card | Format it sends up | Target | What it does | Archetype |
|---|---|---|---|---|
| **Boo** ×4 | the host's jump at the camera | a thing | Fight −6 | starter |
| **Stand in the Door** ×4 | guard the cage | you | Guard 6 | starter |
| **Come On In** ×2 | the host's welcome | a thing | Pull 5 | starter |
| **You Won a House** | a prize nobody asked for | a thing | Prize 2, Pull 2 | Prize |
| **Unopened Box** | the box nobody opened | a thing | Prize 4 | Prize |
| **The Reveal** | the unboxing | a thing | Pull 5 for each Prize on it | Prize (its scaler) |
| **Lights Off** | hide and seek at scale | every thing | Scared 3 | Fear |
| **Jump Scare** | the jump scare | a thing | Fight −4, Scared 3 | Fear |
| **Coming to Find You** | the seeker's count | a thing | Fight −5 for each Scared on it | Fear (its scaler) |
| **Come One, Come All** | a hundred contestants | you | A Safe guest comes in from the corridor | Lineup |
| **Cardboard Box** | the cheap against the dear | a Safe thing | Pull 9 | Lineup |
| **Bunk Beds** | two captives in one cell | you | A second door tonight | Lineup |
| **One of Every Size** | ages in a row | you | Used up. For the rest of the fight, every Boo wears and every Come On In pulls 4 more for each guest caged | Lineup (its scaler) |
| **One of Each** | the variety prize | a thing | Pull 6 for each kind of status on it (Prize, Scared, Pull already) | Variety (L28) |
| **I'll Give You a Car** | giving a stranger something absurd | a thing | Pull 10. You owe a promise (section 5) | Risk |
| **In You Go**, **Hold the Bars**, **Tip Them Big**, **Read Me the Rules** | | | Fight −9; Guard 10; Pull 7; draw 2 | filler |

The numbers are a draft's, set so the simulation's three players spread. A3 sets the pool's, and T4 the starter's.

## 4. The hundred days (LN7), and L75's variant beside it

### 4.1 As given: a hundred days in a cage

Built first exactly as the owner gave it, "lock this guy in a cage for a hundred days", with a dated comment in the
module: `// 2026-12-10, LN7 (example, loose): a cell holds its thing for good at a hundred days.` Its numbers may move
only on evidence, with the cause in `run/changes.tsv`, and a move heads the change list (LN7's brief line).

- **The block.** Every thing the Beast cages goes to a cell on his own block at home, its kind on the door, "day one"
  in chalk, and a star if it was a fresh catch. The block is the defining module's run state.
- **The days.** Ten days pass on the block for every fight won: the video cuts ahead ("ten days later"), as the
  hundred-day videos jump days in a single cut (`format.md` 1.3, beat 11). The chalk on every door goes up by ten.
- **A hundred.** When a cell reaches a hundred days, the thing in it is held for good. The cell pays its prize money
  once: by class, more for a harder thing (the simulation's draft numbers: Safe 15, Euclid 25, Keter 40), doubled for
  a fresh catch. The Beast chalks a ring round the hundred. Nothing in the cell ever comes out.
- **When it lands.** A run has about seven fights an act on the plan (row 1, rows 2 to 9 by route, the boss), about
  twenty-one in all. A cell caught in fight *k* reaches a hundred in fight *k*+10, so what Act 1 cages pays in Act 2,
  and what is caged after the middle of Act 2 never pays: the last third of the run cages for the record. The searching
  player cages about 3 things in an ordinary fight, 2 in an elite and 8 in a boss fight (its called hiders included).
- **On screen.** The run line carries "Block: 23 cells, 4 at a hundred" (`run.carried`). The block is drawn at home
  with every door's chalk.

### 4.2 The variant L75 asks for: no rule at a hundred

L75 (no timer: nothing counts down and no rule fires on an announced count) is a chassis default, and 4.1 fires a rule
at a known number. DESIGN keeps both, logged, and the owner picks at stop 1 (`what-binds.md` section 6, item 1).

- **The variant.** The chalk still goes up ten a fight, and nothing happens at a hundred. Instead, after every fight
  won, every cell pays prize money for each ten days on its door, a little each time (fresh catches double). The count
  only goes up, and the pay grows with it, with no line to cross.
- **What differs for a player.** Under 4.1 the money comes in lumps a third of the way through the run, and late
  catches pay nothing. Under the variant it trickles from the first fight, and a late catch still pays a little.
- **The switch** is one tuning name in the module (`hundredDays: "as-given" | "count-up"`), never on the player's
  screen (B5.19-one-tuning). The default is as given (LN7).

## 5. The risk module: promises

- **The resource.** Promises. A promise card ("I'll Give You a Car") puts a big Pull on a thing tonight and owes it a
  prize. What is owed shows as a chip on the Beast ("Owed: 2") and on the run line.
- **The bill, paid later (L62).** When the fight is won, each promise costs prize money (the simulation's draft: 12).
  A promise he cannot pay is a **walkout**: word gets round, and at the next fight's first turn another thing of the
  same kind comes in wanting its car. It is told at that turn's start, and it acts a turn later (L117).
- **Why it is not the first game's Drunk or delve's noise.** Drunk is a drink now that costs a later turn of the same
  fight and is refused at a cap. Noise is the Work's sound, told now, an arrival a turn later in the same fight. A
  promise pays at once and is billed in the run's money after the fight. It brings anyone only when the money runs
  out, and then in the next fight.
- **L62 by structure.** The car's Pull is the defining module's: the card carries two modules' data, the door's Pull
  and the promise's debt, and each module fires its own part. The promise module keeps only what is owed. It bills
  through the chassis (prize money, an arrival) and never touches a thing's Pull, a cage or a cell. Its `writes`
  names neither the door module nor its state.
- **Trophies that lean in (B1.4-risk-relics).** *The Big Check*: every promise pulls 5 more. *Fine Print*: a promise
  costs half. *The Showroom*: the first walkout each act does not come. A player who finds one wants more promises.
- **The simulation's reading.** The variety deck, which holds the one car, won every fight it played (350 of 350), and
  the searching player made 0.2 promises an ordinary fight and 0.6 a boss fight. The bill is outside a single fight,
  so the simulation cannot price it (section 14.4); T5 measures it on whole runs (fork F4).

## 6. Growth systems that multiply (L9)

Four systems grow a run. Each makes the others worth more.

1. **The deck.** Cards won after fights and bought from Nan up the tray lift.
2. **Ruth's pages (a card's better face).** At a Rest room Ruth reads a card's page from the book, and it takes its
   better face (story 6.4). A scaler's face raises its rate: The Reveal 5 to 7 a Prize, Coming to Find You 5 to 7 a Scared,
   One of Every Size 4 to 6 a guest. A feeder's face raises its stacks: Unopened Box 4 to 6.
3. **Trophies (relics).** Each changes a rule of the door: two doors a night, the first Prize each fight doubled, Brace
   lower by 2 on scared things, a promise's upside or its cost (section 7.4).
4. **The block.** The cells pay prize money (section 4), which buys from Nan: cards, a card taken away, trophies. A
   fresh catch doubles its cell's pay, so the fight's push-your-luck feeds the run's money.

**The multiplication, worked.** Two raised Unopened Boxes and a You Won a House put 14 Prize on one Keter thing over
three turns. A raised Reveal then pulls 7 × 14 = 98: a door shuts on a thing that needs 90, with its Fight above half,
fresh. Its cell pays double at a hundred days, which buys the next Unopened Box at Nan's. Each step is a different
system: the deck gave the boxes, Ruth the faces, the block the money, and a trophy (*Gift Wrap*, the first Prize each
fight doubled) shortens the setup by a turn.

## 7. Archetypes and their routes (L25, B5.24-routes, P1)

Every route here names its scaler (what grows with a count the game keeps), the count, what the player arranges to
feed it, and its own cost. None grows by itself with turns, and none pays for being played last: each count is stacks
on one thing, or guests the Beast caged, and the player builds it over several turns.

### 7.1 The routes

| Archetype | Scaler | The count | What the player arranges | Its own cost (P1) |
|---|---|---|---|---|
| **Prize** (a prize nobody asked for) | The Reveal | Prize on the thing | Stack Prize on one thing over turns (Unopened Box, You Won a House), then reveal on the night its door should shut | The thing hits 1 harder for every 2 Prize, for the whole fight: a boss holding 14 Prize hits 7 harder |
| **Fear** (hide and seek) | Coming to Find You | Scared on the thing | Scare one thing over turns (Lights Off, Jump Scare), then send the seeker | Every 4 Scared add 1 to its Brace: a scared thing hides in a corner and must be dragged out, so the route needs Pull at the end. At 6 Scared or more its intent is hidden until it has Pull on it (section 2.10) |
| **Lineup** (ages in a row) | One of Every Size | Guests caged this fight | Invite guests (Come One, Come All), cage them cheaply (Cardboard Box, Bunk Beds), then every Boo and Come On In grows | Each guest hits the Beast, and each takes a night's door |

The variety payer, **One of Each**, pays for kinds of status on one thing (L28): at most three, so it is not a route.
It is there because trophies push one status (a Prize trophy, a fear trophy), and something must pay for mixing.

### 7.2 What the simulation read (section 14.3)

Each scaler was read three ways: alone (the starter and one to three copies of it, the best read), with its named
partners, and among four cards drawn at random from the pool (four draws). The reading is a deck's work a turn over
turns 7 to 9 of a long fight, against the starter's over turns 1 to 3, in the lab's shape (`routes.stress` and
`routes.windows`, read from `harness/targets.ts`), compared with `routes.line`, read the same way.

| Scaler | Alone | With partners | Among random cards | Verdict |
|---|---|---|---|---|
| The Reveal | 0.94 | 3.18 | 0.98 | **Arranged**: clears the line with partners only |
| Coming to Find You | 0.94 | 2.93 | 0.97 | **Arranged**: clears the line with partners only |
| One of Every Size | 1.00 | 1.21 | 1.19 | **Does not clear**: open (section 7.3) |
| One of Each | 1.04 | 1.17 | 1.25 | not a route, as designed |

So two separate arranged routes clear the line, with different partners and different counts: the count
`routes.count` asks for. Neither rides random cards.

### 7.3 Lineup: what went wrong, and what is open

- **Round one of the sim** counted every thing caged this fight. It read higher alone (2.15) than with its partners
  (1.43) where a boss called hiders at plain Fight: the boss fed the count, not the player. That is the fault the
  brief names, so the count became guests: things the Beast invited and caged.
- **As it stands** the route is honest and short of the line. Its arrangement takes three nights (invite, cage, then
  the readers), and the searching player plans one night ahead; the reader is a single card in fifteen.
- **Open for T5** (fork F1): read it with a player that plans three nights, and with the reader at its raised face.
  If it still falls short, its height comes from the count's rate, never from a cap or from the boss's calls.

### 7.4 Trophies that change a rule (L21, B1.4)

- **L21: a trophy that lifts the door's limit.** *The Bunk Room*: two doors every night. A Lineup deck that finds it
  goes all in: two guests a night become two catches a night.
- **Prize.** *Gift Wrap*: the first Prize each fight is doubled. *The Big Reveal*: The Reveal also wears Fight equal to
  half its Pull.
- **Fear.** *Night Shift*: scared things' Brace rises one for every 6 Scared, not 4.
- **Risk (B1.4).** *The Big Check*, *Fine Print*, *The Showroom* (section 5).

### 7.5 Snowballing (L133)

Snowballing stays. A Prize deck with *Gift Wrap* and two raised boxes cages bosses fresh in four turns, and fresh
catches pay double, which buys more. Nothing averages it down: the upside is large, and each route keeps its own
steep cost.

## 8. An example fight, turn by turn

Act 1's Hard fight *A Thousand Eyes* as the simulation plays it: the thing with a thousand eyes (Keter: Fight 60,
Brace 8; it hits 10, hits 6, mends 10, in turn) and a hall moth (Safe: Fight 14; it hits 4, then 5). The Beast has 70
health and the Prize deck: the starter, The Reveal, You Won a House, two Unopened Boxes and Tip Them Big. The searching
player, dev seed 0; `node trace.mjs eyes prize search 1 0 0` in the scratch folder prints it.

| Turn | Intents shown | Hand | Played | Door | The night |
|---|---|---|---|---|---|
| 1 | Eyes: hit 10. Moth: hit 4 | Boo, Boo, Stand in the Door ×2, Unopened Box | Boo ×2 on the eyes (60 to 48); Unopened Box on the eyes (Prize 4); Guard 12 | none | The eyes hit 12 (2 more for its Prize) and the moth 4, against Guard 12: Beast 66 |
| 2 | Eyes: hit 6 (+2). Moth: hit 5 | Stand in the Door, Unopened Box, Tip Them Big, Come On In, The Reveal | Unopened Box on the moth (Prize 4); The Reveal on the moth: Pull 20 of 14; Guard 6. Tip Them Big and Come On In held | **the moth**, fresh (14 of 14) | The eyes hit 8 against Guard 6: Beast 64 |
| 3 | Eyes: mend 10 | Boo ×2, You Won a House, Come On In, Stand in the Door | Boo ×2 on the eyes (48 to 36); You Won a House on it (Prize 6) | none | The eyes mend to 46 |
| 4 | Eyes: hit 10 (+3) | Stand in the Door, Unopened Box, Come On In, Boo ×2 | Unopened Box on the eyes (Prize 10); Boo ×2 (46 to 34); Guard 6 | none | The eyes hit 15 (5 more for its Prize): 9 through, Beast 55 |
| 5 | Eyes: hit 6 (+5) | Come On In, Boo, Unopened Box, The Reveal, Stand in the Door | The Reveal on the eyes: Pull 50 against its need of 42 (Fight 34, Brace 8). The Boo held | **the eyes**, fresh (34 of 60) | none: the room is clear |

Won in five turns; the Beast lost 15 of 70, and both catches are fresh. What each turn asked: on turn 2, whether the
Reveal goes to the little thing now or waits for the big one (it took the moth, which stopped its hits for good, and
saved the boxes on the eyes for later); on turns 3 and 4, how far to wear the eyes, since every Boo is Pull it will
not need and every Prize makes it hit harder; on turn 5, whether to play the last Boo. Played, it would have worn the
eyes to 28, under half its Fight: an easier door and no star. The searching player held it back.

## 9. The copy checks (research section 2.3), each in a line

- **Pokémon (capture-1).** No ball, no chance and no shakes: a door shuts on a shown number at the turn's end, after a
  turn of the player's own cards (the research's stand-in).
- **Palworld (capture-2, 3).** Nothing is thrown, there is no open world, and caught things do no work.
- **Cassette Beasts (capture-4).** No recording turn and no transformation: an attempt spends the night's one door.
- **Monster Hunter (capture-5).** No trap-then-sedative order: wear and Pull in any order, on any turn.
- **Luigi's Mansion (capture-6).** No light-then-vacuum and no tug over time: a door is shut in one night or not at all.
- **Ghostbusters (capture-7).** No beam, no trap and no rifts.
- **Undertale (capture-8).** No act menu, no spare and no task for each enemy: one rule, Pull over need, for every thing.
- **Shin Megami Tensei (capture-9).** No talk and no fusion: a promise is a card, paid later in prize money.
- **Dredge (capture-10).** No shaped hold: one door a night is a rate, not a space.
- **Lobotomy Corporation (capture-11, genre-13).** Caged things need no work, nothing counts down in a cell, and no
  cell breaches. The only arrival from the past is an unpaid promise's walkout.
- **Library of Ruina (capture-12).** No books and no pages: Ruth's pages raise a card the Beast already has.
- **Cult of the Lamb (capture-13).** No followers and no upkeep.
- **Inscryption (capture-14, comedy-38).** No caught thing becomes a card, and the camera makes nothing.
- **Magic (capture-15).** A cage never stands on the board and never frees its prisoner.
- **Hearthstone's Dormant (capture-16).** No hold for a count inside a fight: the hundred days are at home.
- **Pandemic, Arkham Horror, Horrified, Ghost Stories (capture-17 to 20).** No spreading breach, no doom track, no
  task for each monster and no matched roll.
- **Slay the Spire (capture-21).** No energy. The main decision is which thing gets tonight's door and how much Fight
  to leave it, not energy against intents. The simulation's searching player held a card back on 79% of its turns in
  ordinary fights, though every card is free (section 14.2).
- **Content Warning (comedy-34) and Lethal Company (comedy-36).** No views and no quota: the view count is dress (LN24).
- **Monsters, Inc. (comedy-30).** Scared is a status on a thing, and it powers nothing of the Beast's.
- **The Cabin in the Woods (comedy-28).** Nothing opens every cage, and no cell ever opens.
- **Dungeon Crawler Carl (format-38).** The Beast is the host himself: no system voice and no loot boxes.
- **Contain and Extract (genre-23).** No extraction and no roster: the block is cells that pay, never a party.
- **The house SCP game (house-37, 38).** No public tokens advanced to a threshold by class: class is a Brace added to
  one shown number. No breach clock, no duel, no layers to run.
- **Four Dollars (house-10, 11).** No symbols, no steps and no play-or-spend: every card is played for what it does.
  No drink and no cap.
- **Delve (house-20, 21, 22).** No row, no order and no width; no noise; no walls; no forge (a better face comes from
  Ruth at a Rest room, the chassis's tier).
- **The yard's own questions (`what-binds.md` section 4).** The hero wants to cage; a cage is his, made and filled by
  him; the turn is neither "which symbols fill this step" nor "which cards go in which block, fired left to right";
  the run moves on the floor's plan (T2), not the lead board.
- **B5.25-kind.** The verbs are the genre's: contain, class, a page in the book, held for good; and the format's: a
  prize, an unopened box, a reveal, hide and seek, a hundred days, a contestant. Nothing is one work's own.

## 10. What it costs to build (engine-costs.md section 3)

| Part | engine-costs row | Size | What core gains |
|---|---|---|---|
| A caged thing leaves the room | 1, a thing taken out without dying | **S** | `defeatEnemy(es, uid, "caged")` and a third `how` on `defeated` (or a `cage` verb), so the log, the narration and the screen tell a cage from a kill |
| Fight never falls below 1 | none: new | **S** | A floor on a thing's health for a game that states one (a tuning name read where damage lands on an enemy). Ask, at T4 |
| The door as the end-turn payload | the contract's payload | **S** | Nothing: the module's `endTurn.menu` lists the things whose Pull reaches their need, and "nobody" |
| Pull, Brace, Netted, guests, fresh | module state | **S** | Nothing: the module's fight state |
| Prize and Scared | 7 (statuses as content) | **S** | Nothing: two of core's four behaviours (adds to hits, deals less) |
| Module cards fired as played (Pull, The Reveal, One of Every Size) | 8 (a card the module hears) | **S to M** | The `cardPlayed` hook the contract left out, with beast its first reader. Ask, at T4 |
| A hidden intent on a scared thing | 2 (hidden intent per thing) | **S** | Nothing: `intentHidden` |
| The block and the hundred days | 6 (a run collection) | **S** | Nothing: `run.mech`, `run.close`, `run.carried`, `gainGold` |
| Promises and walkouts | 6, at the next fight | **S** | Prize money taken at `run.close` (a spend verb, if a negative `gainGold` is not one); the walkout an arrival in the next fight's `turnStart` |
| The client | 4, things leave the room | **M** | The game's fight view draws Pull against need on each thing, the door, a cage dropping, the star; the block at home |

**For the search bots.** No new kind of decision: plays with targets, then one payload. The simulation's searching
player enumerated a median 62 distinct hand assignments a turn (90th percentile 191, most 486), over 350 fights. T2's
beam meets each card as one play with a target, so a five-card hand on four things grows a tree of that size. Whether
the beam drops the best door is A2's measure (`probe-search` with `--wide 50`).

**For the scaling measure.** `pnpm discover:routes` reads damage as health lost by enemies. It sees Fight worn but not
Pull. The Reveal's whole height is Pull, so the measure as built reads the Prize route as dead. Before A3, the measure
must read a module's own work: Pull counts as worn Fight up to the thing's need, as this simulation reads it. That is
the harness's to decide; the synthesis files the ask if this draft is taken.

## 11. The contract (DESIGN 6.1; `docs/yard/harness/X4-contract.md`)

### 11.1 `door`, the defining module

| Member | What it does |
|---|---|
| `role`, `secondWay` | defining; `false`: caging is the only way through |
| `writes` | `door` |
| `init` | Pull 0 and Netted 0 on every thing; the night's door count from trophies; Brace from each thing's class (`mech` data on the enemy) |
| `run` | `init`: an empty block. `close`: the caught things to cells; ten days on every door; a cell at a hundred held for good and paid (4.1), or the count-up pay (4.2). `carried`: "Block: 23 cells, 4 at a hundred" |
| `hub` | none between fights: Ruth's pages are the chassis's tier at a Rest room, and Nan's hatch is the chassis's shop (B5.14-office) |
| `hooks` | `turnStart`: tonight's door count; Netted from the night before. `turnEnd(payload)`: shut the named doors (`defeatEnemy` as caged), then clear Pull |
| `canPlay` | refuses Cardboard Box on a thing that is not Safe |
| `enemyOp` | `net`: Netted on the Beast for the next turn |
| `endTurn` | `menu`: each thing whose Pull reaches its need, then "nobody". `problem`: "Its Pull is 20 of 42." `name`: "Shut the eyes in". `forecast`: the door and the star. `search.seeds`: the menu |
| `intentHidden` | a thing with 6 Scared or more and no Pull on it |
| `progress` | things caged this fight over things met; never falls |
| `value` | each Prize and Scared stack at what the deck's scalers turn it into, capped at the thing's need; a guest at the catch it promises to One of Every Size; a fresh catch's worth at home |
| `cardText`, `tierWord` | each card's words at each face; the tier word is "read" ("The Reveal (read)") |
| `scales` | The Reveal: "Prize on the thing". Coming to Find You: "Scared on the thing". One of Every Size: "guests caged this fight". One of Each: "kinds of status on the thing". Every other card: none |
| `observe`, `narrate`, `tell` | Pull against need on each thing; "The moth is in. Fresh!"; "Day one." |

### 11.2 `promise`, the risk module

| Member | What it does |
|---|---|
| `role`, `writes` | risk; `promise` only |
| `init` | owed 0 this fight |
| `run` | `init`: nothing owed. `close`: bill each promise in prize money; each unpaid one becomes a walkout for the next fight. `carried`: "Owed: 1" |
| `hooks` | `turnStart`: bring in a walkout (told on the first turn, acting a turn later); `turnEnd(heard)`: count the promises made this turn |
| `coming` | the walkouts told and not yet in |
| `value` | each promise's price in prize money, at its worth in health |
| `observe` | owed, and the walkouts coming |

**L62 by structure.** `promise` reads only its own state and the defining module's public events. A promise card's
Pull is fired by `door` from the card's `door` data; `promise` fires only the debt. The contract's comparison throws
if `promise` writes `door`'s state, and its `writes` names only itself.

**What `plan.ts` holds** (the synthesis writes it): the defining module `door`, the risk module `promise`; archetypes
prize, fear, lineup; growth systems the deck, Ruth's pages, trophies, the block; statuses Prize, Scared, Netted; and
the promises: a door shuts only where Pull reaches Fight plus Brace; Fight never falls below 1; one door a night unless
a card or trophy says more; a thing caged with more than half its Fight is fresh; the hundred days as given, with its
variant; a promise is billed after the fight, and only an unpaid one brings anyone.

## 12. The built things of a fight, and what is made from what (story section 12)

### 12.1 The built things the story names

| Thing (story 12) | Its place in the mechanic |
|---|---|
| **a cage** | What the night's door drops: a frame and a few thick bars over the thing, and then it is gone from the room to a cell. The cage is built by the turn's own cards (Pull) and shut by the payload; the screen draws it falling, with a star on a fresh catch |
| **a chalk mark** | The day count on every cell door at home, ten more for each fight won, and the ring at a hundred (section 4). In a fight he chalks "day one" on the cage as it shuts |
| **a door** | The scarce thing: one a night (section 1). In the Porter's last fight the doors he opens round the yard are the hard rooms the run left behind coming in, each an arrival that acts a turn later; A4 writes it, and this mechanic gives it nothing new to learn |
| **his camera** | Set down on a shelf or a cage while he fights, as the story says. It is no card, no resource and no weapon (`capture-14`, `comedy-34`): nothing in the mechanic reads it |
| **a net** | The Site's people cage too: a guard's or office security's intent `net` leaves the Beast Netted, and tonight's Pull is lower by its number |
| **a shelter door** | Marked, never fought: the staff behind it are caged by the book's rule (story 5.1) in a scene, with no fight. The mechanic counts them on the block as cells, with no pay (nothing was caught) |

### 12.2 What is made from what was found

| Made | From | In the mechanic |
|---|---|---|
| A card's better face | Ruth reading its page, at a Rest room | The chassis's tier, worded by `door` (section 6) |
| Nan's stock | prize money, up the tray lift | The chassis's shop at a Shop room |
| Prize money | pockets, drains, drawers; and the block | Each fight's gold, and a cell at a hundred days (4.1) or each fight (4.2) |
| A trophy | a Hard fight, a store room, a boss's own room | The relics of section 7.4 |
| A cell | any door he shuts | A caught thing on the block; a fresh catch pays double |
| A tip | a chart, a notice, a page | Story 12, the plan's, not the mechanic's |
| Nan's three things at the run's start | sixty years in Cell One | Three trophies, one each from Prize, Fear and Lineup's list (7.4), so the first choice is an archetype |

### 12.3 On the screen, in the picked style (T6, `gloss`, *On Air*)

- **Each thing** shows its Fight bar, its need beside a cage icon, and tonight's Pull filling toward the need in his
  pink chalk. When Pull reaches the need, the thing's cage icon is chalked in: its door can shut tonight.
- **The play disc** says End turn, and names the door before it is pressed: "End turn: shut the eyes in". With no
  door ready it says "End turn".
- **A door shutting** is the thing's painted defeat pose, sat in its cage (T6's ask `T6-cage-stays`), with "day one"
  chalked on it and a star on a fresh catch. His camera is set down on the filled cage, as the style paints it.
- **The block** is the bar's "subscribed" count, which the style already makes what is in his cells. The run line's
  words are `run.carried`'s.

## 13. The run around it (story section 6)

- **The plan, not the lead board.** The run is travelled on each floor's plan (T2, `T2-site-plan`). The mechanic needs
  only what the story gives: fights on rows, Hard fights that pay a trophy, a Rest room and a Shop room.
- **Home and its services (B5.14-office).** The services are the story's and stay scarce: a Rest room is sleep or
  Ruth's page, one or the other, and a Shop room is Nan's hatch, each a room on the route taken instead of another, the
  same Ruth and the same Nan in every act. The mechanic adds no act between fights of its own: the block pays by
  itself, and no service is free.
- **A Hard fight left behind.** It climbs to the gate (story 6.2). In the last fight it comes through a door the Porter
  opens, and it is one more thing that needs a night's door: so a route round the hard rooms meets a longer last fight,
  in nights as well as in health.
- **The Porter's own end** is the one door the mechanic cannot shut: the story's ending puts him in the Beast's cell by
  "After you." His fight is won when the room is clear of what came through his doors, and the ending does the rest.

## 14. The simulation

What it is, what it found and what it cannot say. Every number is in `sim.json` in this seat's scratch folder; the
files are `rules.mjs` (the rules and content), `players.mjs` (the three players and the scaler pilot), `sim.mjs` (the
runner), `trace.mjs` (one fight, turn by turn) and `tree.mjs` (the turn's tree). `node hold.ts node sim.mjs --seeds 50`
from that folder rebuilds it while holding one slot of the worker lock. It ran in 16 s on one thread.

### 14.1 What it plays

- **Seven fights, the same for every player**: three hall moths; two drain hands and rats; two night guards; the
  laundry (a coat rack, rats, a moth, rats); the thing with a thousand eyes and a moth (elite); the Hall Monitor and a
  night guard (elite); the Counting Man, who calls a hall moth every second night (boss). Each fight starts the Beast
  at 70 health.
- **Five decks**: the starter (four Boo, four Stand in the Door, two Come On In), and the starter plus five cards of
  each archetype: Prize, Fear, Lineup, and Variety (with the one promise).
- **Three players.** *Random*: plays each card four times in five, in a random order on a random thing; shuts a door
  on a random ready thing four nights in five. *Greedy*: plays one card at a time where its leaf rises most, then
  shuts the best door. *Searching*: every distinct assignment of the hand's cards to things or to the hand (scalers
  played last), each with its best door and the night played out, valued by the leaf.
- **The leaf.** Health counts twice; a caught thing 25 and a fresh one 8 more; a thing still out counts its need
  against, and its coming hit; Pull short of a door counts a little; Prize and Scared count at what the deck's scalers
  turn them into over two turns, never more than the thing's need; a guest counts the catch it promises the streak.
- **Population.** Dev seeds 0 to 49: 1,750 fights a player (7 fights, 5 decks, 50 seeds).

### 14.2 The three players

| | Random | Greedy | Searching |
|---|---|---|---|
| Ordinary fights won (1,000) | 71.1% | 84.9% | 100% |
| Elite fights won (500) | 60.0% | 50.2% | 93.8% |
| Boss fights won (250) | 0% | 4.4% | 53.2% |
| Health lost in a won fight: ordinary, elite, boss | 29.4, 34.3, none won | 14.2, 30.1, 55 | 7.4, 16.0, 43.0 |
| Turns in a won fight: ordinary, elite, boss | 10.1, 14.1, none | 6.3, 9.2, 8 | 5.1, 9.8, 13.8 |
| Things caged a fight: ordinary, elite, boss | 2.67, 1.84, 1.21 | 2.78, 1.38, 1.31 | 3.00, 1.94, 7.74 |
| Share of catches fresh: ordinary, elite, boss | 10.6%, 15.7%, 27.5% | 15.2%, 21.6%, 9.1% | 31.1%, 32.3%, 45.8% |
| Promises a fight: ordinary, elite, boss | 0.53, 0.87, 0.45 | 0.24, 0.21, 0.04 | 0.19, 0.20, 0.65 |

- **The door asks something.** The searching player cages fresh three times as often as the random player in ordinary
  fights, and it held at least one card back on 79% of its ordinary turns and 92% of its elite turns, with every card
  free. Holding back a Boo to keep a catch fresh is the commonest reason (section 8, turn 5).
- **The decks.** Over the searching player's 350 fights a deck: the starter won 337, Prize 334, Fear 285, Lineup 296,
  Variety 350. In these short Act 1 fights the routes' setup costs about what it gives, and Fear and Lineup pay their
  own costs (a harder door; a guest that hits). Variety holds the one promise, whose bill falls after the fight
  (14.4).

### 14.3 The routes, read three ways

The reading of section 7.2, on the elite and boss fights, with every thing's Fight and the Beast's health raised by
`routes.stress` and read to the late window's end, as the lab reads (both from `harness/targets.ts`); 25 seeds a deck,
the searching player as pilot, valuing the night's work beside its leaf. "Work" is Fight worn on every thing plus the
most Pull on one thing, counted only up to that thing's need. The starter's work over turns 1 to 3 is 16.9 a turn and
over turns 7 to 9 17.5: a flat base, 1.03.

A second shape, where the boss's called hiders come in at plain Fight, reads the same within a few hundredths for every
scaler (The Reveal 3.31 with partners, Coming to Find You 3.07, One of Every Size 1.15). In round one of the simulation, when
the streak counted every thing caged, that shape read it at 2.15 alone and 1.43 with partners: the fault 7.3 fixes.

### 14.4 What it cannot say

- Each fight is played alone at full health with a fixed deck: no run, no rewards, no Ruth, no trophies, no block, no
  hundred days. Section 4's timing is arithmetic on the searching player's catches.
- A promise's bill is after the fight, so the simulation never pays one. The Variety deck's clean sweep is that.
- Netted, the scared thing's hidden intent, Cut the Net and the walkout are not in it. Every player reads every intent.
- The searching player plans one night ahead, so a route that takes three nights to arrange (Lineup) is read short.
- The numbers (Fight, hits, Brace, every card's size) are a draft's, set by short runs so the three players spread.
  They are not the game's. The growth line is the yard's, not this sim's: a reading here is a direction for A3.

## 15. Forks for T5

Each with its measure; none is a win rate.

| Fork | Options | Measure |
|---|---|---|
| F1. The streak | Guests caged (this draft); every catch this fight | Its reading alone, with partners and among filler, with a player that plans three nights; a count the fight feeds by itself is the weaker arm |
| F2. The hundred days | As given (4.1); the count-up (4.2) | Share of runs whose money lands before the Act 2 boss; the owner at stop 1 |
| F3. Hidden intent on scared things | At 6 Scared (this draft); none hidden | Share of fear turns played blind, and share of them answered with Pull |
| F4. The promise's bill | Prize money, then a walkout; a walkout only | Promises a fight on whole runs, and the share of runs that meet a walkout |
| F5. Fresh | More than half its Fight (this draft); a third | Share of catches fresh for the searching player, against the random player's |

## 16. Decided in my seat

- **The mechanic's name is "the door"** (module `door`), and the risk's is "promises" (module `promise`). Overrule by
  renaming in `plan.ts`; no identifier outside the modules carries either.
- **Fight, not health, for a thing's bar.** The bar is drawn as health is, so the chassis's views work, but nothing in
  this world dies. Overrule in the words table.
- **No energy.** The door is the turn's price. Overrule by giving the economy a pool; the door stays the payload.
- **`secondWay` is false.** No fight is passed by wearing everything down: Fight stops at 1. Overrule by letting a thing
  at 1 run (rule 58's flee) and pay nothing.
- **The hundred days at home, not in a fight.** A count to a hundred inside a fight is a timer (L75); at home it is the
  owner's example as given, with the variant beside it.
- **The numbers are a draft's**, set so the simulation's three players spread. T4, A3, A4 and A6 set the game's.
