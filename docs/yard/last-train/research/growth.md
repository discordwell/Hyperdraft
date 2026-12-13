# A growing deck when installing thins it: cards that leave the draw for the fight

This reader answers LN76 for the fourth game, on 2026-12-13, under LN218: an installed card leaves the draw for the
combat, so installing builds the engine and thins the deck in every fight [read: yard/harness/ledger/rows.json, LN76;
read: yard/runs/last-train/late-notes.md, LN218]. It reads, for each reference where a played card leaves the draw, how it leaves, how many leave, what
a shrinking deck does to a large deck's worth, and what the makers said: Slay the Spire's Powers and exhaust, Monster
Train's units and Consume, Dominion's Durations and set-aside cards, Star Realms' bases, Hero Realms' champions, Aeon's
End's prepped spells, Wildfrost's field cards, Inscryption's undrawn deck, Dicey Dungeons' slots and Trains' Waste. The
starters, reward cards and removal prices of beast's six games are beast's D5 table, cited and not read again; the
shop prices and reward odds are `spire-economy.md`'s [read: docs/yard/beast/research/growth.md R1; read:
docs/yard/research/spire-economy.md, sections 6 to 8]. The owner's own reading stands beside it: small decks are
stronger because they are more consistent, and weak starter attacks and blocks are what a deck is built over [read:
docs/yard/BRIEF.md, section 5.29]. It proposes no card, rule or number for last-train [judged].

## 1. Findings

- **The cards that leave the draw are the rarer ones, and Slay the Spire's starter holds none.** Of Slay the Spire's
  300 class cards, 105 leave the draw when played (Powers and cards that exhaust themselves): 0 of 15 starters, 5 of
  76 commons, 52 of 140 uncommons and 48 of 69 rares (section 2.1). In Monster Train 147 of 249 clan cards leave when
  played (units and Consume spells): 38% of commons, 64% of uncommons and 65% of rares (section 3) [counted: sections
  2.1 and 3].
- **A strong player's winning deck is a large deck with a third of it built to leave.** In 120 won Ascension 20 runs of
  one expert, the final deck holds a median 33 cards, of which 11.5 leave the draw when played (34%); the decks above
  the median size hold more of them (14 against 10) at the same share, and the starter's Strikes and Defends are cut
  from 8 to 10 down to a median 2 to 5 (section 2.2) [counted: R4]. Once those 11.5 are played, such a deck cycles
  about 21 cards, a pass of about 4 turns at 5 cards a turn instead of 6.6 (section 2.3) [inferred: from section 2.2's
  medians and the 5-card draw in docs/yard/research/spire-economy.md, section 1].
- **A piece that stays and acts every turn is priced at the top of its game.** Dominion's four Durations that stay in
  play for the rest of the game sit at $6 to $8 on a list of 77 Durations whose median is $4; its designer weakened
  Prince until it cost $8 and set aside only cards up to $4, because "That was just how good playing the same card
  every turn turned out to be" (section 4) [read R8, R9; counted: section 4's list]. Mega Crit saw that decks with many
  Powers struggled against The Awakened One, who gains Strength whenever a Power is played, and lowered its rate
  (section 2.4) [read R3].
- **A placed piece is priced by a slot or by the turn it takes to land, and a played card by the draw it dilutes.**
  Monster Train's unit must beat a Train Steward for floor capacity; Aeon's End holds one spell to a breach; Dicey
  Dungeons and Wildfrost price by slots; a Slay the Spire Power costs the turn it is played and pays back over the
  turns after (section 9) [inferred: from section 9's table].
- **Where a placed piece is destroyed, two of the three games read send its card back to the deck.** A destroyed Star
  Realms base and a stunned Hero Realms champion go to the owner's discard pile; a dead Monster Train unit goes to the consume pile, out
  for the battle, unless Endless (3 of 87 units) or Reform brings it back (sections 3 and 5) [read R5, R11, R13;
  counted: R6].
- **Where nothing is reshuffled, the deck's size is the fight's fuel.** Inscryption draws one card a turn and never
  reshuffles; a player with nothing to draw gets Starvation cards on the foe's side, each stronger than the last
  (section 7.2) [read R20]. Aeon's End never shuffles either and flips the discard pile in order; its designer chose
  that for control, then added a random turn order because early tests were "a bit too deterministic" (section 6)
  [read R15, R16].
- **The owner's install runs the other way from two references.** Trains puts a Waste card into the deck for each rail
  laid and station built, so building outside the deck makes the deck worse (section 8) [read R17]. A Dominion Duration
  that stays in play is played less often: "to play a Caravan every turn, you have to have two copies" (section 4)
  [read R8]. An installed card leaves the draw and acts every turn [read: yard/runs/last-train/late-notes.md, LN214,
  LN215 and LN218] [inferred: from R8 and R17 set beside those rows].
- **The makers' reasons for cards that leave are few.** Vaccarino on Prince and Hireling, Riley on a deck never
  shuffled, Kastle on bases that make the game interactive, and Mega Crit's change to The Awakened One are what was
  found; no maker read here says why a Power is played once per combat, why Monster Train's units are consumed on
  death, or why Trains gives Waste ("Not reached") [read R3, R9, R14, R16; judged].

## 2. Slay the Spire: Powers and exhaust

### 2.1 How a card leaves, and how many do

- A Power is "a permanent upgrade for the entire combat encounter", and "each copy of a given power can only be played
  once per combat" [read R2].
- An exhausted card goes to the Exhaust pile and is "effectively removed from combat"; it returns to the deck at the end
  of combat. Cards that exhaust themselves "normally have a much more powerful effect than others at the same cost, but
  can only be used once" (the wiki's reading, not the makers'). Exhume is the only card that brings one back during a
  combat [read R2].
- An Ethereal card is exhausted if it is still in hand at the end of the turn [read R2].

Cards that leave the draw when played, of each character's 75 cards. Population: the four list pages, fetched
2026-12-13, whose wikitext has the same SHA-1 as the copies counted in
`docs/yard/research/reference-mechanic-share.md` section 4. A card counts if it is a Power, or exhausts itself in its
base or upgraded text, or is on the Exhaust page's list of cards that exhaust themselves [counted: R1, R2].

| Character | Powers | Exhaust themselves | Leave when played | Starters | Commons | Uncommons | Rares |
|---|---|---|---|---|---|---|---|
| Ironclad | 14 | 14 | 28 (37.3%) | 0 of 3 | 1 of 20 | 14 of 36 | 13 of 16 |
| Silent | 11 | 14 | 25 (33.3%) | 0 of 4 | 1 of 19 | 13 of 33 | 11 of 19 |
| Defect | 14 | 12 | 26 (34.7%) | 0 of 4 | 1 of 18 | 14 of 36 | 11 of 17 |
| Watcher | 12 | 14 | 26 (34.7%) | 0 of 4 | 2 of 19 | 11 of 35 | 13 of 17 |
| All four | 51 (17.0%) | 54 (18.0%) | 105 of 300 (35.0%) | 0 of 15 | 5 of 76 | 52 of 140 | 48 of 69 |

The cards, so the count can be read again [counted: R1, R2].

- Ironclad. Powers: Combust, Dark Embrace, Evolve, Feel No Pain, Fire Breathing, Inflame, Metallicize, Rupture,
  Barricade, Berserk, Brutality, Corruption, Demon Form, Juggernaut. Exhaust themselves: Warcry, Disarm, Infernal Blade,
  Intimidate, Pummel, Seeing Red, Shockwave, Exhume, Feed, Fiend Fire, Impervious, Limit Break, Offering, Reaper.
- Silent. Powers: Accuracy, Caltrops, Footwork, Infinite Blades, Noxious Fumes, Well-Laid Plans, A Thousand Cuts, After
  Image, Envenom, Tools of the Trade, Wraith Form. Exhaust themselves: Piercing Wail, Backstab, Calculated Gamble,
  Catalyst, Crippling Cloud, Distraction, Endless Agony, Terror, Adrenaline, Alchemize, Die Die Die, Doppelganger,
  Malaise, Nightmare.
- Defect. Powers: Capacitor, Defragment, Heatsinks, Hello World, Loop, Self Repair, Static Discharge, Storm, Biased
  Cognition, Buffer, Creative AI, Echo Form, Electrodynamics, Machine Learning. Exhaust themselves: Hologram, Boot
  Sequence, Chill, Double Energy, Genetic Algorithm, Tempest, White Noise, Core Surge, Fission, Rainbow, Reboot, Seek.
- Watcher. Powers: Battle Hymn, Fasting, Foresight, Like Water, Mental Fortress, Nirvana, Rushdown, Study, Deva Form,
  Devotion, Establishment, Master Reality. Exhaust themselves: Crescendo, Tranquility, Collect, Foreign Influence, Talk
  to the Hand, Alpha, Blasphemy, Conjure Blade, Deus Ex Machina, Lesson Learned, Omniscience, Scrawl, Vault, Wish.
- Seeing Red and Terror say Exhaust in their list text and are missing from the Exhaust page; Doppelganger is on the
  page and its list text leaves the word out. All three are counted. Limit Break, Calculated Gamble, Hologram and
  Rainbow lose Exhaust when upgraded, and are counted [counted: R1, R2].

What the count says [inferred: from the table].

- The five commons that leave are Warcry, Piercing Wail, Hologram, Crescendo and Tranquility; a common reward, 60% of a
  normal fight's offer, almost never leaves the draw [counted: R1; read: docs/yard/research/spire-economy.md, section
  6].
- The share that leaves rises with rarity: under 7% of commons, 37% of uncommons, 70% of rares. The cards built to
  stay or to be used once are what a deck finds later, never what it starts with [inferred: from the table].

### 2.2 The expert's winning decks

Population: Baalorlord's public run log, his Ascension 20 profile, listed on 2026-12-13: 2,400 runs, 1,432 marked
victory (Ironclad 425, Silent 337, Defect 347, Watcher 323). Thirty victories of each character were drawn with Python's
`random.Random(20261213)`; all 120 are Ascension 20 runs that end on floor 57, a Heart kill, played on builds from
2020-12-22 to 2022-12-18 between 2020-12-29 and 2026-01-09. A deck is the run's final master deck, its ids matched to
the wiki's names. A card leaves if section 2.1 counts it, or it is a colorless card on the Exhaust page's neutral list,
or one of the colorless Powers (Magnetism, Mayhem, Panache, Sadistic Nature). Some files list information mods and an
RNG fix; no card outside the base game appears in the 120 decks [read R4, R2; counted: R4].

| Character | Runs | Deck, median (range) | Leave when played, median (range) | Powers, median | Exhaust themselves, median | Share of the deck, median | Strikes and Defends left, median (at the start) |
|---|---|---|---|---|---|---|---|
| Ironclad | 30 | 32.5 (21 to 44) | 12.5 (6 to 20) | 6 | 7 | 39% | 4 (9) |
| Silent | 30 | 34 (27 to 46) | 12 (7 to 18) | 4 | 8 | 34% | 5 (10) |
| Defect | 30 | 34 (15 to 48) | 13.5 (3 to 20) | 6 | 7 | 39% | 2 (8) |
| Watcher | 30 | 30 (8 to 40) | 8 (2 to 15) | 3.5 | 4.5 | 30% | 3 (8) |
| All four | 120 | 33 (mean 32.6) | 11.5 (mean 11.6) | | | 34% | |

- The 54 decks above the median size hold a median 14 cards that leave; the 66 at or below it hold 10. The share is
  34% and 36%: a larger winning deck holds more leavers, not a larger share of them [counted: R4].
- The log records what a deck holds, not what was played: how many cards leave in one fight is not counted here
  [judged].
- One player's winning decks at Ascension 20 averaged about 20 cards in another source, so this expert's 33 is one
  player's way, not the game's [read: docs/yard/research/spire-economy.md, section 8; judged].

### 2.3 What a shrinking deck does to a large deck

- A 33-card deck drawing 5 a turn shows each card about once every 6.6 turns. Ordinary fights of Ascension 20 Heart
  winners last a median 3 to 4 turns and boss fights 7 to 8, so in an ordinary fight most of such a deck is never
  drawn [read: docs/yard/research/reference-spikes.md, sections 1 and 3; inferred: 33 over 5].
- A card that returns to the discard comes back only after a full pass; a Power played once acts on every turn after
  it [inferred: from R2's rules].
- Each card that leaves shortens the pass for the rest of the fight. After the median 11.5 leave, a 33-card deck
  cycles about 21.5 cards, a pass of 4.3 turns [inferred: (33 - 11.5) over 5].
- So a large deck that holds many leavers draws closer to a small deck's consistency as the fight goes on, and its
  extra cards are partly a stock of one-shots and Powers that it spends [inferred: from 2.2's counts and the arithmetic
  above].

### 2.4 The makers' reasons

- Mega Crit's data showed "players with lots of Power cards in their decks were having trouble" with The Awakened One,
  "who gains strength whenever the player uses a Power card"; the team lowered the rate at which it gained Strength
  and raised its damage [read R3].
- So the game holds one foe that taxes a deck for its placed pieces, and its makers tuned that tax down when it bit
  too hard [inferred: from R3].
- No Mega Crit source read here says why a Power is played once per combat or how exhaust was priced ("Not reached")
  [judged].

## 3. Monster Train: units and Consume

- "Most spells go to the discard pile after being played. Spells with the Consume keyword instead go to the consume
  pile; they will not be reshuffled and cannot be used again for the battle unless specifically recovered by a card
  effect. Friendly units which die are also placed in the consume pile." [read R5]
- Each turn the player's surviving units fight the enemies on their floor, so a unit stays on its floor until it dies
  [read R5]. A unit card played leaves the draw for the rest of the battle, first on its floor and then in the consume
  pile [inferred: from R5's floors and card flow].
- Endless: "When this unit dies, return its card to the top of the draw pile." Reform returns a defeated friendly unit
  to the hand, with Burnout 1, +5 attack, +5 health and a cost of 0 [read R5].
- A unit takes floor capacity; a Train Steward takes 2 [read: docs/yard/beast/research/growth.md R14]. Moves that ignore
  capacity still need the floor to hold fewer than 7 units [read R5].

Monster Train's clan cards that leave the draw when played. Population: the wiki's Module:Cards/Data, revision 10198
of 2024-01-19 (the revision beast counted), Monster Train with The Last Divinity's Wurmkin clan: the 249 common,
uncommon and rare cards not tagged as starters [counted: R6].

| Rarity | Cards | Units | Spells | Of them, Consume | Leave when played |
|---|---|---|---|---|---|
| Common | 50 | 9 | 41 | 10 | 19 (38%) |
| Uncommon | 116 | 52 | 64 | 22 | 74 (64%) |
| Rare | 83 | 26 | 57 | 28 | 54 (65%) |
| All | 249 | 87 | 162 | 60 | 147 (59.0%) |

- 3 of the 87 units have Endless: Transcendimp, Votivary, Spikedriver Colony [counted: R6].
- Every starter deck holds four Train Stewards, which are units, so the starter's filler leaves the draw when played
  and is consumed when it dies; the wiki calls them "a very high purge priority" [read R5; read:
  docs/yard/beast/research/growth.md R13].
- What a shrinking deck does: each unit landed shortens the draw for the battle, so a deck of many units draws its
  spells more often as the battle goes on, until floor capacity stops more units from landing [inferred: from R5's
  card flow and capacity].
- The makers' reason: Mark Cooke, Shiny Shoe's chief executive, says that when the game began "two of the key
  components were already there: multiple floors and the importance of positioning your units well" [read R7]. No
  reason was found for capacity or for consuming a dead unit's card ("Not reached") [judged].

## 4. Dominion: Durations, the cards that stay all game, and set-aside cards

- "Duration cards are not discarded in Clean-up if they have something left to do [on a future turn]; they stay in play
  until the Clean-up of the last turn that they do something." Champion, Hireling, Prince and Endless Chalice act
  every turn "and therefore remain in play for the rest of the game" [read R8].
- The wiki's strategy text: staying in play "is a disadvantage, since it means that they can actually be played less
  frequently", so "in order to play a Caravan every turn, you have to have two copies of the card"; Caravan costs $4
  against Laboratory's $5 for the same card a turn later [read R8].
- The wiki lists 77 Duration cards by cost: $2 (6), $3 (17), $4 and $4* (17), $5 (27), $6 (4), $6* (1), $7* (4) and $8
  (1). The median is $4. The four that stay for the rest of the game are Champion ($6*), Hireling ($6), Endless Chalice
  ($7*) and Prince ($8): four of the ten dearest [counted: R8's list, Wayback Machine copy of 2024-07-24].
- Prince ($8): "You may set aside (on this) a non-Duration, non-Command Action card from your hand costing up to $4. At
  the start of each of your turns, play that card, leaving it set aside." Prince and the card stay out of the deck for
  the rest of the game [read R9].
- Its designer, Donald X. Vaccarino: "The first modern version cost $6 and set aside a cheaper card... Gradually I
  weakened it until it cost $8 and only got cards costing $4 or less... That was just how good playing the same card
  every turn turned out to be. And you can't get two cards set aside via Throne Room and you don't get to go nuts with
  one-shots; we had those experiences and they were worth excising" [read R9].
- Hireling ($6): "At the start of each of your turns for the rest of the game: +1 Card." It "started out conservatively
  costing $7". Vaccarino: "I do not think it's crazy broken. I buy it some, but not always... I think typically I left
  it at one" [read R9].
- Island puts itself and a card from hand on a mat until the game ends, where both still score. The wiki calls it
  "rarely an efficient method of thinning your deck", since each copy is one use on one card that must meet it in hand.
  Vaccarino made it to replace a victory card that "wasn't much fun" [read R10].
- A developer of Seaside "did not like Duration cards", so "the push was to limit how many there were"; Haven left the
  set and came back only when a 26th card fit [read R8, R10].
- What a shrinking deck does: Prince takes two cards out of the deck for good and plays one of them every turn, so the
  deck that remains is smaller and the set-aside card never waits for a draw [inferred: from R9's text].

## 5. Star Realms and Hero Realms: bases and champions

- Star Realms starts each player with 8 Scouts and 2 Vipers; a Scout gives 1 Trade and a Viper 1 Combat [read R11,
  R12].
- "Unlike Ships, Bases are not discarded at the end of the turn. Instead, they remain in play until they are destroyed
  or scrapped." A base's Defense must be dealt in a single turn to destroy it; "Once destroyed, a Base is placed in its
  owner's Discard Pile." While an Outpost is in play, its owner and the owner's other bases cannot be attacked [read
  R11].
- A Scrap Ability removes the card from the game into the Scrap Heap; other cards scrap cards from the hand, the
  discard pile or the trade row [read R11].
- Of the 80 trade deck cards, 25 are bases: 9 bases and 16 outposts. 15 of the 80, all Machine Cult, scrap a card from
  the hand or the discard pile [counted: the boxed set rulebook's list of copies, R11, and each card's page, R12].
- The wiki's strategy text: "the player who scraps starters the fastest is most often the winner" (a contributor's
  claim) [read R12].
- Darwin Kastle, a designer: letting players attack each other's bases, and "requiring them to attack the opponent in
  order to win", makes the game more interactive than other deck-builders [read R14].
- What a shrinking deck does: a base in play is out of the deck until it is destroyed, and then returns through the
  discard pile, so the opponent's attack puts it back into the cycle [inferred: from R11].
- Hero Realms: champions "remain in play until they are stunned or sacrificed"; "Once stunned, a Champion is placed in
  its owner's discard pile"; a prepared Guard protects its owner and the owner's other champions; a sacrificed card goes
  to the Sacrifice Pile. Each player starts with seven Gold, a Shortsword, a Dagger and a Ruby [read R13]. The market's
  champions were not counted [judged].

## 6. Aeon's End: spells held in breaches, a deck never shuffled

- A spell is prepped from hand to an opened breach, or to a closed breach focused this turn; one spell to a breach. A
  spell in an opened breach may be cast on a later turn or kept; a spell in a closed breach must be cast. Opened
  breaches stay open for the rest of the game; "While prepped" effects act while the spell sits [read R15].
- "At no point in the game do you shuffle your deck": an empty deck is refilled by flipping the discard pile over.
  Unplayed cards stay in hand, and the player may not rearrange the discard pile [read R15].
- Most mages start with Spark spells in their deck; the core box holds 16 breaches [read R15]. One mage has a single
  breach, closed at the start; she is "the only character with fewer than 3 breaches" [read R16].
- Kevin Riley, its designer: not shuffling the deck is meant "to give players an extra level of control"; too many
  options lead to analysis paralysis; early tests found the game "a bit too deterministic", which is where the turn
  order deck came from (translated from Italian) [read R16].
- What a shrinking deck does: a spell held in an opened breach is out of the deck until it is cast, and with no
  shuffle the order cards are discarded in is the order they come back [inferred: from R15].

## 7. Wildfrost, Inscryption and Dicey Dungeons

### 7.1 Wildfrost

- "Companions are played to the field and remain there after being played." A companion can be "freely recalled to
  the discard pile", which clears its debuffs and restores 5 health; a Clunker recalled recovers no Scrap. Items are
  used and go to the discard pile. A Consume item "is destroyed and can't be used again in that battle" [read R18].
- An injured companion starts battles at half its health and attack and heals after surviving a battle [read R18].
- Of the cards a player can hold: 57 companions, 7 pets, 25 Clunkers and 82 items, 21 of them with Consume [counted:
  R19, revision 6535 of 2025-12-15, the revision beast counted].
- What a shrinking deck does: a field card is out of the draw while it stays, and the player chooses when it comes
  back, at the cost of the one play a turn [inferred: from R18 and the one play a turn in
  docs/yard/beast/research/growth.md R15].

### 7.2 Inscryption

- A battle opens with four cards drawn; each later turn draws one card from the main deck or the side deck [read R20].
- "Starvation only appears when the Challenger has no more cards available to draw"; each later Starvation has 1 more
  power and health, and the wiki calls it "a countermeasure against soft-locking" [read R20].
- So the deck is drawn once, never reshuffled, and a thin deck runs dry: a deck's size is how long it can keep playing
  [inferred: from R20].

### 7.3 Dicey Dungeons

- Nothing is drawn: the equipment chosen from the backpack is all there every turn, in at most six slots, so no card
  leaves a draw [read: docs/yard/beast/research/growth.md R18; inferred: from the same].

## 8. Trains: a board that fills the deck with Waste

- Each player starts with 7 Normal Train, 2 Lay Rails and 1 Station Expansion; a Normal Train gives 1 money [read R17].
- Laying a rail or building a station gains a Waste card: "Waste cards are a burden. You can't do anything with them
  and they take up space in your deck." The box holds 70 Waste [read R17].
- A player who passes a whole turn, neither playing nor buying, may return every Waste in hand to the supply. The
  rulebook's aside: "if you ever draw a hand with 3 or more Waste cards, you may be better served cleaning them out"
  [read R17].
- A trashed card is removed from the game [read R17].
- What a growing board does to the deck: the railway that scores is paid for in Waste, so the deck grows worse as the
  board grows better, the opposite of LN218 [inferred: from R17; read: yard/runs/last-train/late-notes.md, LN218].
- The designer's reason for Waste was not found ("Not reached") [judged].

## 9. Two bars: as played and as placed

For each game where a card can be used or placed: what it must beat as played, and what it must beat as placed. Cells
cite this file's sections and ids [inferred: from the sections named in each row].

| Game | The placed piece | Bar as played | Bar as placed | Cite |
|---|---|---|---|---|
| Slay the Spire | a Power, played once, in play for the combat | an exhausting card must beat a Strike's or Defend's job for one use (39 of 76 commons beat it unconditionally) | no slot: the Power's price is the turn it lands. In that file's fight model Demon Form on the Ironclad starter deals 9 on turn 1 against 15, and passes the starter on turn 3 | 2.1; beast R2; docs/yard/research/reference-spikes.md section 3 |
| Monster Train | a unit on a floor | a spell must beat what it dilutes in a 5-card draw | a Train Steward for floor capacity (34 of 51 uncommon units carry more per point of capacity) | 3; beast R13, R14 |
| Dominion | Prince and its set-aside card; Hireling | Hireling against Laboratory, which "never used up an action and is cheaper and works the first time you draw it" | Prince takes an $8 buy and gives up one card of the deck for good | 4; R9 |
| Star Realms | a base or outpost | a ship of the same cost, and the Scout or Viper it dilutes | it must survive: an attacker must deal its Defense in one turn | 5; R11 |
| Hero Realms | a champion | an action or item of the same cost | it must survive the turn's damage until stunned | 5; R13 |
| Aeon's End | a spell held in a breach | a spell is never cast the turn it is prepped: it gives up a turn of tempo | the breach: one spell to each, and a breach has a cost to focus or to open | 6; R15 |
| Wildfrost | a companion or Clunker on the field | one play a turn from a hand of 6 | a space on the field, two lanes of three, and a free recall | 7.1; R18; docs/yard/delve/research/deckbuilders.md R19 |
| Inscryption | a creature in a lane | the free Squirrel, for the turn's one draw | one of four lanes | 7.2; beast R20; docs/yard/delve/research/deckbuilders.md R6 |
| Dicey Dungeons | equipment in a slot | no draw | the piece it displaces from six slots | 7.3; beast R18 |

- In every row the placed bar is a slot, a fight to survive, or the turns a piece takes to pay back; the played bar is
  the card the draw would have shown [inferred: from the table].
- Only Slay the Spire's Powers and Dominion's all-game Durations have no slot, and both carry a price elsewhere: the
  Power its turn and the foe that taxes it (2.4), the Duration its cost (4) [inferred: from sections 2 and 4].

## 10. The games side by side

The D3 table. For beast's six games the first five columns are beast's D5, cited and not read again; the sixth column
and the added reasons are this file's [read: docs/yard/beast/research/growth.md R1 to R20; read and counted: the
sections and ids each cell names].

| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) | What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other | A card that leaves the draw for the fight: how, how many in a fight (population), what it costs | The makers' reason | Cite |
|---|---|---|---|---|---|---|---|
| Slay the Spire | 10 or 12 cards; 8 to 10 Strikes and Defends; one or two signature cards (beast D5) | 39 of 76 commons do more of a Strike's or Defend's job unconditionally (beast D5) | the card it dilutes in a 5-card draw (beast D5) | remove, transform, upgrade, skip; A10's unremovable curse (beast D5) | a Power stays for the combat; a card that exhausts itself is gone for it: 105 of 300 class cards, 0 of 15 starters; an expert's won deck holds a median 11.5 of 33 (120 A20 Heart kills); a Power costs its turn, an exhausting card its one use | decks with many Powers met The Awakened One, whose Strength gain was then lowered; no stated reason for once per combat | 2; R1 to R4; beast R1 to R9 |
| Dominion | 10 cards: 7 Copper, 3 Estate (beast D5) | Copper 1 coin against Silver 2 and Gold 3 (beast D5) | 0.7 coin a card (beast D5) | trash, skip the buy (beast D5) | Durations stay until their last effect; 4 of 77 stay all game, at $6 to $8 against a median $4; Prince and Island set cards aside for the game | Prince weakened from $6 to $8 because playing a card every turn was so strong; Hireling "not crazy broken", started at $7; Island replaced an unfun card | 4; R8 to R10; beast R10 to R12 |
| Monster Train | 15 at Covenant 0: champion, 5 + 5 clan starters, 4 Train Stewards (beast D5) | Steward 5/8 in 2 capacity (beast D5) | a Steward for floor space; any card for its place in a 5-card draw (beast D5) | purge 50 rising to 250; Covenant adds weight (beast D5) | a unit holds its floor, then goes to the consume pile on death; a Consume spell goes there when played: 147 of 249 clan cards (87 units, 60 Consume spells); Endless on 3 units | floors and positioning were the game's first parts; no stated reason for capacity or the consume pile | 3; R5 to R7; beast R13, R14 |
| Wildfrost | leader, pet and 8 (beast D5) | Scrappy Sword attack 2 and no effect (beast D5) | a Scrappy Sword, for one play from a hand of 6 (beast D5) | the Muncher, treasure skip, companions reserved (beast D5) | companions and Clunkers stay on the field until recalled, for free, to the discard; Consume items are destroyed for the battle: 89 field cards and 21 Consume items of 171 | the skip "highly requested" (beast D5); none read for recall | 7.1; R18, R19; beast R15 to R17 |
| Dicey Dungeons | the Warrior: one Sword (beast D5) | "not a very good card" (beast D5) | the piece it displaces from six slots (beast D5) | slots and the shop's removal (beast D5) | none: nothing is drawn, so every equipped piece is there every turn | the "equipment problem", and a start cut from six spells to two (beast D5) | 7.3; beast R18, R19 |
| Inscryption | 4 cards and a side deck of 10 Squirrels (beast D5) | a Squirrel is 0 power and 1 health (beast D5) | the free Squirrel, for the turn's one draw (beast D5) | the side deck; the Bone Lord (beast D5) | every card drawn is gone from the deck for the battle: there is no reshuffle, and an empty deck brings Starvation | Starvation is "a countermeasure against soft-locking" (the wiki's words) | 7.2; R20; beast R20 |
| Star Realms | 10 cards: 8 Scouts, 2 Vipers | Scout 1 Trade, Viper 1 Combat; the Explorer, always on offer, costs 2 and gives 2 Trade | the Scout or Viper it dilutes | scrap: 15 of 80 trade cards scrap from hand or discard; the wiki says the fastest scrapper usually wins | a base stays until destroyed or scrapped, then goes to the discard; 25 of 80 trade cards are bases | attacking bases and the opponent makes the game interactive (Kastle) | 5; R11, R12, R14 |
| Hero Realms | 10 cards: 7 Gold, Shortsword, Dagger, Ruby | not read | the starter card it dilutes, by the same draw of five | sacrifice abilities to the Sacrifice Pile | a champion stays until stunned or sacrificed; a stunned one goes to the discard | not found | 5; R13 |
| Aeon's End | set by each mage's mat; most start with Sparks | not read | the card it would sit beside in a deck never shuffled | none read | a spell held in an opened breach stays out of the deck until cast, one to a breach | no shuffle for "an extra level of control"; turn order random because tests were too deterministic | 6; R15, R16 |
| Trains | 10 cards: 7 Normal Train, 2 Lay Rails, 1 Station Expansion | a Normal Train gives 1 money | the Normal Train it dilutes | pass a turn to return every Waste in hand; trash | none leaves; the board puts Waste into the deck for each rail and station | not found | 8; R17 |

What the ten share [inferred: from the table].

- The starter is the floor of the card pool in every game, and the cards that leave the draw or stay in play are
  found later, not dealt at the start (Monster Train's Stewards apart).
- Where placed pieces stay, a slot, a fight to survive or a high price holds their number down.
- Where a placed piece is destroyed, Star Realms and Hero Realms return it to the deck and Monster Train removes it for
  the battle.

## 11. Questions for later stages

- **Q-growth-1** (LN76, LN218; T3): When installing takes a card out of the draw in every fight, what keeps a large
  deck worth building over a thin one? In the expert's won Slay the Spire decks a third of a 33-card deck leaves when
  played, and larger decks hold more such cards at the same share. [inferred: from sections 2.2 and 2.3]
- **Q-growth-2** (LN76, LN214; T3, T4): Is a starter card worth installing? No Slay the Spire starter leaves the draw,
  and Monster Train's starter Stewards take floor space and are purged first. [inferred: from sections 2.1 and 3]
- **Q-growth-3** (LN76, LN214; T3, T4): What must a card taken beat as played (the starter card it dilutes) and as
  installed (a free carriage, or the turns it takes to pay back)? Every reference prices a placed piece by a slot, a
  fight to survive or its payback, and a played card by the draw it dilutes. [inferred: from section 9]
- **Q-growth-4** (LN76, LN214, LN218; T3): How do the deck's size between fights and the carriages inside one price
  each other? Where placed pieces have a cap (Monster Train's capacity, Aeon's End's breaches, Dicey Dungeons' slots),
  cards past the cap only dilute the draw; where nothing is reshuffled (Inscryption), the deck's size is how long it can
  play. [inferred: from sections 3, 6 and 7]
- **Q-growth-5** (LN218, LN219; T3): When a foe destroys a carriage, where does its card go: to the discard, as a Star
  Realms base or a Hero Realms champion does, or out for the fight, as a Monster Train unit does unless Endless or
  Reform returns it? [inferred: from sections 3 and 5]
- **Q-growth-6** (LN212, LN215; T3, T4): What does a card that acts every turn for the rest of the combat cost against
  a one-shot? Dominion prices its four all-game Durations at the top of its range and its designer weakened Prince
  until it cost $8. [inferred: from section 4]
- **Q-growth-7** (LN212, LN223, LN219; T3, A3): Should some foe tax a train with many carriages, as The Awakened One
  taxes Powers, and how hard? Mega Crit lowered that boss's Strength gain when Power-heavy decks struggled against it.
  [inferred: from section 2.4]
- **Q-growth-8** (LN76, LN218; T3): What does a combat look like once the draw is nearly empty after many installs?
  With a reshuffle the deck cycles what is left (Slay the Spire after exhaust); without one, Inscryption sends
  Starvation. [inferred: from sections 2.3 and 7.2]
- **Q-growth-9** (LN76, LN218; T3, T4): Does a take-out still earn its price when installing thins every fight?
  Slay the Spire, Monster Train and Star Realms all give a way to shed starters, and Star Realms' wiki says the fastest
  scrapper usually wins; Dominion's Island, a set-aside for the game, is "rarely an efficient method of thinning".
  [inferred: from sections 4 and 5, and docs/yard/beast/research/growth.md R3 and R13]
- **Q-growth-10** (LN214, LN224; T3): Since LN214 keeps an installed card for the rest of the combat, what is the
  player's way out of an install that turns bad? Wildfrost recalls a field card for free, and Aeon's End keeps a spell
  in an opened breach until the player chooses to cast it. [inferred: from sections 6 and 7.1]
- **Q-growth-11** (LN76, LN218, LN177; T4): Should the share of cards worth installing rise with rarity? In Slay the
  Spire the share that leaves the draw rises from 5 of 76 commons to 48 of 69 rares. [inferred: from section 2.1]
- **Q-growth-12** (LN218; T3): Does any carriage pay for itself by adding a dead card to the draw, as a Trains rail
  adds Waste, or is thinning always the install's side effect? Trains is the one reference where building outside the
  deck makes the deck worse. [inferred: from section 8]

## Not reached

- A Mega Crit statement of why a Power is played once per combat, or how exhaust was priced: tried web searches for
  interviews and Game Developer's 2018 article (it covers The Awakened One only); none says it. The browser was not
  tried: the question is whether such a source exists, not a page that failed.
- Shiny Shoe's reason for floor capacity and for consuming a dead unit's card: tried web searches; PC Gamer's Monster
  Train 2 Q&A page came back as navigation only (the article body cut off); Digitally Downloaded's Q&A has no line on
  it. The browser was not tried.
- Hisashi Hayashi's reason for Waste in Trains: tried web searches for an interview or designer diary; none found.
- The Dominion Strategy Wiki's live pages: the page and its API both returned a bot check, and the Wayback Machine's
  2026 copies hold the same bot check. Its 2024 copies were read instead (R8 to R10).
- A hosted copy of Aeon's End's rulebook (a PDF): the request returned nothing. The game's wiki was read instead (R15).
- The base capacity of a Monster Train floor: the wiki has no Capacity page and its search found none. Not needed for
  any count here.
- How many cards a Slay the Spire player plays, and so removes, in one fight: the run files log the deck, not plays.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | the Slay the Spire Wiki (Fandom) | Ironclad Cards; Silent Cards; Defect Cards; Watcher Cards | 2026-12-13, API (parse, wikitext) | every class card's rarity, type and text |
| R2 | the Slay the Spire Wiki (Fandom) | Cards (card types); Exhaust; Ethereal; Exhume; Neutral Cards | 2026-12-13, API (parse, wikitext) | what a Power and an exhausted card are; the list of cards that exhaust themselves; colorless Powers |
| R3 | Game Developer | How Slay the Spire's devs use data to balance their roguelike deck-builder (Game Developer Staff, 2018-02-27) | 2026-12-13, page | The Awakened One and Power-heavy decks |
| R4 | Baalorlord's public run log (his site's run histories) | the Ascension 20 profile's 49 list pages and 120 raw run files | 2026-12-13, page (one request every 1.2 seconds) | victories by character; final decks of the sampled wins |
| R5 | the Monster Train Wiki (Fandom) | Battle (Card Flow); Card Effects (Consume, Reform); Status Effects (Endless); Floor Overstacking; Train Steward | 2026-12-13, API (parse, wikitext) | where played and dead cards go; Endless; the 7-unit floor |
| R6 | the Monster Train Wiki (Fandom) | Module:Cards/Data (revision 10198, 2024-01-19) | 2026-12-13, API (parse, wikitext; revisions) | units, spells and Consume by rarity |
| R7 | Digitally Downloaded | Developer Q & A: Monster Train, a deckbuilding roguelike with a hellish theme (2020-02-13), Mark Cooke | 2026-12-13, page | the floors as the game's first parts |
| R8 | the Dominion Strategy Wiki | Duration (the Wayback Machine's copy of 2024-07-24), quoting Donald X. Vaccarino's interviews | 2026-12-13, Wayback Machine (the page and its API gave a bot check) | Duration rules and strategy; the 77 Durations by cost; Seaside's limit on Durations |
| R9 | the Dominion Strategy Wiki | Prince (copy of 2024-11-19); Hireling (copy of 2024-09-20), quoting the Secret History of the Dominion Promos and of Adventures | 2026-12-13, Wayback Machine | the two cards' text, cost and history; the designer's opinions |
| R10 | the Dominion Strategy Wiki | Island (copy of 2024-09-01); Haven (copy of 2024-09-05); Native Village (copy of 2024-09-01), quoting The Secret History of the Seaside Cards | 2026-12-13, Wayback Machine | set-aside cards and their history |
| R11 | White Wizard Games | Star Realms rulebook, boxed set, version 1.1E (2024) | 2026-12-13, page (PDF) | starting deck, bases, outposts, scrapping, the 80 trade cards' copies |
| R12 | the Star Realms Wiki (Fandom, "The Brain World Wikia") | the pages of the 46 trade deck cards; Scout; Viper; Explorer | 2026-12-13, API (parse, wikitext) | each card's type, faction and text; the starters' values; the scrapping strategy text |
| R13 | White Wizard Games | Hero Realms Base Game Rules (the game's site) | 2026-12-13, page | champions, guard, sacrifice, starting deck |
| R14 | Pocket Gamer | White Wizard Games talks Star Realms: an interview from beyond the galaxy (Matt Thrower, 2014-07-07) | 2026-12-13, page | Darwin Kastle on attacking bases |
| R15 | the Aeon's End Wiki (Fandom) | Player Turn Order; Spells; Aeon's End (Core Set) | 2026-12-13, API (parse, wikitext) | prepping, breaches, no shuffle, starting spells, the core box |
| R16 | La Tana dei Goblin | Aeon's end: Intervista a Kevin Riley per il Goblin Magnifico (Peppe74, 2018-07-16) | 2026-12-13, page | the designer on no shuffle, options and the turn order deck; breaches per mage |
| R17 | Alderac Entertainment Group | Trains rulebook (English edition) | 2026-12-13, page (PDF) | starting deck, Waste, passing to return Waste, trashing |
| R18 | the Wildfrost Wiki | Companions; Clunkers; Items; Getting Started; Keywords | 2026-12-13, API (parse, wikitext) | field cards, recall, Consume, injury |
| R19 | the Wildfrost Wiki | Module:Cards/data (revision 6535, 2025-12-15) | 2026-12-13, API (parse, wikitext; revisions) | player cards by kind; Consume items |
| R20 | the Inscryption Wiki (Fandom) | Card Battle; Starvation | 2026-12-13, API (parse, wikitext) | the draw; Starvation |
