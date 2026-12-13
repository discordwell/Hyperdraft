# Last-train research: what the readers found, and the forks it opens

Stage T1 (research) for the fourth YARD game, `last-train`, round 1, 2026-12-13. This is the stage's one document. It
joins the eight units' files in this folder: seven readers, the measured visual references, the engine's account and
the list of what belongs to one work. It adopts earlier research and does not repeat it: the reference game's economy,
screens, spikes, card craft, cards with two uses and the LN177 share (`docs/yard/research/`); delve's fifteen
deckbuilders (`docs/yard/delve/research/deckbuilders.md`); and beast's growth, depth and waiting readings and its
engine account (`docs/yard/beast/research/`). One card pool, the reference game's, is enough (L5). Research informs
and does not decide: the hero's name, the world, the mechanic and the look belong to later stages.

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | What a player of a roguelike deckbuilder expects; deckbuilders whose cards are placed and act for the fight; cards with two uses; what makers charge for a piece that acts every turn |
| order | `order.md` | Nine systems whose pieces act by themselves in an order; LN217's kinds of act on the order; chains; overload on purpose; the fight that nearly plays itself |
| growth | `growth.md` | A growing deck when installing thins it (LN76, LN218): cards that leave the draw for the fight, in ten games |
| rails | `rails.md` | The train game as players know it; foes that act on a vehicle; the way ahead; the three bosses' kinds; the damned picked up; the owner's names |
| underworld | `underworld.md` | Hell and the escape from it, the supernatural Western, the Devil as a character, comedy in Hell, cattle in the underworld |
| cows | `cows.md` | The cow in comedy, escape stories, brands and puns; cow words; jokes that carry real harm; "Cow Hell" checked |
| look | `look.md`, `references/` | 49 visual references in seven families, measured for hue, chroma and edges; five look directions; the drawn train |
| engine | `engine-costs.md`, `engine/` | What the engine carries at this head and what each piece of the train costs (K1 to K14); the search probe run again |
| binds | `what-binds.md` | The rows that bind last-train; the yard's four games as spent stories and turns |
| belongs | `belongs/*.json`, `belongs/own.txt` | What belongs to one work, person or company, with what the game uses instead; the owner's own words, never a match string |
| tools | `yard/tools/research` | The harness's one copy: `tags.py` (the gate's tag count) and `belongs.py` (the names check) |

**Tags.** Every claim in sections 1 to 10 carries one. **read**: a reader read it at the source; the citation names the
reader and that reader's own reference id, as [read: genre R5], or a repository path. **counted**: a reader counted it
(the method and population are in that reader's file, at the section named), or I counted it here (the method is
given). **inferred**: it follows from the named claims. **judged**: an opinion, the reader's or mine. A tag covers its
own sentence and those before it in its block, so a block that holds a tag ends with one. A table or list under a
tagged caption takes the caption's tag. A bold headline restates the bullets under it and adds no claim of its own.
The owner's rows are cited as LN209 to LN225 of this run's `late-notes.md`. A size S, M or L is always inferred.

## The gate

The T1 gate is the registered check `research.tags` (gate), which `pnpm yard check --stage T1 --game last-train` runs:
every claim tagged read, counted, inferred or judged, every citation resolved and no address, over this file and every
reader its table names, and at least the limit `research.references` of measured references, none failed. Last-train's
run has stops (1, 2 and 3). At the fixer's round it passes, examined 1,640: 1,591 blocks over 10 files and 49
references [counted: `pnpm yard check --stage T1 --game last-train` in the lane's `yard/`, 2026-12-13, at the fixer's
round]. Part by part:

1. **Every claim tagged read, counted, inferred or judged. Met.** `yard/tools/research/tags.py` lists nothing on this
   file and the nine readers: 1,591 blocks and 1,897 citations, all resolved [counted: `tags.py --dir
   docs/yard/last-train/research`, exit 0, and `tags.py --json` file by file, at the fixer's round]. By file, blocks
   and citations: this file 411 and 143; genre 98 and 181; order 97 and 208; growth 131 and 120; rails 117 and 219;
   underworld 118 and 238; cows 136 and 223; look 279 and 291; engine-costs 93 and 199; what-binds 111 and 75 [counted:
   the same]. Two readers held
   five citations that resolved only while no reader table existed ("`wc -l` of R19", "`grep` of R8, R9, R10, R11"),
   read as a reader named "of" once this file named its readers; the join reworded them (ask `T1-tags-no-map`)
   [counted: `tags.py` at the join, before and after].

   ```
   python3 yard/tools/research/tags.py --dir docs/yard/last-train/research
   pnpm yard check --stage T1 --game last-train
   ```

2. **The measured references. Met.** 49 references in seven families (the engine 6, the furnace 8, the pit 7, the range
   7, the weird west 7, the line 7, the table 7), 216 pictures, none failed, each measured by the art check's own
   `measure.py`, unchanged (`references/references.json`, method `6fb7d8d6992a`). Measured again from an empty cache in
   the integrator's scratch, the list gave the same file: 49 references, 216 pictures, 0 failed, every value equal but
   the time it was measured [counted: `measure_refs.py measure` with `--cache` a new empty folder and `-j 2`, compared
   key by key with `references/references.json`]. At the fixer's round `measure` ran again from a copy of that cache and
   wrote the file's seal, a digest of every value but the date; no value changed [counted: `git diff` of
   `references/references.json`, one line added]. A value edited by hand no longer matches the seal, and the script's
   tests fail on it; with `$LAST_TRAIN_REF_CACHE` naming the cache, they also measure one reference of each family
   again [counted: a planted +0.2 on one picture's near-black share, on the lane's file and restored]. The script's
   tests pass: 39, one skipped without the cache [counted: `python3 -B -m unittest discover -s references -p
   test_measure_refs.py`, exit 0, with and without the cache]. The research tools' own tests pass: 50 [counted: `pytest
   yard/tools/research/test_tools.py`, exit 0].
3. **The names.** `belongs.py lint` reads 8 files and 345 rows and refuses none; the check of section 4.4 finds no hit;
   every name 4.4 proposes was also searched for works of its title (4.5) [counted: `belongs.py lint --dir
   docs/yard/last-train/research`, exit 0; section 4.4; `test_research.py`, 5 tests, exit 0].
4. **The questions.** 91 question ids in this file and 91 in the readers, the same set both ways [counted: the two
   `grep` lines of section 8, compared with `comm`].
5. **The rest of the T1 row.** Every figure carries its population, in the reader that counted it. No parity table is
   owed: the theme names no game beyond the reference game (the architect's D1). No entries file is owed: no text or
   picture is taken under a share-alike licence; 8 of the 90 Commons files measured are CC BY-SA, measured and never
   shipped [read: look section 10]. The deckbuilders are delve's reading and the reference game's card pool the first
   game's, cited and not repeated (L5).

## 1. Findings that should change what later stages do

Strongest first, by how much each changes a later stage's work; each headline restates the bullets under it
[judged: the integrator].

**1. Every piece of the pitch has a neighbour; what is last-train's own is the combination.**
- Monster Train is the nearest work on most counts: a train in Hell, unit cards placed that then fight by themselves,
  and its sequel's room cards "installed on a floor" [read: genre R8, genre R14]. A reviewer called it "so similar" to
  Slay the Spire for its map, relics and ladder, not its fight [read: docs/yard/delve/research/deckbuilders.md R4].
- Cobalt Core is the nearest firing order: drones that cards launch act after the player's turn and before the foe's,
  left to right [read: genre R33]. Its Heat costs 1 hull at 3 or more at the end of a turn, the shape of the owner's
  Runaway Boiler [read: docs/yard/delve/research/deckbuilders.md R22; inferred: genre section 1].
- In the yard, the King Below's course is the nearest turn: a row of blocks fired left to right by one Work, built
  things that stand and fire each Work, and Swing Through firing the next card twice, so Double Shift is Swing
  Through pointed back [read: binds R9; inferred: binds finding 3]. Her Mark's play-or-spend is the nearest second use
  of a card in hand [read: docs/yard/beast/research/what-binds.md R11; inferred: binds finding 4].
- What none of them holds: every card with a played use and an installed one, installed cards in one row fired in
  order from the locomotive to the caboose on a train that moves and is the hero's own, and foes that come at the train
  from outside it [judged: genre section 6; binds section 4]. T2 and T3 are held to that line by section 7's table
  [judged].

**2. Every reference charges a piece that stays and acts something a one-shot card does not pay.**
- Monster Train prices a unit by floor room: capacity is "a way for us to balance units against each other in terms of
  how powerful they are", and its units are no dearer in ember than its spells [read: genre R17; counted: genre section
  5]. Slay the Spire prices Powers by rarity and by the turn they land: no Power is common, and each character's Form is
  rare and costs 3 energy, a whole turn [counted: genre section 3.1].
- Dominion's designer raised Prince from 6 coins to 8 because "playing the same card every turn" proved so good, and
  Hireling started at 7 [read: genre R32, genre R30]. Its four Durations that stay all game cost $6 to $8 on a list of
  77 whose median is $4 [counted: growth section 4]. Star Realms prices bases by the answers to them [read: genre R21].
- The cards that leave the draw are the rarer ones: in Slay the Spire 0 of 15 starters, 5 of 76 commons, 52 of 140
  uncommons and 48 of 69 rares; in Monster Train 38%, 64% and 65% of commons, uncommons and rares [counted: growth
  sections 2.1 and 3].
- An install that costs only a free carriage has no reference: each maker charged room, rarity, a dead turn, more coin
  or the risk of being destroyed (Q-genre-2, Q-growth-6) [inferred: genre section 5; growth section 9].

**3. The build that nearly plays itself is rare in the turn-based references, called dull once it runs, and its makers
answer it with foes rather than caps.**
- 5.4% of Slay the Spire's Steam players have reached 25 Focus; in Balatro 22.4% have scored 100,000,000 in one hand,
  against 71.4% who have won a run [read: order R7, order R19]. A player: Lightning and Frost with Focus "renders Defect
  boring once it does get going" [read: order R9].
- Mega Crit's rule is that an overpowered combo is acceptable when "rare and difficult to pull off", and it keeps a deck
  that goes infinite rare because "It makes the actual playing of the game trivial" [read:
  docs/yard/research/spire-economy.md, section 9; read: genre R7]. Its last foes tax a running engine: the Heart deals 1
  damage for each card played, Time Eater ends the turn every 12 cards; Balatro's last bosses flip and shuffle the
  jokers or disable one each hand [read: order section 6; read: order R15].
- In the autobattlers the whole fight plays itself: every decision moves to the shop, and their makers end long fights
  (Backpack Battles' Fatigue, The Bazaar's Sandstorm) and cut "instant" loops [read: order R39, order R34]. In the
  turn-based references the engine acts beside a hand the player still plays [read: order section 6].
- LN223's train that "practically plays itself" is the Focus Defect's shape: rare, reached by a run, ended by the
  last foes; LN224's turn beside it is the hand the Defect keeps (Q-order-8, Q-order-10) [inferred: order sections 1
  and 6].

**4. Of LN217's kinds, act-again is the most used and always limited; a swap that fires both has no price anywhere.**
- Act-again is limited in every case by a count a turn, a place or a kind of piece (Echo Form once a turn, Gold-Plated
  Cables the rightmost orb, Tiger the pet ahead, six Balatro jokers each tied to which cards), and doublers stopped
  stacking with themselves in Hearthstone Battlegrounds in 2020 [read: order section 3; read: order R45].
- No piece swaps two others in Balatro's 150 jokers, Super Auto Pets' 61 Turtle Pack pets, The Bazaar's 635 items or
  Luck be a Landlord's 145 symbols; moving pieces is the player's free act, and the one order-wide act read is a foe's
  shuffle [counted: order section 3; read: order R15]. Coupling Rod has no priced reference (Q-order-3) [inferred:
  order section 3].
- Every reference's shortest working chain is two pieces; the owner's Coal Shovel, Steam Hammer and Salvage Crew are
  three (Q-order-6) [counted: order section 4; inferred: from LN216]. The share of a pool that reads another piece runs
  7.3% (Balatro) to 35.9% (The Bazaar), and the Defect puts 40.0% of its cards on orbs [counted: order section 4].

**5. Overload on purpose shows a meter and a threshold before it bites.**
- Frostpunk's generator overdrive raises stress 4% an hour, warns at 95% and explodes at 100%; Dicey Dungeons' Robot
  pays a jackpot for an exact CPU hit and loses its equipment for going over [read: order R50, order R51].
- Cobalt Core's end-of-turn Heat is the nearest rule to Runaway Boiler; Heat stays the owner's word, and T3 writes its
  own threshold and price and checks them against Cobalt Core's (Q-genre-9, Q-order-12) [read:
  docs/yard/delve/research/deckbuilders.md R22; judged: order section 9].

**6. Installing thins the deck the way Slay the Spire's Powers and exhaust do, and a winning deck is still large.**
- In 120 won Ascension 20 runs of one expert, the final deck holds a median 33 cards, 11.5 of which leave the draw when
  played (34%); larger decks hold more such cards at the same share, and the starter's Strikes and Defends are cut to a
  median 2 to 5 [counted: growth section 2.2]. Once those are played the deck cycles about 21 cards, a pass of about 4
  turns instead of 6.6 [inferred: growth section 2.3].
- Trains runs the other way from LN218: each rail and station puts a Waste card in the deck [read: growth R17]. Where
  nothing is reshuffled, the deck's size is the fight's fuel: Inscryption sends Starvation when the deck runs out
  [read: growth R20].
- So a large deck stays worth building when its size feeds the carriages; what does it is T3's (Q-growth-1, Q-growth-4,
  Q-growth-8) [inferred: growth sections 2.2, 2.3 and 7.2].

**7. A placed piece that is destroyed or stolen comes back in most references; four readers ask where a carriage's card
goes.**
- A destroyed Star Realms base and a stunned Hero Realms champion go to the discard pile and come round again; a dead
  Monster Train unit goes to the consume pile for the battle unless Endless (3 of 87 units) or Reform returns it [read:
  genre R22, genre R23, genre R8; counted: growth section 3].
- Slay the Spire's Looter returns its gold and the Bronze Orb its card when killed in time; the 1903 posse recovers the
  mail and Keaton's engineer steals his engine back [read: rails R34, rails R36, rails R42, rails R41].
- Q-genre-4, Q-growth-5, Q-rails-2 and Q-house-6 are one question for T3: a destroyed or taken carriage's card goes to
  the discard, out for the fight, or out for the run [inferred: the four questions]. For the fight it is S in the
  module; for the run no verb takes a deck card in a fight, a small core change [inferred: engine section 3, K10].

**8. The turn-based references show which part a foe will hit, by its place, a turn ahead; a hit that lands later
meets the no-clock row.**
- Cobalt Core lights the lane its cannon will hit; Into the Breach marks the tile a turn ahead; Slay the Spire's intents
  say what comes next; FTL, in real time, shows boarders gathering but not where its guns will land [read: rails R32,
  rails R27, rails R34, rails R17].
- Seven of eight games read show a change of the way ahead before it lands; 31 of the 89 Marvel Snap locations in its
  wiki's list name a turn [counted: rails section 4].
- LN219's damage to the track ahead lands on a later turn, and L75 (no rule fires on an announced turn) is now every
  game's; T3 builds the owner's example as given and the default's variant beside it (Q-house-11) [read: binds R4;
  inferred: binds section 5, item 2].

**9. Where the train fires in the turn decides whether LN216's three cards work at this head.**
- At the turn's end the search's leaf and the forecast see every fire, but a card a carriage draws lands in a hand that
  is then discarded; at the turn's start rule 13 resets a carriage's energy and the leaf never sees the fire; a point
  after the draw does not exist and is an S change in core [read: engine R9, engine R24; inferred: engine section 1,
  finding 4].
- The search sees a standing carriage only through the module's `value`; a pilot whose `value` leaves it out installs
  too little (Q-house-4) [inferred: engine section 1, finding 5].
- Every kind of the train is S or nothing in core; the module and the client are M [inferred: engine section 3].

**10. The balance checks will read a train that fills as self-starting unless what grows is arranged.**
- `bold.routes` reads damage a turn rising late against early, `bold.spike-proved` fails a scaler that clears the line
  alone, and `bold.far-stronger` reads one card's excess with nothing arranged; a carriage that fires every turn grows
  with turns by itself [read: engine R29, engine R30; inferred: engine section 5].
- `fights.safe-wait` reads a player who blocks and installs while nothing ends as the waiter [inferred: engine section
  5]. A train that plays itself is no fault when it ends the fight fast; a train built in safety while nothing ends is
  [judged: binds section 5, item 3]. This is where LN212's extra care starts (Q-house-5) [inferred: engine section 6].

**11. Public-domain folk already holds a railroad the Devil runs, the cattle afterlife, the rival-train chase and the
rider who keeps pace.**
- "The Hell-Bound Train" (printed 1910) has "the devil himself was the engineer", an imp shovelling bones into the
  furnace and passengers "all chained together"; Hawthorne's "The Celestial Railroad" (1843) makes Apollyon chief
  engineer and Hell's mouth a forge for railroad iron [read: underworld R16, underworld R15].
- The song's matter is free and its title is not: Robert Bloch's "That Hell-Bound Train" (1958, Hugo for best short
  story in 1959) is a deal with the conductor of a black train bound for Hell, and holds the title with it (4.5,
  underworld-66) [read: underworld R79, underworld R83; inferred: underworld section 1].
- "The Cowboy's Dream" makes Judgment a round-up and the end "the great, final sale"; "Hell in Texas" keeps "the
  devil's own brand" [read: underworld R16].
- Irving's Headless Horseman rides a black horse beside Ichabod and matches his pace in silence; Tom Walker's Devil
  comes with a black horse; Death rides a pale horse [read: underworld R59, underworld R60, underworld R61].
- The General (1926, US public domain since 1954) drops its trailing car and ties on the track, and the 1862 raid took
  an engine and three boxcars and broke the line behind it: the Hangman Express's moves [read: rails R41, rails R40].
- The 1910 songs list the damned by race and one carries a slur, and Irving's Devil is "a black man": the game takes
  the shapes and none of those lines [read: underworld R16, underworld R60; judged: underworld section 1].

**12. The dead cow's escape is unclaimed; the slaughterhouse escape and cows in Hell are not.**
- Three Steam games (2021, 2023, 2026) and Ferdinand (2017) already have a bovine get out of a slaughterhouse; no work
  read has a cow who already died escape the afterlife [read: cows R1, cows R2, cows R3, cows R4; counted: cows
  sections 2 to 4].
- Diablo II's secret cow level owns upright, halberd-armed Hell Bovines and a Cow King, and its makers pun on it
  ("Moophisto") [read: cows R5, cows R7]. Cow and Chicken's Red Guy is "the Devil himself" [read: cows R8; read:
  underworld R74]. Home on the Range began as a supernatural Western after "Ghost Riders in the Sky", and its cows ride
  a steam train [read: cows R9, cows R10].
- In the real West the train carried cattle to slaughter, so a cow driving a stolen train out of Cow Hell runs that
  trip backwards [read: cows R17, cows R18; inferred: cows section 1].

**13. Hell is funny through its staff; puns belong in names; some cow jokes carry real harm.**
- Of 28 works of Hell and the afterlife, 14 make Hell funny, and in 6 the joke sits with Hell's staff or its paperwork;
  none jokes at the damned's suffering [counted: underworld section 1]. Makers cut torture (Cult of the Lamb) and
  graphic deaths (Beetlejuice) and kept the bureaucracy [read: underworld R23, underworld R34].
- Puns go where a thing is named once and seen many times: 12 of Paper Mario's 15 partner names pun, 5 of its 60 move
  names; 9 of Chicken Run's 11 taglines; 17 of Discworld's 41 novel titles [counted: cows section 5]. Undertale gave its
  puns to one character and cut some [read: cows R16].
- The moo pun is spent (9 of 17 cow puns found), and so are milk, bull and udder, which critics use against cow films;
  the railway's cow words (cowcatcher) and cattle as chattel are unused [counted: cows section 5.2; read: cows R9,
  cows R12].
- Mad cow disease, cattle wagons (the Holocaust's trains), sacred cows, "cow" and "heifer" as slurs, a cow eating beef
  and the cow-girl figure each carry real harm [read: cows section 7].

**14. The genre's own look is the barred one, and these references cap vibrancy below what the owner asked.**
- The seven supernatural-Western and Gothic games average 71% near-black and six are led by orange; 38 of the 49
  references are led by red or orange [counted: look section 1, items 1 and 2].
- The sky decides, not the flame: fire under a lit or coloured night sky reads 0% to 3% red plus orange and 19% to 32%
  near-black; a flame of any colour on a black sky is 80% to 88% near-black [counted: look section 5].
- The references' chroma runs 6.0 to 19.1 (p10 to p90), and the art check fails a cast whose mean leaves that band; a
  treatment as vivid as Cobalt Core (32.3) or Wildfrost (24.3) would fail it while doing what the owner asked [counted:
  look section 10; read: look R53, look R57]. T6's own references file is where that is settled (Q-look-4) [read:
  yard/harness/stages/T6.synthesis.md].

**15. The drawn train is small at the narrowest screen, and nothing draws it yet.**
- Side-on across the narrowest design box, the locomotive and eight carriages are about 114 by 38 px each: readable by
  outline and one colour, too small for a card's art and words [inferred: look section 7].
- Last-train has no client, and the shell's stage has no figure built from parts; the drawn train is client M, with a
  carriage picture for every card that can be installed [read: engine R23, engine R33; inferred: engine section 3,
  K13].
- "Fully rendered" (LN221) reads as painted to a finish or rendered from models, and T6's built route takes only
  models of cubes, so a rendered train of parts has no route yet (Q-look-1, ask `T1-rendered-route`) [read: look R57;
  inferred: look section 8].

**16. The yard has spent a rescue, a house kept, a lock-up, a ferry home and a ruler below who sends things up.**
- Her Mark brings someone home; the King Below keeps a house against a king under the ground who sends his things up
  each night; Everybody Back In locks every monster back up; Mothlight guides a ferry home [read: binds section 4].
- To get out is the one want no earlier hero had; the Devil must be more than a ruler below who sends things after the
  hero (Q-house-8, Q-house-9) [judged: binds section 4].
- The yard has spent cattle words as names (Drive Home, Raise the Fold, the Long Meadow, Head Count, Room for One More)
  and the owner's "Double Shift" is Her Mark's rare skill card, reported and not renamed [read: binds R9, binds R10,
  binds R8].

## 2. The kind, and the train as a machine

### 2.1 What a player of the kind expects, and what play-or-install changes

Caption: genre's D1e rows, joined; the first half of each bullet is read, the second inferred from the owner's rows
[read: genre section 2; inferred: from LN214, LN215, LN218, LN219 and LN222].

- A run of three acts on a map, every stop's kind shown ahead: a train runs on track, and a line with no branch would
  lose the chosen route (Q-genre-7, Q-house-13).
- A weak starter the run builds over: each starter card now also has an installed use, and whether a weak card makes a
  carriage is open (Q-growth-2).
- Draw five, spend three energy, a hand of at most ten: an installed card leaves the draw, so later hands come from fewer
  cards and a thin deck can fail to fill a hand (Q-genre-12).
- An intent shown before the foe acts: a foe that acts on the train must also say which carriage or which stretch of
  track (Q-genre-6, Q-rails-1).
- Every pile can be opened: the train becomes a fourth place, the pile of installed cards drawn on screen (LN222).
- The reward screen and the inspect view with its upgrade toggle: a card has two uses to read, so up to four readings
  with upgrades.
- The kind's layout, heroes left and foes right, hand below: the side-on train takes the hero's place (Q-look-7).

What a train could lose: the chosen route, the hand as the turn's main decision, a full hand each turn, and every
threat shown before it lands [inferred: genre section 2].

### 2.2 The placed piece, side by side

Caption: genre's D1, order's D2 and growth's D3, joined on the games they share; each cell condenses that reader's row,
and the last cell names the reader and section that hold it in full [read: the readers and sections named; counted:
the counts each names].

| Game | The placed piece | Order | When it acts | Out of the draw, and back | What a foe does to it | What it costs | Reader |
|---|---|---|---|---|---|---|---|
| Slay the Spire | Power; 51 of 300 class cards, none common | none | 19 every turn by themselves (14 at the start, 5 at the end), 21 on an event | gone for the fight, back for the next | the Awakened One gains Strength per Power | rarity; 0 to 3 energy; a Form is 3, a dead turn | genre 3.1; growth 2 |
| Slay the Spire, the Defect | orb, in 3 slots growing to 10 for the fight | first in, first evoked; changed only by channelling and evoking | passives at the end of the turn, Plasma at the start | an orb is no card; slots reset each fight | the Heart taxes cards played; Time Eater ends the turn | a card's energy; a new orb pushes out the front one | order 2.1 |
| Monster Train | unit on a floor; 102 of 282 cards | front to back on a floor; a moved unit goes to the back | by itself, after the foes on its floor attack | until it dies, then the consume pile for the battle; Endless and Reform return it | foes on its floor attack it; a climbing boss freezes the floor below | floor capacity; ember like a spell's | genre 3.2; growth 3 |
| Monster Train 2 | room card "installed on a floor"; equipment | one room a floor | a passive for the floor | not read for rooms | not read | not found | genre 3.2 |
| Star Realms | base; outposts guard | none read | its benefit every turn | stays until destroyed, then to the discard | combat equal to its shield destroys it; outposts first | bought; must survive; 25 of 80 trade cards | genre 3.2; growth 5 |
| Hero Realms | champion; guards protect | none read | by hand, once a turn | stays until stunned, then to the discard | stunned by damage equal to its defense in one turn | bought; must survive | genre 3.2; growth 5 |
| Ascension | construct | none read | every turn while in play | stays unless removed by a card | removed only by card play | bought | genre 3.2 |
| Aeon's End | spell prepped to a breach | cast in the order the player picks | the next turn's casting phase | out of the hand until cast; the deck is never shuffled | nemesis cards punish the most prepped spells and destroy them | one spell a breach; a turn of tempo | genre 3.2; growth 6 |
| Dominion | Duration; Hireling, Champion; Prince's set-aside card | none read | at the start of later turns | until its last turn of effect; four stay all game | not read | $6 to $8 for the all-game four, median $4 of 77 | genre 3.2; growth 4 |
| Cobalt Core | drone or missile a card launches | left to right, in lanes | by itself, after the player's turn, before the foe's | the object is separate from the card | any attack destroys it, whatever its damage | a card's energy | genre 3.2 |
| Wildfrost | companion; Clunker | free to move, two lanes of three | when its counter reaches 0 | stays until it dies or is recalled, free, to the discard | foes attack it; a Clunker loses 1 Scrap a hit | a space on the field | genre 3.2; growth 7.1 |
| Inscryption | creature in a lane | four lanes | attacks across its lane | stays until killed or sacrificed; no reshuffle at all | the card across attacks it | blood, paid by sacrifice | genre 3.2; growth 7.2 |
| Imperial Settlers | location, or a Deal | the player's empire | every round, or by hand | stays for the game | an opponent razes a common location | built from hand, or 1 food for a Deal | genre 3.2, 4 |
| Balatro | joker; 5 slots | left to right in each step of scoring; moved at any time, free | on scored, held or played cards | no draw | Amber Acorn flips and shuffles; Crimson Heart disables one | a slot; bought | order 2.2 |
| Super Auto Pets | pet; a team of 5 | front to back; rearranged in the shop only | the whole fight, no input | no draw | Faint and Hurt triggers | a team slot | order 2.2 |
| The Bazaar | item of 1 to 3 board slots | no order; real-time cooldowns; adjacency | on its cooldown | no draw | Slow and Freeze | board slots | order 2.2 |
| Backpack Battles | item on a grid of bags | no order; marked cells link items | on its cooldown | no draw | the foe's build | grid space; a shared stamina pool | order 2.2 |
| Luck be a Landlord | symbol on a 20-place machine | placed at random each spin; reels top to bottom, left to right | each spin | the stock holds more than show | none | a pick of three after each spin | order 2.2 |
| Hearthstone Battlegrounds | minion; 7 at most | leftmost attacks first; rearranged between fights | the whole fight, no input | no draw | the foe's board | a buy | order 2.2 |
| Trains | a rail or station on the board | the board | the railway scores | nothing leaves; each rail or station adds Waste to the deck | none | a Waste card in the deck | growth 8 |

What the table says [inferred: from the rows above].

- In every deckbuilder read, a placed piece leaves the draw; in the turn-based ones it is priced by a slot, a fight to
  survive, its payback over turns, or a high price, and in the autobattlers by a slot alone.
- Only Cobalt Core, Monster Train's floors and Aeon's End fire placed pieces of cards in an order, and only Monster Train
  and Aeon's End cap how many stand.
- Where a destroyed piece goes splits: Star Realms and Hero Realms return it to the deck, Monster Train removes it for
  the battle.

### 2.3 Cards with two uses

- Imperial Settlers is the nearest to play-or-install: a card in hand is built as a location that works every round,
  or razed for goods once [read: genre R42]. Its install lasts the game; last-train's lasts one combat (LN214) [inferred:
  genre section 4].
- In Flesh and Blood, Lost Ruins of Arnak, Mage Knight, Gloomhaven, Marvel Champions and Arkham Horror the second use
  is a floor that gives a weak card a use; in last-train both uses are full uses [read:
  docs/yard/research/dual-use-systems.md, F1 to F6; inferred: genre section 4].
- No source read counts how often players take the second use (Q-genre-1) [read: genre section 4].
- Star Realms' scrap is install's mirror: both take the card out of the draw; scrap pays once and loses the card for the
  game, install pays every turn and loses it for the fight [inferred: genre section 4].

### 2.4 What acts on the order, and the builds that play themselves

Caption: order's D2k and D2p rows, condensed [read: order sections 3 and 6; counted: the populations they name].

| LN217's kind | Where it is | What it costs there |
|---|---|---|
| Act again (Double Shift) | Slay the Spire: Echo Form, Burst, Double Tap, Amplify, Loop, Gold-Plated Cables; Balatro: 6 retrigger jokers; Super Auto Pets: Tiger; Hearthstone Battlegrounds: Brann, Titus Rivendare; The Bazaar: 63 Multicast items | energy and a slot of the hand; once a turn; a place or kind of piece; a Curse; Tiger's own body |
| Copy a neighbour | Balatro's Blueprint and Brainstorm; Super Auto Pets' Parrot; The Bazaar's Mirror and 3D Printer; Slay the Spire's Recursion | a slot; Brainstorm does nothing when leftmost |
| Swap two (Coupling Rod) | no piece in four pools; moving is free; a foe's shuffle (Amber Acorn) | nothing: a free act, or a foe's |
| Act on loss (Dead Man's Switch) | Super Auto Pets' 12 Faint pets; Deathrattles; an orb pushed out is evoked; Emotion Chip; Ceremonial Dagger | the piece is gone for the fight, or the run |
| Double at a price (Runaway Boiler) | Catalyst and Limit Break; Madness; Frostpunk's overdrive | the card leaves for the fight; another piece is destroyed; the machine nears a blow-up |

Caption: order's D2p rows, condensed; "how rare" carries the population order names [read: order section 6; counted:
order R7, order R19].

| Build that nearly plays itself | How rare | What the makers did |
|---|---|---|
| The Defect's Frost and Focus | 25 Focus by 5.4% of Steam players | foes against it: the Heart, Time Eater; the rule: rare and hard to set up |
| Balatro's copied retriggers and multipliers | 100,000,000 in one hand by 22.4%; runs won by 71.4% | left it: the overflow score kept as "iconic"; last bosses act on the jokers |
| Super Auto Pets' Tiger behind a strong pet | not counted | not read |
| The Bazaar's "instant" loops | not counted | capped: a patch to cut them, a faster Sandstorm |
| Hearthstone Battlegrounds' Baron Rivendare | not counted | narrowed, then removed in 2025 |
| Backpack Battles, any board | every fight | Fatigue from 17 seconds |

### 2.5 A growing deck when installing thins it

- What a card taken must beat as played is the card the draw would have shown; as placed, a slot, a fight to survive,
  or the turns it takes to pay back [inferred: growth section 9].
- Only Slay the Spire's Powers and Dominion's all-game Durations have no slot, and each carries its price elsewhere: the
  Power its turn and the foe that taxes it, the Duration its cost [inferred: growth section 9].
- The starter is the floor of the pool in every game read, and the cards that leave the draw or stay in play are found
  later, not dealt at the start (Monster Train's Stewards apart) [inferred: growth section 10].
- A take-out still earns its price in each reference: Star Realms' wiki says the fastest scrapper usually wins, and
  Dominion's Island, a set-aside for the game, is "rarely an efficient method of thinning" (Q-growth-9) [read: growth
  section 11; read: docs/yard/beast/research/growth.md R13].

## 3. The train as a battlefield

### 3.1 The train game as players know it

- Over seven train games, adding or upgrading carriages, carrying people and stopping at stations each appear in 4;
  keeping the train working, fuelling it and being pushed on by a pursuer each in 3; fighting from the train in 2
  [counted: rails section 2.2].
- Last Train Home, The Final Station and Metro Exodus fight off the train, on foot, so a card fight on the train is the
  less trodden way to be a train game (Q-rails-10) [read: rails R2, rails R4, rails R13; inferred: rails section 2.2].
- "Don't stop for anything" has a precedent: Last Train Home's Red Army strikes a train that stands too long, and FTL's
  fleet takes the beacons behind the player (Q-rails-6) [read: rails R2, rails R23].

### 3.2 Foes that act on a vehicle

Caption: rails' D4 rows, condensed [read: rails section 3].

| The foe's act (LN219) | Where | How it is seen coming | What a lost part costs |
|---|---|---|---|
| Boards | FTL's boarders; Monster Train's climbing foes; Train to Busan; Mad Max: Fury Road; Red Dead Redemption 2's robberies | pads filling; a preview before each battle; in sight | a sabotaged system (1 damage, 1 hull if destroyed); a carriage lost |
| Targets a part | FTL's rooms; Cobalt Core's lanes; Into the Breach's tiles; Star Realms' outposts first | charge bars; a lit lane; a marked tile; by kind | a system down until repaired; hull; the grid |
| Damages the way ahead | the 1862 raid's broken rails and cut wires | broken track met on the line | the pursuit stalls at each break |
| Runs alongside | Choo-Choo Charles; Mad Max's war party; Colt Express' stagecoach | waiting at a switch; in sight | train damage, repaired with scrap |
| Takes a part | Slay the Spire's Looter and Bronze Orb; Snowpiercer's tail | Smoke Bomb, then Escape; a strong-debuff intent | gold or the rarest card, until the thief dies |

- FTL's boarders stop the room they stand in: sabotage fills a bar, the system takes 1 damage, and a system destroyed
  this way costs 1 hull (Q-rails-7) [read: rails R18, rails R17].

### 3.3 The way ahead

Caption: rails' D4w rows, condensed [read: rails section 4; counted: the counts named].

| Game | What changes ahead | How it is shown |
|---|---|---|
| Into the Breach | ten kinds of marked tile, five lethal, three that turn to water, lava or chasm | marked a turn ahead |
| Marvel Snap | three locations, one revealed on each of turns 1 to 3; 31 of 89 in the wiki's list name a turn | face down until revealed |
| FTL | flares, pulsars, nebulas, ion storms; the fleet's advance | 5 seconds' warning; a red line one jump ahead |
| Unrailed! | terrain, animals on the line (cows among them), others removing track | seen on the ground ahead |
| Last Train Home | blockades, winter, the Red Army | the chapter map; strikes on an idle train |
| Monster Train | the track splits from the second ring | both sides previewed |
| The Final Station | each station closes the line | the train stops |
| Choo-Choo Charles | where Charles waits | not shown |

- Subset Games found that telegraphing the Vek sped up its battles: a telegraph buys pace as well as fairness [read:
  rails R25; inferred: rails section 4].

### 3.4 The three bosses' kinds, as fights (LN220)

- **The Hangman Express.** The General's raiders drop their trailing car and ties on the track; the 1862 raid took an
  engine and three boxcars; the 1903 robbers escape on the locomotive and a posse recovers the mail; Slay the Spire's
  thieves return what they took when killed in time (Q-rails-2, Q-rails-3) [read: rails R41, rails R40, rails R42,
  rails R34, rails R36].
- **The Company Town.** Slay the Spire's Collector summons and buffs every foe, its Bronze Automaton summons orbs and
  gains Strength; FTL's Flagship sheds a part of its hull each stage and returns with new systems; Into the Breach's
  Vek emerge stronger as the timeline goes on; Mortal Engines' traction cities and the 1860s "Hell on Wheels" camps
  stage a town that moves (Q-rails-5) [read: rails R35, rails R36, rails R22, rails R26, rails R43, rails R62].
- **The Devil Himself.** Riders level with a moving vehicle stage him: Red Dead Redemption 2's train hijacks, Mad Max's
  war party, Colt Express' stagecoach; Irving's Horseman is the public-domain figure (Q-rails-9, Q-underworld-5) [read:
  rails R37, rails R39, rails R14; read: underworld R59].
- Games beat their ruler by force in 7 of 12; in folk, 3 of 9 tales beat the Devil by a trick or a contest and none by
  force, so a race, a bet or a trick at the bridge can sit inside the fight (Q-underworld-4) [counted: underworld
  sections 2 and 4; inferred: underworld section 1].
- Leaving costs something in myth (Persephone, Inanna, Zagreus), and the stolen rearmost carriage is such a price [read:
  underworld R8, underworld R11, underworld R18; inferred: underworld section 1].

### 3.5 The damned picked up (LN213, an example)

- Last Train Home gives each soldier picked up a job in a carriage; The Final Station gives each survivor a need aboard
  and some a destination; Spiritfarer gives each passenger a last wish; the 1910 song chains its passengers together
  [read: rails R2, rails R3, rails R4; read: underworld R27, underworld R16].
- So a damned soul picked up has two precedents, one who works a carriage and one who rides as a charge, and a third
  reading, a count with no place on the train (Q-rails-8, Q-underworld-7, Q-cows-5) [inferred: rails section 6].
- Cattle packed into wagons toward their end is the picture of the Holocaust's deportation trains [read: cows R28]; the
  stock-car picture of the damned carries that risk [inferred: cows section 7].

## 4. Story matter

### 4.1 Frames

Three frames joined from the seven seeds (F-rails-1, F-rails-2, F-underworld-1 to 3, F-cows-1 and 2); each holds LN210
as the owner said it and reads the pitch's thief, Devil and damned through it [judged: the integrator, from the seeds
named in each].

- **The Stockyard Line** (F-underworld-1, F-rails-1, F-cows-1). She was a dairy cow who went the way cattle go, into
  the slaughterhouse, and then, for no fault of her own, to Cow Hell. There the Devil runs the railroad that hauls every
  slaughtered head down the line to his works, as the 1910 song and Hawthorne's forge have it. She stole the engine at
  the stockyard and drives it the wrong way, out, picking up the herd from his stock cars; to its keeper she is
  property, and she stole his property. The jokes sit with the railroad's staff: imps on the shovel, clerks with
  timetables, a Devil with a rule for everything. The slaughterhouse is never shown; the herd's wish for open grass, the
  fear of being herded again and the rule that the train must not stop are played straight [judged].
- **The Final Sale** (F-underworld-2). Cow Hell is the round-up of "The Cowboy's Dream" with no cowboys left in it:
  cattle judged by their brands, the lost sold at the great, final sale. She died in a slaughterhouse and was sent down
  for no sin, as the Devil's Bridge animal is the soul he never bargained for. She steals the Devil's own engine, and he
  rides after her on a black horse, keeping pace like Irving's Horseman, to get his property back. The joke is the
  Devil's pride in his paperwork and his brand; the judgment and the herd's fear are played straight [judged].
- **The Company Line** (F-underworld-3, F-rails-2, F-cows-2). Cow Hell is a company works in the sense of "Sixteen
  Tons": everything is owed to the company store, Mammon's foundries make the rails and the engines, and cheerful cow
  mascots, invented for the game, sell the herd its own end. She died in one slaughterhouse, woke in a bigger one, and
  stole its fastest engine. The Hangman Express is the company's hunter that couples onto her caboose to drag cars home;
  the Company Town is the yard that builds what chases her; the Devil owns the line. The joke is industry run as Hell's
  bureaucracy, its timetables and its branding; the work, the debt and her escape are played straight, and it stays a
  joke on Hell's management, never a message about the player's dinner [judged].

### 4.2 Tone and puns

- **The death is behind her, and the joke is Cow Hell.** The owner put the insult on Cow Hell ("to add insult to
  injury"); works that saved an animal from slaughter laughed at the machine or played it straight, and none laughed at
  the killing [read: cows section 1; inferred: cows section 3]. Hell's comedy sits with its staff and its paperwork, and
  makers cut torture and graphic death [counted: underworld section 1; read: underworld R23, underworld R34].
- **Puns in names, titles and taglines; rules text plain.** A pun in a name is read once and then works as a label; a
  pun in a rule is read every turn (Q-cows-2) [inferred: cows section 5.1, F15].
- **One mouth for the puns.** Undertale gave them to Sans and cut some; Chicken Run's come from a character's real fear
  (Q-cows-10) [read: cows R16, cows R14]. That keeps each line one a person would say [read:
  docs/yard/harness/WORDS.md, section The rules].
- **Past the moo pun.** The railway's cow words (cowcatcher, the mining "cow" that stops a car), cattle as chattel,
  and the plot itself ("insult to injury") are unused by any work read (Q-cows-8) [counted: cows section 5.2, F19].
- **Puns do not travel**, and each is a cost wherever the game is translated [inferred: cows section 5.1, F17].
- **Off limits:** mad cow disease, cattle wagons full of the damned, sacred cows and a real religion's afterlife, "cow"
  or "heifer" as a slur, a cow eating beef, the cow-girl figure, and any real animal, slaughterhouse, company or person
  (Q-cows-4) [read: cows section 7].
- **A cow, strictly, is a she.** 10 of 14 named bovine leads read are female, and the one film that drew bulls with
  udders was mocked for it; the owner said "you're a cow" (Q-cows-1) [counted: cows section 6, F20; read: cows R12].
- **Native lore as a monster source** is the supernatural Western's known fault; a Cow Hell drawn from Christian folk,
  cowboy song and industry needs none of it (Q-underworld-9) [read: underworld R40, underworld R44; judged: underworld
  section 1].

### 4.3 The owner's names, as checked

Caption: each name as the owner gave it, checked on 2026-12-13 against the sources the reader names; a hit is a fact,
and no name is changed or used as a match string [read: rails section 7; read: underworld section 7; read: cows
section 8; read: binds R8; judged: the architect's decisions D7 and D9].

| Name | Checked by | What exists |
|---|---|---|
| The Last Train Out of Hell | rails: Wikipedia search, Wikidata, Open Library, MusicBrainz, Steam | no work; near: "Last Train Outta' Wormtown" and "Last Train Home" on Steam |
| The Hangman Express | rails: the same five, both spellings | no work; near: "Hell Express" (unreleased, Steam) and a Deadlands module, "Murder on the Hellstromme Express" |
| The Company Town | rails: the same five | a common noun; a 2016 novel, a 2016 documentary, a television pilot, a 2010 book, 25 recordings; no game on Steam; the Pullman Company housed its workers in one |
| The Devil Himself | underworld: Steam, Open Library, Wikipedia | no game; six books (1978 to 2024); "The Bastard Son & The Devil Himself" (2022); Cow and Chicken's Red Guy is "the Devil himself"; the phrase is in the 1910 song and a 1660 pamphlet's title |
| Cow Hell | cows: Steam, the itch store, Open Library, MusicBrainz, Wikidata; BoardGameGeek not reached | no work; near: Cowboy Hell (Steam, 2022), No More Cows In Hell (itch), "Coww Helll" (a recording), Cow Hell Swamp in Georgia |
| Double Shift | binds: the four yard games' content | Her Mark's rare skill card (spend limit +2 for the turn, exhaust) |
| Dead Man's Switch | binds: the same | no card; Her Mark has an Act 3 foe named "Dead Man" |
| Coal Shovel, Steam Hammer, Salvage Crew, Runaway Boiler, Dining Car, Coupling Rod | binds: the same | none in the four yard games |
| Heat | genre, order | Cobalt Core's Heat, a status that costs hull at 3 or more at the end of a turn |
| Dining Car | underworld | sits beside "Hell's Kitchen", a celebrity cooking show a pun would echo (Q-underworld-10) |

### 4.4 Every proper name the research proposes

Caption: every name a reader or the join proposes for the game, checked by `python3 yard/tools/research/belongs.py check
--dir docs/yard/last-train/research docs/yard/last-train/research/research.md --section 4.4`; none is final [judged:
the readers' proposals, listed by the integrator].

- **Frames (4.1):** The Stockyard Line; The Final Sale; The Company Line.
- **Look directions (look section 6):** Sodium Violet, the night line; Moonlit Lime, Remington's range; Steam Yellow,
  rain, steam and speed; Blue-Fire Azure, the works at dusk; the Engraved Underworld with one hand-laid rose.
- **Public-domain figures and works the readers offer as free to take:** Apollyon; Mammon and Pandemonium, as Milton
  has them; Mephistopheles; Old Scratch; the Headless Horseman; Death on a pale horse; the Wild Hunt; the kine of Hades
  and Menoetes; Geryon's cattle; the Cattle of Helios; Gugalanna; the Devil's Bridge; the 1910 song of the Devil's
  train to Hell, its matter and not its title (4.5); "The Celestial Railroad"; "The Cowboy's Dream"; "Hell in Texas";
  The General (1926); the Great Locomotive Chase (1862); The Great Train Robbery (1903); the cow that jumped over the
  moon [read: underworld sections 4 and 6; read: rails section 5; read: cows section 6].
- **Cow words the readers mark free:** cowcatcher; heifer; steer; ox; kine; cattle as chattel; Bessie, Daisy and Clara
  as stock cow names, Elsie apart [read: cows section 6].
- **The owner's own words**, never match strings: the lines of `belongs/own.txt` [read: belongs/own.txt].

The names check finds no hit in this section over the 345 rows of `belongs/`; on a scratch copy with a held name planted
in the frames' line it lists that name's row and exits 1 [counted: `python3 yard/tools/research/belongs.py check --dir
docs/yard/last-train/research docs/yard/last-train/research/research.md --section 4.4`, exit 0, at the fixer's round,
2026-12-13]. The check reads only the list's match strings, so each name was also searched for works of its title (4.5)
[read: yard/tools/research/belongs.py, its docstring]. `test_research.py` in this folder runs the check, the planted
copy and the held titles [counted: `python3 -B -m unittest discover -s docs/yard/last-train/research -p
test_research.py`, exit 0].

### 4.5 The proposed names, searched

Caption: each name 4.4 proposes or offers as free, and the near titles the search turned up, searched on 2026-12-13 by
the T1 fixer in five sources through each one's API: English Wikipedia's search for the phrase, Wikidata, Open Library's
title search, MusicBrainz (release groups and recordings of that title) and Steam's store search, one request at a time
(MusicBrainz's release-group search answered 503 for "Hellbound Train" and "Devil's Railroad"; its recording search
answered); "What exists" lists works whose title holds the name [counted: the five searches over 19 names, two of them
frame names not taken; read: underworld R79, underworld R80, underworld R81, underworld R82, underworld R83; judged: the
column "Taken as"].

| Name | What exists | Taken as |
|---|---|---|
| The Stockyard Line | nothing in the five | the first frame's working name |
| The Final Sale | no work of the title; Open Library holds 1891 sale catalogues of Washington relics | as proposed |
| The Company Line | no work of the title; Wikipedia holds the phrase only | as proposed |
| Sodium Violet; Moonlit Lime; Steam Yellow; Blue-Fire Azure; Engraved Underworld | no work of any of the five titles | as proposed |
| The Devil's Railroad | a 2000 AD serial by Peter Milligan and Rufus Dayglo (2023 to 2024); a Longarm novel (1981); the Madeira-Mamoré Railroad's name, for the thousands of workers who died building it | held (underworld-67); the first frame renamed The Stockyard Line |
| Hell-Bound Train; Hellbound Train | the 1910 song; Robert Bloch's "That Hell-Bound Train" (1958) and its 2011 comic; a 1930 film by Eloyce and James Gist; Glenn Ohrlin's book of that title (1973); Savoy Brown's album; 31 recordings of the two spellings | held (underworld-66); the song's matter is free, its title is not offered |
| Downbound Train | Chuck Berry's song of a similar train (1955) and Bruce Springsteen's song (1984) | not offered; near the 1910 song |
| The Celestial Railroad | Hawthorne's story (1843) and its collections; Charles Ives's piano piece of that name | free, as Hawthorne's |
| The Cowboy's Dream | the traditional song, recorded by at least 8 artists; a 2002 book of that title | free, as the song's |
| Hell in Texas | the traditional song, recorded by Sam Hinton; a recording by Night Beats; a 2011 book of that title | free, as the song's |
| The Great Locomotive Chase | the 1862 raid; William Pittenger's book (1889); Disney's film (1956) | free, as the raid's and the 1889 book's, never as Disney's film |
| The Great Train Robbery | the 1903 film; Michael Crichton's novel (1975) and his film of it (1978); a 1941 film; a 2013 television series | free, as the 1903 film's |

## 5. The look

### 5.1 The seven families, measured

Caption: `measure_refs.py counts` on `references/references.json`, references weighed alike; 49 references, 216
pictures, none failed [counted: look section 3].

| Family | References | Led by | Mean L* | Near-black | Chroma | Red + orange |
|---|---|---|---|---|---|---|
| the engine | 6 | orange 3, yellow 1, violet 1, grey 1 | 56 | 11% | 12.5 | 9% |
| the furnace | 8 | orange 7, rose 1 | 30 | 43% | 11.7 | 14% |
| the pit | 7 | orange 6, grey 1 | 44 | 20% | 14.4 | 23% |
| the range | 7 | orange 4, yellow 1, lime 1, grey 1 | 53 | 14% | 15.3 | 13% |
| the weird west | 7 | orange 6, red 1 | 18 | 71% | 8.4 | 7% |
| the line | 7 | orange 6, rose 1 | 40 | 28% | 11.7 | 11% |
| the table | 7 | orange 3, red 2, yellow 1, azure 1 | 29 | 49% | 18.9 | 11% |

- The engine is a daylight subject (19 of its 25 pictures bright); the night and the furnace darken the theme [counted:
  look section 1, item 5; inferred: look section 1].
- Hell in paint is warm but lit: the pit holds the most red plus orange, 23%, at 20% near-black; much of the old
  paintings' orange is brown and tan [counted: look section 1, item 2].
- Doré's Inferno engravings hold no saturated pixel, and Remington's moonlit nocturnes are led by lime with 0% red plus
  orange: Hell without colour and a green Western night are measured precedents [counted: look section 1, item 4].
- The art check's lines from these references: red plus orange 12.8%, chroma 6.0 to 19.1, near-black 34% on average,
  figure-band edges 7.5% to 33.6%; the period's hatching is busy (Doré 72.4%) and belongs outside the figure band
  (Q-look-8) [counted: look section 10; inferred: look section 10].

### 5.2 Five look directions

Caption: look's directions, each its proposal; none is led by orange or near-black, and T6 seats take one each [judged:
look section 6; counted: the figures each names].

| Direction | Hue and light | Carried by | Its references' red + orange and near-black | Watch |
|---|---|---|---|---|
| A. Sodium violet: the night line | violet with rose; a night lit from below, never black | steam locomotives at night, Balatro, The Final Station, blast furnaces at night | 9.3%, 37.4% | sits by delve's violet; keep it toward rose |
| B. Moonlit lime: Remington's range | yellow-green moonlight; the dark a deep green | Remington's nocturnes, the Bessemer garden, Unrailed!, Monster Train | 12.0%, 28.3% | one reference holds lime as a ground; the second colour goes on things |
| C. Steam yellow: rain, steam and speed | lemon yellow haze lit from inside; silhouettes come dark out of it | the Longhorns, Botticelli's map, Bierstadt, Train Valley 2, Turner | 17.3%, 10.5% | yellow drifts to gold, which is orange; keep it lemon |
| D. Blue-fire azure: the works at dusk | azure and cyan dusk; fire burns blue-white | Wildfrost, Hard West 2's moonlit chase, Cobalt Core, Monet | 13.5%, 32.9% | nearest to delve's azure and beast's cyan |
| E. The step further: an engraved underworld with one hand-laid rose | Doré's grey hatching at mid key; only the cow and her train coloured, in rose | Doré, A. J. Russell, the trestles, Blake, Currier & Ives | 1.9%, 10.0% | the busiest edges (38.8%); rose drifts to red and sits by beast's pink |

### 5.3 The drawn train (LN222) and "fully rendered" (LN221)

- Games that draw a vehicle of parts show each part by its own shape: Spiritfarer's buildings, Last Train Home's wagons,
  FTL's rooms; Monster Train draws a cutaway of its floors and never the train's outside in a fight [read: look R51,
  look R36, look R50, look R43].
- Across the narrowest box a train of 6 is about 171 by 57 px a carriage, of 9 about 114 by 38, of 12 about 85 by 28; a
  train across the whole width leaves the foes no ground on its line (Q-look-2, Q-look-5) [inferred: look section 7].
- The finishes measure apart: realistic 3D renders are the greyest and darkest (chroma 9.4, 59% near-black), pixel art
  the most saturated (21.2) [counted: look section 8]. A painted train composed side-on fits the image route; a rendered
  train of parts fits LN222 best as a model a carriage, and has no route unless made of cubes (Q-look-1) [inferred: look
  section 8].

## 6. What binds, what the yard has spent, what the engine carries

### 6.1 The rows that bind last-train

- Last-train has 17 ledger rows, LN209 to LN225: thirteen kept instructions, three loose examples (LN213, LN216, LN217)
  and one kept verdict (LN225); fourteen wait on the harness for checks no stage of this game writes, the fourteen
  `LN*-holder` asks [counted: binds section 1, finding 1].
- The ledger holds 376 rows, 253 of them every game's; 64 Four Dollars rows were made every game's and 70 added since
  beast's account [counted: binds finding 2].
- L75 (no clock) is every game's now, and LN219's track damaged for a later turn meets it [read: binds R4; inferred:
  binds finding 9]. The pool rows LN233 and LN235 to LN238 bind last-train's first pool from the start [read: binds R4,
  binds R3; inferred: binds finding 10].

### 6.2 What the yard has spent

Caption: binds' table of the yard's four games, condensed to what last-train must not repeat [read: binds section 4;
judged: the last column].

| Part | Spent by | What last-train must not repeat |
|---|---|---|
| Hook | Her Mark, the King Below, Everybody Back In, Mothlight | a guilty paper trail; a ruler below who sends things up each night; a breakout the hero undoes; guiding a vehicle home |
| Want | the same | bring someone home; keep a house; cage everyone; the cow wants out of Hell, which none wanted |
| Villain | the King Below's King | a ruler below who wants what was built on him gone |
| Turn | Her Mark; the King Below | a hand card played or committed at the turn's end; a row fired in order with standing pieces |
| Risk | Her Mark, the King Below, Everybody Back In | a drink now paid later; arrivals told a turn ahead; a bet with a later forfeit |
| Growth | the King Below | a row that grows longer, against a train that gains carriages |

### 6.3 What the engine carries

Caption: engine's D8 rows K1 to K14, condensed; every size is inferred [read: engine section 3; inferred: engine R1's
scale].

| Kind | Row | Core | Module | Client |
|---|---|---|---|---|
| K1 play or install | LN214 | none through the end-turn payload; M as a mid-turn action | M | M |
| K2 carriages, a cap that can grow | LN214, LN215 | none | S | M |
| K3 out of the draw, back after the fight | LN218 | none: `toExhausted` and `standing` | none | the piles' counts |
| K4 each carriage fires, locomotive to caboose | LN215 | none at `turnStart` or `turnEnd`; S for a hook after the draw | M (the King Below's Work is 516 lines) | M |
| K5 a count made and spent, such as Heat | LN216 | none | S | the template's counter |
| K6 a carriage that acts on another's act | LN216 | none | S | M |
| K7 acts on the train | LN217 | S for a draw hook or count (Dining Car); M for a target that is a carriage | M | M |
| K8 a carriage a foe hits and destroys | LN219, LN217 | none | S to M | M |
| K9 a foe that boards, runs alongside, harms the track | LN219 | none | M | M |
| K10 a foe that takes the rearmost carriage | LN220 | none for the fight; S for the run | S | M |
| K11 a foe that makes stronger foes | LN220 | none | S | the stage's `waiting` figure |
| K12 the damned, a count across the run | LN213 | none | S | `carried` words |
| K13 the drawn train | LN222 | none | `observe` | M; L if one rendered model whose carriages change |
| K14 the pilot | LN214, LN212 | none | `value` over turns left | none |

- Core needs at most three S changes: a hook after the draw, a draw hook or count, and a verb that takes a deck card in
  a fight; a carriage the player picks is the one M, and a rule that picks it avoids it (Q-house-3) [inferred: engine
  section 3].
- A wide beam beats the default search in 6.5% of delve's searches now, against 37% in beast's account, and in 10.8%
  on beast's pen; an install payload of j cards into k free carriages grows as h!/(h−j)! × C(k, j), and the
  search grows payloads under its beam rather than listing them [counted: engine R27; inferred: engine section 3, K14].
- A run can now be travelled on a map with every stop's kind shown ahead [read: engine R15].

## 7. Copy checks

Caption: one row a nearest work, joined from every reader's copy-check table and the yard's own; "Its defining thing"
and "What this game shares" are read by the reader in the Row cell's file, and "The line that keeps this game its own"
is judged [read: genre section 6; read: order section 9; read: rails section 9; read: underworld section 8; read: cows
section 9; read: look section 9; read: binds section 4; judged: the line].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Monster Train and Monster Train 2 | A train to Hell defended floor by floor, drawn as a cutaway; units placed from cards fight foes that climb to the Pyre; room cards installed on a floor | A train, Hell, cards placed for the fight that act by themselves, out of the draw | The train moves and is the hero's own, drawn whole side-on from outside; one row of carriages acting from locomotive to caboose; foes come from outside; no floors, capacity, ember, Pyre or room cards | genre-9, genre-17, look-4 |
| Slay the Spire's Powers | A card played once a combat that stays and changes the fight | An install is a Power any card can become | Every card has a played and an installed use; installed cards are ordered, seen on the train and hit by foes | genre-7 |
| Slay the Spire, the Defect's orbs | Elemental orbs in a few slots, each acting every turn, the oldest pushed out and evoked; Focus | Pieces that act each turn in slots that can grow | Carriages are cards installed for the fight, fired locomotive to caboose; no elements, no push-out evoke, no Focus | order-1 |
| Star Realms' bases | A card that stays and gives its benefit every turn until destroyed; outposts first | Placed cards that act every turn and that a foe can destroy | Any card can be a carriage; the foes are the run's; no shields on cards, no outposts | genre-19 |
| Cobalt Core | A ship of parts in columns; drones that cards launch fire left to right after the player's turn; Heat of 3 or more costs 1 hull | A vehicle of parts; pieces that act by themselves in order; a count kept hot that hurts at the turn's end | The carriages are the cards themselves; the train does not dodge along a row; Heat and Runaway Boiler are the owner's, with T3's own threshold and price | genre-32, order-27 |
| Dominion's Prince | A card that sets aside another and plays it every turn for the game | A card turned into a piece that acts every turn and leaves the deck | One combat, in a carriage, in an order | genre-29 |
| Balatro | Up to five jokers scored left to right on poker hands, with copy and retrigger jokers | A row read in order; pieces that copy or repeat a neighbour | A train of installed cards in a fight with foes; no poker hands, chips times Mult, blinds or antes | order-2 |
| Super Auto Pets | A team of five that fights with no input, front to back, on Faint and Hurt; Tiger and Parrot | Pieces that act on a neighbour's act, and on loss | A hand played each turn beside the train; no shop of pets, no team fighting by itself | order-6 |
| The Bazaar | Items on a board firing on real-time cooldowns; Haste, Slow, Freeze, Charge, Multicast | Pieces that fire each other | Turns, not cooldowns; one fixed order | order-9 |
| Backpack Battles | Items on a grid of bags, linked by marked cells, paid from stamina | Placement that changes a piece's worth | A line of carriages, not a grid; turns, not seconds | order-12 |
| Last Train Home | A legion's armoured train across Siberia; crew assigned to cars; coal; a hunter that strikes an idle train; real-time missions | A train escaping hostile country; carriages that work; a pursuer who punishes stopping | Carriages hold cards in a turn-based fight; no crew rosters, no real-time squads, no historical war | rails-2 |
| Sunless Skies | A Victorian locomotive captained through a Gothic heaven, top-down; rival locomotives; souls as cargo | A Gothic steam locomotive; rivals; souls aboard | On rails, side-on, large on screen, turn-based; a Western and industrial Hell; the damned as passengers; no Fallen London names | rails-10, look-22 |
| FTL: Faster Than Light | A ship of rooms fleeing a fleet; weapons aimed at rooms; boarders; a three-stage flagship | A vehicle hit part by part; boarders; a pursuer | Carriages in a line, acting in order, named by place; no room power, crew pathing or fleet map | rails-13 |
| Colt Express | Actions programmed into a shared pile and resolved on cars with roofs; a Marshal | A train of cars; Western outlaws | No programmed pile, no roof layer, no Marshal; the player runs the train rather than robbing it | rails-16 |
| Choo-Choo Charles | A spider-train with a face hunting an armed train, from Thomas & Friends horror | A rival train; guns on a train | The Hangman Express takes carriages; no train with a face and legs anywhere | rails-6, look-19 |
| The Final Station | A side-on pixel train under pastel skies; stations to search | A train drawn side-on | Its finish, scale and skies are its own; carriages change with each card | look-20 |
| Darkest Dungeon | Four heroes side-on facing four monsters, inked, torch-lit Gothic | Side-on fights in a Gothic underworld | One cow and her train, not a party in a line; no torch meter; not its black | look-2 |
| Hades | Escape the ruler's underworld run after run, each death back to his House | A hero escaping an underworld, run after run | Forward along a line, not up through chambers to a home; no house between runs, no father, no boons | underworld-1 |
| Cult of the Lamb | A sacrificed animal raised by a chained god, set against four bishops | An animal killed by people, now in the dark realm | She serves nobody and steals from the Devil; no flock, no bishops | underworld-5 |
| Grim Fandango | The Land of the Dead as noir bureaucracy; the Number Nine express | An afterlife with a train and jokes about its management | A Hell, not a waystation; the train is stolen, not earned; no calaca look | underworld-8 |
| Hard West 2 | A posse robs a demon's ghost train; riders beside it by moonlight; poker hands | A demon's train in a supernatural Western; riders beside a train | She has the train from the start; no posse, no robbery, no poker hands; the Devil beside the train is the owner's boss | underworld-33, look-11 |
| Afterparty | Leave Hell by out-drinking Satan; demons off duty | Leaving Hell by beating its ruler | She runs; Cow Hell is a ranch and a works, not a campus | underworld-4 |
| Final Fantasy VI | A talking train of the dead fought at its locomotive | A train that carries the dead | The train is her own machine, built carriage by carriage, never the foe | underworld-28 |
| Spiritfarer | A vessel of the dead that grows by building on its deck, picking up spirits | A vehicle that grows and picks up the dead | Carriages along a line, each one card; the damned ride to escape, not to be sent through a door | underworld-13, look-26 |
| Ghost Riders in the Sky | The Devil's red-eyed, steel-hooved herd across the sky | Cattle damned in a Western Hell | Cow Hell's cattle are on the ground and on the train; no sky stampede | underworld-52 |
| That Hell-Bound Train (Robert Bloch, 1958) | A hobo's deal with the conductor of a black train bound for Hell: the power to stop time, paid with a ride when he dies | A train bound for Hell with the damned aboard, and the 1910 song's title | She is already dead and drives the train out; no conductor's bargain, no stopped time; the train's name is the game's own | underworld-66 |
| The Devil's Railroad (2000 AD, 2023 to 2024) | Peter Milligan and Rufus Dayglo's serial; also a 1981 Longarm novel's title and the Madeira-Mamoré Railroad's name, for its thousands of dead | The name the first frame had at the join | The first frame is The Stockyard Line; the Devil's line is described, never given that name | underworld-67 |
| Diablo II's secret cow level | Upright, halberd-armed Hell Bovines and their Cow King | Cows in Hell | The damned cattle are picked up, not farmed; no upright armed cows, no Cow King, no "Moophisto" | cows-10 |
| Home on the Range | Three dairy cows hunt a rustler's bounty and ride a steam train | Cows, the Western, a train | One dead cow fleeing Hell; no rustler, bounty or yodel | cows-6 |
| Chicken Run | A prison-camp escape from a farm's pie machine | An animal escaping the industry that kills it | The slaughter is behind her; the escape is from the afterlife | cows-28 |
| Ferdinand (2017) | Bulls flee a chop house and board a train | Bovines, slaughter, a train | The Devil's train, stolen and driven through Cow Hell; no bullring | cows-36 |
| Cow and Chicken | A cow and her brother tricked by the Devil in disguise | A cow and the Devil | The Devil chases a train thief across Hell; no siblings, no disguises | cows-4 |
| Abattoir: Cow Escape and Slaughterhouse | A bovine fights its way out of a slaughterhouse | A cow, a slaughterhouse | She died there; no fight inside it | cows-20 |
| The King Below | A row of blocks fired left to right by one Work; built things stand; Swing Through | Ordered pieces that fire by themselves; a piece acting on its neighbour; foes hitting standing pieces | Every card played or installed; carriages stay for the fight and the row is never laid again; foes act on the train | house-18 |
| Her Mark | A card played for energy, or spent at the turn's end for its symbols | A second use of every card in hand | The second use builds a machine that stays and fires | house-9 |
| Everybody Back In | The pen: Fright, the press at the turn's end, a shut door that cages | A turn's end where what was built acts | Foes are fought, not caged; the train acts every turn by itself | house-29 |
| Mothlight | The wick; a ferry guided home | A journey home with a vehicle at its heart | She rides and drives the train she stole, and the train is her deck | house-37 |

## 8. Questions for later stages

Caption: every reader's questions, 91 in all, each under the first stage it names; a question asked of several stages is
listed once [counted: the ids in this section and in the readers, by the grep below].

```
grep -oh 'Q-[a-z]*-[0-9]*' docs/yard/last-train/research/research.md | sort -u
grep -oh 'Q-[a-z]*-[0-9]*' docs/yard/last-train/research/{genre,order,growth,rails,underworld,cows,look,engine-costs,what-binds}.md | sort -u
```

### 8.1 T2: the story, the cast, the words and the run

Caption: the 33 questions whose first stage is T2, grouped by the first row each names; each is cut to its question, and the reader that holds it in full is named after it [inferred: from each reader's questions section, by the ids].

- LN210: **Q-cows-1** (LN210; T2): Is the hero a she, as "cow" strictly says, and does her name carry a pun? (cows)
- LN210: **Q-cows-3** (LN210; T2, T6): Is the slaughterhouse ever on screen, or only what the hero remembers? (cows)
- LN210: **Q-cows-4** (LN210, LN211; T2): Which jokes are off limits: mad cow disease, cattle wagons full of the damned, sacred cows, "cow" as a slur, a cow eating beef, a cow-girl figure? (cows)
- LN210: **Q-cows-5** (LN210, LN213; T2): Who are the damned she picks up: cattle only, or every soul in Cow Hell? (cows)
- LN210: **Q-house-8** (LN210, B5.16-own-turn; T2): What does the cow want that no earlier hero wanted, and is it more than "out"? (binds)
- LN210: **Q-underworld-1** (LN210, LN220; T2): Who runs Cow Hell: the Devil as its king, or the Devil as the owner of a railroad and a works inside it? (underworld)
- LN210: **Q-underworld-2** (LN210; T2): Why is a cow in Hell at all: is every slaughtered animal sent there, or was she damned by a cheat, as the Devil's Bridge animal is? (underworld)
- LN210: **Q-underworld-6** (LN210; T2): How does the game show that the cow died in a slaughterhouse: off screen, told once, or never? (underworld)
- LN210: **Q-underworld-8** (LN210, LN211; T2, A3): Does the line out pass through named regions of Cow Hell, one an act, as Dante's circles, Inanna's gates and Grim Fandango's four years do? (underworld)
- LN210: **Q-underworld-11** (LN210; T2): Does death in a run move the story, as in Hades, or does each run start the escape fresh with the same Devil? (underworld)
- LN211: **Q-cows-2** (LN211; T2, T4, A3): Which names carry the puns (cards, carriages, foes, places), with rules text plain, and what share of names carries one? (cows)
- LN211: **Q-cows-6** (LN211, LN220; T2): Do the bosses' names take the cow plot, as BRIEF 5.37 allows, and does any echo a marked pun ("Moophisto")? (cows)
- LN211: **Q-cows-8** (LN211; T2, T4): Which pun forms beyond the moo pun does the game use? (cows)
- LN211: **Q-cows-10** (LN211; T2): Who in the story makes the puns, so that each one is something that character would say? (cows)
- LN211: **Q-house-12** (LN211; T2, A3): Which cattle words the yard has spent as names (Drive Home, Raise the Fold, Long Meadow, Head Count, Room for One More, Everybody Back In, Her Mark) does last-train take again, and why? (binds)
- LN213: **Q-house-13** (LN213; T2): How does a train that does not stop meet the map's rests and shops? (binds)
- LN213: **Q-rails-8** (LN213; T2, T3): What does picking up the damned give a run: a passenger who works in a carriage, as in Last Train Home and The Final Station, or a count with no place on the train? (rails)
- LN213: **Q-underworld-7** (LN213; T2, T3): Who are the damned the train picks up, and what does each want? (underworld)
- LN214: **Q-genre-6** (LN214, LN222, LN219; T2, T6): What do the kind's screens need beside a train: an intent that names a carriage or a stretch of track, an inspect view that shows both uses and their upgrades, and the train as the pile of installed cards? (genre)
- LN216: **Q-order-12** (LN216, LN217; T2, T3): How far is the owner's Heat from Cobalt Core's Heat, which costs hull at 3 or more at end of turn? (order)
- LN220: **Q-house-6** (LN220; T2, T3): Does the rival train take the rearmost carriage for the fight or for the run, and does the card come back? (engine)
- LN220: **Q-house-9** (LN220, B5.14-villain; T2): What does the Devil want with his train, and how does he differ from the King Below's ruler who sends his things up each night? (binds)
- LN220: **Q-rails-9** (LN220; T2, T3): Where does the Devil act from while he rides alongside: outside the line of carriages, able to reach any of them, as war parties and riders beside a train do? (rails)
- LN220: **Q-underworld-3** (LN220, LN213; T2): What does the Devil want with his train back: his property, his only line out of Cow Hell, or the damned aboard it? (underworld)
- LN220: **Q-underworld-4** (LN220, LN212; T2, T3): Is the Devil beaten by force, or out-raced and out-played inside the fight? (underworld)
- LN220: **Q-underworld-5** (LN220; T2, T6): How does the rider beside the train behave: does he match the train's pace in silence like Irving's Horseman, speak like the bargaining Devils of folk, or both, and what does he do when the train slows? (underworld)
- B5.25-kind: **Q-genre-7** (B5.25-kind, LN213; T2): How does the run keep the kind's chosen route on a railway? (genre)
- B5.25-kind: **Q-genre-8** (B5.25-kind, LN214, LN215; T2, T3, T6): What keeps last-train from reading as Monster Train? (genre)
- B5.25-kind: **Q-rails-10** (B5.25-kind; T2, T3, T6): Which of the train game's verbs does the run show: carriages that change, people aboard, stops, and a reason to keep moving, each in at least three of seven train games? (rails)
- B5.25-kind: **Q-underworld-9** (B5.25-kind; T2, T6): Which supernatural Western staples does the game take (the brand, the round-up, the posse, the black horse, the crossroads), and which does it leave (Native spirits as monsters; poker hands as power, already Deadlands' and Hard West 2's)? (underworld)
- B5.26-send-up: **Q-cows-9** (B5.26-send-up; T2, T6): How does the game draw a cheerful dairy mascot of its own without a red laughing cow, a lilac cow or a sign-holding Holstein? (cows)
- B5.26-send-up: **Q-rails-11** (B5.26-send-up; T2, T6): How is the locomotive drawn so it reads as no other work's: no face on the smokebox (Thomas & Friends), no spider legs (Choo-Choo Charles)? (rails)
- B5.26-send-up: **Q-underworld-10** (B5.26-send-up, LN211; T2, A3): Which Hell titles may a pun echo, and which are off limits, given that "Hell's Kitchen" is a celebrity cooking show and the dining car is an owner's card? (underworld)

### 8.2 T3: the mechanic, the foes and the balance

Caption: the 45 questions whose first stage is T3, grouped by the first row each names; each is cut to its question, and the reader that holds it in full is named after it [inferred: from each reader's questions section, by the ids].

- LN76: **Q-growth-1** (LN76, LN218; T3): When installing takes a card out of the draw in every fight, what keeps a large deck worth building over a thin one? (growth)
- LN76: **Q-growth-2** (LN76, LN214; T3, T4): Is a starter card worth installing? (growth)
- LN76: **Q-growth-3** (LN76, LN214; T3, T4): What must a card taken beat as played (the starter card it dilutes) and as installed (a free carriage, or the turns it takes to pay back)? (growth)
- LN76: **Q-growth-4** (LN76, LN214, LN218; T3): How do the deck's size between fights and the carriages inside one price each other? (growth)
- LN76: **Q-growth-8** (LN76, LN218; T3): What does a combat look like once the draw is nearly empty after many installs? (growth)
- LN76: **Q-growth-9** (LN76, LN218; T3, T4): Does a take-out still earn its price when installing thins every fight? (growth)
- LN212: **Q-genre-2** (LN212, LN214, LN215; T3): What does installing cost: energy, the carriage, the card's place in the draw, the turn it is installed, or several? (genre)
- LN212: **Q-genre-3** (LN212, LN215; T3, A3): How is a carriage that acts every turn priced against one that waits on an event or changes a number? (genre)
- LN212: **Q-growth-6** (LN212, LN215; T3, T4): What does a card that acts every turn for the rest of the combat cost against a one-shot? (growth)
- LN212: **Q-growth-7** (LN212, LN223, LN219; T3, A3): Should some foe tax a train with many carriages, as The Awakened One taxes Powers, and how hard? (growth)
- LN212: **Q-house-4** (LN212, LN223; T3, A2): How does the module's `value` price a carriage that will fire on every turn left, so the pilot installs as a person would? (engine)
- LN212: **Q-house-5** (LN212, LN223, LN224; T3, A3): What makes a train that clears the growth line arranged rather than self-starting, since a train that fills grows its damage a turn by itself (section 5)? (engine)
- LN213: **Q-rails-6** (LN213, LN224; T3): Does the train pay for standing still, as Last Train Home's Red Army strikes an idle train and FTL's fleet takes the beacons behind? (rails)
- LN214: **Q-genre-1** (LN214, LN212; T3): What must a card be worth as played and as installed so that both uses stay live for most cards? (genre)
- LN214: **Q-growth-10** (LN214, LN224; T3): Since LN214 keeps an installed card for the rest of the combat, what is the player's way out of an install that turns bad? (growth)
- LN214: **Q-house-2** (LN214, LN218; T3): Is an install named in the end-turn payload, or is it an action taken mid-turn? (engine)
- LN214: **Q-house-10** (LN214, LN215, B5.16-own-turn; T3): In one sentence, how does the train's turn differ from the King Below's course and from Her Mark's spend? (binds)
- LN214: **Q-order-13** (LN214, LN215; T3): How do carriages grow within a fight: a fixed count, more by cards, more by turns? (order)
- LN215: **Q-genre-11** (LN215; T3): At which point of the turn do the carriages act? (genre)
- LN215: **Q-house-1** (LN215, LN216; T3): At which point of the turn does the train fire, and how does each of LN216's three cards work at that point? (engine)
- LN215: **Q-order-1** (LN215; T3): Is the order fixed by where a card is installed, and may the player change it, at what price? (order)
- LN215: **Q-order-2** (LN215, LN224; T3): When in the turn do the carriages fire: before the hand, after it, or both? (order)
- LN216: **Q-genre-9** (LN216, LN217; T3): The owner's Runaway Boiler (damage for every 5 Heat left at the end of a turn) has the shape of Cobalt Core's Heat (1 hull at 3 or more at the end of a turn). With the owner's words kept, what makes the boiler's overload last-train's own? (genre)
- LN216: **Q-order-6** (LN216; T3, A3): How many carriages should the shortest working chain take? (order)
- LN217: **Q-house-3** (LN217; T3, T4): When a card acts on a carriage, does the player pick it, or does a rule? (engine)
- LN217: **Q-order-3** (LN217; T3, A3): What does a swap that also fires both carriages cost? (order)
- LN217: **Q-order-4** (LN217; T3, A3): How is act-again limited so that two of it do not multiply? (order)
- LN217: **Q-order-5** (LN217, LN219; T3): What counts as a loss for an act-on-loss carriage: the carriage destroyed, a carriage stolen, or hit points lost? (order)
- LN218: **Q-genre-12** (LN218, LN214; T3, T4): What does a full hand cost once the deck is thin? (genre)
- LN218: **Q-growth-5** (LN218, LN219; T3): When a foe destroys a carriage, where does its card go: to the discard, as a Star Realms base or a Hero Realms champion does, or out for the fight, as a Monster Train unit does unless Endless or Reform returns it? (growth)
- LN218: **Q-growth-12** (LN218; T3): Does any carriage pay for itself by adding a dead card to the draw, as a Trains rail adds Waste, or is thinning always the install's side effect? (growth)
- LN219: **Q-genre-4** (LN219, LN217, LN218; T3): When a foe destroys a carriage, where does its card go: to the discard pile to come round again (Star Realms, Hero Realms), out for the fight (Monster Train's consume pile), or back next fight only? (genre)
- LN219: **Q-genre-5** (LN219, LN212; T3): Which foes are built against a full train? (genre)
- LN219: **Q-house-11** (LN219, L75; T3): Does damage to the track ahead land on a known later turn as given, or stand as a state, and which is the default's variant? (binds)
- LN219: **Q-rails-1** (LN219; T3): How does a foe show which carriage it will hit before it hits? (rails)
- LN219: **Q-rails-7** (LN219; T3): Does a boarded carriage stop working, as FTL's boarders sabotage the room they hold, and what removes a boarder? (rails)
- LN220: **Q-rails-2** (LN220; T3): What does losing the rearmost carriage cost, and does a taken carriage come back? (rails)
- LN220: **Q-rails-3** (LN220; T3): Does the Hangman Express drop things in the way as well as take, as The General's raiders drop their trailing car and ties on the track? (rails)
- LN220: **Q-rails-5** (LN220; T3): What do the Company Town's growing foes ask of a train that acts by itself: more foes each turn, as the Collector's summons and Into the Breach's emerging Vek, or a boss that sheds parts and returns with new ones, as FTL's Flagship? (rails)
- LN223: **Q-genre-10** (LN223, LN212; T3, A3): How rare is a train that plays the fight for the player, and how is it reached? (genre)
- LN223: **Q-order-8** (LN223, LN212; T3, A3): How does a train that nearly plays itself stay rare and hard to reach but reachable? (order)
- LN223: **Q-order-9** (LN223, LN219, LN220; T3): Which foes answer a train that plays itself, without making the player's own plays feel punished? (order)
- LN224: **Q-order-10** (LN224; T3): What does the hand decide in a turn once the train runs? (order)
- LN224: **Q-order-11** (LN224, LN217; T3, T6): What should overloading the train risk, and how is the risk shown before it lands? (order)
- LN224: **Q-rails-4** (LN224, LN219; T3): How does the way ahead change, within a fight and from fight to fight? (rails)

### 8.3 T4: the plan and the first cards

Caption: the one question whose first stage is T4, grouped by the first row each names; each is cut to its question, and the reader that holds it in full is named after it [inferred: from each reader's questions section, by the ids].

- LN76: **Q-growth-11** (LN76, LN218, LN177; T4): Should the share of cards worth installing rise with rarity? (growth)

### 8.4 T6: the look and the drawn train

Caption: the 11 questions whose first stage is T6, grouped by the first row each names; each is cut to its question, and the reader that holds it in full is named after it [inferred: from each reader's questions section, by the ids].

- LN210: **Q-cows-7** (LN210, LN221; T6): Is the hero drawn on four legs at the throttle, or upright? (cows)
- LN210: **Q-look-6** (LN210; T6): How is the cow drawn so that she reads as the hero, not as cattle? (look)
- LN219: **Q-look-5** (LN219, LN220; T6, T3): Where do foes stand beside a side-on train: ahead on the track, alongside, on the roof, behind, and does the figure band hold the train and the foes at once? (look)
- LN221: **Q-look-1** (LN221, LN209; T6): Is the train painted or rendered from models, and which finish do the grounds take beside it? (look)
- LN221: **Q-look-3** (LN221, L58; T6): Which ground keeps fire, sparks and Hell under the 12.8% red-plus-orange line: a lit sky, a coloured night or paper? (look)
- LN221: **Q-look-4** (LN221; T6): Does a treatment as vibrant as the owner asked fit the references' chroma band of 6.0 to 19.1, or must the references gain the colour it uses? (look)
- LN221: **Q-look-8** (LN221; T6): How does a Doré-like Gothic underworld stay clear of busy screens? (look)
- LN222: **Q-house-7** (LN222; T6, T7): Is a carriage a stage figure drawn from its card's own picture, a zone of the fight's table, or both? (engine)
- LN222: **Q-look-2** (LN222; T6): How does an installed card change its carriage at about 114 by 38 px: by outline, by one colour, by an emblem? (look)
- LN222: **Q-order-14** (LN222, LN224; T6): How does the drawn train show which carriage fires next, and what it fed? (order)
- B5.25-kind: **Q-look-7** (B5.25-kind; T6): How does the screen still read as a deckbuilder's fight, hand below, foes with intents, when the train takes the figure band? (look)

### 8.5 A3: the pool

Caption: the one question whose first stage is A3, grouped by the first row each names; each is cut to its question, and the reader that holds it in full is named after it [inferred: from each reader's questions section, by the ids].

- LN216: **Q-order-7** (LN216, LN177; A3): What share of the pool should read another carriage's act or place? (order)

## 9. Where readers disagree, and the forks

### 9.1 One question, asked by several readers

- **Where a destroyed or taken carriage's card goes:** Q-genre-4, Q-growth-5, Q-rails-2 and Q-house-6 [inferred: the
  four questions].
- **When the train fires in the turn:** Q-genre-11, Q-order-2 and Q-house-1; Slay the Spire's every-turn Powers mostly
  act at the turn's start, the Defect's orbs at its end, Cobalt Core's drones after the player's turn, and the engine
  breaks a different LN216 card at each point [counted: genre section 3.1; read: order R1, genre R33; inferred: engine
  section 1, finding 4].
- **Heat against Cobalt Core's Heat:** Q-genre-9 and Q-order-12 [inferred: the two questions].
- **What a carriage costs against a one-shot:** Q-genre-2, Q-genre-3 and Q-growth-6 [inferred: the three questions].
- **The self-playing train, rare but reachable:** Q-genre-10, Q-order-8, Q-house-5, and the foes that answer it,
  Q-genre-5, Q-order-9, Q-growth-7 [inferred: the six questions].
- **Who the damned are:** Q-rails-8, Q-underworld-7 and Q-cows-5 [inferred: the three questions].
- **What the Devil wants:** Q-underworld-3 and Q-house-9 [inferred: the two questions].
- **The slaughterhouse on screen:** Q-underworld-6 and Q-cows-3 [inferred: the two questions].
- **The stops of a train that does not stop:** Q-genre-7, Q-rails-6 and Q-house-13 [inferred: the three questions].

### 9.2 Where readers lean differently

- **How plain the death is.** `underworld` keeps the slaughterhouse death plain and played straight and never shown;
  `cows` puts the joke on Cow Hell's unfairness, "insult to injury", and leaves whether it is shown open [read:
  underworld section 1; read: cows section 10]. Both bar a joke at the killing itself; T2 settles whether the death is
  shown at all [judged].
- **Who runs Cow Hell.** `underworld` offers a king or a firm, `rails` a railroad company, `cows` a dairy company's town
  with mascots of its own [read: underworld section 10; read: rails section 10; read: cows section 10]. The frames in
  4.1 keep all three open [judged].
- **The nearest work.** `genre` and `look` name Monster Train, `order` the Defect and Cobalt Core, `binds` the King
  Below's course; each is nearest on a different axis (the fiction, the firing, the yard's own turn), and section 7
  holds all of them [judged: the readers' copy checks].
- **Cow and Chicken's Red Guy** is a row of `underworld` (underworld-65), though the contract gives Cow and Chicken to
  `cows`: one match string has one owner, so it stays where it was found [read: belongs/underworld.json; judged].
- **Moo Moo Farm** is held by the Mario Kart 64 row (cows-15), though it is also the official name of Diablo II's cow
  level, which cows-11 notes [read: belongs/cows.json].

### 9.3 Forks

Caption: each fork's options, and what settles it [judged: from the readers' forks and questions named].

| Fork | Options | What settles it |
|---|---|---|
| When the train fires | turn's end (seen by the leaf, draws discarded); turn's start (energy reset, unseen); after the draw (a core hook) | T3's worked turn with LN216's three cards (engine section 7) |
| How a card is installed | named in the end-turn payload; an action mid-turn | T3's draft; K1's size; the copy check against Her Mark's spend |
| Where an install goes, and who picks a carriage | the rearmost free carriage; any free one the player picks; a rule | Double Shift and Coupling Rod, which read neighbours; K7; K14's counts |
| The order | fixed by where a card is installed; moved freely, as every reference does; moved at a price | T3 (Q-order-1) |
| What the rival train takes | the card for the fight; for the run; given back if beaten in time | T2's story and T3's rule (K10) |
| The track ahead | damage on a known later turn, as given; damage shown as a standing state, L75's variant | both built; the owner at stop 1 (binds section 5) |
| Stops on a line that does not stop | the map's stops as any game has them; services on board; fewer stops | T2's world and the map's rule that every stop shows ahead |
| What the Devil wants | his train; the cow; the damned aboard | T2's villain graph |
| The hero | a she, as "cow" strictly says; named with or without a pun | T2 (Q-cows-1) |
| The train's finish | painted to a finish; rendered from models (no route unless cubes) | T6, and the harness on ask `T1-rendered-route` |
| Vibrancy | inside these references' chroma band; past it, with T6's own references file | T6 (Q-look-4) |

## 10. What the readers could not reach

Caption: each reader's "Not reached", joined; the route tried is in the reader's own section [read: the readers' Not
reached sections].

- **Makers' reasons not found:** why a Power is played once per combat or how exhaust was priced (Mega Crit); Monster
  Train's floor capacity and consume pile (Shiny Shoe; its GDC postmortem is behind a login); the slot caps of Slay the
  Spire, Balatro, Super Auto Pets and Hearthstone Battlegrounds; Hero Realms' champions, Ascension's constructs, Cobalt
  Core's drones, Wildfrost's Clunkers and Monster Train 2's rooms; Waste in Trains; why Gary Larson drew cows.
- **Figures no source counts:** how often players take a card's second use; how many cards leave the draw in one Slay
  the Spire fight; rarity of Super Auto Pets, The Bazaar and Hearthstone Battlegrounds builds; Monster Train's base floor
  capacity.
- **Sites that refused:** Steam's review API redirected every call to the store's front page (the Community pages and
  discussion search answered instead); BoardGameGeek refused its page, its XML API (a token is now required) and, for
  "Cow Hell", the browser at its bot check; the shared wiki host of the Slay the Spire, Cobalt Core and Monster Train 2
  wikis answered 403 (Fandom, Miraheze and the Wayback Machine answered); the DominionStrategy Wiki's bot check (its 2024
  copies were read); Wikipedia's API and Commons rate-limited under the stage's load (the page route and batched
  requests answered).
- **Left out:** a Zachtronics game (Factorio stands in); a reference set for driving wheels and connecting rods;
  Mothlight's story and look (no bible on its branch); an install payload to probe (none exists yet).

## Belongs to one work

Printed by `python3 yard/tools/research/belongs.py table --dir docs/yard/last-train/research`: every row of
`belongs/*.json`, grouped by owner, then by kind. Before a stage ships a name, it runs `python3
yard/tools/research/belongs.py check --dir docs/yard/last-train/research FILE...` on it.

| Owner | Kind | Name | Checked by | Instead | Why | Id |
|---|---|---|---|---|---|---|
| a board game (Aeon's End) | name | Aeon's End, its breach mages and Gravehold | `aeon's end`, `breach mage`, `gravehold` | nothing | Its title, heroes and city [read: genre R26, R28]. | genre-25 |
| a board game (Aeon's End) | mechanic | Spells prepped to breaches and cast the next turn; a deck never shuffled | a copy check | carriages that act each turn; the draw shuffles as the kind's does | Its turn [read: genre R26, R28]. | genre-26 |
| a board game (Arkham Horror: The Card Game) | name | Arkham Horror: The Card Game | `arkham horror` | nothing | The game read [read: docs/yard/research/dual-use-systems.md, F1]. | genre-50 |
| a board game (Ascension: Deckbuilding Game) | name | Ascension: Chronicle of the Godslayer | `chronicle of the godslayer` | nothing | Its first title [read: genre R25]. | genre-23 |
| a board game (Ascension: Deckbuilding Game) | mechanic | Constructs that stay in play and give their effect every turn until a card removes them | a copy check | an install that lasts one combat, in a carriage | Its card types [read: genre R24, R25]. | genre-24 |
| a board game (Colt Express) | name | Colt Express, Ludonaute's 2014 train-robbery board game | `colt express` | nothing | The game's title, an 'Express' title in the Western mode a boss name could echo. [read: docs/yard/last-train/research/rails.md R14] | rails-15 |
| a board game (Colt Express) | mechanic | Bandits programme actions into a shared pile, then resolve them in order on a train of cars with roofs, with a Marshal who moves | a copy check | the player runs the train; no programmed action pile, no roof-and-inside layers, no Marshal | Colt Express's defining rule as Wikipedia states it. [read: docs/yard/last-train/research/rails.md R14] | rails-16 |
| a board game (Deadlands) | name | Deadlands, and its wargame The Great Rail Wars | `deadlands`, `great rail wars` | nothing | the role-playing game's title and its rail wargame [read R48] | underworld-41 |
| a board game (Deadlands) | creature | the Reckoners, spirits that feed on fear | `reckoners` | nothing | Deadlands' powers behind its Weird West [read R48] | underworld-43 |
| a board game (Deadlands) | mechanic | Hucksters cast hexes by drawing poker hands, gambling with a spirit; fear in a place changes the land | a copy check | no poker hands as the source of power | Deadlands' card magic and fear levels [read R48] | underworld-42 |
| a board game (Dominion) | name | Dominion, the deck-building card game | eye: the title Dominion on a card game of kingdom cards bought from a supply | nothing | The game read [read: genre R29]; a common word, checked by eye [judged]. | genre-27 |
| a board game (Dominion) | mechanic | Duration cards that stay in play until their last turn of effect; Hireling and Champion for the rest of the game | a copy check | an install that lasts one combat | Seaside's theme and Adventures' cards [read: genre R29, R30, R31]. | genre-28 |
| a board game (Dominion) | mechanic | Prince: set aside a cheap Action and play it at the start of every turn for the rest of the game | a copy check | a card installed in a carriage for one combat, in order | The promo card [read: genre R32]. | genre-29 |
| a board game (Dominion) | mechanic | Put this card and a card from your hand onto your Island mat, out of the deck until the game ends, where both still score | a copy check | an installed card leaving the draw by the owner's rule (LN218), never a card set aside on a mat with a second card for points | One Seaside card's defining set-aside [read R10]. | growth-6 |
| a board game (Dune: Imperium) | name | Dune: Imperium | `dune imperium` | nothing | The game read [read: genre R44]. | genre-43 |
| a board game (Flesh and Blood) | name | Flesh and Blood, the trading card game | eye: the title Flesh and Blood on a fantasy trading card game | nothing; the plain phrase is free | The game read [read: docs/yard/research/dual-use-systems.md, F5]; a common phrase, checked by eye [judged]. | genre-44 |
| a board game (Flesh and Blood) | mechanic | Pitch: a card pitched for resources or played for its effect, pitch and power traded in each cycle | a copy check | play or install | Its rules [read: docs/yard/research/dual-use-systems.md, F5]. | genre-45 |
| a board game (Gloomhaven) | name | Gloomhaven | `gloomhaven` | nothing | The game read [read: docs/yard/research/dual-use-systems.md, F6]. | genre-48 |
| a board game (Hero Realms) | name | Hero Realms and its Fire Gems | `hero realms`, `fire gem` | nothing | Its title and a card it names [read: genre R23]. | genre-21 |
| a board game (Hero Realms) | mechanic | Champions that stay until stunned, expended once a turn; guards that must be stunned first | a copy check | a carriage acts by itself, not by a player's expend | Its rules [read: genre R23]. | genre-22 |
| a board game (Imperial Settlers) | name | Imperial Settlers | `imperial settlers` | nothing | The game read [read: genre R42]. | genre-37 |
| a board game (Imperial Settlers) | mechanic | A card built as a location that works every round, made a Deal, or razed for goods | a copy check | play or install for one combat | Its rules [read: genre R42]. | genre-38 |
| a board game (Lost Ruins of Arnak) | name | Lost Ruins of Arnak | `lost ruins of arnak`, `arnak` | nothing | The game read [read: docs/yard/research/dual-use-systems.md, F5]. | genre-46 |
| a board game (Mage Knight) | name | Mage Knight | `mage knight` | nothing | The game read [read: docs/yard/research/dual-use-systems.md, F5]. | genre-47 |
| a board game (Marvel Champions) | name | Marvel Champions | `marvel champions` | nothing | The game read [read: docs/yard/research/dual-use-systems.md, F2]. | genre-49 |
| a board game (Race for the Galaxy) | name | Race for the Galaxy | `race for the galaxy` | nothing | The game read [read: genre R40]. | genre-39 |
| a board game (San Juan) | name | San Juan, the card game | eye: the title San Juan on a card game of buildings paid for with cards | nothing | The game read [read: genre R41]; a city's name, checked by eye [judged]. | genre-40 |
| a board game (Star Realms) | name | Star Realms and its factions: the Trade Federation, the Blobs, the Star Empire, the Machine Cult | `star realms`, `trade federation`, `machine cult`, `star empire` | last-train's own factions | Its title and factions [read: genre R22]. | genre-18 |
| a board game (Star Realms) | name | Authority as the life total; Scouts and Vipers as the starting deck | eye: a life total named Authority; a starting deck of ships called Scout and Viper | last-train's own words for health and its starting cards | Its rules [read: genre R20]; common words, checked by eye [judged]. | genre-20 |
| a board game (Star Realms) | mechanic | Bases that stay in play and give their benefits every turn until destroyed; outposts that must be destroyed first | a copy check | a carriage chosen from any card at install, hit by the run's foes | Its second card type [read: genre R20, R22]. | genre-19 |
| a board game (Star Realms) | mechanic | Outposts that must be destroyed before the player or other bases can be attacked; destroyed bases go to the discard pile | a copy check | a carriage rule of the game's own if a foe must break one carriage first | Star Realms' defining base rule. [read: docs/yard/last-train/research/rails.md R31] | rails-48 |
| a board game (Ticket to Ride) | name | Ticket to Ride, Alan R. Moon's route-building board game | `ticket to ride` | nothing | The world's best-selling train game by its article; the title is also a 1965 Beatles song's, which this row covers too. [read: docs/yard/last-train/research/rails.md R51] | rails-19 |
| a board game (Trains) | name | Trains, Hisashi Hayashi's deckbuilding board game of railways in Tokyo and Osaka | eye: the title Trains used as this game's name, a mode's or a set's, above all for a deckbuilder about building a railway | a title of the game's own | The work's title; 'trains' is an ordinary word in a train game's text, so the row is checked by eye [read R17; judged]. | growth-1 |
| a board game (Trains) | name | Trains' starter cards Lay Rails and Station Expansion | `lay rails`, `station expansion` | starter cards named in the cow's own words | Two of the three card names in every Trains starting deck, beside seven Normal Trains [read R17]. | growth-2 |
| a board game (Trains) | mechanic | Laying a rail or building a station puts a Waste card in the deck; a player who passes a whole turn returns every Waste in hand | a copy check | a price set by the train's own rules, never a junk card gained for each piece built and shed by passing a turn | Trains' defining cost: the railway that scores fills the deck with Waste, and passing is the way to shed it [read R17]. | growth-3 |
| a board game (Twilight Struggle) | name | Twilight Struggle | `twilight struggle` | nothing | The game read [read: genre R43]. | genre-41 |
| a board game (Twilight Struggle) | mechanic | Each card played for its event or its operations points; an opponent's event fires anyway | a copy check | play or install | Its rules [read: genre R43]. | genre-42 |
| a book (Animal Farm, George Orwell) | name | Animal Farm and Animalism | `animal farm`, `animalism`, `four legs good` | nothing | [read: cows R53] the title and its creed | cows-33 |
| a book (Charlie the Choo-Choo, Stephen King) | name | Charlie the Choo-Choo, Stephen King's 2016 book as Beryl Evans, from The Dark Tower | `charlie the choo-choo` | nothing | The book's title, a creepy children's train. [read: docs/yard/last-train/research/rails.md R62, R6] | rails-43 |
| a book (Charlotte's Web, E. B. White) | name | Charlotte's Web and Some Pig | `charlotte s web`, `some pig` | nothing | [read: cows R52] the title and the web's first words | cows-31 |
| a book (Discworld, Terry Pratchett) | name | Discworld and Ankh-Morpork | `discworld`, `ankh morpork` | nothing | [read: cows R81] the series and its city | cows-54 |
| a book (Galaxy Express 999, Leiji Matsumoto) | name | Galaxy Express 999, Leiji Matsumoto's manga of a space train | `galaxy express 999`, `galaxy express` | nothing | The manga's title and its train's name. [read: docs/yard/last-train/research/rails.md R49] | rails-41 |
| a book (Ghost Rider, Marvel Comics) | name | Ghost Rider | `ghost rider` | a rider of the game's own, never with this name | the comic's title and hero [read R51] | underworld-47 |
| a book (Ghost Rider, Marvel Comics) | character | Johnny Blaze, the Spirit of Vengeance | `johnny blaze`, `spirit of vengeance` | nothing | the comic's rider and his title [read R51] | underworld-49 |
| a book (Ghost Rider, Marvel Comics) | character | the Phantom Rider, the Western character first called Ghost Rider | `phantom rider` | nothing | Marvel's renamed Western rider [read R51] | underworld-50 |
| a book (Ghost Rider, Marvel Comics) | look | a rider whose head is a flaming skull, on a vehicle wreathed in hellfire, after selling his soul | eye: a flaming skull for a head, a spiked leather jacket and chains, a motorcycle of hellfire | the Devil riding beside the train as the game draws him, with no flaming skull | the character's look [read R51] | underworld-48 |
| a book (Harry Potter, J. K. Rowling) | name | The Hogwarts Express and Platform 9¾, Harry Potter's school train | `hogwarts express`, `platform 9¾`, `platform nine and three quarters` | nothing | The series' train and platform by name. [read: docs/yard/last-train/research/rails.md R48] | rails-40 |
| a book (Hell Train, Christopher Fowler) | name | Hell Train, Christopher Fowler's novel; a 1985 French film shares the title | `hell train` | nothing | A Hell train title held by a novel and a film; the row names the novel, and a hit means either. [read: docs/yard/last-train/research/rails.md R54] | rails-73 |
| a book (Hellboy, Mike Mignola) | name | Hellboy | `hellboy` | nothing | the comic's hero and title [read R72] | underworld-64 |
| a book (Howl's Moving Castle, Diana Wynne Jones) | name | Howl's Moving Castle, Diana Wynne Jones' 1986 novel, filmed in 2004 | `howl's moving castle` | nothing | The novel's title. [read: docs/yard/last-train/research/rails.md R44, R62] | rails-27 |
| a book (Howl's Moving Castle, Diana Wynne Jones) | character | Calcifer, the fire demon in the hearth who moves Howl's castle | `calcifer` | a firebox or boiler of the game's own, not a fire demon who powers a moving house | A living fire that powers a moving building is the image a boiler with a spirit in it would echo. [read: docs/yard/last-train/research/rails.md R44] | rails-28 |
| a book (Le Transperceneige, Jacques Lob) | name | Le Transperceneige, the French graphic novel Snowpiercer adapts | `transperceneige` | nothing | The source work's title. [read: docs/yard/last-train/research/rails.md R45] | rails-34 |
| a book (Mortal Engines, Philip Reeve) | name | Mortal Engines, Philip Reeve's 2001 novel and its quartet | `mortal engines` | a moving city named in the game's own words | The novel's title; its traction cities are the nearest work to a moving industrial city. [read: docs/yard/last-train/research/rails.md R43, R62] | rails-25 |
| a book (Mortal Engines, Philip Reeve) | phrase | Traction City and Municipal Darwinism, Mortal Engines' words for cities on wheels that eat smaller towns | `traction city`, `traction cities`, `municipal darwinism` | a moving city of the game's own, by the game's own words | The novel's coinages. [read: docs/yard/last-train/research/rails.md R43] | rails-26 |
| a book (Murder on the Orient Express, Agatha Christie) | name | Murder on the Orient Express, Agatha Christie's 1934 novel | `murder on the orient express` | nothing | The novel's title; the train service it is set on ran from 1883 to 2009 and is left out as history. [read: docs/yard/last-train/research/rails.md R53, R62] | rails-45 |
| a book (The Dark Tower, Stephen King) | character | Roland Deschain, the gunslinger, and the Crimson King | `roland deschain`, `crimson king` | nothing | the series' hero and an enemy [read R50] | underworld-45 |
| a book (The Dark Tower, Stephen King) | phrase | ka-tet, the series' word for Roland's fellowship | `ka-tet` | nothing | the series' word [read R50] | underworld-46 |
| a book (The Devil and Daniel Webster, Stephen Vincent Benét) | name | The Devil and Daniel Webster, with its farmer Jabez Stone | `devil and daniel webster`, `jabez stone` | the nickname Old Scratch is older than the story | the story's title and its farmer [read R64, R65] | underworld-56 |
| a book (The Far Side, Gary Larson) | name | Cow Tools, a Far Side cartoon | `cow tools` | tools a cow uses, named for what they do | [read: cows R37] the cartoon's title and caption | cows-1 |
| a book (The Far Side, Gary Larson) | look | The Far Side's panel cows | eye: unnamed cows drawn in human situations in a single captioned panel | nothing | [read: cows R37] animals in human positions; cows among its commonest subjects | cows-2 |
| a book (The Polar Express, Chris Van Allsburg) | name | The Polar Express, Chris Van Allsburg's 1985 picture book, filmed in 2004 | `polar express` | nothing | The book's title, an 'Express' a train pun could echo. [read: docs/yard/last-train/research/rails.md R62] | rails-39 |
| a book (The Railway Series, Wilbert Awdry) | name | The Railway Series and its Island of Sodor | `the railway series`, `island of sodor` | nothing | The books' title and their island. [read: docs/yard/last-train/research/rails.md R47, R62] | rails-38 |
| a book (The Story of Ferdinand, Munro Leaf) | name | The Story of Ferdinand and Ferdinand the Fierce | `story of ferdinand`, `ferdinand the fierce` | nothing | [read: cows R56] the title and the bull's ring name | cows-35 |
| a book (Where's My Cow?, Terry Pratchett) | name | Where's My Cow?, Discworld's picture book | `where s my cow` | nothing | [read: cows R40] the title, a search for a cow among animals known by their noises | cows-55 |
| a comic (The Devil's Railroad, 2000 AD) | name | The Devil's Railroad, a 2000 AD serial | `devil s railroad`, `devils railroad` | the first frame's own name, The Stockyard Line; the Devil's line described, never titled so | Peter Milligan and Rufus Dayglo's serial in 2000 AD's progs 2352 to 2366 (2023 to 2024); the name is also a 1981 Longarm novel's, and the Madeira-Mamoré Railroad's, for the thousands of workers who died building it [read R80, R81, R82] | underworld-67 |
| a company (Aardman Animations) | brand | Wallace & Gromit, Anti-Pesto, the Knit-o-Matic and Dogwarts University | `wallace gromit`, `anti pesto`, `knit o matic`, `dogwarts` | nothing | [read: cows R77; read: cows R80; read: cows R55] the franchise and its named firms, machines and props | cows-59 |
| a company (Ben & Jerry's Homemade Holdings) | look | Ben & Jerry's carton cows and Cowmobile | `cowmobile` | nothing | [read: cows R66] the carton cows and the touring van | cows-47 |
| a company (Borden Dairy Company) | brand | Elsie the Cow and Elmer the Bull | `elsie the cow`, `elmer the bull` | no cow named Elsie | [read: cows R24] Borden's mascots; the mark is used by its successors | cows-43 |
| a company (California Milk Processor Board) | phrase | Got Milk? | `got milk` | nothing | [read: cows R63; read: cows R64] the slogan, licensed | cows-44 |
| a company (Chick-fil-A) | look | Chick-fil-A's sign-holding cows | eye: Holstein dairy cows wearing or holding hand-lettered, misspelled signs | no cow holding a hand-lettered sign | [read: cows R22] the advertising cows | cows-38 |
| a company (Chick-fil-A) | phrase | Chick-fil-A's Eat Mor Chikin | `eat mor chikin`, `eat mor`, `chick fil a` | a cow's self-interest said another way; no "eat more" line | [read: cows R22] the slogan; the company has protested at least 30 uses of an "eat more" phrase | cows-37 |
| a company (Danone) | brand | Cow & Gate and its cow at the gate | `cow gate` | nothing | [read: cows R68] the brand and its old logo | cows-49 |
| a company (Fromageries Bel) | brand | The Laughing Cow | `laughing cow`, `la vache qui rit`, `wachkyrie` | nothing | [read: cows R20] the brand's names, and its first drawing's | cows-39 |
| a company (Fromageries Bel) | look | The Laughing Cow's red cow | eye: a jovial red and white cow wearing round cheese-box ear tags, the logo repeated inside the tags | no red laughing cow; no round ear tags | [read: cows R20] the logo | cows-40 |
| a company (Mondelez International) | brand | Milka and its Muhboot | `milka`, `muhboot` | nothing | [read: cows R21] the brand and its boat | cows-41 |
| a company (Mondelez International) | look | Milka's lilac cow, Lila | eye: a lilac Simmental cow with a bell around her neck, in an Alpine meadow | no lilac or purple cow | [read: cows R21] the brand's symbol since 1972 | cows-42 |
| a company (Nestlé) | phrase | Carnation's contented cows | `contented cows` | happy cows described in other words | [read: cows R23] the slogan since 1907 | cows-46 |
| a company (Red Bull GmbH) | brand | Red Bull | `red bull` | a bull of no brand's name | [read: cows R67] the brand's name | cows-48 |
| a company (The Walt Disney Company) | character | Clarabelle Cow and her Moo Mart | `clarabelle`, `moo mart`, `lady moo moo` | a cow of our own, named otherwise | [read: cows R38] Disney's cow character since 1928 | cows-8 |
| a company (Wendy's) | phrase | Where's the beef? | `where s the beef` | nothing | [read: cows R65] the slogan | cows-45 |
| a film (3:10 to Yuma, 1957) | name | 3:10 to Yuma, the 1957 Western | `3:10 to yuma` | nothing | A Western train title a timetable pun would echo. [read: docs/yard/last-train/research/rails.md R53] | rails-68 |
| a film (Babe, 1995) | phrase | That'll do, Pig | `that ll do pig` | nothing | [read: cows R51] the farmer's line | cows-30 |
| a film (Barnyard, 2006) | look | Barnyard's male cows drawn with udders | eye: a Holstein bull drawn with udders who stands upright when people look away | nothing | [read: cows R12] Otis and his father drawn with udders; reviews | cows-5 |
| a film (Beetlejuice, 1988) | name | Beetlejuice | `beetlejuice` | nothing | the film's title [read R34] | underworld-23 |
| a film (Beetlejuice, 1988) | phrase | the Handbook for the Recently Deceased | `handbook for the recently deceased` | nothing | the film's book for the dead [read R34] | underworld-24 |
| a film (Beetlejuice, 1988) | mechanic | The afterlife as a waiting room with numbered tickets and a caseworker for each ghost | a copy check | Cow Hell's own bureaucracy, if it has one, without a numbered-ticket waiting room or caseworkers | the film's afterlife [read R34] | underworld-25 |
| a film (Chicken Run, 2000) | name | Chicken Run, Mrs Tweedy and its taglines | `chicken run`, `mrs tweedy`, `escape or die frying`, `the cluck stops here` | nothing | [read: cows R25; read: cows R14] the title, the villain and two taglines | cows-27 |
| a film (Chicken Run, 2000) | mechanic | Chicken Run: a prison-camp escape from a farm where a pie machine waits | a copy check | the slaughter behind the hero, the escape from the afterlife | [read: cows R25] the plot; copy check in cows.md section 9 | cows-28 |
| a film (Chicken Run: Dawn of the Nugget, 2023) | name | Chicken Run: Dawn of the Nugget and Fun-Land Farms | `dawn of the nugget`, `fun land farms` | nothing | [read: cows R50] the title and the plant | cows-29 |
| a film (Coco, 2017) | mechanic | The dead cross to visit the living only while their photo stands on the family altar, and fade from existence when no one remembers them | a copy check | Cow Hell's own rule for who is held and who leaves; no altar photograph and no fading when forgotten | Coco's afterlife rules [read R32] | underworld-19 |
| a film (Ferdinand, 2017) | mechanic | Ferdinand (2017): bulls flee a bullfighting ranch's chop house and board a train | a copy check | the Devil's train, stolen and driven through Cow Hell | [read: cows R4] the plot; copy check in cows.md section 9 | cows-36 |
| a film (Home on the Range, 2004) | name | Home on the Range's Patch of Heaven, Alameda Slim and his yodel | `patch of heaven`, `alameda slim`, `yodel adle eedle idle oo` | a place and a villain of our own; the film's title is an 1872 folk song's, which is free | [read: cows R9; read: cows R90] the farm, the rustler and his song | cows-7 |
| a film (Home on the Range, 2004) | mechanic | Home on the Range: three dairy cows hunt a rustler's bounty in the Old West and ride a steam train | a copy check | one cow fleeing Cow Hell | [read: cows R9; read: cows R10] plot and chase; copy check in cows.md section 9 | cows-6 |
| a film (Horror Express, 1972) | name | Horror Express, the 1972 Trans-Siberian horror film | `horror express` | nothing | An 'Express' horror title a Hell train's name would echo. [read: docs/yard/last-train/research/rails.md R53] | rails-70 |
| a film (Last Train from Gun Hill, 1959) | name | Last Train from Gun Hill, the 1959 Western | `last train from gun hill` | nothing | A Western train title that holds the run's own words 'last train'. [read: docs/yard/last-train/research/rails.md R53] | rails-69 |
| a film (Mad Max: Fury Road, 2015) | name | Mad Max: Fury Road, George Miller's 2015 film, the fourth of the Mad Max franchise | `fury road`, `mad max` | nothing | The film's and the franchise's titles. [read: docs/yard/last-train/research/rails.md R39] | rails-29 |
| a film (Mad Max: Fury Road, 2015) | name | The War Rig, the film's armoured tanker truck | `war rig` | an armoured vehicle named in the game's own words | The film's most prominent vehicle by name. [read: docs/yard/last-train/research/rails.md R39] | rails-30 |
| a film (Mad Max: Fury Road, 2015) | character | Immortan Joe and his War Boys | `immortan joe`, `war boys`, `war boy` | pursuers of the game's own | The film's warlord and his army by name. [read: docs/yard/last-train/research/rails.md R39] | rails-31 |
| a film (Midnight Express, 1978) | name | Midnight Express, Alan Parker's 1978 prison film | `midnight express` | nothing | An 'Express' title; by the film's article, its title is prison slang for an escape attempt. [read: docs/yard/last-train/research/rails.md R53] | rails-63 |
| a film (Night Train to Munich, 1940) | name | Night Train to Munich, Carol Reed's 1940 thriller | `night train to munich` | nothing | A train film title. [read: docs/yard/last-train/research/rails.md R53] | rails-71 |
| a film (Okja, 2017) | name | Okja and the Mirando company | `okja`, `mirando` | nothing | [read: cows R26] the title and the meat company | cows-32 |
| a film (Pineapple Express, 2008) | name | Pineapple Express, the 2008 comedy | `pineapple express` | nothing | An 'Express' film title a pun would echo. [read: docs/yard/last-train/research/rails.md R53] | rails-64 |
| a film (Silver Streak, 1976) | name | Silver Streak, the 1976 train thriller comedy | `silver streak` | nothing | A train film title. [read: docs/yard/last-train/research/rails.md R53] | rails-66 |
| a film (Snowpiercer, 2013) | name | Snowpiercer, Bong Joon Ho's 2013 film | `snowpiercer` | nothing | The film's title and its train's name. [read: docs/yard/last-train/research/rails.md R45] | rails-32 |
| a film (Snowpiercer, 2013) | mechanic | A train circling a frozen world for ever, its passengers ranked from the tail to the engine, and a revolt that fights forward car by car | a copy check | carriage order that means acting order, not class | The film's premise; a train game ordering carriages front to back could read as it. [read: docs/yard/last-train/research/rails.md R45] | rails-33 |
| a film (Strangers on a Train, 1951) | name | Strangers on a Train, Hitchcock's 1951 film of Highsmith's novel | `strangers on a train` | nothing | A train film title a pun would echo. [read: docs/yard/last-train/research/rails.md R53] | rails-65 |
| a film (The Taking of Pelham One Two Three, 1974) | name | The Taking of Pelham One Two Three, the 1974 subway hijack film | `taking of pelham`, `pelham one two three`, `pelham 1 2 3` | nothing | A train hijack film title. [read: docs/yard/last-train/research/rails.md R53] | rails-67 |
| a film (Train to Busan, 2016) | name | Train to Busan, Yeon Sang-ho's 2016 film | `train to busan` | nothing | The film's title; its survivors hold carriage doors against the infected, carriage by carriage. [read: docs/yard/last-train/research/rails.md R46] | rails-35 |
| a film (Von Ryan's Express, 1965) | name | Von Ryan's Express, the 1965 film of prisoners who hijack a freight train | `von ryan's express` | nothing | The film's title; a stolen train run to freedom is its plot. [read: docs/yard/last-train/research/rails.md R62] | rails-44 |
| a person (Gordon Ramsay) | person | Gordon Ramsay, the host of Hell's Kitchen | `gordon ramsay` | no shouting chef standing in for him | a real person who hosts the show [read R69] | underworld-62 |
| a person (Robert Johnson) | person | Robert Johnson, the bluesman of the crossroads legend | `robert johnson` | the crossroads bargain as a folk motif, with an invented figure; first told of Tommy Johnson | a real person; the legend says he sold his soul at a crossroads [read R56] | underworld-55 |
| a short story (That Hell-Bound Train, Robert Bloch) | name | That Hell-Bound Train, Robert Bloch's story of a deal with the conductor of a black train bound for Hell | `hell bound train`, `hellbound train` | the 1910 song's matter (the Devil at the throttle, an imp at the firebox, the damned aboard) under a name of the game's own; no conductor's bargain, no watch that stops time | Bloch's 1958 story, Hugo for best short story in 1959, shares the 1910 song's title and its train to Hell; its 2011 comic spells it 'That Hellbound Train', and many songs since hold the title [read R79, R83] | underworld-66 |
| a song (Bat Out of Hell, Meat Loaf) | name | Bat Out of Hell | `bat out of hell` | the idiom may appear in talk; never as a title or a card's name | the album's and song's title [read R68] | underworld-60 |
| a song (Chattanooga Choo Choo, Glenn Miller and His Orchestra) | name | Chattanooga Choo Choo, Glenn Miller and His Orchestra's 1941 recording | `chattanooga choo choo` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-54 |
| a song (Crazy Train, Ozzy Osbourne) | name | Crazy Train, Ozzy Osbourne's 1980 single | `crazy train` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-49 |
| a song (Downbound Train, Bruce Springsteen) | name | Downbound Train, Bruce Springsteen's 1984 song | `downbound train` | nothing | A train song title a train bound down to Hell would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-59 |
| a song (Ghost Riders in the Sky, Stan Jones) | name | Ghost Riders in the Sky | `ghost riders in the sky`, `riders in the sky` | the Wild Hunt is public domain; this song's title is not | the song's title, also recorded as Riders in the Sky [read R52] | underworld-51 |
| a song (Ghost Riders in the Sky, Stan Jones) | look | the Devil's herd: red-eyed, steel-hooved cattle chased across the sky forever by damned cowboys | `devil's herd`, `steel-hooved` | Cow Hell's cattle on the ground and on the train; no sky stampede chased by ghost cowboys | the song's image, the one modern work with cattle in a Western Hell [read R52] | underworld-52 |
| a song (Highway to Hell, AC/DC) | name | Highway to Hell | `highway to hell` | a pun of the game's own | the song's and album's title [read R67] | underworld-59 |
| a song (Last Train to Clarksville, the Monkees) | name | Last Train to Clarksville, the Monkees' 1966 single | `last train to clarksville` | nothing | A train song title that holds the run's own words 'last train'. [read: docs/yard/last-train/research/rails.md R52] | rails-50 |
| a song (Locomotive Breath, Jethro Tull) | name | Locomotive Breath, Jethro Tull's 1971 song | `locomotive breath` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-60 |
| a song (Long Black Train, Josh Turner) | name | Long Black Train, Josh Turner's 2003 song | `long black train` | nothing | A train song title a dark train's name would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-56 |
| a song (Long Train Runnin', the Doobie Brothers) | name | Long Train Runnin', the Doobie Brothers' 1973 song | `long train runnin`, `long train running` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-55 |
| a song (Love Train, the O'Jays) | name | Love Train, the O'Jays' 1972 song | `love train` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-52 |
| a song (Midnight Train to Georgia, Cissy Houston) | name | Midnight Train to Georgia, first recorded under that title by Cissy Houston (1973), Gladys Knight & the Pips' hit | `midnight train to georgia` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52, R63] | rails-51 |
| a song (Mystery Train, Junior Parker) | name | Mystery Train, Junior Parker's 1953 song | `mystery train` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-57 |
| a song (Peace Train, Cat Stevens) | name | Peace Train, Cat Stevens' 1971 song | `peace train` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-53 |
| a song (Sixteen Tons, Merle Travis) | name | Sixteen Tons | `sixteen tons` | nothing | the song's title [read R66] | underworld-57 |
| a song (Sixteen Tons, Merle Travis) | phrase | I owe my soul to the company store | `owe my soul to the company store` | debt to the company as an idea, in the game's own words | the song's line about scrip and debt bondage [read R66] | underworld-58 |
| a song (The Devil Went Down to Georgia, Charlie Daniels Band) | name | The Devil Went Down to Georgia | `devil went down to georgia` | nothing | the song's title [read R54] | underworld-53 |
| a song (The Devil Went Down to Georgia, Charlie Daniels Band) | mechanic | A fiddle contest with the Devil: a golden fiddle against a boy's soul | a copy check | a contest with the Devil that is the game's own, not a fiddle duel for a golden fiddle | the song's story [read R54] | underworld-54 |
| a song (The Loco-Motion, Little Eva) | name | The Loco-Motion, first released by Little Eva in 1962 | `the loco-motion` | nothing | A train song title a pun would echo; 'locomotion' alone is an ordinary word and is left out. [read: docs/yard/last-train/research/rails.md R52, R63] | rails-62 |
| a song (The Train Kept A-Rollin', Tiny Bradshaw) | name | The Train Kept A-Rollin', first recorded by Tiny Bradshaw in 1951 | `train kept a-rollin'` | nothing | A train song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-58 |
| a song (Trans-Europe Express, Kraftwerk) | name | Trans-Europe Express, Kraftwerk's 1977 song | `trans-europe express` | nothing | An 'Express' song title a pun would echo. [read: docs/yard/last-train/research/rails.md R52] | rails-61 |
| a television series (Cow and Chicken) | character | Cow and Chicken's Cow and her hero self, Supercow | `cow and chicken`, `supercow` | a cow hero of our own | [read: cows R8] the series' title and its cow; its Devil, the Red Guy, has his own row in the folder under the same owner | cows-3 |
| a television series (Cow and Chicken) | character | the Red Guy, Cow and Chicken's Devil, who poses as various characters to scam them | `the red guy` | the game's own Devil, not a red trickster in disguises | a cow cartoon's Devil [read R74] | underworld-65 |
| a television series (Cow and Chicken) | mechanic | Cow and Chicken: a cow and her brother tricked by the Devil in disguise | a copy check | a Devil who chases a train thief openly | [read: cows R8] the Red Guy, the Devil himself, scams the siblings in disguise; copy check in cows.md section 9 | cows-4 |
| a television series (Hell on Wheels) | name | Hell on Wheels, AMC's 2011 to 2016 railroad Western | `hell on wheels` | the phrase may stand for the 1860s railhead camps it first named, chosen knowingly; as a title, boss or mode it reads as the series | The series took the 1860s name for the camps that followed the railroad's builders; in a Hell train game the phrase points at the series first. [read: docs/yard/last-train/research/rails.md R50, R62] | rails-42 |
| a television series (Hell's Kitchen) | name | Hell's Kitchen | `hell's kitchen` | a kitchen or dining-car pun of the game's own | the cooking show's title [read R69] | underworld-61 |
| a television series (Lucifer) | character | Lucifer Morningstar, the Devil who quits Hell to run a nightclub | `lucifer morningstar` | the game's own Devil; Lucifer as a name is older than the series | the series' lead, a version of a DC Comics character [read R39] | underworld-30 |
| a television series (Saturday Night Live) | phrase | More cowbell | `more cowbell` | nothing | [read: cows R72] the sketch's catchphrase | cows-51 |
| a television series (Shaun the Sheep) | name | Shaun the Sheep and Mossy Bottom Farm | `shaun the sheep`, `mossy bottom` | nothing | [read: cows R49] the title and the farm | cows-34 |
| a television series (Soul Train) | name | Soul Train, the 1971 to 2006 music television show | `soul train` | nothing | A train title a damned-souls pun would reach for first. [read: docs/yard/last-train/research/rails.md R53] | rails-72 |
| a television series (The Good Place) | name | The Good Place | `the good place` | nothing | the series' title [read R33] | underworld-20 |
| a television series (The Good Place) | place | the Bad Place, the series' Hell | `the bad place` | Cow Hell | the series' name for Hell [read R33] | underworld-21 |
| a television series (The Good Place) | mechanic | Every life scored in points at death; a demon architect runs a fake heaven as a torture experiment | a copy check | no points score for a life and no fake heaven | the series' premise [read R33] | underworld-22 |
| a television series (The Magic Roundabout) | character | Ermintrude, the cow of The Magic Roundabout | `ermintrude` | a cow of our own, named otherwise | [read: cows R39] the character | cows-9 |
| a television series (The Simpsons) | phrase | Don't have a cow, man! | `don t have a cow man` | the idiom "have a cow" is free; the catchphrase is not | [read: cows R70; read: cows R71] Bart Simpson's catchphrase | cows-50 |
| a television series (Thomas & Friends) | name | Thomas & Friends and Thomas the Tank Engine | `thomas the tank engine`, `thomas & friends` | nothing | The series' title and its hero. [read: docs/yard/last-train/research/rails.md R47] | rails-36 |
| a television series (Thomas & Friends) | look | A steam engine with a human face on the front of its smokebox | eye: a locomotive whose front is a moulded human face | a locomotive whose front is a locomotive's, or a face of the game's own design | The anthropomorphic engines are the series' and its books' defining image; Choo-Choo Charles was built on it. Checked by eye. [read: docs/yard/last-train/research/rails.md R47, R6] | rails-37 |
| a video game (Abattoir: Cow Escape) | name | Abattoir: Cow Escape and its Cowmen | `abattoir cow escape`, `cowmen thugs` | foes of the game's own, never named Cowmen; 'cowman' keeps its plain sense, a cattleman, and is not matched | [read: cows R3] the title and its foes, the 'Cowmen thugs'; 'cowmen' alone is the plural of a common word, so only the game's phrase is a match string | cows-21 |
| a video game (Abattoir: Cow Escape) | mechanic | A cow, or a bovine hybrid, fighting its way out of a slaughterhouse | a copy check | a cow who died there and escapes the afterlife | [read: cows R3; read: cows R1] Abattoir: Cow Escape (2026) and Slaughterhouse (2021) both; copy check in cows.md section 9 | cows-20 |
| a video game (Afterparty) | mechanic | Leave Hell by out-drinking and out-partying Satan at his own party; demons torture the damned by day and party with them by night | a copy check | a Cow Hell whose staff and whose way out are the game's own; no drinking match with the Devil | Afterparty's premise and its way out [read R21, R22] | underworld-4 |
| a video game (Backpack Battles) | name | Backpack Battles | `backpack battles` | nothing | The game's title [read: docs/yard/last-train/research/order.md R37]. | order-13 |
| a video game (Backpack Battles) | mechanic | Items on a grid of bags, linked by star and diamond cells, firing on cooldowns and paid from a stamina pool, with Fatigue at nightfall | a copy check | a line of carriages, not a grid; turns, not seconds | Backpack Battles' defining board [read: docs/yard/last-train/research/order.md R37, R38, R39]. | order-12 |
| a video game (Backpack Hero) | name | Backpack Hero | `backpack hero` | nothing | The game's title, read in delve's research for items placed in a bag [read: docs/yard/delve/research/deckbuilders.md R29, R31]. | order-14 |
| a video game (Balatro) | name | Balatro | `balatro` | nothing | The game's title, read for its joker row [read: docs/yard/last-train/research/order.md R11]. | order-3 |
| a video game (Balatro) | name | Amber Acorn and Crimson Heart, Balatro's last-ante bosses that flip and shuffle the jokers, or disable one each hand | `amber acorn`, `crimson heart` | the game's own names for foes that act on the train's order | Balatro's showdown blinds against the joker row [read: docs/yard/last-train/research/order.md R15, R16]. | order-5 |
| a video game (Balatro) | look | Balatro's cards under a screen filter on a swirling felt, with the score panel at the left | eye: pixel playing cards and joker cards under a CRT-like filter, a melting swirl of green, purple, blue or red behind, a tall score panel of chips times mult down the left edge | the game's own cards and counters; no playing-card suits and no swirling felt | Seen on its six store screenshots [read: docs/yard/last-train/research/look.md R46, words mine]. | look-7 |
| a video game (Balatro) | phrase | Naneinf, Balatro's overflowed score | `naneinf` | the game's own word for a score past counting, if it needs one | The score Balatro shows past about 1.8e308, kept by its maker as iconic [read: docs/yard/last-train/research/order.md R17]. | order-4 |
| a video game (Balatro) | mechanic | A row of up to five jokers scored left to right on each poker hand, with jokers that copy a neighbour (to the right, or the leftmost) and jokers that retrigger cards | a copy check | a train of installed cards in a fight with foes, with no poker hands, chips times Mult, blinds or antes | Balatro's defining row [read: docs/yard/last-train/research/order.md R10, R11, R13, R14]. | order-2 |
| a video game (Blood West) | name | Blood West | `blood west` | nothing | the game's title [read R44] | underworld-38 |
| a video game (Blood West) | look | Blood West's undead gunslinger in dark wooden interiors | eye: first-person revolver in dim wooden cabins and night towns, a masked figure, a candle | the game's own hero and places | Seen on its store screenshots; the store names the Undead Gunslinger [read: docs/yard/last-train/research/look.md R34, words mine]. | look-17 |
| a video game (Choo-Choo Charles) | name | Choo-Choo Charles, Two Star Games' 2022 horror game | `choo-choo charles` | a rival train with a name of the game's own | The game's title; 'choo-choo' with a first name is the shape a train pun reaches for. [read: docs/yard/last-train/research/rails.md R5, R6] | rails-5 |
| a video game (Choo-Choo Charles) | creature | Charles, Choo-Choo Charles' spider train with a face | eye: a red steam locomotive with a grinning painted face, standing on long spider legs | foes of the game's own; no train with a face and legs | Its first store screenshot; the store calls it an evil spider train named Charles [read: docs/yard/last-train/research/look.md R37]. | look-19 |
| a video game (Choo-Choo Charles) | look | Charles, the spider-train: a locomotive with a face and spider legs that hunts the player's train | eye: a train with a monster's face and spider legs, hunting another train | a rival that is a train, with no legs and no face | The game's foe and its whole premise; its maker drew it from Thomas & Friends horror. Checked by eye, as no word marks it. [read: docs/yard/last-train/research/rails.md R6] | rails-6 |
| a video game (Cobalt Core) | name | Cobalt Core and its midrow | `cobalt core`, `midrow` | nothing; the space between the train and its foes is last-train's to name | Its title and the row between the ships [read: genre R33, R36]. | genre-30 |
| a video game (Cobalt Core) | character | Its crew and ships: Dizzy, Riggs, Peri, Isaac; the Artemis, Jupiter, Gemini, Ares and Tiderunner | eye: a crew of three picked from named characters, flying named ships | last-train's own crew, if any | Its characters and ships [read: genre R34, R35, R47]; common words, checked by eye [judged]. | genre-31 |
| a video game (Cobalt Core) | look | Cobalt Core's two pixel ships facing each other, parts in columns, with a number under each column | eye: two small pixel-art spaceships seen from above, one at the top and one at the bottom, each a row of part tiles; a red or violet starfield; animal crew portraits stacked at the left | carriages along a horizontal line, side-on, each with the game's own way to show what will hit it | Seen on four of its six store screenshots [read: docs/yard/last-train/research/look.md R48, words mine]. | look-6 |
| a video game (Cobalt Core) | mechanic | Drones launched by cards that act in a drone turn after the player's, left to right in their lanes | a copy check | installed cards themselves act, loco to caboose, at the owner's point in the turn | Its midrow [read: genre R33, R34]. | genre-32 |
| a video game (Cobalt Core) | mechanic | Heat of 3 or more at the end of a turn costs 1 hull | a copy check | the owner's Heat (LN216, LN217), with a threshold and price a later stage writes and checks against this one | Cobalt Core's overheat, the nearest rule read to the owner's Runaway Boiler [read: docs/yard/delve/research/deckbuilders.md R22]. | order-27 |
| a video game (Cow Clicker) | name | Cow Clicker and its Mooney | `cow clicker`, `mooney` | nothing | [read: cows R47] the game and its premium currency | cows-19 |
| a video game (Cowboy Hell) | name | Cowboy Hell | `cowboy hell` | nothing | [read: cows R33] the title, near the owner's Cow Hell | cows-24 |
| a video game (Cowpocalypse - Episode 0) | name | Cowpocalypse | `cowpocalypse` | nothing | [read: cows R48; read: cows R6] a game's title; Diablo's flavour text uses the same word | cows-26 |
| a video game (Cult of the Lamb) | name | Cult of the Lamb | `cult of the lamb` | nothing | the game's title [read R23, R24] | underworld-6 |
| a video game (Cult of the Lamb) | character | The One Who Waits, the chained god, named Narinder | `the one who waits`, `narinder` | the game's own Devil, with nothing of a chained god | the game's god and his name [read R23] | underworld-7 |
| a video game (Cult of the Lamb) | mechanic | A sacrificed lamb brought back by a chained god, given a crown, and sent to build a cult and kill four bishops | a copy check | an animal hero who serves no god and builds no following | Cult of the Lamb's premise [read R23] | underworld-5 |
| a video game (Dante's Inferno) | mechanic | Dante as a crusader knight fighting down through the nine circles to take Beatrice back from Lucifer | a copy check | the poem itself is public domain; the game's crusader Dante is not | the 2010 game's premise [read R36] | underworld-27 |
| a video game (Darkest Dungeon®) | name | Darkest Dungeon | `darkest dungeon` | the game's own title and places | The store calls it a gothic roguelike turn-based RPG about the psychological stresses of adventuring [read: docs/yard/last-train/research/look.md R35]. | look-1 |
| a video game (Darkest Dungeon®) | look | Darkest Dungeon's side-on line of four heroes facing four foes | eye: four heroes in a row facing left to right against four monsters in a row, inked heavy black outlines, blood red and torchlight on black stone, a corridor of gothic arches behind | a train drawn side-on carriage by carriage, with its own outline weight and ground; the hero is one cow, not a party in a line | Seen on four of its six store screenshots [read: docs/yard/last-train/research/look.md R35, words mine]. | look-2 |
| a video game (Darkest Dungeon®) | interface | Darkest Dungeon's fight interface: the hero sheet and skill bar under the line, and the torch meter over it | eye: a dark parchment-and-iron panel across the lower third with a portrait, a row of square skill icons and a red stress bar; a torch meter centred above the fight | the shell's own plates and hand; a boiler or heat gauge of the game's own drawing | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R35, words mine]. | look-3 |
| a video game (Diablo II) | creature | Diablo's Hell Bovines, the Cow King, the secret cow level and Moophisto | `hell bovine`, `hell bovines`, `infernal bovines`, `cow king`, `secret cow level`, `moophisto`, `moovelous` | cattle of Cow Hell named otherwise; no moo-swap on Mephisto | [read: cows R5; read: cows R6; read: cows R7] its creatures, boss, level and puns; its official name, Moo Moo Farm, is held by row cows-15, the Mario Kart 64 course of the same name | cows-11 |
| a video game (Diablo II) | look | The Hell Bovine's look | eye: upright cattle with spotted hides carrying halberds, massed in a fenced field | nothing | [read: cows R6] bipedal cattle armed with halberds | cows-12 |
| a video game (Diablo II) | mechanic | Diablo II's secret cow level: a hidden field of upright, armed Hell Bovines and their Cow King, reached by a ritual | a copy check | the damned cattle as passengers she picks up, not a horde to farm | [read: cows R5; read: cows R6] the level and its creatures; copy check in cows.md section 9 | cows-10 |
| a video game (Diablo) | character | Diablo, the Lord of Terror, who becomes the Prime Evil | `lord of terror`, `prime evil` | the game's own Devil and his own titles | Diablo's villain and his titles [read R31] | underworld-18 |
| a video game (Diablo) | place | the Burning Hells | `burning hells` | Cow Hell's own places | Diablo's Hell [read R31] | underworld-17 |
| a video game (Dicey Dungeons) | mechanic | The Robot's CPU: each die calculated fills a meter; an exact hit pays a jackpot, going over makes all equipment vanish until next turn | a copy check | an overload of the train's own, not a dice meter with a jackpot | Dicey Dungeons' push-your-luck hero [read: docs/yard/last-train/research/order.md R51]. | order-26 |
| a video game (Doom) | character | the Doom Slayer, also Doomguy | `doom slayer`, `doomguy` | nothing | the series' hero [read R35] | underworld-26 |
| a video game (Evil West) | name | Evil West, and its Rentier Institute of vampire hunters | `evil west`, `rentier institute` | nothing | the game's title and its hunters' order [read R47, R44] | underworld-39 |
| a video game (Evil West) | look | Evil West's gauntleted vampire hunter and its saturated neon fights | eye: a cowboy with an electric gauntlet against winged vampire monsters, violet, blue and red light, sparks, a lightning arc | the game's own hero and foes | Seen on its store screenshots; the store names the lightning-fuelled gauntlet [read: docs/yard/last-train/research/look.md R33]. | look-16 |
| a video game (Factorio) | name | Factorio | `factorio` | nothing | The game's title [read: docs/yard/last-train/research/order.md R52]. | order-25 |
| a video game (FINAL FANTASY VI) | character | the Phantom Train | `phantom train` | the train's own name, chosen by the story stage | the train's name in the series [read R38] | underworld-29 |
| a video game (FINAL FANTASY VI) | mechanic | A sentient, talking train that carries the souls of the dead, fought at its locomotive by a party trapped aboard | a copy check | the train is the cow's own machine and never the foe | Final Fantasy VI's train of the dead [read R38] | underworld-28 |
| a video game (Frostpunk) | name | Frostpunk | `frostpunk` | nothing | The game's title [read: docs/yard/last-train/research/order.md R50]. | order-23 |
| a video game (Frostpunk) | mechanic | A city's heat generator whose Overdrive adds a heat level while a stress meter climbs to an explosion, with a warning at 95% and a last choice to sacrifice a Steam Core or children | a copy check | the train's own overload, with its own count, threshold and price, and no children sacrificed | Frostpunk's defining overload, beside the owner's boiler (LN213, LN217) [read: docs/yard/last-train/research/order.md R50]. | order-24 |
| a video game (FTL: Faster Than Light) | name | FTL: Faster Than Light, Subset Games' 2012 ship roguelike | `ftl: faster than light` | nothing | The game's title; 'faster than light' alone is an ordinary phrase and is left out. [read: docs/yard/last-train/research/rails.md R15, R16] | rails-12 |
| a video game (FTL: Faster Than Light) | character | The Rebel Flagship, FTL's three-stage final boss | `rebel flagship` | a boss of the game's own, named in its words | The boss's name; its part lost each stage is FTL's own staging. [read: docs/yard/last-train/research/rails.md R22] | rails-14 |
| a video game (FTL: Faster Than Light) | look | FTL's ship cutaway of rooms with crew inside, and the foe's ship in a panel | eye: a spaceship seen from above with its hull cut away to show square rooms, small crew figures in them and a system icon in each room; the foe's ship upright in a pink panel at the right with its rooms targeted | carriages side-on with the game's own way to show inside and damage; the foe on the game's own ground | Seen on four of its six store screenshots [read: docs/yard/last-train/research/look.md R50, words mine]. | look-25 |
| a video game (FTL: Faster Than Light) | mechanic | A ship of rooms whose systems the foe hits room by room with aimed weapons and boarders, fleeing a fleet that takes the map behind it | a copy check | carriages in a line, acting in order, hit by place; no room power, crew pathing or fleet map | FTL's defining fight and run as its wiki and Wikipedia state them. [read: docs/yard/last-train/research/rails.md R16, R17, R18, R23] | rails-13 |
| a video game (Grim Fandango Remastered) | name | Grim Fandango | `grim fandango` | nothing | the game's title [read R25, R26] | underworld-9 |
| a video game (Grim Fandango Remastered) | name | the Number Nine, Grim Fandango's express train for the dead, boarded with a Double N ticket | `number nine express`, `number nine train`, `double n ticket` | the train's own name, chosen by the story stage | the game's train and its ticket [read R25] | underworld-10 |
| a video game (Grim Fandango Remastered) | character | Manny Calavera, the Department of Death's travel agent | `manny calavera` | nothing | the game's hero [read R25] | underworld-11 |
| a video game (Grim Fandango Remastered) | place | the Department of Death | `department of death` | Cow Hell's own offices, named by the story stage | the game's afterlife bureau [read R25] | underworld-12 |
| a video game (Grim Fandango Remastered) | mechanic | The Land of the Dead as a travel agency: the Department of Death sells the good dead better transport for the four-year walk, the best being the Number Nine express | a copy check | a train the cow stole from the Devil, not a ticket earned by a good life | Grim Fandango's setting [read R25] | underworld-8 |
| a video game (Hades II) | name | Hades II | `hades ii` | nothing | the sequel's title [read R19] | underworld-3 |
| a video game (Hades) | character | Zagreus, son of Hades, as Supergiant's hero, and the House of Hades as the hub between runs | `zagreus`, `house of hades` | the game's own hero and its own place between fights; the Greek names are older than the game, but in an underworld escape they are Hades' | Hades' hero and hub [read R18] | underworld-2 |
| a video game (Hades) | mechanic | Escape the ruler's underworld run after run; each death returns the hero to the ruler's House, where the story moves on; the ruler, the hero's father, waits at the exit | a copy check | an escape that runs forward along a line out of Cow Hell, with no home between runs and no family ruler | Hades' defining loop and its maker's reason for it [read R18] | underworld-1 |
| a video game (Hard West 2) | name | Hard West 2 | `hard west 2` | nothing | the game's title [read R43, R44] | underworld-32 |
| a video game (Hard West 2) | character | Gin Carter, Hard West 2's outlaw | `gin carter` | nothing | the game's hero [read R43] | underworld-34 |
| a video game (Hard West 2) | look | Hard West 2's posse riding beside a train at night | eye: riders on horseback galloping beside a moving train by blue moonlight, a supernatural posse chasing a train | the game's own riders and its own night; a rider beside the train is in the owner's own boss (LN220), drawn the game's own way | Its first store screenshot; the store says the posse is to catch a Ghost Train [read: docs/yard/last-train/research/look.md R29]. | look-11 |
| a video game (Hard West 2) | interface | Hard West 2's tactics maps and poker-hand screen | eye: three-quarter-view tactics maps of desert towns and snow, and a screen of a posse member beside a grid of playing cards | the game's own screens; no playing-card grid | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R29, words mine]. | look-12 |
| a video game (Hard West 2) | mechanic | A posse robs a train, finds it is a ghost train owned by the demon Mammon, loses its leader's soul and hunts the demon down; poker hands improve the posse | a copy check | the cow holds the train from the start and drives it out; no robbery, no soul to win back, no poker hands | Hard West 2's premise and its card mechanic [read R43, R44] | underworld-33 |
| a video game (Hard West) | name | Hard West | `hard west` | nothing | the game's title [read R42, R44] | underworld-31 |
| a video game (Hearthstone) | name | Hearthstone Battlegrounds | `hearthstone` | nothing | The game's title, read for its Battlegrounds mode [read: docs/yard/last-train/research/order.md R44]. | order-17 |
| a video game (Hearthstone) | character | Brann Bronzebeard and Baron and Titus Rivendare, minions whose aura makes Battlecries or Deathrattles fire again | `brann bronzebeard`, `rivendare` | the game's own carriage that fires another again | Battlegrounds' act-again pieces [read: docs/yard/last-train/research/order.md R45, R46, R47]. | order-19 |
| a video game (Hearthstone) | place | Bob's Tavern, where Battlegrounds players buy minions | `bob's tavern` | the game's own shop between fights | Battlegrounds' shop [read: docs/yard/last-train/research/order.md R44]. | order-18 |
| a video game (Hearthstone) | mechanic | Minions that attack by themselves from leftmost to rightmost, with no input in combat, arranged freely in the Recruit Phase | a copy check | a train fired from the locomotive to the caboose while the player plays a hand | Battlegrounds' combat [read: docs/yard/last-train/research/order.md R44]. | order-20 |
| a video game (Hell Yeah! Wrath of the Dead Rabbit) | name | Hell Yeah! Wrath of the Dead Rabbit, with Ash, the skeletal rabbit prince of Hell | `wrath of the dead rabbit` | nothing | the game's title; its hero is an animal who rules Hell [read R30] | underworld-16 |
| a video game (Helltaker) | name | Helltaker | `helltaker` | nothing | the game's title [read R29] | underworld-15 |
| a video game (Hunt: Showdown 1896) | name | Hunt: Showdown | `hunt showdown` | nothing | the game's title [read R46, R44] | underworld-40 |
| a video game (Hunt: Showdown 1896) | look | Hunt: Showdown 1896's bayou and mountain monsters | eye: photoreal 3D swamps, a burning frontier town, misty mountains; hulking stitched monsters with hooks and cleavers lit by fire | the game's own foes, drawn by silhouette | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R32, words mine]. | look-15 |
| a video game (Inscryption) | name | Inscryption and Leshy | `inscryption`, `leshy` | nothing | Its title [read: genre R45]; its first opponent, as the delve reader lists it [read: docs/yard/delve/research/deckbuilders.md, Belongs to one game]. | genre-35 |
| a video game (Inscryption) | look | Inscryption's dark cabin table and carved figures | eye: a game played on a wooden table in a black cabin by candlelight, carved wooden figurines and a mask, pixel cards, eyes glowing in the dark | the game's own table, if any | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R49, words mine]. | look-9 |
| a video game (Inscryption) | mechanic | Creature cards in four lanes attacking across, paid in blood by sacrifice | a copy check | carriages in one row on one train | Its card game [read: docs/yard/delve/research/deckbuilders.md R6, R7]. | genre-36 |
| a video game (Inscryption) | mechanic | When the draw runs out, a Starvation card of rising power and health arrives on the foe's side each turn | a copy check | an answer to an empty draw built from the train's own rules, never a stronger filler creature placed each turn on the foe's side | Inscryption's answer to a deck drawn dry, which a later stage asking what an empty draw does could copy whole [read R20; judged]. | growth-5 |
| a video game (Into the Breach) | name | Into the Breach, Subset Games' 2018 tactics game | eye: 'Into the Breach' as the title of a mode, a card or a fight | nothing | The title is a common idiom, so the row is checked by eye. [read: docs/yard/last-train/research/rails.md R24, R25] | rails-20 |
| a video game (Into the Breach) | mechanic | Every enemy attack telegraphed on a grid a turn ahead, with civilian buildings powering the player's mechs | a copy check | a telegraph of the game's own, aimed at carriages by place | Into the Breach's defining rule; its makers say the telegraphs also kept battles short. [read: docs/yard/last-train/research/rails.md R24, R25, R27] | rails-21 |
| a video game (Last Train Home) | name | Last Train Home, Ashborne Games' 2023 strategy game of a legion's armoured train | `last train home` | a run home named in the game's own words | The title holds the run's own words 'last train', so a title or line ending 'last train home' names this game. [read: docs/yard/last-train/research/rails.md R1, R2] | rails-1 |
| a video game (Last Train Home) | look | Last Train Home's armoured train seen from above, carriage by carriage | eye: a dark armoured steam train in three-quarter view from above crossing a wooden trestle over marsh, then snowfields; a row of soldier portraits along the bottom | the game's own train, side-on; the armoured train of soldiers going home is that game's own story | Seen on its store screenshots; the store names a legion on board an armoured train [read: docs/yard/last-train/research/look.md R36, words mine]. | look-18 |
| a video game (Last Train Home) | mechanic | Crew assigned by role to the locomotive and its specialised cars, cars upgraded against the cold, and a hunter that strikes a train standing still | a copy check | carriages that hold cards, not crew; a reason to keep moving of the game's own making | Last Train Home's defining loop as its Wikipedia article states it. [read: docs/yard/last-train/research/rails.md R2] | rails-2 |
| a video game (Luck be a Landlord) | name | Luck be a Landlord | `luck be a landlord` | nothing | The game's title [read: docs/yard/last-train/research/order.md R41]. | order-16 |
| a video game (Luck be a Landlord) | mechanic | A slot machine of 5 reels by 4 whose symbols are placed at random each spin, act on adjacent symbols and pay coins toward rent | a copy check | a train whose carriages keep their places for the fight | Luck be a Landlord's defining machine [read: docs/yard/last-train/research/order.md R41, R43]. | order-15 |
| a video game (Mario Kart 64) | place | Moo Moo Farm, Mario Kart 64's course, also the official name of Diablo II's cow level | `moo moo farm` | a farm named otherwise | [read: cows R44; read: cows R5] the course; the same name is Diablo II's for its cow level | cows-15 |
| a video game (Mario Kart Wii) | place | Moo Moo Meadows and Moo Moo Dairy, Mario Kart's farm course and its milk brand | `moo moo meadows`, `moo moo dairy` | a farm named otherwise | [read: cows R42; read: cows R43] the course and the in-game milk brand | cows-14 |
| a video game (Mario Kart World) | look | Mario Kart World's Cow driver | eye: a black-spotted cow with a bell, horns, pink udders and a nose ring, driving a kart or a motorbike | nothing | [read: cows R41] her design | cows-16 |
| a video game (MARVEL SNAP) | name | Marvel Snap, Second Dinner's card game | `marvel snap` | nothing | The game's title. [read: docs/yard/last-train/research/rails.md R28, R29] | rails-22 |
| a video game (MARVEL SNAP) | mechanic | Three random locations, revealed one on each of the first three turns, each with a rule | a copy check | a way ahead that changes by the game's own clock and rules | Marvel Snap's defining board as its wiki and Wikipedia state it. [read: docs/yard/last-train/research/rails.md R29, R30] | rails-23 |
| a video game (Metro Exodus) | name | Metro Exodus, 4A Games' 2019 shooter | `metro exodus` | nothing | The game's title. [read: docs/yard/last-train/research/rails.md R12, R13] | rails-17 |
| a video game (Metro Exodus) | name | The Aurora, Metro Exodus's armoured steam locomotive and moving home | eye: an armoured steam locomotive named Aurora carrying its crew home across a wasteland | a locomotive named in the game's own words | The train's name is a common word, so the row is checked by eye. [read: docs/yard/last-train/research/rails.md R12, R13] | rails-18 |
| a video game (Metro Exodus) | look | Metro Exodus' armoured train and snowbound ruins | eye: photoreal snow and ruined Russian towns, rusted vehicles, an armoured steam train, a gas-masked first-person view | the game's own train and world | Seen on its store screenshots; the store names a continent-spanning journey from the Moscow Metro [read: docs/yard/last-train/research/look.md R42, words mine]. | look-24 |
| a video game (Minecraft) | creature | Minecraft's mooshroom | `mooshroom` | nothing | [read: cows R46] the mushroom-covered cow | cows-17 |
| a video game (Minecraft) | look | Minecraft's block cow | eye: a cow built of cubes with a flat pixel-textured hide | nothing | [read: cows R45] the cow as a passive creature of the game | cows-18 |
| a video game (Monster Train 2) | name | Its clans: Banished, Pyreborne, Luna Coven, Underlegion, Lazarus League, Railforged | `pyreborne`, `luna coven`, `underlegion`, `lazarus league`, `railforged` | last-train's own factions; a rail word for one is fine if it is not Railforged | The sequel's clans [read: genre R14, R16]. | genre-16 |
| a video game (Monster Train 2) | look | Monster Train 2's three-tier cutaway, its heaven-and-hell cast and its train depot town | eye: the same three stacked floors, now with angelic and demonic units, gold and violet light; a painted town of towers and a train depot between fights | as for Monster Train: the train outside, side-on, carriage by carriage | Seen on its store screenshots; the store names its classic three-tiered vertical play [read: docs/yard/last-train/research/look.md R44]. | look-5 |
| a video game (Monster Train 2) | mechanic | Room cards installed on a floor, one a floor, giving the floor a passive effect | a copy check | an installed card acts by itself each turn in its carriage, in order | Its new card type [read: genre R14, R19]. | genre-17 |
| a video game (Monster Train) | name | Monster Train, the title | `monster train` | nothing: last-train's own title | Its store page's title [read: genre R18]. | genre-10 |
| a video game (Monster Train) | name | The Pyre room, the Boneshaker, the Train Steward and the Covenant ranks | `pyre room`, `boneshaker`, `train steward`, `covenant rank` | last-train's own names for the train, its heart and its difficulty | Its train, the room atop it, a starter unit and its difficulty ranks [read: genre R8, R13; read: docs/yard/research/spire-economy.md, section 2]. | genre-11 |
| a video game (Monster Train) | name | Its clans: Hellhorned, Awoken, Stygian Guard, Umbra, Melting Remnant, Wurmkin | `hellhorned`, `stygian guard`, `melting remnant`, `wurmkin` | last-train's own factions | The clans in its card data [read: genre R11]. | genre-12 |
| a video game (Monster Train) | name | Ember, the energy that pays for cards | eye: the word ember as the name of the energy a turn's cards are paid with | last-train's own word for its energy; an ember as plain fire is free | Its turn's resource [read: docs/yard/research/spire-economy.md, section 1]; a common word, checked by eye [judged]. | genre-13 |
| a video game (Monster Train) | look | Monster Train's train drawn as a cutaway of three stacked floors with the Pyre burning on top | eye: the inside of a train car seen as three storeys one above another, a row of demon units standing on each, a flaming heart at the top, fire-lit iron and pipes, cards along the bottom | the whole train side-on from outside, locomotive to caboose, one carriage after another along one line; no stacked floors and no burning heart to defend | Seen on four of its six store screenshots; the store sells it as a train to hell with multiple vertical battlegrounds [read: docs/yard/last-train/research/look.md R43]. | look-4 |
| a video game (Monster Train) | mechanic | Floors defended by units placed from cards, against foes that climb a floor a turn toward the Pyre at the top | a copy check | a moving train whose carriages act in order, its foes coming from outside it | Its battle [read: genre R8]. | genre-9 |
| a video game (Monster Train) | mechanic | Capacity: each unit takes floor space by its size | a copy check | a carriage holds one installed card | Units take 1 to 6 capacity [counted: genre R11; read: genre R17]. | genre-14 |
| a video game (Monster Train) | mechanic | A dead unit's card goes to the consume pile; Endless returns it to the draw, Reform to the hand | a copy check | last-train's own rule for a destroyed carriage's card | Its card flow [read: genre R8, R9, R10]. | genre-15 |
| a video game (No More Cows In Hell) | name | No More Cows In Hell | `no more cows in hell` | nothing | [read: cows R34] the title, a game on the itch store | cows-25 |
| a video game (Paper Mario) | character | Paper Mario's partners | `goombario`, `parakarry`, `lakilester`, `bombette` | nothing | [read: cows R13] the partners' names | cows-56 |
| a video game (Paper Mario: The Thousand-Year Door) | character | The Thousand-Year Door's partners | `goombella`, `bobbery`, `ms mowz` | nothing | [read: cows R13] the partners' names | cows-57 |
| a video game (Red Dead Redemption 2) | name | Red Dead Redemption 2, Rockstar Games' 2018 Western | `red dead redemption 2` | nothing | The game's title; its train robberies are the nearest game staging of riders beside a train. [read: docs/yard/last-train/research/rails.md R37, R38] | rails-24 |
| a video game (Slaughterhouse) | name | Slaughterhouse, a cow-escape game | eye: the word Slaughterhouse as the title of a bovine escape game; a common word, checked by eye | nothing | [read: cows R1] the store's title | cows-22 |
| a video game (Slay the Spire 2) | character | The Regent, the Necrobinder and her Osty | `necrobinder`, `osty` | last-train's own characters | The sequel's new characters [read: docs/yard/delve/research/deckbuilders.md R48]. | genre-8 |
| a video game (Slay the Spire) | name | Slay the Spire, the reference game's title | `slay the spire` | the reference game, named in research and never in the game | Its store page's title [read: genre R45]. | genre-1 |
| a video game (Slay the Spire) | name | The four Forms: Demon Form, Wraith Form, Echo Form, Deva Form | `demon form`, `wraith form`, `echo form`, `deva form` | a card named for what it does on the train | Each character's rare 3-energy Power [read: genre R1 to R4]. | genre-4 |
| a video game (Slay the Spire) | name | Power card names: Metallicize, Noxious Fumes, Infinite Blades | `metallicize`, `noxious fumes`, `infinite blades` | last-train's own card names | Powers that act every turn [read: genre R1, R2]. | genre-5 |
| a video game (Slay the Spire) | character | The Ironclad, the Silent, the Defect and the Watcher, its four characters | eye: four heroes named for what they are: an armoured warrior, a silent killer, a faulty automaton, a watching monk | last-train's hero is the cow (LN210); any other character is its own | The four card lists, one a character [read: genre R1 to R4]; the words are common, so a reader checks them by eye [judged]. | genre-2 |
| a video game (Slay the Spire) | character | Neow, the Corrupt Heart and the Awakened One | `neow`, `corrupt heart`, `awakened one` | last-train's own patrons, bosses and places | Its patron, its last boss and a boss built against Powers [read: docs/yard/research/reference-parity.md, sections 1 and 5; read: docs/yard/beast/research/depth.md R15]. | genre-3 |
| a video game (Slay the Spire) | look | Slay the Spire's painted figures, its card frames and its foes | eye: painted 2D figures with dark outlines in dim dungeon rooms, one hero at the left and its foes at the right, card frames with a coloured banner and a round cost gem, a great pale whale at the run's start | the shell's own frames and the game's own figures; the kind (a hero left, foes right, a hand along the bottom) is anyone's | Seen on its six store screenshots [read: docs/yard/last-train/research/look.md R45, words mine]. | look-10 |
| a video game (Slay the Spire) | mechanic | Ascension: twenty stacked difficulty levels, each adding one change | a copy check | the owner's two settings; a ladder of numbered levels with that name is Slay the Spire's | Its difficulty ladder [read: docs/yard/research/reference-parity.md, section 1]. | genre-6 |
| a video game (Slay the Spire) | mechanic | Power cards: played once a combat, they stay and act or change a rule for the rest of the fight | a copy check | play-or-install, where any card may stay, in an ordered carriage a foe can hit | The card type [read: genre R5; counted: genre R1 to R4]. | genre-7 |
| a video game (Slay the Spire) | mechanic | A boss that gains Strength whenever the player plays a Power card (The Awakened One) | a copy check | a foe that answers installed carriages by a rule of its own, never one that grows each time a lasting card is played | One boss's defining rule, which a later stage asking whether a foe should tax installing could copy whole [read R3; judged]. | growth-4 |
| a video game (Slay the Spire) | mechanic | The Defect's orbs: elemental spheres channelled into a few slots, each acting every turn, the oldest pushed out and evoked when the slots are full, all raised by Focus | a copy check | cards installed in carriages for the fight and fired in line, each by its own text, with no elements, push-out evoke or Focus | The reference game's own pieces that act by themselves [read: docs/yard/last-train/research/order.md R1, R2]. | order-1 |
| a video game (Slay the Spire) | mechanic | A minion that steals the rarest card from the draw pile and returns it to the hand when it dies (Bronze Orb's Stasis) | a copy check | a carriage taken and given back by the game's own rule | The reference game's own take-and-return rule, the nearest to a rival that steals a carriage. [read: docs/yard/last-train/research/rails.md R36] | rails-46 |
| a video game (Slay the Spire) | mechanic | A thief that steals gold with each attack, flees after it defends, and returns the gold if killed first (Looter's Thievery) | a copy check | a thief with a clock of the game's own | The reference game's own steal-and-escape rule. [read: docs/yard/last-train/research/rails.md R34] | rails-47 |
| a video game (Spiritfarer®: Farewell Edition) | name | Spiritfarer, and its Everdoor | `spiritfarer`, `everdoor` | nothing | the game's title and its gate to the afterlife [read R27] | underworld-14 |
| a video game (Spiritfarer®: Farewell Edition) | look | Spiritfarer's boat with buildings stacked on its deck | eye: a long boat side-on with small houses, a garden and workshops built up its deck in a hand-drawn style, a build grid over it, a ferrymaster with a straw hat | carriages along the track, one after another, each the game's own; no buildings stacked on a deck | Its second store screenshot, the build mode [read: docs/yard/last-train/research/look.md R51, words mine]. | look-26 |
| a video game (Spiritfarer®: Farewell Edition) | mechanic | A vessel of the dead that grows as you build on it, picking up spirits, granting their last wishes and sending them through a door | a copy check | damned passengers who ride to escape with the cow; no door they are sent through and no care routine | Spiritfarer's loop; its makers first set it on a train [read R27, R28] | underworld-13 |
| a video game (StarCraft) | phrase | There is no cow level | `there is no cow level` | nothing | [read: cows R5] StarCraft's cheat code denying the level | cows-13 |
| a video game (Steer Madness) | name | Steer Madness and Bryce the Steer | `steer madness`, `bryce the steer` | nothing | [read: cows R2] the title and its hero | cows-23 |
| a video game (Sunless Skies: Sovereign Edition) | name | Sunless Skies, Failbetter Games' Gothic locomotive role-playing game | `sunless skies` | nothing | The game's title. [read: docs/yard/last-train/research/rails.md R9, R10] | rails-9 |
| a video game (Sunless Skies: Sovereign Edition) | place | The High Wilderness and Fallen London, Sunless Skies' heaven and its setting's city | `high wilderness`, `fallen london` | places named in the game's own words | Its places as its store page and Wikipedia name them. [read: docs/yard/last-train/research/rails.md R9, R10] | rails-11 |
| a video game (Sunless Skies: Sovereign Edition) | look | Sunless Skies' flying steam locomotive over painted dark skies | eye: a small steam locomotive seen from directly above, its headlamp beam ahead, flying past huge dark painted towers and a clock face in violet and amber haze; region names in a serif face | the train on rails, side-on; no flying locomotive and no clock-faced sun | Seen on its store screenshots; the store's line is to sail the stars and murder a sun [read: docs/yard/last-train/research/look.md R40]. | look-22 |
| a video game (Sunless Skies: Sovereign Edition) | mechanic | A steam locomotive captained through a Gothic heaven, balancing fuel, supplies and the crew's terror, with souls among its cargo | a copy check | the damned as passengers in a Western and industrial Hell, not cargo in Victorian space | Sunless Skies' premise as its store page states it; a Hell train carrying souls is its nearest neighbour. [read: docs/yard/last-train/research/rails.md R9] | rails-10 |
| a video game (Super Auto Pets) | name | Super Auto Pets | `super auto pets` | nothing | The game's title [read: docs/yard/last-train/research/order.md R23, R40]. | order-7 |
| a video game (Super Auto Pets) | character | Cow, a Super Auto Pets pet that fills the food shop with two free Milk when bought | eye: a pet called Cow whose act is to stock free Milk; checked by eye against any cow that gives milk to the train's crew | the hero's own milk and udder jokes, written for this game | A cow that gives milk in a game read here; its name is the game's own word, so it is checked by eye [read: docs/yard/last-train/research/order.md R23]. | order-8 |
| a video game (Super Auto Pets) | mechanic | A team of five pets that fights with no input, front pet first, on Faint and Hurt triggers; Tiger repeats the pet ahead, Parrot copies it | a copy check | a hand played each turn beside a train that fires in line; no shop of pets, no team that fights by itself | Super Auto Pets' defining fight [read: docs/yard/last-train/research/order.md R23, R24, R25, R26]. | order-6 |
| a video game (The Bazaar) | name | The Bazaar | `the bazaar` | nothing | The game's title [read: docs/yard/last-train/research/order.md R35]. | order-10 |
| a video game (The Bazaar) | phrase | Multicast, The Bazaar's word for an item used more than once each time it fires | `multicast` | the game's own word for a carriage that fires again | The Bazaar's keyword [read: docs/yard/last-train/research/order.md R30]. | order-11 |
| a video game (The Bazaar) | mechanic | Items on a board that fire on real-time cooldowns, sped by Haste and Charge, stopped by Slow and Freeze, used again by Multicast | a copy check | turns, not cooldowns; one fixed order from the locomotive to the caboose | The Bazaar's defining board [read: docs/yard/last-train/research/order.md R29, R30, R31, R32]. | order-9 |
| a video game (The Final Station) | name | The Final Station, a 2016 side-scrolling train game | `the final station` | a last stop named in the game's own words | The game's title, a phrase a train game's last act could reach for. [read: docs/yard/last-train/research/rails.md R3, R4] | rails-3 |
| a video game (The Final Station) | look | The Final Station's side-on pixel train in silhouette under pale skies | eye: a dark grey locomotive and carriages side-on in small pixel art, crossing desert or sea in pastel pink, cream and pale blue light; buildings as dark silhouettes; a crafting tablet in green at the lower right | a side-on train is the owner's own ask (LN221); its finish, scale and skies are the game's own | Seen on its six store screenshots [read: docs/yard/last-train/research/look.md R38, words mine]. | look-20 |
| a video game (The Final Station) | mechanic | Survivors fed and healed aboard between stations, and a hidden code to find at each station before the train will move | a copy check | passengers and stops of the game's own rules | The Final Station's two halves as Wikipedia states them. [read: docs/yard/last-train/research/rails.md R4] | rails-4 |
| a video game (The Secret of Monkey Island: Special Edition) | phrase | You fight like a dairy farmer! How appropriate. You fight like a cow! | `fight like a dairy farmer`, `you fight like a cow` | nothing | [read: cows R73] the insult and its comeback | cows-52 |
| a video game (The Secret of Monkey Island: Special Edition) | mechanic | Insult sword fighting: duels won by matching each insult with its comeback | a copy check | nothing | [read: cows R73; read: cows R76] the duel system | cows-53 |
| a video game (Train Valley 2) | look | Train Valley 2's low-poly island maps | eye: toy-like low-poly islands seen from above, coloured tracks looping between stations, mountains and towns, in bright daylight | the game's own map, if any | Seen on its six store screenshots [read: docs/yard/last-train/research/look.md R41, words mine]. | look-23 |
| a video game (Undead Nightmare) | name | Undead Nightmare | `undead nightmare` | nothing | the expansion's title [read R49] | underworld-44 |
| a video game (Undertale) | name | Undertale and Sans the skeleton | `undertale`, `sans the skeleton`, `snowdin` | nothing | [read: cows R16; read: cows R75] the title, the character and the town | cows-58 |
| a video game (Unrailed!) | name | Unrailed!, Indoor Astronaut's co-op track-building game | `unrailed` | nothing | The game's title. [read: docs/yard/last-train/research/rails.md R7, R8] | rails-7 |
| a video game (Unrailed!) | look | Unrailed!'s voxel worlds and the track laid tile by tile | eye: an isometric world of coloured cubes, green woods, cyan water, orange lava, a little train on a track laid one tile at a time ahead of it | the game's own ground; no cube worlds | Seen on its six store screenshots [read: docs/yard/last-train/research/look.md R39, words mine]. | look-21 |
| a video game (Unrailed!) | mechanic | Track crafted from gathered wood and iron and laid by hand ahead of a train that never stops | a copy check | a way ahead that changes by the game's own rules, not track the player lays | Unrailed!'s defining rule, as its store page and Wikipedia state it. [read: docs/yard/last-train/research/rails.md R7, R8] | rails-8 |
| a video game (Vampire Survivors) | name | Vampire Survivors | `vampire survivors` | nothing | The game's title [read: docs/yard/last-train/research/order.md R48]. | order-21 |
| a video game (Vampire Survivors) | mechanic | Up to six weapons that fire on their own cooldowns while the player moves; a maxed weapon and its passive item evolve at a chest | a copy check | carriages that fire in line each turn, with the hand still played | Vampire Survivors' weapons [read: docs/yard/last-train/research/order.md R48]. | order-22 |
| a video game (Weird West: Definitive Edition) | character | Weird West's pigman, a human brain in a body of stitched pig parts | eye: a gunslinging man-pig, his body stitched together from pig parts | the cow is a whole cow, not a stitched animal with a human mind | one of the game's five heroes, an animal hero in a supernatural Western [read R41] | underworld-35 |
| a video game (Weird West: Definitive Edition) | look | Weird West's isometric dark rooms and its violet ability wheel | eye: small figures seen from above at an angle in dark wooden rooms lit by lamps, a teal crypt, a violet radial menu at the lower right, yellow ability tiles | the game's own camera and menus | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R30, words mine]. | look-13 |
| a video game (West of Dead) | name | West of Dead | `west of dead` | nothing | the game's title [read R44] | underworld-36 |
| a video game (West of Dead) | look | West of Dead's black ground cut by white light, and its burning-skulled gunslinger | eye: near-total black, shapes picked out in hard white and orange lamp light like a comic's inks, a gunslinger whose head is a flaming skull | the game's own hero, a cow; light and dark of the game's own | Seen on its six store screenshots; the store sets it in Purgatory [read: docs/yard/last-train/research/look.md R31, words mine]. | look-14 |
| a video game (West of Dead) | mechanic | Purgatory, Wyoming, 1888: an afterlife that takes its form from the memories, culture or beliefs of the souls who pass through | a copy check | a Cow Hell that is the Devil's own works, not a place shaped by its souls' memories | the game's premise, from its store page [read R44] | underworld-37 |
| a video game (Wildfrost) | name | Wildfrost and Snowdwell | `wildfrost`, `snowdwell` | nothing | Its title and town [read: genre R38, R45]. | genre-33 |
| a video game (Wildfrost) | look | Wildfrost's snowy cosy painted look, units as cards standing on a board | eye: round small figures in winter clothes on card frames set on a two-row board, snow, pale blue daylight and warm amber interiors | the game's own figures and ground | Seen on its store screenshots [read: docs/yard/last-train/research/look.md R47, words mine]. | look-8 |
| a video game (Wildfrost) | mechanic | Companions and Clunkers placed on the field, acting when their counter reaches 0; Scrap lost one a hit; recall to the discard pile | a copy check | carriages that act every turn in order | Its field [read: genre R37, R38, R39]. | genre-34 |
| an organisation (Hells Angels Motorcycle Club) | name | the Hells Angels, and the 1930 film Hell's Angels | `hells angels`, `hell's angels` | riders or demons named in the game's own words | an outlaw motorcycle club incorporated under that name; a 1930 film holds the title too [read R70, R71] | underworld-63 |
| this yard's game (Everybody Back In) | name | Everybody Back In, the third game's title (id beast) and one of its cards | `everybody back in` | last-train's own lines; herding the damned aboard with 'everybody back in' echoes the third game. A reuse is a choice, said in the stage that makes it, never a default. | The third game's title and card [read: docs/yard/last-train/research/what-binds.md R10]. | house-22 |
| this yard's game (Everybody Back In) | name | Head Count, the third game's card, and the head count its cells pay by | `head count` | last-train's own names; a head of cattle is a cow pun a writer reaches for. A reuse is a choice, said in the stage that makes it, never a default. | The third game's card and growth system [read: docs/yard/last-train/research/what-binds.md R10]; the pun is near [judged]. | house-27 |
| this yard's game (Everybody Back In) | name | Room for One More, the third game's card | `room for one more` | last-train's own lines for the damned picked up (LN213). A reuse is a choice, said in the stage that makes it, never a default. | The third game's card [read: docs/yard/last-train/research/what-binds.md R10]; a carriage taking on the damned is the same phrase [judged]. | house-28 |
| this yard's game (Everybody Back In) | character | The Beast, the third game's hero | eye | last-train's cow. 'Beast' is the common word for a head of cattle and the Beast of Revelation is public domain: a reader checks a use. A reuse is a choice, said in the stage that makes it, never a default. | The third game's hero [read: docs/yard/last-train/research/what-binds.md R10]; the word alone is common [judged]. | house-23 |
| this yard's game (Everybody Back In) | character | The Porter, the third game's villain, who holds every door open ('After you') | eye | A porter on a train is a common job; a villain who holds every door open is the third game's. A reuse is a choice, said in the stage that makes it, never a default. | The third game's villain [read: docs/yard/last-train/research/what-binds.md R10]; the word alone is common, so a reader checks it [judged]. | house-24 |
| this yard's game (Everybody Back In) | character | The Counting Man, the Director and SCP-3125, the third game's bosses | `counting man`, `scp-3125` | last-train's own bosses (LN220). A reuse is a choice, said in the stage that makes it, never a default. | The third game's bosses [read: docs/yard/last-train/research/what-binds.md R10]. | house-25 |
| this yard's game (Everybody Back In) | character | Nan, Gus, Ruth and the Thing from the Bottom, the third game's recurring cast | `thing from the bottom` | last-train's own cast. Nan, Gus and Ruth are common names: a reader checks them. A reuse is a choice, said in the stage that makes it, never a default. | The third game's cast [read: docs/yard/last-train/research/what-binds.md R10]. | house-26 |
| this yard's game (Everybody Back In) | place | The Deep Cells, the Offices and the Yard, the third game's acts | `deep cells` | last-train's own places. A reuse is a choice, said in the stage that makes it, never a default. | The third game's acts [read: docs/yard/last-train/research/what-binds.md R10]. | house-31 |
| this yard's game (Everybody Back In) | mechanic | The pen: Fright to a thing's nerve; at the press things at their nerve run into the pen; bars hold; a shut door cages | a copy check | last-train's foes are fought, and the train acts every turn by itself. | The third game's defining module [read: docs/yard/last-train/research/what-binds.md R10]. | house-29 |
| this yard's game (Everybody Back In) | mechanic | The hundred days chalked on a door | a copy check | last-train's own counts, held to L75. | The third game's count [read: docs/yard/last-train/research/what-binds.md R10; read: docs/yard/beast/research/what-binds.md R4]. | house-30 |
| this yard's game (Her Mark) | name | Her Mark, the first game's title (id four-dollars) | `her mark` | last-train's own title; a branding line that says a cow bears 'her mark' echoes the first game. A reuse is a choice, said in the stage that makes it, never a default. | The first game's title [read: docs/yard/last-train/research/what-binds.md R8]; a brand on a cow is a pun a writer reaches for [judged]. | house-1 |
| this yard's game (Her Mark) | name | Double Shift, the first game's rare skill card (raises the spend limit by 2 for the turn, exhausts) | eye | The owner's Double Shift (LN217) is his own word for last-train; the first game's card of that name is a different card. A reuse is a choice, said in the stage that makes it, never a default. | Found in the first game's cards [read: docs/yard/last-train/research/what-binds.md R8]; the name is in own.txt, so it takes no match string [read: docs/yard/last-train/research/what-binds.md R1]. | house-7 |
| this yard's game (Her Mark) | character | Augie Sloane, the ex-cop detective | `augie sloane` | last-train's own hero, the cow. A reuse is a choice, said in the stage that makes it, never a default. | The first game's hero [read: docs/yard/beast/research/what-binds.md R11]. | house-2 |
| this yard's game (Her Mark) | character | Dot Pruitt and Ida Pruitt, the girl sold on account and her mother | `dot pruitt`, `ida pruitt` | last-train's own cast. A reuse is a choice, said in the stage that makes it, never a default. | The first game's hook and recurring cast [read: docs/yard/beast/research/what-binds.md R11]. | house-3 |
| this yard's game (Her Mark) | character | Alderman Corwin Ashworth, the villain in gray gloves | `corwin ashworth`, `alderman ashworth` | last-train's own villain. A reuse is a choice, said in the stage that makes it, never a default. | The first game's villain behind its three bosses [read: docs/yard/beast/research/what-binds.md R11]. | house-4 |
| this yard's game (Her Mark) | character | Silas Fenn, the Ragman, and Mayor Ambrose Hale, the first two bosses | `silas fenn`, `ambrose hale`, `mayor hale` | last-train's own bosses (LN220). A reuse is a choice, said in the stage that makes it, never a default. | Act 1's and Act 2's bosses [read: docs/yard/beast/research/what-binds.md R11]. | house-5 |
| this yard's game (Her Mark) | character | Dead Man, the first game's Act 3 foe | eye | last-train's own foes; the owner's Dead Man's Switch is his own word. A reuse is a choice, said in the stage that makes it, never a default. | Found in the first game's Act 3 foes [read: docs/yard/last-train/research/what-binds.md R8]; a match would flag the owner's own card, so a reader checks it [judged]. | house-8 |
| this yard's game (Her Mark) | place | Harrow, the city, 1931 | eye | last-train's own places. 'Harrow' is also a farm tool, and the Harrowing of Hell is public domain: a reader checks a use. A reuse is a choice, said in the stage that makes it, never a default. | The first game's city [read: docs/yard/last-train/research/what-binds.md R8]; the word alone is common, so a reader checks it [judged]. | house-6 |
| this yard's game (Her Mark) | mechanic | The first game's turn: a card played for energy, or kept in hand and spent at the turn's end for symbols that fill a case's steps | a copy check | last-train's play-or-install, whose second use builds a train that stays and fires. | The first game's turn [read: docs/yard/beast/research/what-binds.md R11; read: docs/yard/last-train/research/engine-costs.md R2]. | house-9 |
| this yard's game (Her Mark) | mechanic | Drunk, the first game's risk: a drink now, its cost on later turns | a copy check | last-train's own risk, if it has one. | The first game's risk module [read: docs/yard/last-train/research/engine-costs.md R2]. | house-10 |
| this yard's game (Mothlight) | name | Mothlight, the Moth game's title | `mothlight` | last-train's own title. A reuse is a choice, said in the stage that makes it, never a default. | The Moth game's title [read: docs/yard/last-train/research/what-binds.md R11]. | house-32 |
| this yard's game (Mothlight) | name | The night ferry guided home by three beacons | `night ferry` | last-train's train, which the cow rides and stole; a ferry of the dead is public domain, the Moth game's night ferry is its own. A reuse is a choice, said in the stage that makes it, never a default. | The Moth game's hook [read: docs/yard/last-train/research/what-binds.md R11]. | house-36 |
| this yard's game (Mothlight) | character | Pip, the Moth game's hero | eye | last-train's cow. 'Pip' is a common word: a reader checks it. A reuse is a choice, said in the stage that makes it, never a default. | The Moth game's hero in its words [read: docs/yard/last-train/research/what-binds.md R11]. | house-33 |
| this yard's game (Mothlight) | character | The Buoy King, Mother of Bells and the Last Eclipse, the Moth game's bosses | `buoy king`, `mother of bells`, `last eclipse` | last-train's own bosses (LN220). A reuse is a choice, said in the stage that makes it, never a default. | The Moth game's bosses [read: docs/yard/last-train/research/what-binds.md R11]. | house-35 |
| this yard's game (Mothlight) | place | Glass Harbour, the Drowned Choir and Midnight Sound, the Moth game's three coasts | `glass harbour`, `drowned choir` | last-train's own places. 'Midnight sound' is a common phrase: a reader checks it. A reuse is a choice, said in the stage that makes it, never a default. | The Moth game's acts [read: docs/yard/last-train/research/what-binds.md R11]. | house-34 |
| this yard's game (Mothlight) | mechanic | The wick: end the turn with exactly one energy to gain Grit | a copy check | last-train's own turn. | The Moth game's defining module [read: docs/yard/last-train/research/what-binds.md R11]. | house-37 |
| this yard's game (The King Below) | name | The King Below, the second game's title (id delve) | `the king below` | last-train's own title and its own Hell's ruler. A reuse is a choice, said in the stage that makes it, never a default. | The second game's title [read: docs/yard/last-train/research/what-binds.md R9]. | house-11 |
| this yard's game (The King Below) | name | Drive Home, the second game's starter card | `drive home` | last-train's own card names; a cattle-drive pun on 'drive home' echoes the second game. A reuse is a choice, said in the stage that makes it, never a default. | The second game's starter card [read: docs/yard/last-train/research/what-binds.md R9]; a cattle drive is a cow pun a writer reaches for [judged]. | house-16 |
| this yard's game (The King Below) | name | Raise the Fold, the second game's card | `raise the fold` | last-train's own card names; a fold is a pen for stock. A reuse is a choice, said in the stage that makes it, never a default. | The second game's card [read: docs/yard/last-train/research/what-binds.md R9]. | house-17 |
| this yard's game (The King Below) | character | Wren, Keld, Tansy and Marl, the second game's hero and recurring cast | `keld` | last-train's own cast. Wren, Tansy and Marl are common words (a bird, a plant, a soil): a reader checks them. A reuse is a choice, said in the stage that makes it, never a default. | The second game's cast [read: docs/yard/last-train/research/what-binds.md R9]. | house-12 |
| this yard's game (The King Below) | character | The King, the ruler under the ground who sends his things up every night to pull the hero's house down | eye | last-train's Devil, who must be more than a ruler below sending things up (Q-house-9). A reuse is a choice, said in the stage that makes it, never a default. | The second game's villain [read: docs/yard/last-train/research/what-binds.md R9]; the words are common, so a reader checks a use [judged]. | house-13 |
| this yard's game (The King Below) | character | The Great Tor and the Mason, the second game's first two bosses | `great tor` | last-train's own bosses (LN220). 'The Mason' is a common trade: a reader checks it. A reuse is a choice, said in the stage that makes it, never a default. | The second game's bosses [read: docs/yard/last-train/research/what-binds.md R9]. | house-14 |
| this yard's game (The King Below) | place | The Long Meadow and the King's Stair, the second game's first two acts | `long meadow`, `king's stair` | last-train's own places; a pasture pun on 'the long meadow' echoes the second game. A reuse is a choice, said in the stage that makes it, never a default. | The second game's acts [read: docs/yard/last-train/research/what-binds.md R9]; a meadow is a cow's place, so the pun is near [judged]. | house-15 |
| this yard's game (The King Below) | mechanic | The course: a row of blocks fired left to right by one Work; built things keep their block and fire at every Work; a card's width is its only cost; no energy | a copy check | last-train's train: every card played with energy or installed; installed cards stay for the fight and the train is never laid again; foes act on it. | The second game's defining module [read: docs/yard/last-train/research/what-binds.md R9; read: docs/yard/last-train/research/engine-costs.md R19]. | house-18 |
| this yard's game (The King Below) | mechanic | Swing Through: fire the next card on the row twice | a copy check | The owner's Double Shift (LN217), built as given, reads the carriage before it; the line that keeps it the train's is T3's. | The second game's act-again card [read: docs/yard/last-train/research/engine-costs.md R19]. | house-19 |
| this yard's game (The King Below) | mechanic | The noise: an arrival told now, brought in a turn later, billed at a later turn's start | a copy check | last-train's own risk and arrivals. | The second game's risk module [read: docs/yard/last-train/research/engine-costs.md R20]. | house-20 |
| this yard's game (The King Below) | mechanic | The forge: ore dug in a fight raises a card's tier between fights | a copy check | last-train's own growth between fights. | The second game's act between fights [read: docs/yard/last-train/research/engine-costs.md R2]. | house-21 |
