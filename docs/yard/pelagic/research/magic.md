# Magic as its players know it: the rules on sight, Arena's screens, and how two Limited sets share and join their mechanics

Stage T1 research for `pelagic`, round 1, unit `magic`, read on 2026-12-19. It reads the rules a Magic player knows on
sight, LN2028's list first, with since when each holds, what changed and the makers' reason (B5.25-kind, LN2003,
LN2028, L80). It reads the screens of Magic: The Gathering Arena, the digital release of the game the theme names, into
`parity.json`, and lists Arena's own interface in `belongs/magic.json`. It counts how many cards make and read each
named mechanic in two recent Limited sets, Lorwyn Eclipsed and Secrets of Strixhaven (LN177, LN2013), and which cards
join their two-colour lines (LN2014). It adopts the LN177 roles of `docs/yard/research/reference-mechanic-share.md` and
does not count them again [read: docs/yard/research/reference-mechanic-share.md, section 4]. It proposes no card, rule,
number or name for Pelagic: it ends in questions [inferred: from rule 11 of the architect's contract].

Tags: `read` (a source states it; its id is a row of this file's References table, or a path names another file),
`counted` (counted here, with the population), `inferred` (follows from the named claims), `judged` (my opinion)
[read: the architect's contract, rule 3].

## 1. Findings

- **Magic's own first page teaches less than a player knows on sight.** Wizards' How to Play page teaches the deck of
  lands and spells, the mulligan, one land a turn, tapping, the five phases, attackers, the defender's blockers, damage
  both ways and damage removed at the turn's end [read R2]. It says nothing of the stack, priority, several blockers on
  one attacker, the hand's limit or losing by drawing from an empty library; those live in the Comprehensive Rules
  [read R2, R1]. So the rules a player meets first are the ones that show on the table, and the timing rules come later
  [inferred: from R2 and R1].
- **Every big rules change read was made to fit a player's first instinct or to cut a rule that rarely mattered.** The
  stack replaced "The Batch" in 1999 "to simplify and consolidate how timing worked" [read R4]. Magic 2010's goal was
  "to change the most unintuitive parts of game play such that players' first instincts were more often correct", and
  it took combat damage off the stack and ended mana burn [read R5]. Mana burn went because "not one of the five-member
  team in a month played a game where it came up" [read R3]. Damage assignment order went in 2024 because players met
  it only "when they were about to get blown out" [read R6].
- **The mana system's makers chose its costs and its bad draws on purpose.** Garfield costed cards on "the probability
  that the more difficult the card was to cast, the longer it would probably take to cast" [read R10]. Rosewater calls
  mana screw "a necessary bi-product of the backbone of the game": it gives pacing and lets cards of "widely varying
  power" share a game [read R8]. The mulligan has changed four times since 1994, each time to give "a reasonable opening
  draw" and fewer "non-games" [read R11, R7].
- **Arena keeps every rule and hides most priority passes.** Its makers promise "all the depth, rules, and choices fans
  love" [read R30]. A guide puts the trade plainly: "Magic rules prescribe asking players if they want to take an action
  (aka passing priority) plenty of times every turn. In real life, the slowness of this solved by speech. On Arena, by
  skipping priority passes in the least used cases" [read R25]. The player gets a stop back by Full Control, a stop on a
  step, or a stop Arena adds for a card; section 4 lists the screens [read R25, R26, R38].
- **Arena's makers bent the opening hand and the draft for new players and for time.** In best-of-one, Arena draws two
  hands and leans to the one whose lands are nearest the deck's average, "after working through lots of math" with the
  card designers [read R22, R39]. Bot drafts let new players "learn how to draft without any time pressure" [read R39].
  In 2019, best-of-one matches averaged "roughly 6 minutes", and over 99% ended in under 18; the makers found that most players chose best-of-one because "it all comes down to the length of a match" [read R39].
- **Arena's deck builder already holds a button that adds basic lands by the deck's colours.** "Suggest Lands" turns on
  "automatic land adjustment for your deck that depends on its color composition (only adds basic lands ...)". It is on
  by default and turns off when the player changes the lands [read R25]. Magic's own rules let a Limited deck add basic
  lands freely to what was opened [read R1]. The figures the guide gives for its totals are a direction here: the
  makers' reason for them was not read [read R25; judged].
- **In both sets, a mechanic that cards read has more cards that start it, commons among them.** In Secrets of
  Strixhaven, 12 cards read repartee and 64 can start it, 27 of them commons. 12 read life gained this turn and 45 gain
  life, 16 of them commons. 6 read a card leaving the graveyard and 38 make one leave, 9 of them commons. In Lorwyn
  Eclipsed, 21 read -1/-1 counters and 47 put them, 14 of them commons. Prepare, which starts itself, is the one
  exception [counted: section 5's table, over Scryfall's cards of each set, 2026-12-19].
- **Both sets join their lines with a few cards made for it, and their makers say why.** Lorwyn Eclipsed puts
  hybrid cards at the joins: one hybrid common for each of the ten pairs and 10 hybrid uncommons. Its 16 changelings
  count as every creature type, a bridge between the five typal pairs [counted: Scryfall's searches of section 6,
  2026-12-19]. Its makers wanted typal "felt, but not in every archetype" and hybrid as "the mana-smoothing aspect of
  Limited play" [read R46]. Secrets of Strixhaven keeps five pairs, not ten. 19 cards fix colours and 9 reward three
  colours; its makers asked that "the intersections between two-color pairs ... have individual cards that help bring
  the deck together" [counted: section 6; read R50].

## 2. Method

The rules were read from the Comprehensive Rules of 2026-11-06 and Wizards' How to Play page, which this file takes as
the Basic Rules. The history and reasons come from the rules managers' and designers' own articles (Rosewater's
columns, the Magic 2010 and Foundations rules notes, the London mulligan announcement, Garfield's interview), and the
MTG Wiki and English Wikipedia give dates [read R1, R2, R3 to R10, R11 to R20]. Arena was read in words only: Wizards'
pages, the support site's help centre and its patch notes, the MTG Wiki, two guide sites and a developer's reply,
through the Wayback Machine where a page refused. No picture was fetched, and no screen was seen in play [read R21 to R42; judged].

The set counts use Scryfall's search over each set's cards, one card a name, with basic lands left out. The searches
ran on 2026-12-19, one second or more apart [counted: Scryfall's API, sets ECL and SOS, 2026-12-19]. A keyword or
ability word was counted by Scryfall's keyword search. A card that makes a mechanic was matched over its rules text
by a written rule, given with each row of section 5 [counted: the same]. The roles are the LN177 reference's strict
ones: a maker starts the thing, a payoff reads it [read: docs/yard/research/reference-mechanic-share.md, section 1].
The rule overcounts where a broad pattern matches, and is the same for every card of a set [judged].

## 3. The rules a Magic player knows on sight (D3r)

LN2028's list comes first, then the rest of the contract's list. Each row names where Magic states the rule, since when
it holds, and the makers' reason where one was read. "Not read" means no source read gives it. The last column but one
names the row of `parity.json` where Arena shows it [read: the rows' Cite cells; judged].

| Rule, in plain words | Where Magic states it: the Basic Rules or the Comprehensive Rules, by section | Since when, and what changed (read) | The makers' reason (read) | How Arena shows it: the parity row | Cite |
|---|---|---|---|---|---|
| One deck holds the mana sources (lands) and the spells; each player draws from it | Basic Rules 1 and 2; Comprehensive Rules 100.2a (60 cards at least, constructed), 100.2b (40 cards at least, limited), 103.3, 305 | Since the first release; the sizes of the deck are the formats' rules, not changes read | Garfield wanted a game you could "just play with cards", with "relatively common cards" so usable that one bought deck could face five | Deck builder; Limited deck building | [read R2, R1, R10] |
| A player may put one land a turn into play, in their own main phase with the stack empty; it costs nothing and nobody can answer it | Basic Rules 2 and 3; Comprehensive Rules 305.1, 305.2, 116.2a | Not read as changed | Rosewater: mana screw is "a necessary bi-product of the backbone of the game"; the mana system gives pacing and lets cards of "widely varying power" share a game | Play screen: battlefield, hand and zones | [read R2, R1, R8] |
| Mana has five colours; a card's cost asks for mana of its colours and an amount of any mana | Basic Rules 2; Comprehensive Rules 105.1, 202.1a | Not read as changed | Garfield: with five colours "each one being a friend of two colors and an enemy of two colors" | Deck builder; Play screen: paying mana | [read R2, R1, R10] |
| The deck has a curve: cheap cards for early turns and fewer dear ones | Neither: the Comprehensive Rules hold no entry for it; the MTG Wiki calls it "the application of mana optimization theory to deck construction" | A players' term; when it was first used was not read | Garfield costed a card by how hard it is to cast: "the more difficult the card was to cast, the longer it would probably take to cast" | Deck builder | [read R1, R19, R10; counted: the word "curve" in the Comprehensive Rules of 2026-11-06, 0 hits] |
| Tapping a permanent turns it sideways to show it is used: for mana, to attack, or for an ability; all untap at the start of their controller's turn | Basic Rules 2 and 3; Comprehensive Rules 701.26a, 502.3, 107.5 | The tap symbol came with Revised Edition in 1994 | Not read | Play screen: paying mana; Play screen: attack and block | [read R2, R1, R20] |
| Mana empties at the end of each step and phase | Comprehensive Rules 106.4 | Until Magic 2010 (2009), unspent mana at a phase's end cost a life each ("mana burn"); Magic 2010 removed it | "It freed up design space"; most new players "are confused by the rule"; "It removed a rule that wasn't carrying its weight" | Play screen: paying mana | [read R1, R5, R15, R3] |
| Creatures stay on the battlefield; a creature can attack, or use a tapping ability, only once its controller has held it since their turn began | Basic Rules 2; Comprehensive Rules 302.6, 508.1a | The informal name "summoning sickness" was coined in Revised's pocket guide (1994); haste, which lifts it, became a keyword in Sixth Edition (1999) | Not read | Play screen: battlefield, hand and zones | [read R2, R1, R12, R18] |
| A turn has five phases: beginning (untap, upkeep, draw), main, combat, a second main, and the end (end step, cleanup); the player going first skips their first draw | Basic Rules 3; Comprehensive Rules 500.1, 501.1, 103.8a | Not read as changed in this file | Not read for the steps; on who acts first, Rosewater: "When it's your turn you basically get to do anything first. If anyone else does something, you always get a chance to respond" | Play screen: phase ladder and stops | [read R2, R1, R4] |
| The attacking player chooses attackers among untapped creatures, and attacking taps them | Basic Rules 4; Comprehensive Rules 506.1, 508.1a, 508.1f | Not read as changed | Not read | Play screen: attack and block | [read R2, R1] |
| The defending player chooses blockers; each blocker blocks one attacker, and several may block the same attacker | Basic Rules 4 (the defender chooses); Comprehensive Rules 509.1a | Until Foundations (2024), the attacker ordered its blockers for damage at once; that order was removed, and damage is now divided as the attacker's controller chooses during the damage step | Players learned the order only "when they were about to get blown out"; the makers knew it "shifts some amount of advantage from the blocker to the attacker" | Play screen: attack and block; Options: gameplay settings | [read R2, R1, R6, R16] |
| Attackers and blockers deal their damage to each other at once; an unblocked attacker damages the player | Basic Rules 4; Comprehensive Rules 510.1c, 510.2 | From Sixth Edition (1999) to Magic 2010, combat damage went on the stack before it was dealt; Magic 2010 took it off | "To change the most unintuitive parts of game play such that players' first instincts were more often correct" | Play screen: attack and block | [read R2, R1, R14, R5] |
| Damage stays on a creature until the turn ends; damage equal to its toughness destroys it | Basic Rules 3 and 4; Comprehensive Rules 514.2, 704.5g | Not read as changed | Not read | Play screen: battlefield, hand and zones | [read R2, R1] |
| Instants can be cast whenever a player has priority; other spells only in their own main phase with the stack empty | Basic Rules 2 (instants and sorceries go to the graveyard); Comprehensive Rules 117.1a | Until Sixth Edition (1999), interrupts were a card type of their own that answered within "the batch"; the stack replaced both | "The Stack was created as a way to simplify and consolidate how timing worked" | Play screen: the stack and targeting | [read R2, R1, R13, R4] |
| Spells and abilities wait on the stack; each player may answer in turn, and the last added resolves first | Comprehensive Rules 405.1, 405.5 | Since Sixth Edition (1999); the batch before it "was very hard to follow and was often not intuitive" | The same: to simplify timing; Rosewater would have Garfield add the stack to the first edition if he could go back | Play screen: the stack and targeting | [read R1, R4, R14] |
| Priority: the player whose turn it is acts first; after any action every player gets a chance to answer; when all pass in turn, the top of the stack resolves or the step ends | Comprehensive Rules 117.3a, 117.3b, 117.3d, 117.4 | Not read as changed | Rosewater: "You always have a chance to do something before the game moves on" | Play screen: pass button, priority and Full Control | [read R1, R4] |
| Each player starts at 20 life and loses at 0 | Basic Rules 1; Comprehensive Rules 103.4, 104.3b, 704.5a | Not read as changed | Not read | Play screen: battlefield, hand and zones; Game end | [read R2, R1] |
| A player who must draw from an empty library loses | Comprehensive Rules 121.4, 704.5b | Not read as changed | Not read | Game end | [read R1] |
| Mulligan: draw seven; a player who does not like the hand shuffles and draws seven again, then puts one card on the bottom for each mulligan taken | Basic Rules 1; Comprehensive Rules 103.5 | None at release; an all-lands or no-lands redraw in 1994; the Paris mulligan in 1997; mulligans made simultaneous with Magic 2010; the Vancouver mulligan in 2015; the London mulligan in 2019 | Some first playtesters thought a mulligan "would reward poor deck building"; each change since aimed "to give players a better chance of having a reasonable opening draw" and fewer "non-games" | Mulligan: the opening hand | [read R2, R1, R11, R5, R7] |
| The graveyard: a player's discard pile, where destroyed, discarded and resolved cards go, face up | Basic Rules 2; Comprehensive Rules 404.1 | Magic 2010 renamed the "in play" zone the battlefield, beside "flavorful zone names like 'graveyard' and 'library'" | To bring the zone's name in line with the "flavorful" graveyard and library | Play screen: battlefield, hand and zones | [read R2, R1, R5] |
| Card types: land, creature, artifact, enchantment, planeswalker, battle, instant, sorcery and kindred are the ones a two-player game uses | Comprehensive Rules 300.1 | Interrupts ended as a type with Sixth Edition (1999) | The same as the stack's reason | Deck builder; Collection and crafting | [read R1, R13; judged: which types a two-player game uses] |
| A hand holds seven cards at most at the end of the turn | Comprehensive Rules 402.2, 514.1 | Not read as changed | Not read | Play screen: battlefield, hand and zones | [read R1] |
| Flying and reach: a flyer can be blocked only by flyers and creatures with reach | Comprehensive Rules 702.9b, 702.17b | Flying is from the first set and, Rosewater thinks, the first keyword; reach "traces back to" a card of the first set and was made a keyword in Future Sight (2007) | Flying "is such a great mechanic" because "its flavor explains itself"; reach became a keyword because that "made templating flying much easier" | Options: gameplay settings; Play screen: battlefield, hand and zones | [read R1, R9, R17, R3] |
| Other everyday keywords read as rules: haste (may attack at once), vigilance (does not tap to attack), first strike (deals its damage first), trample (spare damage goes to the player), menace (needs two or more blockers) | Comprehensive Rules 702.10b, 702.20b, 702.7b, 702.19b, 702.111b | Haste became a keyword in Sixth Edition (1999); menace replaced intimidate in 2015 | Menace "focuses on how many creatures need to block it, something that can apply to most decks" | Options: gameplay settings | [read R1, R18, R9] |

## 4. Arena's screens (`parity.json`)

`parity.json` holds 24 rows in the shape of the harness's parity table. Each row gives the affordances, the words at
rest, `serves` with its own tag, the source by site and title, and the date read [counted: the rows of parity.json,
2026-12-19]. They run in a player's order: first launch and the new player's path, home and the play blade, events,
profile, the deck list, the collection, the deck builder, the mulligan, seven rows of the play screen, the game's end,
the draft pick, Limited deck building, the store, mastery, options and challenges [read: the rows' source fields].

- **What no page read says in words.** Where life totals, the library's count and the graveyard sit on the play
  screen, and what the game's end screen says. The rows say so rather than guess [judged].
- **Platforms.** Arena runs on Windows since 2019, on macOS since 2020, on iOS and Android since 2021, and on Steam
  since 2023 [read R21, R42]. The guides read describe the desktop client; a mobile control is named where a page
  names one [read R25, R32; judged].
- **What Arena adds to the table game, as its makers say.** The 2020 starter guide says Arena "teaches you how to play,
  and gives a helping hand during gameplay by automating all the rules" [read R41]. The help centre's patch notes add a
  stop for a card when a player could miss a choice, a damage badge on a card, and a preview of which sources Auto Tap
  will use [read R38].

## 5. A Limited set's share (D3s)

Two recent Limited sets: Lorwyn Eclipsed (ECL, released 2026-01-23, 268 cards without basic lands, 81 of them commons)
and Secrets of Strixhaven (SOS, released 2026-04-24, 266 cards without basic lands, 86 commons). Each row counts the
cards that make a mechanic and the cards that read it, with the commons in brackets. A row whose mechanic is a keyword
on the cards that use it gives the keyword's count. The makers are matched by the rule in the "How counted" cell
[counted: Scryfall's API, searches "set:ecl" and "set:sos" without basic lands, unique cards, 2026-12-19].

| Set (code, year) | Mechanic | Cards that make it | Cards that read or pay it off | Of the set's cards | How counted (the search, as words, and its date) | Cite |
|---|---|---|---|---|---|---|
| Lorwyn Eclipsed (ECL, 2026) | -1/-1 counters, and blight (put them on your own creature as a cost) | 47 (14 commons) put the counters: blight, wither, a card that puts them, a creature that arrives with them; 24 of these carry blight (9 commons) | 21 (3 commons) read them: remove counters, check for one, or persist | 47 and 21 of 268; commons 14 and 3 of 81 | Makers: keyword blight or wither, or text that puts or enters with -1/-1 counters. Readers: text that removes counters, asks for a creature with a counter, or persist. 2026-12-19 | [counted: the search and rule of this row, over ECL's 268 cards; read R44] |
| Lorwyn Eclipsed (ECL, 2026) | Vivid (counts the colours among your permanents) | 61 (14 commons): permanents of two or more colours, or cards that make two-colour tokens | 14 (1 common) | 61 and 14 of 268; commons 14 and 1 of 81 | Readers: Scryfall's keyword search for vivid. Makers: a non-land permanent of two or more colours, or text that makes a token of two colours. 2026-12-19 | [counted: the search and rule of this row, over ECL's 268 cards; read R44] |
| Lorwyn Eclipsed (ECL, 2026) | The five typal lines (Merfolk, Goblins, Kithkin, Elementals, Elves) | Cards of the type: 21 Merfolk (7 commons), 23 Goblins (7), 21 Kithkin (8), 34 Elementals (8), 29 Elves (7); and 16 changelings (8 commons), which count as every type | Cards whose text names the type: Merfolk 12 (2 commons), Goblin 14 (3), Kithkin 18 (3), Elemental 10 (0), Elf 19 (5); 12 cards behold (none common) | Of 268, each type's makers 21 to 34, its readers 10 to 19 | Makers: the type in the type line; readers: the type's name in the rules text; changeling and behold by keyword search. 2026-12-19 | [counted: Scryfall's searches by type line, text and keyword, over ECL's 268 cards] |
| Lorwyn Eclipsed (ECL, 2026) | Convoke (creatures tap to help pay) | Every creature | 15 (5 commons) | 15 of 268 | Scryfall's keyword search for convoke. 2026-12-19 | [counted: the search, over ECL's 268 cards] |
| Secrets of Strixhaven (SOS, 2026) | Repartee (reads an instant or sorcery you cast that targets a creature) | 64 (27 commons): instants and sorceries, own face or prepare face, that target a creature | 12 (3 commons) | 64 and 12 of 266; commons 27 and 3 of 86 | Readers: keyword search for repartee. Makers: an instant or sorcery face whose text targets a creature. 2026-12-19 | [counted: the search and rule of this row, over SOS's 266 cards; read R47] |
| Secrets of Strixhaven (SOS, 2026) | Opus (reads an instant or sorcery you cast; more if five or more mana was spent) | 136 (43 commons): every card with an instant or sorcery face | 10 (4 commons) | 136 and 10 of 266; commons 43 and 4 of 86 | Readers: keyword search for opus. Makers: an instant or sorcery face. 2026-12-19 | [counted: the search and rule of this row, over SOS's 266 cards; read R47] |
| Secrets of Strixhaven (SOS, 2026) | Infusion (reads whether you gained life this turn) | 45 (16 commons): lifelink, a life gain in the text, or a Pest | 12 (4 commons) | 45 and 12 of 266; commons 16 and 4 of 86 | Readers: keyword search for infusion. Makers: lifelink, text that gains life, or a Pest. 2026-12-19 | [counted: the search and rule of this row, over SOS's 266 cards; read R47] |
| Secrets of Strixhaven (SOS, 2026) | A card leaving your graveyard | 38 (9 commons): flashback, or text that exiles or returns cards from your graveyard | 6 (2 commons) read a card leaving it | 38 and 6 of 266; commons 9 and 2 of 86 | Readers: text "leaves your graveyard". Makers: flashback (9 by keyword search) or text that exiles or returns a card from your graveyard. 2026-12-19 | [counted: the search and rule of this row, over SOS's 266 cards] |
| Secrets of Strixhaven (SOS, 2026) | Converge (counts the colours of mana spent) | 19 (9 commons) fix colours: a source of two or more colours or of any colour, a Treasure, or a basic land fetched | 9 (1 common) | 19 and 9 of 266 | Readers: keyword search for converge. Makers: the fixing rule given. 2026-12-19 | [counted: the search and rule of this row, over SOS's 266 cards] |
| Secrets of Strixhaven (SOS, 2026) | Increment (a creature grows when a spell costs more than its power or toughness) | Every spell | 9 (2 commons) | 9 of 266 | Keyword search for increment. 2026-12-19 | [counted: the search, over SOS's 266 cards; read R47] |
| Secrets of Strixhaven (SOS, 2026) | Prepare (a creature carries a spell of its own, castable while it is prepared) | 2 cards make a creature prepared (1 common), besides the carriers that arrive prepared | 36 carry a prepare spell (9 commons), each paying itself off | 2 and 36 of 266; commons 1 and 9 of 86 | Keyword search for prepared (38), split by whether the card has a prepare face; text search for "prepared" outside them (none). 2026-12-19 | [counted: the search, over SOS's 266 cards; read R47] |

What the share shows, beside LN2013 [counted: section 5's table; judged: what is worth saying]:

- In every row with both counts but the typal lines and prepare, the makers outnumber the readers by two to one or
  more. In the typal lines the cards of a type outnumber the cards that name it by 1.2 to 3.4 times [counted: section
  5's table]. Among commons the makers outnumber the readers in every row but prepare, from 1.4 times (Elves, 7 to 5)
  to 14 times (vivid, 14 to 1); 8 common Elementals face no common card that names them [counted: the same table].
- Prepare runs the other way: many of its 36 carriers arrive prepared and pay themselves off, and only 2 cards make
  another creature prepared [counted: the same table; read R47]. A mechanic that starts itself needs no separate
  makers [inferred: from that row].
- In Secrets of Strixhaven, 136 of the 266 cards have an instant or sorcery face, so the two mechanics that read them
  have makers in every colour [counted: the same table]. Its makers made instants and sorceries the set's thread, as
  in the first Strixhaven [read R49].
- The makers' own reason for keeping a typal reader rare is read: the first Lorwyn was "too 'on rails'", with every
  archetype "a deeply linear typal" one, so the return keeps typal "felt, but not in every archetype" [read R46].

## 6. How a set joins its lines (D3b)

A signpost is a two-colour card that names a pair's plan. A bridge is a card that serves two lines at once: a hybrid
card, a changeling, a fixer, or a card that pays off three colours [read R52; judged: the kinds]. The counts are
Scryfall's, on 2026-12-19, over the sets' cards without basic lands [counted: Scryfall's API, searches "set:ecl c:m",
"set:sos c:m", "is:hybrid", and type and keyword searches, 2026-12-19].

| Set | The lines (two-colour pairs or themes) | The cards that join them: kind (signpost, bridge, other) and count | The makers' reason | Cite |
|---|---|---|---|---|
| Lorwyn Eclipsed (2026) | Ten pairs: five typal (white-blue Merfolk, black-red Goblins, green-white Kithkin, blue-red Elementals, black-green Elves) and five on other themes, among them white-black removing -1/-1 counters | Signposts: 15 two-colour uncommons. Each typal pair has 2 (one gold, one hybrid); each other pair has 1 hybrid. Bridges: one hybrid common for each pair (10), 33 hybrid cards in all, and 16 changelings. Multicolour: 49 cards, 47 of two colours over all ten pairs (4 to 6 each); 7 nonbasic lands | Typal "felt, but not in every archetype"; in the first Lorwyn, changeling "bridged those creature types"; hybrid serves "as the mana-smoothing aspect of Limited play", with "no common dual lands" | [counted: the searches given, over ECL; read R46, R44, R45] |
| Secrets of Strixhaven (2026) | Five enemy-colour colleges, not ten pairs: white-black, blue-red, black-green, red-white and green-blue, each with its own mechanic | Signposts: 35 two-colour uncommons, 7 for each college (28 gold, 7 hybrid), among them a cycle of 5 legendary students and 5 charms. Gold commons: 3 for each college (15). Multicolour: 77 cards, all of two colours, 15 or 16 a college, none in the allied pairs and none of three colours. Bridges: 19 fixers (9 commons), 9 converge cards, 14 nonbasic lands, 6 of them common (a tapped dual with surveil for each college, and one that fetches a basic land), and 36 prepare carriers across all five colours, 31 of them of one colour. The "Club Practice" cycle the handoff planned for three colours was not found in print | Five colleges "instead of the normal ten two-color archetypes"; "drafting any single college shouldn't feel too 'on rails'", and "the intersections between two-color pairs ... should have individual cards that help bring the deck together"; multicolour artifacts because the colleges' pairs "are seen less frequently across Magic's history and are less supported" | [counted: the searches given, over SOS; read R51, R50, R49] |
| Play Boosters, from 2024 (the frame both sets use) | Ten two-colour draft archetypes | Signposts: two multicolour cards a pair, where there had been one: "One will be an enabler ... The other will be a strong payoff". Support: "at least six support cards" a pair: "two monocolor commons and two monocolor uncommons ... and two multicolor cards" | With one signpost, "we'd have to choose which of these two functions the gold signpost had"; the reason for six support cards was not read | [read R52] |

What the joins show, beside LN2014 [counted: section 6's table; judged: what is worth saying]:

- Lorwyn Eclipsed gives each typal pair two multicolour uncommons, as Play Boosters set, and each other pair one;
  every pair also has a hybrid common [counted: section 6's table; read R52]. Its makers tied only five pairs to a type
  [read R46].
- The joins start at common: a hybrid common in every pair of Lorwyn Eclipsed and 8 of its 16 changelings; 9 of
  Secrets of Strixhaven's 19 fixers and its five tapped duals [counted: section 6's table; Scryfall's keyword search for
  changeling over ECL, 2026-12-19].
- Secrets of Strixhaven's handoff planned a cross-college cycle that the printed set does not hold. Planned joins can
  fall out before print, and the count must be taken from the cards [counted: Scryfall's text search over SOS,
  2026-12-19; read R50; inferred: from R50 and the count].

## 7. Copy checks

The line is judged; the rest is read [judged; read: the rows' Cite cells in sections 3 and 4].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Magic: The Gathering Arena, its play screen | Magic's rules dressed in Arena's own interface: a phase ladder of icons beside each avatar with stops lit by turn, a large button that passes priority and an arrow that passes the turn, the rope with hourglass timeouts, Full Control, smart stops, avatars, companions and set playing fields | A digital two-player fight where creatures stay, attackers and blockers face each other, and a pass button moves the game on | Pelagic's screen draws its own steps, buttons, timer and dress; any digital card game's cues are free (a list of steps, a pass button, a hand along the bottom, two sides facing), Arena's icons, colours, names and companions are not [judged] | magic-1, magic-2, magic-3, magic-4, magic-5, magic-8, magic-14, magic-15 |
| Magic: The Gathering, its turn and combat as rules | The turn of untap, upkeep, draw, main, combat and end; attackers chosen, blockers chosen by the defender, damage both ways, damage gone at the turn's end | The fight plays like Magic in rules a Magic player knows (LN2003) | The rules are any card game's to hold (LN2026); Pelagic says them in its own words and draws them in its own look, and Magic's step names, symbols and Arena's icons for them stay Magic's and Arena's [judged] | the standing row for Magic: The Gathering, not this unit's; magic-1 for Arena's look of the steps |

## 8. Questions for later stages

- **Q-magic-1** (LN2003, LN2028; T3): Which of Magic's rules does a single fight against one foe keep, and which can go
  without a Magic player missing them? Magic's own first page leaves out the stack, priority, several blockers, the
  hand limit and the empty library, and a player meets them later. [inferred: from sections 1 and 3]
- **Q-magic-2** (LN2028, LN2029; T3, T6): How does the fight show the stack and priority when only one side is a person?
  Arena skips "priority passes in the least used cases", adds stops by card, and keeps Full Control for the rest; in a
  fight with one person, most chances to answer fall in the foe's turn. [inferred: from section 4 and the parity rows of the play screen]
- **Q-magic-3** (B5.25-kind, LN2003; T2, T6): Which of Arena's screens does a roguelike keep, change or drop? A run has
  no collection, store or ladder but has a deck to build between fights, a mulligan, the play screen and an end.
  [inferred: from section 4 and parity.json]
- **Q-magic-4** (LN2005, LN2006, LN2030; T3, T6): What does the owner's mana button do that Arena's Suggest Lands does
  not? Suggest Lands adds basics by colour share, is on by default and turns off once the player changes the lands; it says nothing of why.
  [inferred: from section 1 and the deck builder's parity row]
- **Q-magic-5** (LN177, LN2013; T3): What share of a pool makes each mechanic, and how many of those are commons? In two
  recent sets every mechanic but prepare has more cards that start it than cards that read it, and among commons from
  1.4 to 14 times as many. [inferred: from section 5]
- **Q-magic-6** (LN2014; T3, T4): Which cards join the lines, and of what kind? The sets read join them with a hybrid
  common a pair, a typal card that counts as every type, fixers at common, and one to seven two-colour uncommons a pair.
  [inferred: from section 6]
- **Q-magic-7** (LN2003, LN2028; T3): Which rule changes does the fight take as settled? Combat damage off the stack,
  no mana burn, no blocker order and the London mulligan were each made to fit a player's first instinct or to drop
  what never came up. [inferred: from section 3]
- **Q-magic-8** (LN2004, LN2028; T3, T4): Does the fight's opening hand get help, and does the player see it? Arena's
  best-of-one draws two hands and leans to the one nearest the deck's land average, for fewer "non-games".
  [inferred: from section 1 and the mulligan's parity row]
- **Q-magic-9** (LN2009; T6): Which of Arena's controls rest on a pointer or a key, and what does a phone's touch put in
  their place? Arena shows wildcard counts on hover and Auto Tap's sources on mouse-over, puts Full Control on a key,
  and on mobile gives Full Control to a press and hold of the avatar. [inferred: from the parity rows of the
  collection, paying mana and the pass button]

## Not reached

- Rosewater's "Mana Action" column (2011): the page answered 404 at two addresses; the Wayback Machine's availability
  API holds no copy; the browser was not tried.
- The Arena forum post on best-of-one opening hands that the MTG Wiki cites: the Wayback Machine's copy held about 1.5 KB with no post
  body; the quote is taken from the MTG Wiki's citation of it (R22); the browser was not tried.
- The words on Arena's play screen at rest (where life totals, the library count and the graveyard sit) and on the
  game's end screen: no page read gives them in words; the store's screenshots were not fetched (rule 8); the browser
  was not tried, since what it would show are pictures of Arena.
- The makers' reasons for tapping, for the rule that a new creature waits a turn to attack, and for damage that wears
  off at the turn's end: no designer's or rules manager's article read gives them.
- The makers' reasons for Suggest Lands' totals: the support centre's 162 articles and its patch notes name the
  control but give no reason for its numbers.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Wizards of the Coast's site | Magic: The Gathering Comprehensive Rules, effective 2026-11-06 (text version) | 2026-12-19, page | every rule by section |
| R2 | Wizards of the Coast's site | How to Play Magic: The Gathering (taken here as the Basic Rules) | 2026-12-19, page | what a new player is taught first, sections 1 to 4 |
| R3 | Wizards of the Coast's site | Magic Lessons (Mark Rosewater, Making Magic, 2009-06-22) | 2026-12-19, page | why mana burn went; why flying works |
| R4 | Wizards of the Coast's site | On The Stack (Mark Rosewater, Making Magic, 2006-11-20) | 2026-12-19, page | the stack replacing the batch, and what a player needs of priority |
| R5 | Wizards of the Coast's site | Rules Changes (Aaron Forsythe, with the rules manager Mark Gottlieb, 2009-06-10) | 2026-12-19, page | Magic 2010's changes and their goal |
| R6 | Wizards of the Coast's site | Magic: The Gathering Foundations Update Bulletin (Jess Dunks, 2024-11-14) | 2026-12-19, page | damage assignment order removed |
| R7 | Wizards of the Coast's site | The London Mulligan (Ian Duke, 2019-06-03) | 2026-12-19, page | the mulligan's goal and history |
| R8 | Wizards of the Coast's site | As Good As It Gets (Mark Rosewater, Making Magic, 2006-06-05) | 2026-12-19, page | mana screw as part of the mana system |
| R9 | Wizards of the Coast's site | Evergreen Eggs & Ham (Mark Rosewater, Making Magic, 2015-06-08) | 2026-12-19, page | flying, reach and menace |
| R10 | Face to Face Games | Yorke on Games #8: An Interview with Richard Garfield (Christopher Yorke, 2015-11-10) | 2026-12-19, page | Garfield on costs, five colours, common cards and cards alone |
| R11 | the MTG Wiki | Mulligan (revision 568724) | 2026-12-19, API (wikitext) | the mulligan's history |
| R12 | the MTG Wiki | Summoning sickness (revision 541623) | 2026-12-19, API (wikitext) | the name's origin |
| R13 | the MTG Wiki | Interrupt (revision 422424) | 2026-12-19, API (wikitext) | interrupts ended with Sixth Edition |
| R14 | the MTG Wiki | Stack (revision 525836) | 2026-12-19, API (wikitext) | combat damage on the stack, 1999 to 2009 |
| R15 | the MTG Wiki | Mana burn (revision 568073) | 2026-12-19, API (wikitext) | the old rule and its end |
| R16 | the MTG Wiki | Declare blockers step (revision 553128) | 2026-12-19, API (wikitext) | damage assignment order, obsolete |
| R17 | the MTG Wiki | Reach (revision 529047) | 2026-12-19, API (wikitext) | first keyworded in Future Sight |
| R18 | the MTG Wiki | Haste (revision 511073) | 2026-12-19, API (wikitext) | first keyworded in Sixth Edition |
| R19 | the MTG Wiki | Mana curve (revision 541495) | 2026-12-19, API (wikitext) | the curve as a players' term |
| R20 | English Wikipedia | Magic: The Gathering rules (revision 1387356334) | 2026-12-19, API (wikitext) | Revised Edition (1994) and the tap symbol |
| R21 | English Wikipedia | Magic: The Gathering Arena (revision 1392082339) | 2026-12-19, API (wikitext) | release dates by platform |
| R22 | the MTG Wiki | Magic: The Gathering Arena (revision 567070) | 2026-12-19, API (wikitext) | play modes, the best-of-one hand, Sparky, Color Challenge, companions, playing fields, the Vault |
| R23 | the MTG Wiki | Magic: The Gathering Arena/Events (revision 552027) | 2026-12-19, API (wikitext) | events, entry and records |
| R24 | the MTG Wiki | Magic: The Gathering Arena/How to play (revision 502536) | 2026-12-19, API (wikitext) | a new account's decks; the mana shown under Ctrl |
| R25 | MTG Arena Zone | Using Arena: Interface and Add-ons (Heffalump, 2021, revised 2022) | 2026-12-19, Wayback Machine copy of 2025-06-22 (the page answered 403) | home, tabs, collection, Suggest Lands, options, Full Control |
| R26 | MTG Arena Zone | Arena Hot Keys and Interface Guide (DoggertQBones, 2020) | 2026-12-19, Wayback Machine copy of 2025-03-19 (the page answered 403) | stops and their icons, hot keys, the pass button |
| R27 | Draftsim | 26 Powerful Tips and Tricks to Win More in Magic Arena (David Royale, 2025-05-15) | 2026-12-19, page | blocks, stacked tokens, zoom, stops |
| R28 | the Arena Dev Tracker (a site that gathers developers' posts) | [2019] Did they changed the rope/timeout system? (a developer's reply) | 2026-12-19, page | the rope and timeouts |
| R29 | the MTG Arena support site | Gameplay FAQ (updated 2026-07-08) | 2026-12-19, help centre API | formats, best-of-one and Traditional, Ranked |
| R30 | the MTG Arena support site | Getting Started FAQ (updated 2026-07-08) | 2026-12-19, help centre API | the tutorial and the new player experience |
| R31 | the MTG Arena support site | Skip the Tutorial (updated 2026-07-08) | 2026-12-19, help centre API | the skip and its words |
| R32 | the MTG Arena support site | Other Play Modes on Mobile (updated 2026-07-08) | 2026-12-19, help centre API | Color Challenge and Bot Match first; unlocking modes |
| R33 | the MTG Arena support site | Store, Purchases, and Collection FAQ (updated 2026-07-14) | 2026-12-19, help centre API | gold and gems |
| R34 | the MTG Arena support site | How to Redeem a Wildcard (updated 2026-07-08) | 2026-12-19, help centre API | wildcards, the Vault, Craft All |
| R35 | the MTG Arena support site | Mastery System FAQ (updated 2026-07-08) | 2026-12-19, help centre API | mastery, its XP and pass |
| R36 | the MTG Arena support site | Achievements FAQ (updated 2026-07-08) | 2026-12-19, help centre API | achievements on Home |
| R37 | the MTG Arena support site | Direct Challenge FAQ (updated 2026-12-08) | 2026-12-19, help centre API | challenges between friends |
| R38 | the MTG Arena support site | Patch Notes, versions 2024.35.00 to 2026.66.20 (named by version where used) | 2026-12-19, help centre API | smart stops, the phase ladder on mobile, Suggest Lands, Auto Tap's preview, timeouts, targeting arrows, draft views |
| R39 | Wizards of the Coast's site | The "And" of MTG Arena (Chris Clay and Aaron Forsythe, 2019-01-31) | 2026-12-19, Wayback Machine copy of 2022-03-21 | the best-of-one hand, bot drafts, match length |
| R40 | Wizards of the Coast's site | Magic: The Gathering Arena (the game's page) and How To Get Started | 2026-12-19, page | Sparky, avatars, sleeves, pets, emotes, gold |
| R41 | Wizards of the Coast's site | Magic: The Gathering Arena – Starter Guide (2020-01-17) | 2026-12-19, Wayback Machine copy of 2022-11-10 (the page answered 404) | the first decks, the mastery tree, automating the rules |
| R42 | Steam store, app 2141910 | Magic: The Gathering Arena | 2026-12-19, appdetails API, words only | the release on Steam (2023-05-23) and its description |
| R43 | Scryfall | card search, sets ECL and SOS (the searches named in sections 5 and 6) | 2026-12-19, API | every count of sections 5 and 6 |
| R44 | Wizards of the Coast's site | Lorwyn Eclipsed Mechanics (Matt Tabak, 2026-01-05) | 2026-12-19, page | blight, vivid, behold, changeling, convoke |
| R45 | Wizards of the Coast's site | Lorwyn Eclipsed Prerelease Guide (Jubilee Finnegan, 2026-01-09) | 2026-12-19, page | the five typal archetypes |
| R46 | Wizards of the Coast's site | Lorwyn Eclipsed Vision Design Handoff, Part 1 (Mark Rosewater, 2026-01-12) | 2026-12-19, page | soft typal, changeling, hybrid, no common duals, blight |
| R47 | Wizards of the Coast's site | Secrets of Strixhaven Mechanics (Matt Tabak, 2026-03-31) | 2026-12-19, page | repartee, opus, infusion, increment, prepare, paradigm, converge |
| R48 | Wizards of the Coast's site | School's in Session, Part 1 (Mark Rosewater, 2026-04-06) | 2026-12-19, page | the enemy-colour colleges |
| R49 | Wizards of the Coast's site | Secrets of Strixhaven Vision Design Handoff, Part 1 (Mark Rosewater, 2026-04-20) | 2026-12-19, page | instants and sorceries as the set's thread |
| R50 | Wizards of the Coast's site | Secrets of Strixhaven Vision Design Handoff, Part 2 (Mark Rosewater, 2026-04-27) | 2026-12-19, page | students, charms, multicolour artifacts, the Club Practice plan, joins between colleges, common duals |
| R51 | Wizards of the Coast's organised-play site | Secrets of Strixhaven Draft Overview: The Secret Is Out (Marshall Sutcliffe, undated on the page) | 2026-12-19, page | five pairs, not ten |
| R52 | Wizards of the Coast's site | Nuts & Bolts #16: Play Boosters (Mark Rosewater, 2024-03-04) | 2026-12-19, page | two signposts a pair, six support cards |
