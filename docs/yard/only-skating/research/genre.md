# The roguelike deckbuilder, and the deckbuilders whose turn builds a chain

Stage T1 research for `only-skating`, round 1, unit `genre`, read on 2026-12-13. It reads what a player of a roguelike
deckbuilder expects (B5.25-kind), the deckbuilders whose turn builds a chain that is cashed or lost (LN258, LN263),
the card games about a sport or a stunt, skating first, and how a growing deck stays worth more than a thin one when
the turn is a chain (LN76, L5, L80). It adopts last-train's table of the kind (`docs/yard/last-train/research/genre.md`,
section 2), beast's six growth games (`docs/yard/beast/research/growth.md`, section 8), delve's fifteen deckbuilders
(`docs/yard/delve/research/deckbuilders.md`) and the LN177 share (`docs/yard/research/reference-mechanic-share.md`),
and does not read them again. It proposes no card, rule, number or name for only-skating: it ends in questions [read:
the architect's contract, unit 3; inferred: from rule 11 of that contract].

Tags: `read` (a source states it; its id is a row of this file's References table, or a path names another file),
`counted` (counted here, with the population), `inferred` (follows from the named claims), `judged` (my opinion)
[read: the architect's contract, rule 3].

## 1. Findings

- **A skating deckbuilder came out a month ago, and it is the nearest work.** Grab Your Deck (released 2026-11-11)
  builds each trick from cards ("A Kickflip plus two Shove-its become a Tre Flip"), links tricks with a manual or a
  grind that raises the line's multiplier, spends a balance meter of ten pips with every trick, keeps a quarter of the
  line on a bail, changes scoring with stickers, and runs a three-city tour with a boss in each [read R27, R28]. The
  tabletop game Skate Summer (2022) already plays a line of tricks on a balance track that is landed or bailed, and a
  bail loses half the round's currency [read R31]. Only-skating's own ground against both is the owner's: a grim far
  future and parties after the skater (LN258 to LN261, read through LN274) [judged].
- **The skating combo's arithmetic is Balatro's.** In the founder's series each trick adds its value to a base score
  and 1 to a multiplier, and the combo scores base times multiplier [read R25]. Balatro scores a hand as chips times
  mult [read R5]. Its maker: "I could replace the word 'blind' with 'enemy' and 'chips' with 'points' and it would be
  functionally identical" [read R2]. So a skating count cashed as points times a multiplier reads as Balatro unless
  something else carries the turn [inferred: from R2, R5 and R25].
- **Where the player picks when to cash a chain, something can break it, and the two are what the player weighs.**
  Fights in Tight Spaces gains 1 combo for each attack that lands, loses combo when the agent moves, and cashes it in
  cards that "End Combo" [read R10, R11]. The founder's series cashes on landing, Grab Your Deck keeps a quarter on a
  bail, and Skate Summer loses half the round's Flames [read R25, R28, R31]. The Watcher's Wrath doubles damage dealt
  and taken until she leaves it [read R23]. Magic's storm cashes every spell cast earlier in the turn in one card
  [read R19].
- **Most chains end with the turn.** Fights in Tight Spaces' combo meter is "for that turn" [read R12]. The Silent's
  counters, storm and Hearthstone's Combo count cards played this turn [read R19, R21; read:
  docs/yard/research/reference-mechanic-share.md, section 6]. Three read chains outlast the turn: the Watcher's stance,
  and Balatro's Ride the Bus and Obelisk, which grow with each consecutive hand and reset when the run of hands breaks
  [read R6, R23].
- **The makers cap or answer long chains, and say so.** Slay the Spire's Time Eater ends the turn after 12 cards, the
  curse Normality allows three cards a turn, and the boss relic Velvet Choker allows six [read R24]. Mega Crit calls
  going infinite "the number one thing we try to make really rare" [read: docs/yard/research/card-craft.md, finding 7].
  Mark Rosewater calls storm "probably the most broken mechanic we've ever created" [read R19]. Hearthstone's Max
  McCall wants combo decks "at the same level that we want other decks", and nerfs them when they are popular, since
  they "try to avoid interacting with their opponents as much as possible" [read R22].
- **A thin deck finds its chain more often, and the games that keep a large deck worth building put the chain's
  multipliers outside the deck.** Balatro's 40-card Abandoned Deck makes "all poker hands" easier to draw [read R5].
  The Watcher's infinite needs a deck slimmed until she can hold all of it, and Cobalt Core loops with 10 cards or fewer
  [read R23; read: docs/yard/delve/research/deckbuilders.md R23]. Yet one expert's 120 winning Ascension 20 decks end
  at a median of 33 cards [read: docs/yard/last-train/research/growth.md R4]. Balatro's jokers sit in five slots and are
  "not played alongside standard cards or included in Decks" [read R4], and Grab Your Deck's stickers change "every
  scoreline" [read R27]. A large deck then adds kinds of card to the chain without diluting its multipliers [inferred:
  from R4 and R27; read: docs/yard/beast/research/growth.md, section 2.2].
- **Whether a repeated move pays or decays decides whether variety is worth a card.** The founder's series degrades a
  trick repeated in a combo (a THPS3 kickflip: 100, 75, 50, 25, 10), and Balatro's Obelisk grows only while the most
  played hand is not played [read R6, R25]. Grab Your Deck pays repeats "×2 to ×5" [read R28]. Decay rewards a deck of
  many kinds, and paying for repeats rewards a thin deck of one kind [inferred: from R6, R25 and R28].
- **Where the chain is the game, a large share of the pool acts on it.** 95 of Balatro's 150 jokers add chips, mult or
  a multiplier to the score, or retrigger cards (63.3%) [counted: the Balatro Wiki's seven function categories, R4,
  2026-12-13]. The Watcher puts 24 of her 75 cards on her stances (32.0%) [read:
  docs/yard/research/reference-mechanic-share.md, section 2]. 32 of 141 Fights in Tight Spaces card pages name combo in
  their own text (22.7%) [counted: R10, section 6].
- **The chain games with a place price movement against the chain.** Fights in Tight Spaces made its combo system so
  movement would not become "wildly overpowered" [read R7]. Cobalt Core's makers made movement "a resource that you can
  build up and spend for big, exciting payoff turns" [read R15]. Each Shogun Showdown move takes a turn [read R16]. Neon
  White gives up a weapon for each movement ability [read R13].

## 2. The kind: what a player of the roguelike deckbuilder expects

D2e. Last-train's table of the kind, its first two columns taken as read there, and a third column on what a skating
turn changes [read: docs/yard/last-train/research/genre.md, section 2; inferred: from LN258, LN259, LN260, LN261,
LN263 and each row's Cite cell].

| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it | What a skating turn changes about it | Cite |
|---|---|---|---|
| A run of three acts on a map: the whole act visible, each room's kind shown before the choice, the boss at the top | Map screen; an act is 15 floors and a boss | Skating runs are sessions at spots: Grab Your Deck tours three cities of spots and a boss competition, and the founder's series sets goals that need a combo. A map of spots keeps the chosen route the kind expects | [read R25, R28; inferred: from R28] [read: docs/yard/last-train/research/genre.md, section 2] |
| A weak starter deck that the run builds over | The Ironclad's 5 Strikes, 4 Defends and a Bash | Grab Your Deck starts "with a basic deck … of tricks". A starter trick is weak if a reward trick beats it in a line, not alone (section 5) | [read R28] [read: docs/yard/last-train/research/genre.md, section 2; inferred: from section 5] |
| Each turn: draw 5, spend 3 energy, play cards, end the turn; a hand of at most 10 | Slay the Spire and Monster Train alike | A skating turn is a line: tricks played in order into one count, cashed on landing or lost on a bail. Grab Your Deck and Skate Summer spend balance instead of, or beside, energy | [read R27, R31; inferred: from LN263 and R25] [read: docs/yard/last-train/research/genre.md, section 2] |
| Foes show what they will do before they do it: an intent glyph with damage and hits | Combat screen | The owner's parties are after the skater (LN259 to LN261). An intent must also show what it does to a line in progress: a hit that ends the chain is a bail the player can see coming | [inferred: from LN259, LN260, LN261 and R10] [read: docs/yard/last-train/research/genre.md, section 2] |
| Every pile can be opened: draw (sorted, not in draw order), discard, exhaust | Combat screen | The line is a fourth place: the tricks played this turn and the count they build. Grab Your Deck names the trick live as cards are added | [read R27; inferred: from R25] [read: docs/yard/last-train/research/genre.md, section 2] |
| A card type that stays for the fight once played: the Power | Every character's pool, 51 of 300 cards | Whether a chain outlives the turn is open: Fights in Tight Spaces' combo ends with the turn, the Watcher's stance does not (section 3) | [read R12, R23] [read: docs/yard/last-train/research/genre.md, section 2] |
| After a fight, three cards offered: take one or skip | Card reward screen | A trick offered is weighed by what it adds to a line. Fights in Tight Spaces' Lean Decker pays £20 for each card skipped | [read R11] [read: docs/yard/last-train/research/genre.md, section 2; inferred: from section 5] |
| Rest: heal 30% of max HP, or upgrade one card | Rest site | Grab Your Deck upgrades cards "at the bench" and merges them into new ones | [read R27] [read: docs/yard/last-train/research/genre.md, section 2] |
| Pay to remove a card: 75 gold, 25 more each use | Merchant | Removal makes a chain likelier, as the 40-card Abandoned Deck makes every poker hand easier to draw | [read R5] [read: docs/yard/last-train/research/genre.md, section 2; inferred: from section 5] |
| Relics that rewrite a rule, and boss relics that share one upside and differ in their price | About 12 to 16 relics a run | Balatro's jokers and Grab Your Deck's stickers hold the chain's multipliers outside the deck | [read R4, R27] [read: docs/yard/last-train/research/genre.md, section 2] |
| The fight's layout: heroes left, enemies right, cards along the bottom | Reviewers call it samey | A skater moves. Fights in Tight Spaces, Cobalt Core and Shogun Showdown put the hero on a grid, a lane or a line; where the skater rides is the look reader's | [read R7, R15, R17] [read: docs/yard/last-train/research/genre.md, section 2; inferred: from LN258] |
| Map, relics and a difficulty ladder like Slay the Spire's | Monster Train was called "so similar" for them while its fight differs | A skating turn does not escape the comparison if the run around it is Spire's | [read: docs/yard/last-train/research/genre.md, section 2] |
| A deck view of every card, with the upgrade toggle | Deck view | Balatro added a deck view after testers were seen tracking the cards left by hand; Grab Your Deck 1.2 put the deck at the end of the hand, clickable | [read R3, R28] [read: docs/yard/last-train/research/genre.md, section 2] |

- **What skating could take from the kind.** A turn of cards played in order already exists in the kind (Shogun
  Showdown's queue of three, the Silent's cards-played counters) [read R17; read:
  docs/yard/research/reference-mechanic-share.md, section 6]. A run of sessions at spots fits the kind's map [inferred:
  from the first row of D2e].
- **What skating could lose from the kind.** A line that cashes only on landing makes the hand a sequence, and the
  kind's turn is a set of plays against intents [inferred: from the third row of D2e]. A pursuer that ends a line
  changes what an intent must show [inferred: from the fourth row of D2e].

## 3. Deckbuilders whose turn builds a chain

D2. One row a game. The Cite cell covers the row; a makers' reason marked "not found" was searched for and not found
(Not reached) [read: each row's Cite cell].

| Game | What chains in a turn | The count the chain builds, and what resets it | What a broken chain loses | What ends a chain on purpose | Movement in the turn | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|
| Slay the Spire, the Silent | Cheap cards and 0-cost Shivs played in one turn | Cards played and Attacks played this turn, read by A Thousand Cuts, After Image, Choke, Finisher and the relics Kunai, Shuriken and Ornamental Fan (every 3 Attacks); reset each turn | Nothing; the count only stops | Energy and hand run out; Time Eater ends the turn at 12 cards, Normality at 3, Velvet Choker at 6 | None | Going infinite is "the number one thing we try to make really rare"; a combo is acceptable when "rare and difficult to pull off" | [read R24; read: docs/yard/research/reference-mechanic-share.md, section 6; read: docs/yard/research/card-craft.md, finding 7; read: docs/yard/research/spire-economy.md, Findings] |
| Slay the Spire, the Watcher | Stance changes: Calm, Wrath, Divinity | The stance itself, kept across turns; Wrath doubles damage dealt and taken; leaving Calm gives 2 energy; 10 Mantra enters Divinity (triple damage, 3 energy), which ends at the next turn's start | Stranded in Wrath on a turn the foe attacks: double damage taken | Leave Wrath for Calm, or an "Empty" card leaves the stance; a Calm-to-Wrath swap with 1-cost cards is energy-neutral | None | Not found; the wiki: she is "on average, much more powerful than the original 3 classes" | [read R23] |
| Balatro | Up to five cards played as a poker hand | Chips times mult; each hand scored alone; Ride the Bus (+1 mult a consecutive hand with no scoring face card) and Obelisk (X0.2 a consecutive hand without the most played hand) carry a count across hands | Ride the Bus and Obelisk reset to their start | Playing the hand; 4 hands and 3 discards a round | None; jokers' order in their row matters | "almost all balance changes can be made by changing a number"; no score preview, so a hand is played on suspense | [read R1, R3, R5, R6; read: docs/yard/delve/research/deckbuilders.md R14; read: docs/yard/research/card-craft.md, finding 14] |
| Fights in Tight Spaces | Attacks, pushes and moves from a hand, paid in momentum | Combo: +1 for each attack that lands (a push or pull counts as an attack); moving loses combo (Flash Kick's step back costs the 1 its hit gives); Slip keeps it and Swap adds 1; capped (Combo Captain +5, Overdrive uncaps it); "for that turn" | Combo spent by moving, and the turn's end | Cards that "End Combo" cash it: Combo Finisher (needs 3), 540 Kick, Headbutt, Bank Combo | A grid: step, slip, shift, push, pull, swap | Added in 2020 to reward "uninterrupted strings of attacks"; the combo system was made so movement would not become "wildly overpowered", and it asks "do you wait to build up combo for a powerful attack or take out an enemy early on to give yourself more space?" | [read R7, R9, R10, R11, R12] |
| Neon White | Cards picked up in a level, each fired as a gun or discarded for a movement ability | No count; the level's clock; at most two kinds of card held, three of a kind | Time | The level's end | First-person; Godspeed dashes chained through a level | Drawing random weapons "wasn't fun at all", so the deck was cut and discard-for-movement added "risk/reward"; only "the seven or so simplest" abilities kept | [read R13, R14] |
| Cobalt Core | Attacks, shields and moves from a 5-card hand, 3 action points | No chain count; Evade is a status spent to move; Heat of 3 or more at the end of a turn costs 1 hull | Nothing read | Not read | A ship slides left and right in a row to align its parts | Movement as "a resource that you can build up and spend for big, exciting payoff turns" | [read R15; read: docs/yard/delve/research/deckbuilders.md R20, R21, R22] |
| Shogun Showdown | Tiles queued, up to three, then unleashed in order | The queue; a "combo kill" is several kills in one turn, which Combo-shop skills pay for | A queued tile is spent whether it hits or not | Unleashing the queue | A one-row track: step or turn, each a turn | "Every action … takes a turn"; the challenge "lies in smart positioning on the 1D grid" | [read R16, R17] |
| Hearthstone, Combo | Cards played earlier in the turn | "A bonus if you already played a card this turn"; reset each turn | The bonus only | Not read | None | McCall: combo decks "add some texture to the ladder"; the popular ones that avoid interaction are nerfed | [read R21, R22] |
| Magic: The Gathering, storm | Spells cast in one turn | "Copy it for each other spell that was cast before it this turn" (rule 702.40a); reset each turn | Nothing | The storm card is the finisher | None | Made by Brian Tinsman for Scourge's "spells matter" theme; "It was clear that we had underestimated its power level"; Rosewater: "probably the most broken mechanic we've ever created" | [read R18, R19] |
| Grab Your Deck | Trick cards fused into one trick, then tricks linked into a line | A whole-number MULT; a manual or grind link adds +1×, a slide doubles it; each trick takes balance from a meter of ten pips | A bail keeps a quarter of the line (half before version 1.2) | "Plant the landing" | None read | Version 1.2: links carry the line and "the next trick keeps its balance, so a combo is a real risk"; the UI was rebuilt because feedback called it "cluttered, confusing, and overly wordy" | [read R27, R28] |

- **The count, by game.** The founder's series adds 1 to its multiplier per trick and, in its early games, 0.5 per half
  turn of rotation; its designer gave the multiplier's range in 2001 as "Unlimited" [read R25, R26]. Fights in Tight
  Spaces caps its combo and sells the cap's lift [read R11]. Grab Your Deck spends balance per trick [read R28]. The
  read chains differ in what bounds them: a cap, a meter, a turn's cards, or nothing [inferred: from D2].
- **The finisher.** Fights in Tight Spaces, storm and the founder's series each cash the chain at one point that the
  player picks: an End Combo card, the storm spell, the landing [read R10, R19, R25]. Balatro cashes every hand [read
  R5]. A chain whose cash-in is chosen asks when to stop, which Skate Summer's reviewer calls the game at its best:
  "debating whether to play that one last Trick" [read R31; inferred: from R10, R19 and R25].
- **Thresholds inside a turn.** Fights in Tight Spaces' cards that need 2 or 3 combo, and the Watcher's 10 Mantra for
  Divinity, read a count against a fixed mark within a turn [read R10, R23]. The owner's 720 is such a mark if the turn
  counts spin [inferred: from R10, R23 and LN264].

## 4. Sports and stunt card games

### 4.1 The searches

Searched on 2026-12-13 [read R29; counted: the store's result counts for each query].

- **Steam, by tag.** Skateboarding with Card Game: 2 games; with Deckbuilding: 3; with Card Battler: 2; with Roguelike
  Deckbuilder: 1 (Grab Your Deck). Skating with Card Game: 1; with Deckbuilding: 0. BMX with Card Game: 1. Sports with
  Roguelike Deckbuilder: 48; with Deckbuilding: 144; with Card Battler: 140 [counted: R29].
- **Steam, by term.** "skate deckbuilder": 0; "skateboard card": 17, none a card game about skating; "stunt
  deckbuilder": 1, a superhero tactics game [counted: R29; read R35].
- **What the skating tags hold.** Of the four games under Skateboarding or Skating with a card tag, one is a skating
  card game (Grab Your Deck). Rogueball Recess is a schoolyard team auto-battler, エモンズバウト (Emons Bout) a rhythm card
  battler set in streets, and Escape of Mari an arcade game; Radical Zomboarding, under Sports with Deckbuilding, is a
  roguelike snowboarding shooter with perks; MEDAL WINNERS, under BMX with Card Game, is a many-sport medal game
  [read R35].
- **Sports roguelike deckbuilders are many and new.** Of the 48 under Sports with Roguelike Deckbuilder, the store
  gave a review count for two (Clutchtime 182, Squiggle Football 144); Golfie (280) and NUTMEG! (421) sit under Sports
  with Deckbuilding [counted: R29, R30]. Rows below go to every skating card game found and to those four, the
  most-reviewed [judged].
- **BoardGameGeek was out of reach** (Not reached). Tabletop skating card games were found by a web search and read on
  their reviewers' and sellers' pages [read R31, R32, R33].

### 4.2 The games

D2s. One row a game [read: each row's Cite cell].

| Game | The sport | How its cards are the sport's moves | What a run is | Cite |
|---|---|---|---|---|
| Grab Your Deck (video, 2026) | Street and park skateboarding | Each card is a trick primitive (flip, shove-it, spin, grab, an Ollie for air); cards played together fuse into a named trick ("over 31,000 named tricks"); manuals and grinds link tricks into a line; four of one type in a trick is "that type's flush" | A three-city tour (a schoolyard, the riverside docks, downtown) of spots and a boss competition in each; a shop after each win; endless mode after | [read R27, R28] |
| Skate Summer (tabletop, 2022) | Park skateboarding | Trick cards in three types (flip tricks, grinds, grabs) played into a line left or right of the first; each moves a balance token; one more balance die a trick | A game to 70 points: trick phase, then the line's cards spent to move about a park map | [read R31] |
| Skate: The Card Game (tabletop) | Skateboarding | Foot cards planted to match a Trick card's colours land it; Grind cards score extra; a two-card hand limit; two "Eat Pavement" cards in hand lose what is planted | One game: the first to land five tricks wins | [read R32] |
| Kickflip (tabletop) | Skateboarding | Flip, Grab and Grind trick cards, each rolled for success; patterns of tricks give rerolls and points | Three turns each; the best single turn wins | [read R33] |
| Golfie (video, 2023) | Minigolf | Cards change a shot: distance, elevation, power-ups | 18 holes; finishing over par costs energy, and none left ends the run | [read R30] |
| Clutchtime: Basketball Deckbuilder (video, 2025) | Basketball | Plays and players: a starting deck of 5 players with 3 cards each; Double Team, Turnovers, three-pointers; team cards such as Timeout | An elimination tournament, or a season with playoffs | [read R30] |
| NUTMEG! A Nostalgic Deckbuilding Football Manager (video, 2026) | Association football | A card battler for each match; card packs from challenges | Twenty seasons through four English divisions of the 1980s and 1990s | [read R30] |
| Squiggle Football (video, 2025) | Australian rules football | Players, coaches, gameplans and culture as cards fused into a team | State leagues up to the national league | [read R30] |
| Mark Out! The Wrestling Card Game (video, 2023) | Professional wrestling | Wrestling moves as collectible cards, crafted and battled | "Enter the ring a rookie … leave as the GOAT"; its run was not read | [read R30] |

- **Cards as moves.** Every skating card game found makes a card a trick, and three of the four make a turn a line of
  tricks at risk [read R27, R31, R32, R33]. Grab Your Deck and Skate Summer both spend balance per trick and both
  punish a bail by part of the line's gain [read R28, R31].
- **The sports games found make a card a play or a player, not a chain.** Clutchtime, NUTMEG! and Squiggle Football
  are cards for players and tactics; Golfie's cards modify one shot [read R30]. Only the skating games read chain moves
  inside a turn [inferred: from D2s].

## 5. A growing deck when the turn is a chain

D3. Beast's six games take their first five columns from beast's D5 and are not read again; the sixth column is read
for this file. Then the D2 games where their decks were read [read: docs/yard/beast/research/growth.md, section 8;
read: each row's Cite cell].

| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) | What a card taken must beat | How a large deck is priced | When the turn is a chain: what a long chain asks of the deck's size and its draw (population) | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|
| Slay the Spire | 10 or 12; 8 to 10 Strikes and Defends | 39 of 76 commons do more of a Strike's or Defend's job, unconditionally | The card it dilutes in a 5-card draw | Removal, transform, upgrade, skip; an unremovable curse at A10 | The Silent's counters want many cheap plays a turn, which Time Eater stops at 12 cards; the Watcher's infinite needs a deck slimmed until all of it is in hand; one expert's 120 A20 wins end at a median 33 cards | Going infinite kept "really rare"; "every card should have its place" | [read R23, R24] [read: docs/yard/beast/research/growth.md, section 8; read: docs/yard/last-train/research/growth.md R4; read: docs/yard/research/card-craft.md, finding 7] |
| Dominion | 7 Copper, 3 Estate | Copper 1 coin against Silver 2 and Gold 3 | 0.7 coin a card | Trash, skip the buy | A turn of many Actions needs the deck drawn every turn; its designer on Hireling: "when you're drawing your deck every turn, Hireling gets you a card a turn, but so does Lab" | Trashing kept near-free because it teaches | [read: docs/yard/beast/research/growth.md, section 8; read: docs/yard/last-train/research/genre.md R30] |
| Monster Train | 15 at Covenant 0 | 34 of 51 uncommon units beat a Train Steward per capacity | A Steward for floor space; any card for its draw | Purge 50 rising to 250 | A reviewer: plan the combo from the start and run a lean deck so it fires every turn | None found | [read: docs/yard/beast/research/growth.md, section 8; read: docs/yard/delve/research/deckbuilders.md R4] |
| Wildfrost | Leader, pet and 8 | 69 of 72 non-starter items carry an effect | A Scrappy Sword, for one play a turn | Muncher, skip, reserve | One card a turn: no chain inside a turn | The skip "highly requested" | [read: docs/yard/beast/research/growth.md, section 8; read: docs/yard/delve/research/deckbuilders.md R60] |
| Dicey Dungeons | One Sword, or two spells | The Sword "not a very good card" | The piece it displaces from six slots | Slots; the shop removes | No draw: every equipped piece is there each turn, so a chain of dice into slots asks slots, not draws | A strong start was not replaced, so it was cut | [read: docs/yard/beast/research/growth.md, section 8; inferred: from beast's section 6] |
| Inscryption | 4 cards and 10 Squirrels | A Squirrel is there to be sacrificed | The free Squirrel, for the turn's draw | A side deck; the Bone Lord | One draw a turn and no reshuffle, so the deck's size is the fight's fuel | Not reached | [read: docs/yard/beast/research/growth.md, section 8; read: docs/yard/last-train/research/growth.md R20] |
| Balatro | 52 standard cards (the Red Deck); the Abandoned Deck 40, with no face cards | Every card is a playing card; strength comes from jokers, Planet levels and card modifiers | The card it dilutes in an 8-card hand | Not read beyond the decks; jokers sit in 5 slots outside the deck | A hand of 8 from 52, at most 5 scored, 4 hands and 3 discards a round; the 40-card deck makes "all poker hands" easier to draw; jokers multiply without diluting the draw | Jokers became the "passive" item when upgrading playing cards alone was "lacking" | [read R1, R4, R5; read: docs/yard/delve/research/deckbuilders.md R13, R14] |
| Fights in Tight Spaces | Six starter decks; Balanced and Aggressive hold 15 cards each, 5 of them acting on combo | Not counted | Its place in the hand drawn for one turn's combo | Money buys removal; Lean Decker pays £20 for each card skipped; the wiki's advice is to remove Step and Dash first | Combo is built within one turn from one hand, so a long combo asks cards that land hits and keep combo through moves | Deck, momentum and health are "a number of resources" to manage, with position on top | [read R8, R11, R12] |
| Cobalt Core | Three crew's starting cards | Not read | Not read | Not read | A deck of 10 or fewer loops, because a draw card can redraw itself | Not found on deck size | [read: docs/yard/delve/research/deckbuilders.md R23; read: docs/yard/last-train/research/genre.md R47] |
| Shogun Showdown | Each hero's own starting tiles | Not read | Not read | Not read | No draw: tiles recharge by cooldown, and the queue holds three, so a long chain asks tiles off cooldown, not deck size | Not found | [read R16, R17; inferred: from R17] |
| Grab Your Deck | "A basic deck" of trick primitives | Not read | Not read | The shop buys, upgrades and merges cards | Each trick costs balance from ten pips, so a line's length is bounded by the meter, not the draw; "city 3 wants a deck you built for it" | Version 1.2: "a combo is a real risk" | [read R27, R28] |

What the rows share [inferred: from D3].

- **A thin deck finds its chain more often.** The Abandoned Deck, the Watcher's slimmed infinite, Cobalt Core's loop at
  10 cards and Monster Train's lean deck say so in four games [read R5, R23; read:
  docs/yard/delve/research/deckbuilders.md R4, R23].
- **The large deck stays worth building where the chain's multipliers sit outside the deck.** Balatro's jokers,
  Slay the Spire's Kunai, Shuriken and Ornamental Fan, Fights in Tight Spaces' Combo Captain and Grab Your Deck's
  stickers multiply a chain without taking a card's place [read R4, R11, R27; read:
  docs/yard/research/reference-mechanic-share.md, section 6].
- **Foes and limits keep a one-trick deck from owning every fight.** Time Eater, Normality and Velvet Choker stop long
  turns, and the founder's series and Obelisk pay for variety [read R6, R24, R25]. Grab Your Deck pays repeats instead
  [read R28].
- **No starter read is a chain by itself.** Fights in Tight Spaces' starters hold 5 combo cards of 15, and the Silent's
  starter holds no Shiv maker [read R11; read: docs/yard/beast/research/growth.md, section 2.1].

## 6. The share of a pool that acts on its chain (LN177)

The LN177 share is counted for Slay the Spire in `docs/yard/research/reference-mechanic-share.md` and is cited, not
counted again. Each figure below names its population [counted: R4, R10] [read:
docs/yard/research/reference-mechanic-share.md, sections 2 and 6].

| Game and chain | Share | Population | Cite |
|---|---|---|---|
| The Watcher: stances | 24 of 75 cards (32.0%); 3 of 9 own relics | Her 75 cards, starters included | [read: docs/yard/research/reference-mechanic-share.md, section 2] |
| The Silent: shivs | 5 of 75 strict (6.7%), 10 wide (13.3%); either of her two mechanics 14 strict (18.7%), 18 wide (24.0%) | Her 75 cards | [read: docs/yard/research/reference-mechanic-share.md, section 2] |
| Balatro: the scored hand | 95 of 150 jokers (63.3%): 33 additive mult, 19 chips, 2 both, 35 multiplicative mult, 6 retrigger; the other 55 are 18 economy and 37 effect | The Balatro Wiki's seven function categories, which hold each of the 150 jokers once, read 2026-12-13 | [counted: R4] |
| Fights in Tight Spaces: combo | 32 of 141 card pages (22.7%) name combo in their own fields or Description: 13 need combo to be played, 8 end it, 10 scale per combo level, and the rest build, keep or convert it | The card pages the wiki's Cards page links, 141 of 157 with a page, read 2026-12-13; the game has "over 200 cards" | [counted: R10; read R7] |
| Hearthstone: Combo | 15 collectible cards | The Hearthstone Wiki's Standard list, 2026-12-13 | [counted: R21] |
| Magic: storm | 36 cards | Scryfall's search for the storm keyword, one card per Oracle text, 2026-12-13 | [counted: R20] |

- **The chain is a game's core where its share is a third or more.** Balatro's scored hand and the Watcher's stances
  sit at 63.3% and 32.0%; Fights in Tight Spaces' combo sits at 22.7% beside momentum, health and position [counted: the
  table; read R8].
- **The Silent's chain is deep at a small share because ordinary cards feed it.** Shivs are 6.7% strict, and they sit
  on two counters, cards played and Attacks played, that many other cards read [read:
  docs/yard/research/reference-mechanic-share.md, section 6].

## 7. Copy checks

The line is judged; the rest is read from sections 1 to 5 [judged; read: the Cite cells of sections 3 and 4].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Grab Your Deck | A skating deckbuilder: trick primitives fused into named tricks, a line linked by manuals and grinds that raise a whole-number MULT, a balance meter of ten pips, a bail that keeps a quarter, stickers that change scoring, a boss competition in each of three cities, a punk zine for slams | Skating as the verb, a trick as a card, a line at risk of a bail | The skater is hunted in a grim far future by parties with wants of their own (LN258 to LN261, read through LN274), so a line's risk comes from the pursuers as well as the board; no fused trick names, balance pips, board stickers, zine, or three-city tour | genre-22, genre-23, genre-24, genre-40 |
| Skate Summer | A tabletop line of tricks laid left or right on a balance track, one more balance die per trick, landed or bailed for half the round's Flames | A line of trick cards that is landed or bailed | No balance track pushed by dice, no left-or-right placement, no park map spent with the line's cards | genre-25, genre-26 |
| Balatro | A hand scored as chips times mult against a target with no foe acting; jokers in five slots outside the deck; Planet cards level a hand | A count multiplied at the cash-in; things outside the deck that multiply it | Pursuers act every turn and a line can be broken by them; no score target without a foe, no poker hands, no joker row | genre-5, genre-6, genre-7 |
| Fights in Tight Spaces | One agent on a grid against many: combo +1 per landed attack, lost by moving, cashed by End Combo finishers; a card called 540 Kick | A count built by a string of moves in one turn and cashed by a finisher; movement weighed against the count | No grid of tiles with pushes into crossfire, no momentum points as the turn's currency, no End Combo keyword; tricks, not blows | genre-8, genre-9 |
| Neon White | Cards that are a weapon or, discarded, a movement ability, in a first-person speedrun of short levels | A card's other use as movement | No card that is a gun; no discard-for-movement; no level clock as the score | genre-10, genre-11, genre-12 |
| The Silent's chain | Shivs and cheap cards that feed counters of cards and Attacks played, capped by Time Eater at 12 | Many plays in one turn read by payoffs | No 0-cost blades as tokens; the count is the trick line's, not cards played | genre-2, genre-4 |
| The Watcher's chain | Stances: Wrath doubles damage both ways, Calm refunds 2 energy on exit, Divinity at 10 Mantra | A state that raises gain and risk until left | No Calm, Wrath, Divinity or Mantra; any stance a skater holds is the game's own | genre-3 |

## 8. Questions for later stages

- **Q-genre-1** (LN258, LN263, B5.25-kind; T3): What does a skating chain risk, and what does a bail cost? Fights in
  Tight Spaces loses combo to movement and the turn's end, Grab Your Deck keeps a quarter, Skate Summer loses half, and
  the Watcher takes double damage in Wrath. [inferred: from D2 and D2s]
- **Q-genre-2** (LN76; T3, T4): What must a trick card taken beat when the turn is a chain? A trick is worth what it
  adds to a line, and a thin deck finds its line more often, yet one expert's winning Slay the Spire decks end at a
  median 33 cards. [inferred: from section 5]
- **Q-genre-3** (LN76, LN177; T3): Does a repeated trick decay, as in the founder's series and Balatro's Obelisk, or
  pay, as in Grab Your Deck? Decay makes a deck of many kinds worth building; paying makes a thin deck of one kind
  win. [inferred: from section 1 and D3]
- **Q-genre-4** (LN177; T3, A3): What share of the pool acts on the trick line, and through which counters? The
  Watcher puts 32.0% on stances, Balatro 63.3% of its jokers on the score, Fights in Tight Spaces 22.7% of its card
  pages on combo, and the Silent's shivs sit at 6.7% on counters many cards read. [inferred: from section 6]
- **Q-genre-5** (LN76; T3, A3): Where do the chain's multipliers live: on cards in the deck, or outside it, as
  Balatro's jokers, Grab Your Deck's stickers and Slay the Spire's Kunai do? Outside the deck, a large deck adds kinds
  without diluting the multipliers. [inferred: from section 5]
- **Q-genre-6** (LN259, LN260, LN261; T3): What does a pursuer do to a line in progress, and does its intent show it?
  Time Eater ends a turn at 12 cards and Normality at 3, and the owner's parties want loot, a meal, and the skater off
  their ground. [inferred: from D2 and D2e]
- **Q-genre-7** (LN258, LN263; T3): Does a chain end with the turn, as Fights in Tight Spaces' combo and storm do, or
  carry on, as the Watcher's stance and Balatro's Ride the Bus do? [inferred: from section 1 and D2]
- **Q-genre-8** (LN263, LN264; T3): Is the 720 a mark the turn's count crosses, as Fights in Tight Spaces' cards need 2
  or 3 combo and the Watcher's 10 Mantra enters Divinity? The founder's early games added 0.5 to the multiplier per half
  turn. [inferred: from section 3]
- **Q-genre-9** (B5.25-kind; T2, T3): What keeps only-skating from reading as Grab Your Deck, the skating deckbuilder
  released on 2026-11-11, whose cards fuse into named tricks, whose links raise a multiplier, whose balance meter makes
  a line a risk, and whose bail keeps a quarter? [inferred: from section 7]
- **Q-genre-10** (B5.25-kind; T3): What keeps the score from reading as Balatro's chips times mult? The founder's combo
  is base times multiplier, and Balatro's maker says its words could be swapped for "enemy" and "points". [inferred:
  from section 1 and section 7]
- **Q-genre-11** (B5.25-kind; T3): What keeps the turn from reading as Fights in Tight Spaces, where combo is built by
  landed hits, spent by moving and cashed by finishers? [inferred: from section 7]
- **Q-genre-12** (B5.25-kind, LN258; T2, T6): How do the kind's screens hold a skating turn: the line and its count as a
  fourth place beside the piles, the trick named as it is built, and pursuers' intents that show a bail coming?
  [inferred: from D2e]
- **Q-genre-13** (B5.25-kind, LN258; T3): Does the skater move in the fight, on a grid, a lane or a line, and what does
  a move cost the chain? Fights in Tight Spaces built combo to price movement, Cobalt Core banks movement, and Shogun
  Showdown charges a turn. [inferred: from D2]
- **Q-genre-14** (L80, LN76; T3, A3): How rare is a line that never ends? Mega Crit keeps going infinite rare, the
  Watcher's infinite needs a slimmed deck, Cobalt Core loops at 10 cards, and Rosewater calls storm the most broken
  mechanic Magic made. [inferred: from sections 3 and 5]

## Not reached

- BoardGameGeek: its XML API answered 401 (it now asks for a registered token); its search page answered with a
  browser challenge; the browser, headless Chromium held in the machine's slot, stayed on the challenge for six
  queries (skateboard, skateboarding, skate, skater, roller derby, extreme sports). Tabletop skating card games were
  found by a web search instead (R31 to R33).
- A Mega Crit statement of why the Watcher's stances or the Silent's Shivs are built as they are: a web search found
  none.
- A Blizzard statement of why Combo is the Rogue's keyword: a web search found none; McCall's 2017 post (R22) is on
  combo decks.
- A Balatro maker's statement of why a hand scores chips times mult: none found; R2's line on swapping the words is the
  nearest.
- Grab Your Deck's reviews: Steam's reviews endpoint redirected to the store's front page, and appdetails gave no
  review count.
- 16 of the 157 card pages the Fights in Tight Spaces Wiki's Cards page links do not exist (Dim Mak, Maintain Combo,
  Clarity, Throwing Knife Counter, Rewind, Plan Man, Flurry, Deft, Positioning Move, Panic Dash, Change Tack, Feel The
  Burn, Emergency Move, Dynamic Move, Commit, Internal Bleeding); section 6's count is over the 141.
- The Epic Games Store's article on Fights in Tight Spaces: the page answered 403; Xbox Wire's article (R7) gave the
  makers' account.
- Hearthstone's Wild list of Combo cards: not counted; the Standard list was.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Rogueliker | Balatro Interview – LocalThunk on an "indie take on solitaire with a poker coat of paint" (2024-03-07) | 2026-12-13, page | Big Two and Luck be a Landlord; Jokers as a passive item; balance by changing a number |
| R2 | Game Informer | Balatro Was Almost Called Joker Poker And Other Details From Its Creator (Marcus Stewart, 2024-03-21) | 2026-12-13, page | "chips" with "points"; Luck be a Landlord's score requirement; Joker text of four lines |
| R3 | Game Maker's Toolkit on Substack | Balatro's 'Cursed' Design Problem (Mark Brown, 2024-04-02) | 2026-12-13, page | no score preview, quoting LocalThunk; the deck view added after testers tracked cards |
| R4 | the Balatro Wiki | Jokers; the categories Additive Mult Jokers, Chips Jokers, Chips and Additive Mult Jokers, Multiplicative Mult Jokers, Economy Jokers, Effect Jokers, Retrigger Jokers and Jokers by number | 2026-12-13, API (wikitext; category members) | 150 jokers, 5 slots, outside the deck; the function partition |
| R5 | the Balatro Wiki | Mult; Chips; Decks; Abandoned Deck; Checkered Deck | 2026-12-13, API | chips times mult; 15 decks; 52 and 40 cards; smaller deck draws hands more easily |
| R6 | the Balatro Wiki | Ride the Bus; Obelisk | 2026-12-13, API | counts across consecutive hands that reset |
| R7 | Xbox Wire | Fights in Tight Spaces Packs a Punch Exclusively on Xbox Game Preview (2020-11-12) | 2026-12-13, page | the combo system made to keep movement in check; "over 200 cards" |
| R8 | Game Developer | Familiarity, novelty and communication: how Fights in Tight Spaces survived early access (Paul Kilduff-Taylor and James Parker, 2022-01-14) | 2026-12-13, page | deck, momentum and health as resources, with position |
| R9 | Shacknews | Fights in Tight Spaces combo system revealed by Frozen Synapse creator (Ozzie Mejia, 2020-08-17) | 2026-12-13, page | combo added for uninterrupted strings of attacks |
| R10 | the Fights in Tight Spaces Wiki (Fandom) | Cards, every card page it links (141 of 157 exist), and Category:Cards Requiring Combo | 2026-12-13, API (wikitext; revisions in batches of 50) | combo cards, End Combo, combo +1 a hit, moves and combo |
| R11 | the Fights in Tight Spaces Wiki (Fandom) | Fights in Tight Spaces; Starter Decks; Balanced deck; Aggressive Deck; Combo Boost; Combo Captain; Bonus Combo; Lean Decker; Momentum Mastery | 2026-12-13, API | starters, combo cap, skip pay, removal advice |
| R12 | English Wikipedia | Fights in Tight Spaces | 2026-12-13, raw page | combo meter "for that turn"; removal for money |
| R13 | Game Developer | Neon White and designing for player creativity (Joel Couture, 2023-03-16) | 2026-12-13, page | the deck cut, discard for movement, simple abilities, card logic, Godspeed chains |
| R14 | Engadget | Switch FPS 'Neon White' looks super weird, so here's how it works (Jessica Conditt, 2021-03-12) | 2026-12-13, page | cards as weapons and movement; Godspeed |
| R15 | Game Developer | How Cobalt Core makes movement as exciting as fighting in its roguelike deckbuilder combat (Joel Couture, 2024-03-15) | 2026-12-13, page | movement as a resource built up and spent |
| R16 | GOG | GOG Interview: learn more about Shogun Showdown from its creator (2023) | 2026-12-13, the Wayback Machine's copy of 2023-07-04 (the page renders by script) | every action takes a turn; choreographed sequences |
| R17 | the Shogun Showdown Wiki | Shogun Showdown; Tiles; Shop & Skills; The Camp | 2026-12-13, API | queue of three in order, cooldowns, combo kills, inspirations |
| R18 | Magic: The Gathering (Wizards of the Coast) | Making Magic: The Calm Before the Dragonstorm (Mark Rosewater, 2025-03-31) | 2026-12-13, page | storm's history, Tinsman, "underestimated its power level" |
| R19 | the MTG Wiki | Storm | 2026-12-13, page (its API answered with a browser challenge) | rule 702.40a; Rosewater's "most broken mechanic" |
| R20 | Scryfall | card search for the storm keyword, unique by Oracle text | 2026-12-13, API | 36 storm cards |
| R21 | the Hearthstone Wiki | Combo | 2026-12-13, API (wikitext and the parsed page) | Combo's text; 15 collectible cards in Standard |
| R22 | HearthPwn | Max McCall Talks About Combo Decks and Why They Can Be Problematic (2017-02-17) | 2026-12-13, the Wayback Machine's copy of 2025-08-16 (the page answered 403) | McCall on combo decks |
| R23 | the Slay the Spire Wiki (Fandom) | Stance; Watcher | 2026-12-13, API | Calm, Wrath, Divinity; stance dance; slimmed infinite |
| R24 | the Slay the Spire Wiki (Fandom) | Normality; Time Eater; Velvet Choker | 2026-12-13, API | limits of 3, 12 and 6 cards a turn |
| R25 | the Tony Hawk's Games Wiki (Fandom) | Combo | 2026-12-13, API | base score times multiplier; half turns; degrading repeats |
| R26 | the Tony Hawk's Games Wiki (Fandom) | Interviews/Ralph D'Amato/May 2001 | 2026-12-13, API | multiplier range "Unlimited" |
| R27 | Steam store, app 4842090 | Grab Your Deck: its description, genres, categories and price | 2026-12-13, appdetails API | the game's cards, links, balance, legendary tricks, stickers, cities |
| R28 | Steam store, app 4842090 | Grab Your Deck's news posts: "Grab Your Deck lands November 11" (2026-10-11), "Grab Your Deck: Free Demo Available Now" (2026-10-27), "It's time to Grab Your Deck" (2026-11-11), "Grab Your Deck 1.2: the deck game" (2026-11-20), "Like, welcome to Scuzzy's, man" (2026-11-30) | 2026-12-13, Steam's news API | the maker's reasons; version 1.2's changes; bail share; repeats |
| R29 | Steam store | search results by tag and term, as listed in section 4.1 | 2026-12-13, the store's search results endpoint | the result counts and titles |
| R30 | Steam store, apps 1579020, 2995450, 3590560, 1543960 and 1634990 | Golfie; Clutchtime™: Basketball Deckbuilder; NUTMEG! A Nostalgic Deckbuilding Football Manager; Squiggle Football; Mark Out! The Wrestling Card Game | 2026-12-13, appdetails API | each game's cards, run and review count |
| R31 | Meeple Mountain | Skate Summer Game Review: A Plank, 4 Wheels, and a Passion (Ian Howard, 2023-05-18) | 2026-12-13, page | Skate Summer's line, balance track, bail and scoring |
| R32 | The Dice Tower | Skate: The Card Game | 2026-12-13, page | its decks, hand limit and win |
| R33 | The Game Crafter | Kickflip | 2026-12-13, page | its trick cards, dice and scoring |
| R34 | Steam store, apps 646570, 2379780, 1265820, 1533420, 2179850, 2084000, 1102190, 1811990, 1092790, 861540 and 1404850 | Slay the Spire; Balatro; Fights in Tight Spaces; Neon White; Cobalt Core; Shogun Showdown; Monster Train; Wildfrost; Inscryption; Dicey Dungeons; Luck be a Landlord | 2026-12-13, appdetails API | each title as its store page heads it |
| R35 | Steam store, apps 4116480, 3735200, 1251950, 3547020, 2645800 and 4667120 | エモンズバウト; Rogueball Recess; Escape of Mari: The Polar Ladybug; Radical Zomboarding; MEDAL WINNERS; Capesong | 2026-12-13, appdetails API | what the skating and stunt searches returned that is not a sports card game |
