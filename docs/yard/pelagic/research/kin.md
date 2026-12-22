# The kind, and the single-player games that play like Magic or keep its combat

Stage T1 research for `pelagic`, round 1, unit `kin`, read on 2026-12-19. It reads what a player of a roguelike
deckbuilder expects once the fight plays like Magic (B5.25-kind, L5), and the single-player games that play like Magic
or keep its combat: what each kept of mana sources in the deck, colours, creatures that stay, attackers and blockers
and answers at instant speed, what each dropped and why, and how its screen makes a block and a response plain
(LN2003, the second half of LN2024, LN2028, L80). It adopts last-train's table of the kind
(`docs/yard/last-train/research/genre.md`, section 2), delve's account of Inscryption
(`docs/yard/delve/research/deckbuilders.md`, section 2.2) and the LN177 share
(`docs/yard/research/reference-mechanic-share.md`), and does not read them again. It proposes no card, rule, number or
name for Pelagic: it ends in questions [read: the architect's contract, unit 1; inferred: from rule 11 of that
contract].

Tags: `read` (a source states it; its id is a row of this file's References table, or a path names another file),
`counted` (counted here, with the population), `inferred` (follows from the named claims), `judged` (my opinion)
[read: the architect's contract, rule 3].

## 1. Findings

- **Only Magic's own games and Eternal keep mana sources in the deck.** Of the 15 games in section 3, 6 put sources in
  the deck: Shandalar, Duels of the Planeswalkers, Magic Duels, Arena, Forge and Eternal. 4 grow mana each turn by
  themselves, 4 use another route (a card burned for a coloured gem, board tiles and wells, creatures sacrificed for
  blood, an energy resource), and 1 is not read [counted: the Mana column of D1, section 3, read 2026-12-19]. Eternal
  keeps the source in the deck and gives it two values, power and the influence that gates a card; its deck builder sets
  the share of sigils from the deck's coloured cards [read R30, R35].
- **Every game read that runs Magic's rules spent work on the wait for an answer, and two other makers cut or
  fenced the answer for it.** Shandalar skips phases with no possible action and lets the player set break-points [read R1]. Duels of the
  Planeswalkers runs a brief timer after any action that any player may pause [read R5]. Arena's makers found that
  Magic Online and Duels "slow down the game while waiting for an opponent to react or opt not to react", and let each
  card say when an answer is allowed [read R11]. Forge passes for the player when no play is possible, because priority
  "can involve dozens of priority passes every turn" [read R14]. Hearthstone's Eric Dodds found such reactions
  "consume a great deal of time in a virtual space" and removed all play by the opponent in a player's turn [read R18].
  Runeterra kept answers but gave spells speeds, one of which allows no answer [read R23].
- **Blocks chosen by the defender survive where Magic's rules or Magic's players set the design.** 7 of the 15 games
  keep blocks the defender chooses: the five that run Magic's rules, Eternal and Legends of Runeterra. 5 let the attacker choose
  the target, and a guard keyword or a lane decides what it may hit. 1 has no attacks, 1 fights lane against lane, and 1
  is not read [counted: the Attack and block column of D1]. Runeterra's maker kept the defender's blocks and gave
  attack and defence alternate rounds, because "turns that alternate gave the game distinct windows of attack and
  defense" and sped up matches [read R29].
- **The kind's run already holds a Magic fight, twice over.** Shandalar (1997) puts Magic's full rules into a run on a
  world map, where the player wins cards from foes by ante and fights five colour wizards [read R1, R3]. Forge's
  Adventure mode remakes it [read R13]. Hearthstone's Dungeon Run grows a 10-card starter by picks against eight
  bosses, and Path of Champions grows a champion's deck across a map of nodes [read R19, R24]. A game listed as coming
  soon on Steam describes Slay the Spire's run (three acts, a branching map, relics, a boss each act) around a duel of
  units and mana [read R44]. A Magic-like fight inside Slay the Spire's run is therefore not new on its own [inferred:
  from R1, R19, R24 and R44].
- **The makers who first put Magic on a console cut deck building, and the next release put it back.** Duels of the
  Planeswalkers called itself an "arcade" game: preconstructed decks with unlocks, lands tapped by the engine, and no
  cards too complex for that feel [read R5]. Magic Duels (2015) was the series' first with free-form deck construction
  [read R9]. Arena's tutorial and Color Challenge still start a player on mono-coloured decks [read R12].
- **Life between fights is a resource in every run read.** Shandalar starts the player at 10 life and raises it with
  mana links won in towns [read R4]. Forge's Adventure starts at 15 to 7 life by difficulty and adds 1 for every boss
  beaten [read R15]. Dungeon Run starts the player at 15 health and adds 5 for each boss beaten [read R19]. Path of
  Champions carries health between fights and heals it at healer nodes and after a mini boss [read R24].
- **One game read already lets the player pull basic mana in freely.** Forge's Adventure adds basic lands from a
  button in the deck builder, and its guide recommends 40-card decks for a "much more predictable curve" [read R17].
  This is the nearest read to LN2005 [inferred: from R17 and LN2005].
- **The computer is made to play a Magic fight credibly, and is judged so, not measured.** Duels of the Planeswalkers'
  AI looks about three moves ahead, its makers' aim being that it be "excellent 99% of the time", and does not hold
  back blockers, which its makers judged a winning play for it [read R5]. Shandalar's computer "does make a pretty
  credible opponent most of the time" and "will do something flat-out stupid every once in a while" [read R3]. The
  first is an aim and the second a verdict; neither measures the computer's play against people [inferred: from R3,
  R5].

## 2. The kind: what a player of the roguelike deckbuilder expects

D1e. Last-train's table of the kind, its first two columns taken as read there, and a third column on what a fight that
plays like Magic changes about each, beside a deck that holds its own mana [read:
docs/yard/last-train/research/genre.md, section 2; inferred: from LN2003, LN2004, LN2005, LN2006, LN2008, LN2028 and
each row's Cite cell].

| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it | What a Magic-like fight changes about it | Cite |
|---|---|---|---|
| A run of three acts on a map: the whole act visible, each room's kind shown before the choice, the boss at the top | Map screen; an act is 15 floors and a boss | The Magic-like runs keep a route in three ways: Shandalar's open world map, Path of Champions' map whose nodes stay hidden but for the bosses and powers, and a ladder with no map (Dungeon Run's eight bosses, Eternal's seven wins or two losses) | [read R1, R19, R24, R31] [read: docs/yard/last-train/research/genre.md, section 2] |
| A weak starter deck that the run builds over | The Ironclad's 5 Strikes, 4 Defends and a Bash | A starter that holds its own mana holds its sources too (LN2004). Shandalar gives a deck set by colour and difficulty, "full of random junk"; Forge's Adventure gives a pile or three 20-card decks; Dungeon Run's is 10 cards, with no sources since its mana grows by itself | [read R1, R3, R15, R19] [read: docs/yard/last-train/research/genre.md, section 2] |
| Each turn: draw 5, spend 3 energy, play cards, end the turn; a hand of at most 10 | Slay the Spire and Monster Train alike | A Magic turn draws one card and pays from sources put down one a turn, so the mana on the table grows only as sources are drawn and played. The turn's decision becomes which source, which spells, which attackers, and what to hold for the foe's turn | [inferred: from LN2028; read R30] [read: docs/yard/last-train/research/genre.md, section 2] |
| Foes show what they will do before they do it: an intent glyph with damage and hits | Combat screen | Every Magic-like game read gives the foe a deck and a hidden hand; Inscryption alone shows the foe's next cards a turn ahead. The attack is shown when declared and the defender answers with blocks. Which foe Pelagic has is the open fork (LN2029) | [read R5, R26, R32; read: docs/yard/delve/research/deckbuilders.md R6] [read: docs/yard/last-train/research/genre.md, section 2] |
| Every pile can be opened: draw (sorted, not in draw order), discard, exhaust | Combat screen | The battlefield becomes the largest place: sources, creatures and other permanents of both sides, kept from turn to turn, with the deck and a graveyard beside it | [inferred: from LN2028] [read: docs/yard/last-train/research/genre.md, section 2] |
| A card type that stays for the fight once played: the Power | Every character's pool, 51 of 300 cards | Staying is the rule, not the exception: sources and creatures stay, and Slay the Spire's one-shot card becomes Magic's instant and sorcery | [inferred: from LN2028] [read: docs/yard/last-train/research/genre.md, section 2] |
| After a fight, three cards offered: take one or skip | Card reward screen | A card offered is weighed by its colour as well as its power. Dungeon Run offers three bundles of three cards themed by class; Eternal's Forge offers threes and holds to two factions after the sixth pick; LN2008 leans rewards to the deck's colours | [read R19, R31; inferred: from LN2008] [read: docs/yard/last-train/research/genre.md, section 2] |
| Rest: heal 30% of max HP, or upgrade one card | Rest site | The runs read price life between fights in other ways: carried and healed at nodes (Path of Champions), raised by what the run wins (Shandalar's mana links, Forge's 1 a boss), or reset higher each boss (Dungeon Run) | [read R4, R15, R19, R24] [read: docs/yard/last-train/research/genre.md, section 2] |
| Pay to remove a card: 75 gold, 25 more each use | Merchant | When basic sources come and go freely (LN2005, LN2030), removal prices only spells, and the deck's count of sources is the button's to set (LN2006); Forge's Adventure already adds basic lands free | [read R17; inferred: from LN2005, LN2006 and LN2030] [read: docs/yard/last-train/research/genre.md, section 2] |
| Relics that rewrite a rule, and boss relics that share one upside and differ in their price | About 12 to 16 relics a run | The Magic-like runs keep pieces outside the deck: Dungeon Run's passives and treasures, Path of Champions' powers, relics and items, Forge's equipment and the mana shards that power it | [read R13, R16, R19, R24] [read: docs/yard/last-train/research/genre.md, section 2] |
| The fight's layout: heroes left, enemies right, cards along the bottom | Reviewers call it samey | Magic-like fights face the two sides across the screen: Shandalar splits the table into the player's lower half and the foe's upper half, and Runeterra marks each player's half with a sword or a shield | [read R1, R23] [read: docs/yard/last-train/research/genre.md, section 2] |
| Map, relics and a difficulty ladder like Slay the Spire's | Monster Train was called "so similar" for them while its fight differs | A Magic-like fight does not escape the comparison if the run around it is Spire's; one game on Steam already sells that run around a duel | [read R44] [read: docs/yard/last-train/research/genre.md, section 2] |
| A deck view of every card, with the upgrade toggle | Deck view | A deck that holds its own mana is read by its count of sources, their colours and its curve, which is what LN2030's one line on screen says | [inferred: from LN2030] [read: docs/yard/last-train/research/genre.md, section 2] |

- **What the kind keeps easily.** A run of fights for cards, a starter grown by picks, life carried between fights and
  pieces outside the deck are all in the Magic-like runs read [read R1, R19, R24].
- **What the kind could lose.** Magic's turn draws one card, so the hand is no longer refilled each turn. The answer in
  the foe's turn asks the player to stay awake through it, which the read games spent timers, stops and auto-passes on.
  Every read foe with a deck hides its hand, so the intent the kind expects is not there unless the design adds it
  [inferred: from the third and fourth rows of D1e and section 4].

## 3. The games that play like Magic alone

D1. One row a game. A cell marked "not read" was not in what was reached (Not reached); a makers' reason marked "not
found" was searched for and not found [read: each row's Cite cell].

| Game (year; the release read) | The run: one fight, a ladder, a map, a campaign | The foe: a deck of its own, intents, scripted, mixed | Mana: sources in the deck, a count that grows each turn, other; kept or dropped | Colours: how many, what they gate | Creatures that stay: where, how many | Attack and block: who picks blockers, one or many, lanes | Instant speed: kept, cut or narrowed, and how | What it dropped of Magic, and the makers' reason | How its screen makes a block plain | How its screen makes a response plain | Cite |
|---|---|---|---|---|---|---|---|---|---|---|---|
| MicroProse's Magic: The Gathering, called Shandalar (1997; the Windows release and its 1998 re-release) | A campaign on a random world map crossed in real time; foes intercept the player; towns, dungeons, five wizards' castles, then a five-colour planeswalker | Decks of their own; a duel may add life, a card in play at the start, or a rule for both sides | Lands in the deck, as Magic's rules; kept | Five; terrain, foes and town shops by colour | As Magic; the player may rearrange cards in play to see them | As Magic's rules: the defender chooses | Kept; phases with no possible action are skipped, and the player sets break-points for fast effects | Kept ante, which Wizards had left behind; life starts at 10. Sid Meier wanted the studio to pick its licence before one was assigned; his verdict: "Magic was a good computer game, but not as good as it could be" | Not read | Break-points the player sets, and phases skipped by the program | [read R1, R2, R3, R4] |
| Duels of the Planeswalkers (the series of 2009 to 2014; the Wikipedia and MTG Wiki accounts of 2009, 2012 and 2013) | A campaign ladder of computer foes that unlocks decks and cards; challenges that are one-turn puzzles; later revenge campaigns and Archenemy | Decks of their own; a lookahead AI; an option biases the foe's shuffle to keep unbalancing cards at the bottom for new players | Lands in the deck; tapped by the engine, which picks lands by the cards left in hand; manual tapping from 2013 | Five; preconstructed decks by planeswalker | As Magic | As Magic's rules; the AI does not hold back blockers | Kept: a brief timer after any action, which any player may pause; the first to respond takes priority, then the stack resolves | Deck construction (unlockable cards only; in 2009 the starting cards could not be removed) and cards too complex for an "arcade" game, to be "more accessible to newer players"; 2013 added an end step | Not read | The timer after each action, and the pause on it | [read R5, R6, R7, R8, R9] |
| Magic Duels (2015) | A story mode of five planeswalkers' origins, five or more duels each, with a deck enhanced at set points; 50 or more campaign missions | Decks; in battle mode the computer's decks are generated, at three difficulty levels | Lands in the deck; kept | Five | As Magic | As Magic's rules | Kept: instants are among its spells | Copies capped by rarity (one mythic, two rares, three uncommons of a card); the reason not found. First in its series with free-form deck building | Not read | Not read | [read R9, R10] |
| Magic: The Gathering Arena, solo play only (2018 onward; the MTG Wiki's and Wikipedia's accounts) | A scripted tutorial, then the Color Challenge of five planeswalkers and a final match; practice matches against Sparky | Scripted tutorial foes, then decks; Sparky plays mono-coloured starter decks | Lands in the deck; in best-of-one the opening hand is drawn from two shuffles and leans to the hand whose mix of lands and spells is nearest the deck's average | Five; the Color Challenge unlocks one mono-coloured deck a colour | As Magic | As Magic's rules | Kept; each card says when an answer to it is allowed, set from watching tournament play, so the game does not stop for every pass | Nothing of the rules; the stops were built because earlier digital Magic slowed games "while waiting for an opponent to react or opt not to react" | Not read here: Arena's screens are this folder's parity table | Not read here, as the cell before | [read R11, R12] |
| Forge and its Adventure mode (an open-source rules engine; its documentation as of 2026-12-19) | Adventure: a reimagined Shandalar map; duel creatures for gold and cards; towns, dungeons, a boss castle a colour | Decks of their own, built from themes; random decks on hard and extreme | Lands in the deck; basic lands added free from the deck builder; mana shards, a resource of its own, pay for items and abilities | Five; the starting colour picks the starter deck | As Magic | As Magic's rules | Kept, with auto-pass when no play is possible, yields until a phase, and interrupts when attacked or targeted | Nothing of the rules; auto-pass because priority "can involve dozens of priority passes every turn" and slows the game | Not read | Auto-pass, yield markers and interrupts | [read R13, R14, R15, R16, R17] |
| Hearthstone's Dungeon Run (Kobolds and Catacombs) | A ladder of eight bosses of rising difficulty; one loss ends the run | Bosses with decks of their own and hero powers, some passive; their decks grow as the player's does | A count that grows by one each turn to ten; lands dropped. The player always goes first, the boss gets no Coin, and the last boss starts with two crystals | No colours; the class gates the cards and the bundles | Minions on one board each side | The attacker picks the target; no blockers; a Taunt minion must be attacked first | Narrowed to Secrets: no play by the opponent in a player's turn; a Secret is played in one's own turn and fires by itself in the foe's | Lands and every answer in the foe's turn. Eric Dodds: reactions "consume a great deal of time in a virtual space". Peter Whalen on Dungeon Run: "Our goal was to create something that was fun and replayable"; Dave Kosak: players had finished the older adventures quickly | A Taunt minion sits in a shield; an attack past it is refused with a message | A Secret's icon on the hero's portrait, its card hidden until it fires | [read R18, R19, R20, R21, R22, R48] |
| Legends of Runeterra's Path of Champions (from patch 2.19; 2.0 from patch 3.8) | A campaign of nodes, hidden but for the boss and power nodes; a mini boss and a final boss; health carried; gold, rerolls, revives | Foes with a power and a deck of their own; bosses mostly champions | A count that grows by one each round to ten; up to three unspent kept as spell mana for spells | Ten regions; a deck holds up to two in standard play | Units on the board; landmarks take a space and cannot attack or block | The attack token alternates each round; the attacker moves units from the back row to the battlefield; the defender chooses blockers, and Challenger lets an attacker choose instead | Narrowed by speeds: slow spells pass priority and may be answered by fast or burst; burst resolves with no answer; slow spells not in combat | Resource cards in the deck. Jeff Jew: alternating attack gave "distinct windows of attack and defense", sped matches up and made chances to attack plainer; a prototype where both attacked each round ran long or stalled | Attackers and blockers face each other on the battlefield; a sword or a shield marks each half | A spell stack opens, and the opponent may answer | [read R23, R24, R25, R26, R27, R29; inferred: from R25] |
| Eternal's Forge and Gauntlet (2016 onward) | Forge: draft 25 cards from threes, add 15 power cards, play until seven wins or two losses; Gauntlet: a constructed deck through up to seven games; campaigns | Computer decks with themes; Gauntlet's last foe has a rule of its own and a deck built for it | Power cards in the deck, one a turn, a third to two thirds of the deck; each gives one power and one influence of its faction | Five factions, ten pairs; influence gates a card; the Forge draft holds to two factions after the sixth pick | Units; damage on a unit heals at the next turn; units cannot attack the turn they arrive | The attacker picks attackers and the defender picks blockers; attacking and blocking both exhaust a unit; flying units are blocked only by flyers | Kept as fast spells: in either turn, in answer to a spell, in combat after blocks, at the end of a turn | Attacks go at the player only; a unit attacks a unit only with the rare Killer. The reason for keeping power cards not found | Not read | Not read | [read R30, R31, R32, R33, R34, R35] |
| Gwent: Rogue Mage (2022) | A path across a map to legendary monsters; treasures and upgrades; difficulty set by modifiers; one lost match ends the run | Monsters; their decks not read | Gwent has no mana; Rogue Mage adds an energy resource for the mage's spells | Six factions in Gwent | Units on two rows scoring points | None: the side with more points wins | Not read | Gwent's rounds, which the expansion dropped; reason not found. Internal tests found prior Gwent play needed to enjoy it | Not read | Not read | [read R36, R37] |
| Mythgard (the Wikipedia account) | A campaign and story, which a review criticised | Not read | Other: once a turn a card may be burned into the deck for a gem of its colour, for this and later turns | By each card's colour identity; a spell needs the right gems and enough total | Seven lanes; lane enchantments stay with the lane | The attacker picks a creature in the three lanes opposite, or the player when they are empty; no blocks | Not read | Built "on the Magic: The Gathering template"; lands become a card burned; reason not found | Not read | Not read | [read R38] |
| Shadowverse (the Wikipedia account) | A story mode that also grants basic cards | Not read | A count of play points that grows each turn | Eight classes | Followers; evolution points evolve them, two for the first player and three for the second | The attacker picks; a Ward follower must be attacked first | Not read | Lands; reason not found | A Ward follower under an animated shield | Not read | [read R39, R40] |
| The Elder Scrolls: Legends (2017) | A story campaign and story expansions in maps; an arena of drafted decks against the computer, retired at nine wins or three losses | Not read | Magicka that grows by one a turn to twelve; the second player holds a ring for extra magicka three times | Not read | Two lanes; a shadow lane hides a new creature from attacks for a turn | The attacker picks a creature in its lane or the player | Narrowed: every 5 health lost breaks a rune and draws a card, and a Prophecy card drawn so may be played at once | Lands; reason not found | Not read | A broken rune and the Prophecy card it draws | [read R41] |
| Faeria (2017) | Single-player content against a computer, puzzles and challenges; a draft mode to three losses | Not read | Other: three faeria a turn, one more for each well held; a wheel each turn gives one faeria, a card, or land tiles | Four land kinds; a card needs a number of tiles of its kind | Creatures on a hex board, moving one space a turn | The attacker picks an adjacent enemy; no blocks | Not read | Lands as cards: land is placed on the board instead; reason not found | Not read | Not read | [read R42] |
| Inscryption (delve's account) | Act I's four maps; Kaycee's Mod a repeatable run of three regions and a final boss | The foe's next cards shown a turn before they move into the attack row | Other: blood paid by sacrificing creatures, and bones | Not read | Four lanes | No choice of blocker: each card attacks the card across its lane, or the foe | Not read | Most of Magic; a scale tipped five teeth ahead wins; reason not read | The lane opposite is the block | The foe's queued row is shown a turn ahead | [read: docs/yard/delve/research/deckbuilders.md R6; read: docs/yard/delve/research/deckbuilders.md R7; read: docs/yard/delve/research/deckbuilders.md R8] |
| Astralight: Pilgrim's Duel (listed as coming soon on 2026-12-19; its store page only) | Three acts, each a branching map, elites, a relic forge, a shop, camps; a hero boss each act, shown from the start; a basic deck or 12 cards drafted | Hero bosses; their decks not read | Mana gained in the duel; whether sources sit in the deck not read | Starter decks of fire, water and forest | Units summoned to a battlefield; structures | Not read | Traps; not read further | Not read | Not read | Not read | [read R44] |

- **Kept.** Sources in the deck: 6 of 15. Blocks the defender chooses: 7. Answers in the foe's turn kept whole: 6
  (Shandalar, Duels, Magic Duels, Arena, Forge, Eternal); narrowed: 3 (Dungeon Run's Secrets, Runeterra's speeds, The
  Elder Scrolls: Legends' Prophecy); not read: 6 [counted: the D1 table's 15 rows].
- **The pattern.** The five games that run Magic's rules keep all of LN2028's list. Eternal, made with Magic
  professionals, keeps all of it but sends attacks only at the player [read R30, R35]. Each game that dropped sources
  from the deck and whose answers were read also narrowed or cut them (Dungeon Run, Runeterra, The Elder Scrolls:
  Legends); the other four were not read [inferred: from the Mana and Instant speed columns of D1].
- **The reasons read.** Speed of play is the reason given for every cut read: Dodds on reactions, Riot on alternating
  attack, Arena's makers and Forge's on stops and passes [read R11, R14, R18, R29]. Accessibility is the reason given
  for Duels' cut of deck building [read R5]. No maker read gives a reason for dropping lands [inferred: from Not
  reached].

## 4. The screen: how a block and a response are made plain

What the read games show, from the D1 columns, for T3's test of LN2028 ("kept only if the screen can make them plain")
[read: each bullet's ids].

- **Blocks.** Runeterra's attacker moves units from the back row onto a battlefield, where the blockers meet them,
  and each player's half carries a sword or a shield for the round [read R23, R25; inferred: from R25]. Hearthstone shows a guard on the guarding
  piece: a Taunt minion sits in a shield, and an attack past it is refused with "A minion with Taunt is in the way";
  Shadowverse's Ward is drawn the same way [read R20, R40]. Inscryption needs no choice: the lane opposite is the block
  [read: docs/yard/delve/research/deckbuilders.md R6].
- **Responses.** Five ways are read: break-points the player sets (Shandalar), a pausable timer after every action
  (Duels), stops set card by card (Arena), auto-pass with yields and interrupts (Forge), and a shown stack that opens
  when a spell is cast (Runeterra) [read R1, R5, R11, R14, R27]. Hearthstone's Secret is the answer with no wait: it is
  set in one's own turn and fires by itself [read R21].
- **A phone.** Runeterra's second set came out for PC and mobile devices on one day [read R23]. How each screen draws blocks on a phone's
  width was not read [inferred: from Not reached].

## 5. The LN177 share

The share of a character's pool that acts on its core mechanics in Slay the Spire is counted and checked in
`docs/yard/research/reference-mechanic-share.md`: 6.7% to 40.0% strict of the character's 75 cards for one mechanic,
and the floors a pool stage holds; this reader counts nothing again [read:
docs/yard/research/reference-mechanic-share.md, sections 2 and 8].

## 6. Found by the Steam store's searches

The Steam store's search, through its results API on 2026-12-19, for "lands mana creatures card", "mana roguelike card
battler blockers", "tcg single player campaign", "magic the gathering like", "roguelike tcg" and "deckbuilder lands",
the first 25 results each [read R43].

- **Kept as a D1 row.** Astralight: Pilgrim's Duel, a deck-building roguelike that shares its cards with a trading card
  game [read R44].
- **Read and set aside.** CCG Simulator, a single-player roguelike inspired by trading card games, says nothing of
  mana, blocks or answers on its page [read R45]. Manafest, Manahex, Sunyata CCG, Elemental Lands, Card of Legend,
  Wyldernook, Lacuna CCG, Witchcrafter The TCG, Ardron Universe: Arcane Titans, Spellcard Academy, Into the Dungeon and
  Neldoaria are online card games, roguelikes of another fight, or unreleased with too little on the page to fill a row
  [read R47].
- **What the searches found.** No released single-player roguelike on the store, found by these searches, keeps mana
  sources in the deck, blocks chosen by the defender and answers in the foe's turn together [inferred: from R43, R44,
  R45 and R47].

## 7. Copy checks

The line is judged; the rest is read [judged; read: the rows' Cite cells in section 3].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Shandalar (MicroProse's Magic: The Gathering, 1997) | Magic's own rules and cards in a run across a plane of five coloured terrains: cards won by ante, towns held by colour, life raised by mana links, five colour wizards and a five-colour boss | A fight that plays like Magic inside a run, mana of colours, a deck grown between fights | Pelagic keeps the rules a Magic player knows and takes none of Magic's cards, colours or names (LN2027); its run goes down through the sea (LN2002), not across a map of coloured lands; ante, towns held by colour and a five-wizard order are Shandalar's [judged] | kin-2, kin-5 |
| Hearthstone's Dungeon Run | A 10-card class starter grown by picking one of three bundles of three cards after each win, with treasures and passives at set rounds, against eight bosses of rising difficulty | A small starter grown by picks against harder foes | Pelagic's deck holds its sources and the player pulls basic mana in (LN2004, LN2005); its rewards lean to the deck's colours (LN2008), not to class bundles; its combat keeps attackers and blockers (LN2028), where Dungeon Run has none [judged] | kin-11, kin-12 |
| Legends of Runeterra's Path of Champions | A champion who levels, with powers, relics and items, on a map of hidden nodes; attack that alternates by round, spell mana | A run of fights with creatures that stay and blocks the defender chooses | Pelagic's mana comes from sources in its deck (LN2003, LN2005); a champion who levels, the attack token and spell mana are Runeterra's own [judged] | kin-13, kin-14, kin-15 |
| Eternal's Forge | A draft of 25 cards from threes, held to two factions, with 15 power cards added, played to seven wins or two losses against the computer | Sources in the deck, colours that gate cards, a series of fights against the computer | Pelagic's run starts from a starter deck and grows by rewards between fights, with a button for its mana (LN2004, LN2006, LN2008); a draft to a set ladder, influence counted apart from cost and the Market are Eternal's [judged] | kin-16, kin-17 |
| Inscryption | Four lanes, creatures paid in blood by sacrifice, a scale tipped five teeth ahead, the foe's next cards shown a turn ahead | Creatures that stay and fight a foe's creatures | Pelagic pays with mana from sources and keeps Magic's combat of attackers and blockers (LN2003, LN2028); lanes fought across, sacrifice as the cost and the scale are Inscryption's [judged] | kin-28, kin-29 |

## 8. Questions for later stages

- **Q-kin-1** (LN2003, LN2028; T3): Which of Magic's fight does a single fight against one foe keep: sources in the
  deck, colours, creatures that stay, blocks the defender chooses, several blockers on one attacker, answers in the
  foe's turn? Six of the fifteen games read keep sources in the deck, seven keep the defender's blocks, and six keep
  answers in the foe's turn whole. [inferred: from section 3]
- **Q-kin-2** (LN2028, L80; T3): What did the nearest games' cuts cost and buy? Hearthstone cut the foe's play in the
  player's turn for speed, Runeterra alternated attack for pacing, Duels cut deck building for access, and Magic Duels
  put deck building back. [inferred: from sections 1 and 3]
- **Q-kin-3** (LN2028, LN2009; T3, T7): How does the fight make a block plain on a phone's width: arrows, attackers and
  blockers facing on a battlefield (Runeterra), a lane (Inscryption), or a guard drawn on the piece (Taunt, Ward)?
  [inferred: from section 4]
- **Q-kin-4** (LN2028; T3, T7): How does the fight make an answer plain when only one side is a person: break-points,
  a pausable timer, stops set by card, auto-pass with interrupts, a shown stack, or a hidden answer that fires by
  itself? [inferred: from section 4]
- **Q-kin-5** (B5.25-kind, LN2003; T2, T6): What do the kind's screens need beside a battlefield: both sides facing
  across the screen, sources in play and in the deck, a graveyard, the map, and rewards that show colour? [inferred:
  from section 2]
- **Q-kin-6** (B5.25-kind, LN2002, LN2003, LN2027; T2, T3): What keeps Pelagic from reading as Shandalar or as
  Hearthstone's Dungeon Run? Shandalar is Magic's rules in a run, and Dungeon Run is a small starter grown against eight
  bosses. [inferred: from section 7]
- **Q-kin-7** (LN2004, LN2028; T3): Where does life sit between fights: carried and healed at nodes (Path of Champions),
  raised by what the run wins (Shandalar, Forge's Adventure), or reset higher by the ladder (Dungeon Run)? [inferred:
  from section 2]
- **Q-kin-8** (L5, LN2003, LN2028; T2, T3): How many fights make a run when each fight plays a Magic game? The runs read
  hold eight bosses (Dungeon Run), seven wins or two losses (Eternal's Forge), or an open world (Shandalar, Forge's
  Adventure). [inferred: from section 3]

## Not reached

- Makers' reasons for dropping lands (Hearthstone, Runeterra, Shadowverse, The Elder Scrolls: Legends), for keeping
  power cards (Eternal), for Mythgard's burn, Faeria's land tiles and Rogue Mage's dropped rounds: web searches found
  none; the Inven Global interview on Runeterra's early development holds none.
- Ben Brode's 2018 TouchArcade interview on Hearthstone's guaranteed mana: the page answered 403; the Wayback Machine's
  availability API named a 2025 copy, which did not download; the browser was not tried for it.
- PC Invasion's interview on Path of Champions with Shawn Main: the page answered 403, a mirror's host did not
  resolve, and the browser met a bot check.
- GamesRadar on Dungeon Run's design: the page gave no body to a fetch; the browser read it (R48).
- How Shandalar, Duels, Magic Duels, Eternal, Mythgard, The Elder Scrolls: Legends and Faeria draw a block on screen:
  no page reached says; their manuals were not found.
- The MTG Wiki has no page for Forge or Spellslinger; its search found the MicroProse game under its own title.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | English Wikipedia | Magic: The Gathering (1997 video game) | 2026-12-19, API (wikitext) | the campaign, duel mode, break-points, colours, towns, life |
| R2 | the MTG Wiki (Fandom) | Magic: The Gathering (MicroProse) | 2026-12-19, API (wikitext) | the releases, the card pool, the bosses |
| R3 | The Digital Antiquarian | Magic and Loss, Part 2: Magic on the Screen (Jimmy Maher, 2023-09-22) | 2026-12-19, page | Sid Meier's role and verdict; ante; the computer opponent |
| R4 | PC Gamer | The first digital deckbuilder was a Magic: The Gathering game from 1997 and it ruled (Jody Macgregor, 2022-02-10) | 2026-12-19, page | life from 10, mana links, ante |
| R5 | English Wikipedia | Magic: The Gathering – Duels of the Planeswalkers | 2026-12-19, API | the arcade aim, auto-tapping, the response timer, the AI, the shuffle bias |
| R6 | the MTG Wiki (Fandom) | Duels of the Planeswalkers (2009) | 2026-12-19, API | preconstructed decks and unlocks |
| R7 | the MTG Wiki (Fandom) | Duels of the Planeswalkers 2012 | 2026-12-19, API | deck changes, Archenemy, challenges |
| R8 | the MTG Wiki (Fandom) | Duels of the Planeswalkers 2013 | 2026-12-19, API | manual tapping, the end step, revenge campaigns |
| R9 | English Wikipedia | Magic Duels | 2026-12-19, API | story mode, free-form deck building, rarity caps |
| R10 | the MTG Wiki (Fandom) | Magic Duels | 2026-12-19, API | campaign missions, solo battle |
| R11 | English Wikipedia | Magic: The Gathering Arena | 2026-12-19, API | the rules engine and stops, and why; best-of-one hand smoothing |
| R12 | the MTG Wiki (Fandom) | Magic: The Gathering Arena | 2026-12-19, API | Sparky, the Color Challenge, the tutorial, the best-of-one hand |
| R13 | the Forge project's documentation (GitHub) | Home | 2026-12-19, page (raw) | the rules engine; Adventure mode |
| R14 | the Forge project's documentation (GitHub) | Advanced Yield Options | 2026-12-19, page (raw) | auto-pass, yields, interrupts, and why |
| R15 | the Forge project's documentation (GitHub) | Adventure: Gameplay Guide | 2026-12-19, page (raw) | starting life, starting cards, foes' decks, life from bosses |
| R16 | the Forge project's documentation (GitHub) | Adventure: Mana Shards | 2026-12-19, page (raw) | mana shards |
| R17 | the Forge project's documentation (GitHub) | Adventure: Deck Building Tips | 2026-12-19, page (raw) | basic lands added free; 40-card decks; gold lost on death |
| R18 | English Wikipedia | Hearthstone | 2026-12-19, API | Dodds on reactions; mana crystals; the board's feel |
| R19 | the Hearthstone Wiki | Dungeon Run | 2026-12-19, API (wikitext) | eight bosses, the 10-card start, health, bundles, treasures, passives |
| R20 | the Hearthstone Wiki | Taunt | 2026-12-19, API (wikitext) | Taunt, its shield, its message |
| R21 | the Hearthstone Wiki | Secret | 2026-12-19, API (wikitext) | Secrets fire in the opponent's turn; the icon |
| R22 | Den of Geek | Hearthstone: The Future of Single-Player Adventures (Matthew Byrd, 2018-03-02) | 2026-12-19, page | Dave Kosak on replayability and bosses |
| R23 | English Wikipedia | Legends of Runeterra | 2026-12-19, API | mana and spell mana, the attack token, spell speeds, regions, platforms |
| R24 | the League of Legends Wiki (Fandom) | The Path of Champions 2.0 (Legends of Runeterra) | 2026-12-19, API | the campaign, nodes, health, resources |
| R25 | the League of Legends Wiki (Fandom) | Terminology (Legends of Runeterra) | 2026-12-19, API (wikitext) | attack, blocker, Challenger |
| R26 | the League of Legends Wiki (Fandom) | Foe (The Path of Champions) | 2026-12-19, API | foes' powers and decks; bosses |
| R27 | the League of Legends Wiki (Fandom) | Legends of Runeterra (game) | 2026-12-19, API | rounds, passing, the spell stack |
| R28 | the League of Legends Wiki (Fandom) | Adventures (The Path of Champions) | 2026-12-19, API | adventures and their difficulty |
| R29 | Newsweek | 'Legends of Runeterra' Developer Explains Why This CCG is Different (Steven Asarch; no date shown) | 2026-12-19, page | Jeff Jew on alternating attack |
| R30 | English Wikipedia | Eternal (video game) | 2026-12-19, API | power cards, units, fast spells, campaigns, factions |
| R31 | the Eternal Card Game Wiki (Fandom) | Forge | 2026-12-19, API | the draft, power cards added, seven wins or two losses |
| R32 | the Eternal Card Game Wiki (Fandom) | Gauntlet | 2026-12-19, API | the run, its foes, its bosses |
| R33 | the Eternal Card Game Wiki (Fandom) | Glossary | 2026-12-19, API (wikitext) | blocking, exhaust, fast spells, flying |
| R34 | the Eternal Card Game Wiki (Fandom) | Game Modes | 2026-12-19, API | solo modes, campaigns, puzzles |
| R35 | Sprites and Dice | Eternal Preview (Adam Factor, 2017-03-24) | 2026-12-19, page | power and influence; automatic sigils; attacks at the player |
| R36 | English Wikipedia | Gwent: The Witcher Card Game | 2026-12-19, API | rows, rounds, factions, Rogue Mage's reception |
| R37 | the Witcher Wiki (Fandom) | GWENT: Rogue Mage | 2026-12-19, API | the expansion's run and energy |
| R38 | English Wikipedia | Mythgard | 2026-12-19, API | burning, gems, lanes |
| R39 | English Wikipedia | Shadowverse | 2026-12-19, API | play points, evolution points, story mode, classes |
| R40 | the Shadowverse Wiki (Fandom) | Ward | 2026-12-19, API | Ward and its shield |
| R41 | English Wikipedia | The Elder Scrolls: Legends | 2026-12-19, API | magicka, lanes, runes and Prophecy, modes |
| R42 | English Wikipedia | Faeria | 2026-12-19, API | the board, wells, the power wheel, land tiles, modes |
| R43 | Steam store | search results for the six queries of section 6 | 2026-12-19, search results API (JSON) | the games found |
| R44 | Steam store, app 4804280 | Astralight: Pilgrim's Duel | 2026-12-19, appdetails API | its run and duel |
| R45 | Steam store, app 2924990 | CCG Simulator - Roguelike Collectible Card Game | 2026-12-19, appdetails API | its description |
| R46 | Steam store, apps 646570, 49470, 316010, 531640, 1284410, 1711950, 839910, 453480, 364470, 397060 and 1092790 | Slay the Spire; Magic: The Gathering - Duels of the Planeswalkers 2012; Magic Duels; Eternal Card Game; GWENT: The Witcher Card Game; GWENT: Rogue Mage (Single-Player Expansion); Mythgard; Shadowverse CCG; The Elder Scrolls: Legends; Faeria; Inscryption | 2026-12-19, appdetails and storesearch APIs | each title as its store page heads it |
| R47 | Steam store, apps 5350040, 2774650, 3603960, 4593190, 3157680, 1622400, 5865590, 3791340, 3737780, 1037250, 2497910 and 5478970 | the other games the searches found | 2026-12-19, appdetails API | why each was set aside |
| R48 | GamesRadar | Delving into the design decisions behind Dungeon Runs and Devourers in Hearthstone's Kobolds & Catacombs (no date shown) | 2026-12-19, browser | Dave Kosak and Peter Whalen on Dungeon Run |
