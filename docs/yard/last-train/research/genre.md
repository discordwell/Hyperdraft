# The roguelike deckbuilder, and the deckbuilders whose cards stay in play

Stage T1 research for `last-train`, round 1, unit `genre`, read on 2026-12-13. It reads what a player of a roguelike
deckbuilder expects (B5.25-kind), every deckbuilder read here whose cards are placed and then act for the rest of a
fight (LN214, LN215), games where most cards have two uses (LN214), and what their makers say a piece that acts
every turn should cost (LN212, L80). It adopts the reference game's screens from
`docs/yard/research/reference-parity.md`, the turns of fifteen deckbuilders from
`docs/yard/delve/research/deckbuilders.md`, and the dual-use counts of `docs/yard/research/dual-use-systems.md`, and
does not read them again. It proposes no card, rule or number for last-train: it ends in questions [read: the
architect's contract, unit 1; inferred: from rule 11 of that contract].

Tags: `read` (a source states it; its id is a row of this file's References table, or a path names another file),
`counted` (counted here, with the population), `inferred` (follows from the named claims), `judged` (my opinion)
[read: the architect's contract, rule 3].

## 1. Findings

- **The reference game already has an install, and keeps it scarce.** A Power is played once a combat and then acts
  for the rest of the fight [read R5]. Powers are 51 of the four characters' 300 cards: 14 Ironclad, 11 Silent, 14
  Defect, 12 Watcher. None is common: 30 are uncommon and 21 rare. 19 of the 51 act by themselves at a set point of
  every turn [counted: the four card lists, R1 to R4, read 2026-12-13; section 3.1].
- **Every game read that keeps a card in play prices it by something other than its one-shot rate.** Monster Train
  prices a unit by the floor space it takes, which its maker calls "a way for us to balance units against each other
  in terms of how powerful they are" [read R17]. Its units cost no more ember than its spells: 94 of 102 cost 0 to 2
  [counted: R11]. Slay the Spire prices Powers by rarity, and each character's Form costs 3 energy, a whole turn
  [counted: R1 to R4]. Dominion's designer raised Prince from 6 to 8 coins because "playing the same card every turn"
  proved so good, and started Hireling at 7 [read R30, R32]. Star Realms' co-designer names bases that "blow the game
  open if left in play", and the answer is to destroy them [read R21].
- **Placed pieces leave the draw in every game read, and most come back.** A played Power is gone for the fight [read
  R5]. A Monster Train unit holds its floor, and when it dies its card goes to the consume pile for the rest of the
  battle [read R8]. A destroyed Star Realms base and a stunned Hero Realms champion go to the discard pile and come
  round again [read R22, R23]. A Dominion Duration stays out of the deck until its last turn of effect, and Hireling,
  Champion and Prince stay out for the rest of the game [read R29, R30, R31, R32].
- **The kind's foes answer placed pieces.** Star Realms' outposts and Hero Realms' guards must be beaten first [read
  R22, R23]. Aeon's End's nemesis cards punish the player with the most prepped spells and destroy prepped spells
  [read R27]. Any attack, of any size, destroys a Cobalt Core midrow object [read R33]. Slay the Spire's makers found
  that decks of many Powers struggled against one final boss, which gains Strength for each Power played, and tuned
  that boss [read R7; read: docs/yard/beast/research/depth.md R15].
- **Most cards have two uses in several card games, and each keeps both alive by a floor and a trade.** Flesh and
  Blood trades a card's pitch value against its power. Lost Ruins of Arnak forbids both and gives even the junk card
  a use. In Marvel Champions and Arkham Horror about nine in ten cards or more carry the second use [read:
  docs/yard/research/dual-use-systems.md, F1, F2 and F5]. Imperial Settlers is the nearest to play-or-install: a
  card in hand is built as a location that works every round, or razed for goods once [read R42]. No source read
  counts how often players take the second use [inferred: from section 4 and Not reached].
- **Monster Train is the nearest work, on more counts than any other.** It is a train in Hell, its unit cards are
  placed and then fight by themselves, and its sequel's room cards are "installed on a floor" [read R8, R14, R18].
  The line that keeps last-train its own is the row of carriages acting in order on a moving train, against floors
  stacked and defended from foes that climb [judged; section 6].
- **Cobalt Core's drone turn is the nearest firing order read here.** Drones and missiles that cards launch act by
  themselves after the player's turn and before the enemy's, from left to right [read R33]. Its Heat costs 1 hull
  when 3 or more is left at the end of a turn [read: docs/yard/delve/research/deckbuilders.md R22], which is the
  shape of the owner's Runaway Boiler (LN217) [inferred: from docs/yard/delve/research/deckbuilders.md R22 and LN217].
- **A train could lose four things the kind expects.** A route chosen on a map with every stop shown, the hand as the
  turn's main decision, a full hand each turn, and every threat shown before it lands [inferred: from section 2].

## 2. The kind: what a player of a roguelike deckbuilder expects

D1e. What the kind expects, where the reference game shows it, and what play-or-install changes about it. The
first two columns are read; the third is inferred from the owner's rows [read: each row's Cite cell; inferred: from
LN214, LN215, LN218, LN219 and LN222].

| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it | What play-or-install changes about it | Cite |
|---|---|---|---|
| A run of three acts on a map: the whole act visible, each room's kind shown before the choice, the boss at the top | Map screen; an act is 15 floors and a boss | A train runs on track; the kind's expectation is a route the player chooses. A line with no branch would lose it | [read: docs/yard/research/reference-parity.md, section 5; read: docs/yard/research/spire-economy.md, section 5; inferred: from LN213] |
| A weak starter deck that the run builds over | The Ironclad's 5 Strikes, 4 Defends and a Bash; Star Realms' 8 Scouts and 2 Vipers | Each starter card also has an installed use; whether a weak card makes a carriage is the growth reader's question | [read R20; read: docs/yard/research/spire-economy.md, section 2; inferred: from LN214] |
| Each turn: draw 5, spend 3 energy, play cards, end the turn; a hand of at most 10 | Slay the Spire and Monster Train alike | A drawn card can be played or installed. An installed card leaves the draw for the fight, so later hands come from fewer cards, and a thin deck can fail to fill a hand | [read: docs/yard/research/spire-economy.md, section 1; inferred: from LN214 and LN218] |
| Foes show what they will do before they do it: an intent glyph with damage and hits; hover for its text | Combat screen | Foes act on the train itself (LN219): an intent must also say which carriage, or which stretch of track ahead, it will hit | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN219] |
| Every pile can be opened: draw (sorted, not in draw order), discard, exhaust | Combat screen | A fourth place holds cards for the fight: the train. LN222 puts each installed card on the drawn train, so the train is that pile on screen | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN222] |
| A card type that stays for the fight once played: the Power | Every character's pool, 51 of 300 cards | Play-or-install offers that to every card | [read R5; counted: R1 to R4; inferred: from LN214] |
| After a fight, three cards offered: take one or skip; inspect a card in a large view with a toggle that shows its upgrade | Card reward screen | Each offered card has two uses to read. The inspect view already shows a second state, so a card can have four readings: played, installed, and each upgraded | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN214] |
| Rest: heal 30% of max HP, or upgrade one card, shown beside its upgrade | Rest site | An upgrade changes one use or both, and the side-by-side view must show which | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN214] |
| Pay to remove a card: 75 gold, 25 more each use | Merchant | Installing already takes a card out of the draw in every fight; how removal and installing price each other is the growth reader's question | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN218] |
| Relics that rewrite a rule, and boss relics that share one upside and differ in their price | About 12 to 16 relics a run | Nothing is required; a relic can read the train as Slay the Spire's relics read a mechanic | [read: docs/yard/research/spire-economy.md, section 6; read: docs/yard/research/card-craft.md, finding 13; read: docs/yard/beast/research/depth.md R11] |
| The fight's layout: heroes left, enemies right, cards along the bottom | Reviewers call it samey | A side-on train drawn across the screen (LN221, LN222) takes the hero's place; where the train and the hand share the screen is the look reader's | [read: docs/yard/delve/research/deckbuilders.md R59; inferred: from LN221 and LN222] |
| Map, relics and a difficulty ladder like Slay the Spire's | Monster Train was called "so similar" for them while its fight differs | A new fight does not escape the comparison if the run around it is Spire's | [read: docs/yard/delve/research/deckbuilders.md R4] |
| A deck view of every card, with the upgrade toggle | Deck view | Between fights every card is in the deck, since an install lasts one combat (LN214) | [read: docs/yard/research/reference-parity.md, section 5; inferred: from LN214] |

- **What a train could lose.** The kind expects a route chosen with every stop's kind shown, and a train runs on track
  [inferred: from the first row of D1e]. It expects the hand to be the turn's main decision, and a train that plays
  itself takes that away, which LN224 names as the design risk [inferred: from the third row of D1e and LN224]. It
  expects five cards each turn, and a deck thinned by installs may not fill a hand [inferred: from LN218]. It
  expects every threat shown before it lands, and a foe that damages the track ahead acts on a later turn [inferred:
  from the fourth row of D1e and LN219].
- **What the kind's verbs share with installing.** Slay the Spire's Power is played once and stays, and Monster
  Train's unit is placed and fights [read R5, R8]. The delve reader marks "building something that stays" as the main
  turn decision in 8 of its 18 games [read: docs/yard/delve/research/deckbuilders.md, section 3.2].

## 3. Placed pieces in deckbuilders

### 3.1 Slay the Spire's Powers, by character

[counted: every row of the four characters' card lists whose type is Power, R1 to R4, read 2026-12-13; each Power
sorted by its base and upgraded text into one of four classes: it acts by itself at a set point of every turn for a
gain; it gains once and pays a price every turn; it acts when something else happens; it changes a number or a rule
while it stays]

| Character | Cards | Powers | Acts every turn, for a gain | Gains once, pays every turn | Acts on an event | Changes a number or rule |
|---|---|---|---|---|---|---|
| Ironclad | 75 | 14 | 5: Combust, Metallicize, Berserk, Brutality, Demon Form | 0 | 7: Dark Embrace, Evolve, Feel No Pain, Fire Breathing, Rupture, Corruption, Juggernaut | 2: Inflame, Barricade |
| Silent | 75 | 11 | 4: Infinite Blades, Noxious Fumes, Well-Laid Plans, Tools of the Trade | 1: Wraith Form | 4: Caltrops, A Thousand Cuts, After Image, Envenom | 2: Accuracy, Footwork |
| Defect | 75 | 14 | 4: Hello World, Loop, Creative AI, Machine Learning | 1: Biased Cognition | 5: Heatsinks, Static Discharge, Storm, Self Repair, Buffer | 4: Capacitor, Defragment, Echo Form, Electrodynamics |
| Watcher | 75 | 12 | 6: Battle Hymn, Foresight, Like Water, Study, Deva Form, Devotion | 1: Fasting | 5: Mental Fortress, Nirvana, Rushdown, Establishment, Master Reality | 0 |
| All four | 300 | 51 | 19 | 3 | 21 | 8 |

- **Price.** By base cost, 2 Powers cost 0 energy, 34 cost 1, 8 cost 2 and 7 cost 3. All 7 that cost 3 are rare. Of
  the 19 that act every turn, 13 cost 1 [counted: the table's Powers, their energy and rarity cells in R1 to R4].
- **Rarity.** No Power is common. Of the 19 that act every turn, 11 are uncommon and 8 rare [counted: R1 to R4].
- **The Forms.** Each character has one: Demon Form, Wraith Form, Echo Form, Deva Form. All four are rare and cost 3.
  Echo Form and Deva Form are Ethereal until upgraded [counted: R1 to R4]. The wiki's strategy note on Echo Form:
  "Three Energy is generally an entire turn, and the card has literally no effect when played" [read R6].
- **When in the turn.** Of the 19 that act every turn, 14 act at the start of the turn and 5 at the end [counted: R1
  to R4].
- **Leaving the draw.** "Each copy of a given power can only be played once per combat" [read R5]. A played Power is
  out of the draw for the rest of that fight and in the deck for the next [inferred: from R5].
- **What a foe does to one.** The Awakened One gains Strength whenever the player plays a Power [read:
  docs/yard/beast/research/depth.md R15]. The makers saw decks of many Powers struggle against a final boss and
  reduced its Strength gain [read R7]. No source read names a foe that removes a played Power [inferred: from R5, R7
  and docs/yard/beast/research/depth.md R15].

### 3.2 The placed piece, game by game

D1. One row a game. The last column's tags cover the row; a makers' reason marked "not found" was searched for and
not found (Not reached) [read: each row's Cite cell].

| Game | The placed piece, in its own word | How it is placed: cost, from where | Where it sits: slots, cap, order | When it acts: by itself or by hand, each turn or on an event | Leaves the draw: when, and when it comes back | What a foe can do to it | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|---|
| Slay the Spire, Ironclad | Power | From hand, 0 to 3 energy; 8 uncommon, 6 rare | No slots, no cap, no order | 5 every turn by themselves; 7 on an event; 2 change a number or rule | When played, for the rest of the fight; back for the next | Nothing read removes one; the Awakened One gains Strength per Power played | Decks of many Powers struggled against a final boss, which the makers tuned | [read R1, R5, R7; counted: section 3.1] |
| Slay the Spire, Silent | Power | From hand, 1 to 3 energy; 6 uncommon, 5 rare | None | 4 every turn; 1 gains once and pays each turn; 4 on an event; 2 change a number | As above | As above | As above | [read R2, R5; counted: section 3.1] |
| Slay the Spire, Defect | Power (its orbs are the order reader's) | From hand, 1 to 3 energy; 8 uncommon, 6 rare | None | 4 every turn; 1 pays each turn; 5 on an event; 4 change a number or rule | As above | As above | As above | [read R3, R5; counted: section 3.1] |
| Slay the Spire, Watcher | Power | From hand, 1 to 3 energy; 8 uncommon, 4 rare | None | 6 every turn; 1 pays each turn; 5 on an event | As above | As above | As above | [read R4, R5; counted: section 3.1] |
| Monster Train | Unit, placed on a floor | From hand, ember (94 of 102 units cost 0 to 2) and floor capacity (units take 1 to 6) | Three floors below the Pyre; units stand front to back, and a moved unit goes to the back; a floor's capacity, and fewer than 7 units on a floor | By itself: after the turn ends, foes on each floor attack, then the surviving units | When played, until it dies; a dead unit's card goes to the consume pile for the rest of the battle; Endless returns it to the top of the draw pile; Reform returns it to the hand | Foes on its floor attack it; a boss that climbs freezes the floor below, killing any unit left there | Capacity is "a way for us to balance units against each other in terms of how powerful they are"; floors and the positioning of units were in the game from its jam | [read R8, R9, R10, R12, R17, R46; counted: R11] |
| Monster Train 2 | Room card, "installed on a floor"; Equipment, attached to a unit | From hand | One room a floor; one equipment a unit, a new one replacing the old | Rooms give a passive effect to the floor; units fight as in Monster Train; a unit's ability is clicked and then cools down for a few turns | Not read for rooms; a Graft unit's equipment goes to the hand when the unit dies | Not read | Not found | [read R14, R15, R16, R19] |
| Star Realms | Base; an outpost is a base that guards | Bought into the deck, then played from hand | No cap read; bases sit in front of the player | Its benefits every turn while it stays | Stays in play until the opponent destroys it, then goes to the discard pile and comes round again | Combat equal to its shield destroys it; outposts must be destroyed before the player or other bases | Darwin Kastle: do not let an opponent's base stay in play; some "blow the game open if left in play"; a big base early is "usually a waste" of trade that should develop the deck | [read R20, R21, R22] |
| Hero Realms | Champion; a guard is a champion that protects | Bought, then played from hand | No cap read | By hand: its expend ability once a turn; it prepares again at the end of the turn | Stays until stunned or sacrificed; a stunned champion goes to its owner's discard pile; a sacrificed card goes to the sacrifice pile | Damage equal to its defense in one turn stuns it; damage does not carry between turns; guards must be stunned first | Not found | [read R23] |
| Ascension | Construct | From hand | No cap read | Its effect every turn while in play | Stays in play from turn to turn unless removed by a card | Removed only by card play | Not found | [read R24, R25] |
| Aeon's End | Spell, prepped to a breach | From hand, onto an opened breach, or a closed one focused this turn | One spell a breach unless a spell says otherwise; breaches opened, or closed and focused | Cast in the next turn's casting phase, in the order the player picks; a spell on a closed breach must be cast; a cast spell goes to the top of the discard pile | Out of the hand until cast; the deck is never shuffled, so it returns in the order discarded | Nemesis cards hurt the player with the most prepped spells (2 damage for each), make a player discard a prepped spell, or make the player with the costliest prepped spell destroy it; some ask prepped spells or a breach as the price of discarding the nemesis card | The makers' store page: the order of discards is kept so a player can plan them; the randomness moves to the turn order | [read R26, R27, R28] |
| Dominion | Duration card; Hireling and Champion; Prince sets aside an Action | Bought, then played from hand; Prince sets aside a non-Duration Action costing 4 or less | No cap read | Duration: at the start of later turns, by itself; Hireling: +1 card at the start of each turn for the rest of the game; Prince: plays the set-aside card at the start of every turn | A Duration stays in play until the clean-up of its last turn of effect; Hireling, Champion and Prince stay for the rest of the game | Not read | Prince's first version cost 6; it was weakened to 8, setting aside cards of 4 or less, because "playing the same card every turn" proved so good; Hireling started at 7 and costs 6; its designer compares it to Laboratory, which also gives a card a turn once the deck is drawn every turn | [read R29, R30, R31, R32] |
| Cobalt Core | Midrow object: drone, missile; launched by a card such as Attack Drone (1 energy) | From the missile bay's lane, or lanes offset from it | The midrow, one row of lanes between the two ships | By itself, in the drone turn after the player's turn and before the enemy's, left to right, each in its lane | The drone is a separate object; nothing read keeps the card out of the draw | Any attack from either ship destroys it, whatever its damage, unless a Bubble Shield takes the first hit; Drone Shift moves every midrow object | Not found | [read R33, R34, R35; inferred: from R34] |
| Wildfrost | Companion; Clunker | From hand, to any free zone of the player's field | Two lanes of three; free to move | By itself, when its counter reaches 0 | Stays until it dies, or until the player recalls it to the discard pile, which restores 5 health and clears debuffs; then it can be played again | Foes attack it; a Clunker loses 1 Scrap per hit, whatever the damage | Not found | [read R37, R38, R39; read: docs/yard/delve/research/deckbuilders.md R19] |
| Inscryption | Creature card in a lane | From hand, paid in blood by sacrificing creatures on the board | Four lanes | By itself: attacks the card across its lane, or the opponent | Stays until killed or sacrificed | The opposing card attacks it | Not read | [read: docs/yard/delve/research/deckbuilders.md R6, R7] |
| Imperial Settlers | Location (and a Deal) | From hand: build a location; or pay 1 food to make a faction card a Deal | The player's empire | Production locations give goods every Production phase; feature locations act all turn; action locations by hand; a Deal gives 1 good every Production phase | Stays for the game | An opponent can raze a common location with 2 raze tokens, turning it into a foundation; faction locations cannot be razed | Not found | [read R42] |

- **The cap.** Monster Train caps a floor by capacity and by fewer than 7 units [read R12]. Aeon's End caps prepped
  spells at one a breach [read R26]. Monster Train 2 caps rooms at one a floor and equipment at one a unit [read
  R14]. Slay the Spire, Star Realms, Hero Realms, Ascension and Dominion cap nothing that was read [inferred: from
  the D1 table].
- **Order.** Cobalt Core's drones act left to right [read R33]. Aeon's End's spells are cast in the order the player
  picks [read R26]. Monster Train's units stand front to back on a floor, and the front one takes most of the damage
  [read R10, R12]. No other game read fires its placed pieces in a set order [inferred: from the D1
  table].
- **Share of the pool.** Powers are 51 of 300 Slay the Spire cards (17%) [counted: section 3.1]. Units are 102 of
  Monster Train's 282 cards (36%), 12 of them champions [counted: R11, the wiki's card data, revision of
  2024-01-19]. Bases are 18 of the 46 faction card designs in Star Realms' base set (39%) [counted: R22's faction
  list].

## 4. Play or install: cards with two uses

D1d. Games where most cards have two uses. Rows 1 to 6 are adopted from the dual-use brief and not read again
[read: docs/yard/research/dual-use-systems.md, F1 to F6; read: each row's Cite cell].

| Game | The two uses | What keeps both live for most cards | How often players take the second (population) | Cite |
|---|---|---|---|---|
| Flesh and Blood | Play a card for its effect, or pitch it for resources | In a cycle of one card, pitch plus power stays at 4: Head Jab red pitches 1 for power 3, blue pitches 3 for power 1 | Not counted by any source read | [read: docs/yard/research/dual-use-systems.md, F5] |
| Lost Ruins of Arnak | A card's effect, or its travel value, "Not both" | A higher travel value pays a lower cost; the starting Fear cards, which are junk, carry a boot | Not counted | [read: docs/yard/research/dual-use-systems.md, F5] |
| Mage Knight | Play for its text, or sideways for 1 Move, Influence, Attack or Block | Every card but a Wound has the sideways floor; "The number of decisions each turn is huge" | Not counted | [read: docs/yard/research/dual-use-systems.md, F5] |
| Gloomhaven | The top action of one card and the bottom of another each round | Any card stands in for Attack 2 or Move 2; every rest loses a card for good | Not counted | [read: docs/yard/research/dual-use-systems.md, F6] |
| Marvel Champions | Play a card, or discard it to pay for another | "what you can't play now can always be discarded"; 97.2% of 1,554 player cards carry one resource icon | Not counted; the icon share is a proxy | [read: docs/yard/research/dual-use-systems.md, F2] |
| Arkham Horror: The Card Game | Play a card, or commit it to a skill test for its icons | 89.5% of 1,515 player cards carry an icon, 1.68 on average | Not counted | [read: docs/yard/research/dual-use-systems.md, F1] |
| Race for the Galaxy | Place a card in the tableau as a world or development, or pay with it | A card in play has powers in the phases; keeping a steady income of cards matters | Not counted | [read R40] |
| San Juan | A card in hand is a building to build and the money to build with; cards also stand for goods | Every card is money | Not counted | [read R41] |
| Imperial Settlers | Build a card as a location that works every round; make a faction card a Deal for 1 good a round; raze a common card for goods once | Faction cards build or deal; common cards build or raze | Not counted | [read R42] |
| Twilight Struggle | Play a card for its event, or for its operations points | An opponent's event fires even when its card is played for operations | Not counted | [read R43] |
| Dune: Imperium | Play a card to send an agent to a board space, or keep it for the reveal turn | Each card prints both; the cards kept are revealed for further benefits | Not counted | [read R44] |
| Star Realms | Play a card, or scrap it for a one-time benefit and remove it from the game | Scrapping both pays now and thins the deck | Not counted | [read R22] |

- **Imperial Settlers is the nearest to play-or-install.** One card in hand is either a piece that works every
  round for the game, or goods now [read R42]. Its opponent can raze a common location but not a faction one [read
  R42]. Last-train's install lasts one combat, not the game (LN214) [inferred: from R42 and LN214].
- **The second use is often the floor.** Mage Knight's sideways play, Gloomhaven's Attack 2, Marvel's discard and
  Arnak's junk boot give a card a use when its first use is poor [read: docs/yard/research/dual-use-systems.md, F2,
  F5 and F6]. In last-train both uses are full uses: a card played and a card installed [inferred: from LN214].
- **Star Realms' scrap is install's mirror.** Both take the card out of the draw; scrap pays once and loses the card
  for the game, install pays every turn and loses it for the fight [inferred: from R22 and LN214, LN215, LN218].

## 5. The price of a piece that acts every turn

What each maker said, or did, about a piece that keeps acting against a card used once (LN212, L80) [read R7, R13,
R17, R21, R28, R30, R32].

- **Monster Train prices it in room.** Mark Cooke: capacity is "a way for us to balance units against each other in
  terms of how powerful they are" [read R17]. Units are not dearer in ember than spells: 94 of 102 units and 133 of
  172 spells cost 0 to 2 [counted: R11]. When the makers moved the 20th difficulty rank's capacity cut to the
  middle floor, they wrote that it gives "each floor a unique challenge: getting hit by enemies first, having less
  room for units, and impacting your ember generation" [read R13].
- **Slay the Spire prices it in rarity and in the turn it is played.** No Power is common, and each Form costs 3
  energy [counted: section 3.1]. A played Form does nothing that turn [read R6]. The makers watched pick rates and
  winning decks, and treat a deck that goes infinite as the thing to keep rare, because "It makes the actual playing
  of the game trivial" [read R7].
- **Dominion's designer priced it up in testing.** Prince's first version cost 6 coins and set aside a cheaper card;
  "Gradually I weakened it until it cost $8 and only got cards costing $4 or less ... That was just how good playing
  the same card every turn turned out to be" [read R32]. Hireling "started out conservatively costing $7", and costs
  6 [read R30]. On Hireling against Laboratory: "when you're drawing your deck every turn, Hireling gets you a card a
  turn, but so does Lab" [read R30].
- **Star Realms prices it by the answers.** Darwin Kastle: "It's important not to let your opponent's bases stay in
  play", and a deck facing bases needs "answers for them" [read R21]. He calls a Defense Center on turn one "a
  relatively weak play" and the same card late "nothing you'd rather have" [read R21].
- **Aeon's End moves the randomness away from the deck.** Its store page: players do not shuffle, the order of
  discards is kept so they can plan it, and randomness comes from the turn order [read R28].
- **What the reasons share.** Each maker charges the staying piece something a one-shot card does not pay: room,
  rarity, a dead turn, more coin, or the risk of being destroyed [inferred: from the five bullets above]. Mega Crit
  retuned the boss built against Powers from its data, and Dominion's designer weakened Prince in testing until it
  cost 8 [read R7, R32].

## 6. Copy checks

The line is judged; the rest is read [judged; read: the rows' Cite cells in sections 3 and 4].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Monster Train and Monster Train 2 | A train in Hell defended floor by floor: units placed from cards fight foes that climb toward the Pyre at the top; room cards installed on a floor | A train, Hell, cards placed for the fight that then act by themselves, a placed card out of the draw | Last-train's train moves and is the hero's own; its carriages sit in one row and act in order from the locomotive to the caboose; its foes come at the train from outside it. Nothing climbs floors to a heart; no floors, capacity by unit size, ember, Pyre or room cards [judged] | genre-9, genre-17 |
| Slay the Spire's Powers | A card played once a combat that stays and changes the rest of the fight | An install is a Power that any card can become | Every card has a played use and an installed one; installed cards are ordered, seen on the train, and can be hit by foes [judged] | genre-7 |
| Star Realms' bases | A card that stays in play and gives its benefit every turn until the opponent destroys it; outposts are attacked first | Placed cards that act every turn and that a foe can destroy | A carriage is chosen from any card at install; the foes are the run's, not a mirrored player's; no shields printed on cards, no outposts [judged] | genre-19 |
| Cobalt Core | A ship of parts in columns aligned against an enemy ship; drones that cards launch fire in a drone turn, left to right | A vehicle drawn from parts side by side; pieces placed by cards that act by themselves in order each turn; an overheat that costs health | Last-train's carriages are the cards themselves, not tokens a card launches; the train does not dodge along one axis; the boiler's overload is the owner's Runaway Boiler and is checked against Cobalt Core's Heat at T3 [judged] | genre-32 |
| Dominion's Prince | A card that sets aside another and plays it at the start of every turn for the rest of the game | A card turned into a piece that acts every turn and leaves the deck | Last-train installs for one combat, in a carriage, in an order [judged] | genre-29 |

## 7. Questions for later stages

- **Q-genre-1** (LN214, LN212; T3): What must a card be worth as played and as installed so that both uses stay live
  for most cards? Flesh and Blood trades pitch against power, Arnak forbids both and gives junk a use, and Marvel and
  Arkham put a second use on about nine cards in ten or more. [inferred: from section 4]
- **Q-genre-2** (LN212, LN214, LN215; T3): What does installing cost: energy, the carriage, the card's place in the
  draw, the turn it is installed, or several? Slay the Spire charges energy, rarity and for a Form a whole turn;
  Monster Train charges room and little ember; Dominion charged more coin after testing. [inferred: from section 5]
- **Q-genre-3** (LN212, LN215; T3, A3): How is a carriage that acts every turn priced against one that waits on an
  event or changes a number? Slay the Spire's 51 Powers split 19 every turn, 21 on an event, 8 static and 3 that
  pay each turn, and none is common. [inferred: from section 3.1]
- **Q-genre-4** (LN219, LN217, LN218; T3): When a foe destroys a carriage, where does its card go: to the discard
  pile to come round again (Star Realms, Hero Realms), out for the fight (Monster Train's consume pile), or back next
  fight only? And may the player take a carriage back, as Wildfrost recalls a companion? [inferred: from section 3.2]
- **Q-genre-5** (LN219, LN212; T3): Which foes are built against a full train? Slay the Spire's makers tuned a boss
  that gains Strength per Power, Aeon's End hurts the player with the most prepped spells, and Star Realms' designer
  tells players to answer bases. [inferred: from sections 3.1, 3.2 and 5]
- **Q-genre-6** (LN214, LN222, LN219; T2, T6): What do the kind's screens need beside a train: an intent that names
  a carriage or a stretch of track, an inspect view that shows both uses and their upgrades, and the train as the
  pile of installed cards? [inferred: from section 2]
- **Q-genre-7** (B5.25-kind, LN213; T2): How does the run keep the kind's chosen route on a railway? The kind shows
  every stop's kind ahead and lets the player choose, and a single track would lose that. [inferred: from section 2]
- **Q-genre-8** (B5.25-kind, LN214, LN215; T2, T3, T6): What keeps last-train from reading as Monster Train? Both
  are trains in Hell with cards placed to act alone, and Monster Train 2 already "installs" room cards; a reviewer
  called Monster Train "so similar" to Slay the Spire for its relics and ladder, not its fight. [inferred: from
  section 6; read: docs/yard/delve/research/deckbuilders.md R4]
- **Q-genre-9** (LN216, LN217; T3): The owner's Runaway Boiler (damage for every 5 Heat left at the end of a turn)
  has the shape of Cobalt Core's Heat (1 hull at 3 or more at the end of a turn). With the owner's words kept, what
  makes the boiler's overload last-train's own? [inferred: from section 6; read:
  docs/yard/delve/research/deckbuilders.md R22]
- **Q-genre-10** (LN223, LN212; T3, A3): How rare is a train that plays the fight for the player, and how is it
  reached? Mega Crit keeps going infinite rare because it makes playing trivial, and Dominion's designer weakened
  Prince because playing one card every turn was so strong. [inferred: from section 5]
- **Q-genre-11** (LN215; T3): At which point of the turn do the carriages act? Of Slay the Spire's 19 every-turn
  Powers, 14 act at the start of the turn and 5 at the end; Cobalt Core's drones act after the player's turn and
  before the foes'. [inferred: from sections 3.1 and 3.2]
- **Q-genre-12** (LN218, LN214; T3, T4): What does a full hand cost once the deck is thin? The kind draws five a
  turn, and every install takes a card out of the draw for the fight. [inferred: from section 2]

## Not reached

- The makers' reasons for Hero Realms' champions, Ascension's constructs, Cobalt Core's drones, Wildfrost's clunkers
  and Monster Train 2's room cards: web search found no designer statement; Monster Train's GDC postmortem is behind
  the GDC Vault's login.
- Monster Train's base floor capacity: the Fandom wiki's page and its search (API) do not state it; the Monster
  Train 2 wiki (Miraheze, API) has no capacity page.
- How often players take a card's second use, in any game: a search for Twilight Struggle's operations-against-event
  share found no count; no other source read counts it.
- The Slay the Spire, Cobalt Core and Monster Train 2 wikis on one shared wiki host: the page and the API answered
  403. Slay the Spire was read on its Fandom wiki, Monster Train 2 on its Miraheze wiki, and Cobalt Core through the
  Wayback Machine's copies. The browser was not used, since those copies held what was needed.
- The DominionStrategy Wiki: the page and the API answer with a bot check; its 2024 copies in the Wayback Machine
  were read instead.
- A news site's Monster Train 2 Q&A on The Great Decay: the page answered 403.
- PC Gamer's Cobalt Core review: the page gave no body.
- English Wikipedia's API refused some requests as too many; the same articles were read through its raw page.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Slay the Spire Wiki (Fandom) | Ironclad Cards | 2026-12-13, API (wikitext) | the Ironclad's Powers, cost, rarity, text |
| R2 | the Slay the Spire Wiki (Fandom) | Silent Cards | 2026-12-13, API | the Silent's Powers |
| R3 | the Slay the Spire Wiki (Fandom) | Defect Cards | 2026-12-13, API | the Defect's Powers |
| R4 | the Slay the Spire Wiki (Fandom) | Watcher Cards | 2026-12-13, API | the Watcher's Powers |
| R5 | the Slay the Spire Wiki (Fandom) | Cards (the Power page redirects here) | 2026-12-13, API | a Power lasts the combat and is played once a combat |
| R6 | the Slay the Spire Wiki (Fandom) | Echo Form | 2026-12-13, API | the wiki's note on a 3-energy Form |
| R7 | Game Developer | How Slay the Spire's devs use data to balance their roguelike deck-builder (Game Developer Staff, 2018-02-27) | 2026-12-13, page | Power decks and a final boss; going infinite kept rare |
| R8 | the Monster Train Wiki (Fandom) | Battle | 2026-12-13, API | floors, the order of combat, the consume pile, frozen floors |
| R9 | the Monster Train Wiki (Fandom) | Status Effects (Endless) | 2026-12-13, API | Endless returns a dead unit's card |
| R10 | the Monster Train Wiki (Fandom) | Card Effects | 2026-12-13, API | Reform, Consume, Purge |
| R11 | the Monster Train Wiki (Fandom) | Module:Cards/Data, revision of 2024-01-19 | 2026-12-13, API (revisions) | every card's type, ember cost and capacity |
| R12 | the Monster Train Wiki (Fandom) | Floor Overstacking | 2026-12-13, API | fewer than 7 units on a floor |
| R13 | the Monster Train Wiki (Fandom) | Version History | 2026-12-13, API | the makers' note on the top difficulty's capacity cut |
| R14 | the Monster Train Wiki (Fandom) | Monster Train 2 | 2026-12-13, API | room cards installed on a floor; equipment |
| R15 | the Monster Train 2 Wiki (Miraheze) | Combat | 2026-12-13, API | Monster Train 2's turn and floors |
| R16 | the Monster Train 2 Wiki (Miraheze) | Equipment | 2026-12-13, API | one equipment a unit; Graft |
| R17 | VGChartz | The Forces of Heaven and Hell Unite in Monster Train 2 - Preview (Evan Norris, 2025-05-18) | 2026-12-13, page | Mark Cooke on capacity |
| R18 | Steam store, app 1102190 | Monster Train | 2026-12-13, appdetails API | its title and its own description |
| R19 | Steam store, app 2742830 | Monster Train 2 | 2026-12-13, appdetails API | room and equipment cards |
| R20 | the Star Realms site (Wise Wizard Games) | Learn to Play | 2026-12-13, page | bases give benefits every turn until destroyed; the starting deck |
| R21 | the Star Realms site (Wise Wizard Games) | Advanced Strategy (tips from Darwin Kastle) | 2026-12-13, page | the co-designer on bases |
| R22 | English Wikipedia | Star Realms | 2026-12-13, raw page | bases, outposts, scrapping, the factions' ships and bases |
| R23 | the Hero Realms site (Wise Wizard Games) | Base Game Rules | 2026-12-13, page | champions, guards, expend, stun, sacrifice |
| R24 | the Ascension Wiki (Fandom) | Card types | 2026-12-13, API | constructs act every turn while in play |
| R25 | Reactor | The Analog Gamer: Deck-Building Card Games, Part 3: Ascension (Bob Gallo, 2011-01-20) | 2026-12-13, page | constructs stay until removed by card play |
| R26 | the Aeon's End Wiki (Fandom) | Player Turn | 2026-12-13, API | prepping, breaches, casting, no shuffling |
| R27 | the Aeon's End Wiki (Fandom) | Power (nemesis power cards) | 2026-12-13, API | Bleed Static, Black Solstice, Cataclysmic Fate |
| R28 | Steam store, app 1063580 | Aeon's End | 2026-12-13, appdetails API | the makers on no shuffling and turn order |
| R29 | the DominionStrategy Wiki | Seaside | 2026-12-13, the Wayback Machine's copy of 2024-04-23 | Duration cards; the designer's Secret History and retrospective |
| R30 | the DominionStrategy Wiki | Hireling | 2026-12-13, the Wayback Machine's copy of 2024-04-23 | the card, its first cost, the designer against Lab |
| R31 | the DominionStrategy Wiki | Champion | 2026-12-13, the Wayback Machine's copy of 2024-05-23 | a Duration for the rest of the game |
| R32 | the DominionStrategy Wiki | Prince | 2026-12-13, the Wayback Machine's copy of 2024-08-03 | the card; its cost raised from 6 to 8 |
| R33 | the Cobalt Core Wiki | Midrow Objects | 2026-12-13, the Wayback Machine's copy of 2024-02-29 | the drone turn, left to right; any attack destroys an object |
| R34 | the Cobalt Core Wiki | Attack Drone | 2026-12-13, the Wayback Machine's copy of 2024-11-30 | the card that launches a drone |
| R35 | the Cobalt Core Wiki | Ship Parts | 2026-12-13, the Wayback Machine's copy of 2026-01-21 | parts in columns; cannon and missile bay |
| R36 | Steam store, app 2179850 | Cobalt Core | 2026-12-13, appdetails API | its title and description |
| R37 | the Wildfrost Wiki | Companions | 2026-12-13, API | companions stay on the field; recall |
| R38 | the Wildfrost Wiki | Clunkers | 2026-12-13, API | clunkers placed like companions, with Scrap |
| R39 | the Wildfrost Wiki | Scrap | 2026-12-13, API | 1 Scrap lost per hit |
| R40 | English Wikipedia | Race for the Galaxy | 2026-12-13, API | tableau or payment |
| R41 | English Wikipedia | San Juan (card game) | 2026-12-13, API | buildings and money |
| R42 | RulesPal | Imperial Settlers rulebook | 2026-12-13, page | build, deal, raze; razing an opponent's location |
| R43 | English Wikipedia | Twilight Struggle | 2026-12-13, raw page | event or operations |
| R44 | English Wikipedia | Dune: Imperium | 2026-12-13, raw page | agent or reveal |
| R45 | Steam store, apps 646570, 2868840, 1811990 and 1092790 | Slay the Spire; Slay the Spire 2; Wildfrost; Inscryption | 2026-12-13, appdetails API | each title as its store page heads it |
| R46 | Digitally Downloaded | Developer Q and A: Monster Train (2020-02-13) | 2026-12-13, page | Mark Cooke: floors and positioning from the jam |
| R47 | the Cobalt Core Wiki | Mechanics | 2026-12-13, the Wayback Machine's copy of 2024-12-03 | the three starting crew; three rows: player, midrow, enemy |
