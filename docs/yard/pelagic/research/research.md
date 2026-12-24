# Pelagic research: what the readers found, and the forks it opens

Stage T1 (research) for the seventh YARD game, `pelagic`, round 1, 2026-12-19. This is the stage's one document. It
joins the nine units' files in this folder: eight readers on the web, the measured visual references, and the house's
account of the engine and of what binds the game. It adopts earlier research and does not repeat it: the reference
game's economy, screens, spikes, card craft and the LN177 share (`docs/yard/research/`); delve's fifteen deckbuilders
(`docs/yard/delve/research/deckbuilders.md`); beast's growth (`docs/yard/beast/research/growth.md`); last-train's and
only-skating's readings of the kind, the engine and the yard (`docs/yard/last-train/research/`,
`docs/yard/only-skating/research/`). One card pool, the reference game's, is enough (L5). The owner's theme is "It's a
game about fighting through teh deep sea but it plays like MTG." It is read as a roguelike deckbuilder whose run is
Slay the Spire's kind (L5, kept by intake beside LN2003) and whose fight plays like Magic: The Gathering in rules a
Magic player knows on sight, taking nothing that is Magic's own (LN2003, LN2026 to LN2028). The run goes down through
the deep sea (LN2002). The deck holds its own mana: a starter deck, basic mana pulled in freely, a button that balances
the mana and says why in one line, and rewards that lean to the deck's colours (LN2004 to LN2008, LN2030, LN2031).
Research informs and does not decide: it proposes no card, rule, number or proper name (the architect's D4), and the
title, Pelagic, is the owner's (LN2001).

| Short name | File | Subject |
|---|---|---|
| `kin` | `kin.md` | the kind; the single-player games that play like Magic |
| `foe` | `foe.md` | the foe both ways |
| `magic` | `magic.md`, `parity.json` | Magic's rules; Arena's screens; a Limited set's share and bridges |
| `owned` | `owned.md`, `titles/` | what is Magic's own; its titles |
| `mana` | `mana.md`, `mana/` | the mana mathematics; the tools that answer it |
| `growth` | `growth.md` | a growing deck that holds its own mana; rewards by colour |
| `deep` | `deep.md` | the deep sea, as it is and as it is told |
| `look` | `look.md`, `references/` | the measured references; the yard's looks; the directions |
| `engine` | `engine-costs.md`, `engine/` | what the engine carries |
| `binds` | `what-binds.md` | the rows that bind pelagic; what the yard has spent |
| `belongs` | `belongs/*.json`, `belongs/own.txt` | what belongs to one work; the owner's own words |
| `names` | `names/searched.json` | the names searched |
| `tools` | `yard/tools/research` | the harness's research tools |

**Tags.** Every claim in sections 1 to 11 carries one. **read**: a reader read it at the source; the citation names
the reader and that reader's own reference id, as [read: kin R5], a reader's section, or a repository path.
**counted**: a reader counted it (the method and population are in that reader's file, at the section named), or I
counted it here (the method is given). **inferred**: it follows from the named claims. **judged**: an opinion, the
reader's or mine. A tag covers its own sentence and those before it in its block, so a block that holds a tag ends
with one. A table or list under a tagged caption takes the caption's tag. A bold headline restates the bullets under
it and adds no claim of its own. The owner's rows are cited as LN2001 to LN2035 of this run's `late-notes.md`, and the
ledger's rows by their ids. A size S, M or L is always inferred.

## The gate

The counts at the join, 2026-12-19, as the fixer's round ran them again that day, each with the command that made it,
run from the repository's root unless said:

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research`: 11 files (this one and the ten readers its
  table names), 1,963 blocks, 2,323 citations, nothing listed (no untagged claim, no unresolved citation, no bare tag,
  no address in the 23 data files); exit 0.
- `pnpm yard check --stage T1 --game pelagic` (from `yard/`): `research.tags` passes, examined 2,021; 58 references
  measured, 276 pictures, 0 failed, at or above the floor `research.references` sets in `yard/harness/targets.ts`.
- `python3 -B yard/tools/research/refs.py verify --dir docs/yard/pelagic/research`: exit 0; method `reads:2bc4891dcaca`.
  One reference a family (seven, 20 pictures), measured again from an empty cache on a copy of the folder with
  `refs.py measure --only`, came out equal to `references/references.json`, key for key.
- `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/pelagic/research`: 9 files, 299 rows; exit 0.
  `belongs.py check ... research.md --section "4.4"`: no hit; exit 0.
- `python3 -B yard/tools/research/titles.py lint --dir docs/yard/pelagic/research`: 34,375 titles, no problem; exit 0.
- `python3 -B yard/tools/research/names.py lint --dir docs/yard/pelagic/research --research`: exit 0.
- `python3 -B docs/yard/pelagic/research/mana/table.py again docs/yard/pelagic/research/mana/tables.json`: rebuilds
  the same; exit 0. The mana tests (`mana/test_table.py`): 24, OK.
- The founder's parity load, `parityTables('pelagic')` from `yard/harness/reference/parity.ts`: tables of 15 and 24
  rows.
- `python3 -B -m unittest discover -s docs/yard/pelagic/research -p test_research.py`: 15 tests, OK. They hold the
  rules of this game the harness does not: every bullet of section 4.4 that lists names, against the belongs rows and
  Magic's titles, a planted card name found; no measured reference that is Magic's (the architect's D2), by row owner,
  by every Steam app of Magic's that Wikidata names, and by a Commons file titled as a card, each planted and found;
  every parity row with a tagged `serves`, a source and a date; `belongs/own.txt` as the architect's shape H, with none
  of Magic's words; the titles lists read; the mana tables rebuilt, and section 3.1's excerpt equal to them; Nauctis's
  copy checks covering every Nauctis row; a home for each thing LN2026 names; the yard's spent "deep" names, each
  named; and no claim after a block's last tag.

## 1. Findings that should change what later stages do

Strongest first, by how much each changes a later stage's work; each headline restates the bullets under it [judged:
the integrator].

**1. Magic's own deep-sea set comes out seven weeks after this research, so Pelagic's deep must differ from Magic's on
sight as well as by name.**
- Wizards bills Nauctis: The Sunken Realm as "Magic's first underwater plane"; it releases on 2027-02-05 [read: owned
  R4, R5]. It stages the sea in tiers down to an Abyss lit by bioluminescence, keeps the horrors down behind a barrier
  of colder water it names, gives five whale gods five sea magics, lets its dead whale demigods' "fallen carcasses
  create pockets of divinity across the ocean floor", and puts a keyword action for diving where flying was [read:
  owned R4, R5].
- Its names, places, peoples, magics, mechanics, symbol and fallen demigods are belongs rows owned-26 to owned-36 and
  owned-38; Scryfall listed ten of its cards on 2026-12-19, and the register held no mark for it [read: owned R24, R22;
  counted: belongs/owned.json].
- Its sea is the real sea's in its parts: "the deeper it gets, the scarier it gets", bioluminescence as the light, and
  R&D "worked with marine biologists" [read: owned R5]. So T2's frame, T3's keywords and T6's look are each held to a
  copy check against Nauctis as well as against Magic (Q-owned-6) [inferred: owned sections 5 and 6].

**2. A Magic fight inside a roguelike run is not new; what is unclaimed is Magic's mana in a deck the run grows, on a
way down through the real sea.**
- Shandalar (1997) put Magic's full rules in a run on a world map, and Forge's Adventure remakes it; Hearthstone's
  Dungeon Run and Path of Champions grow a deck against a ladder or a map [read: kin R1, R3, R13, R19, R24]. A game
  listed as coming soon on Steam sells Slay the Spire's run around a duel of units and mana [read: kin R44].
- Of the 15 single-player games read, 6 keep mana sources in the deck: Magic's own four, Forge and Eternal [counted:
  kin section 3, D1's Mana column]. The store's searches found no released single-player roguelike that keeps sources
  in the deck, the defender's blocks and answers in the foe's turn together [inferred: kin section 6].
- Deep-sea card games are few and new: 7 of 169 apps found by twelve store searches put a card game in the sea [counted:
  deep section 6]. The nearest, Fathom Reach (released 2026-11-04), fights "chamber by chamber" down to a
  "Pressure-Heart" against foes that show their next move; none of the seven names sources in the deck, colours or
  blockers [read: deep R95; judged: deep section 6].
- What is Pelagic's own is the owner's combination: Magic's fight with its mana in the deck, a deck grown between fights
  with basic mana pulled in and a button to balance it, set on a way down through the real deep (LN2002 to LN2008)
  [judged].

**3. Every game that keeps Magic's rules spent work on the wait for an answer, and the yard's engine has no turn for
one.**
- Shandalar's break-points, Duels of the Planeswalkers' pausable timer, Arena's stops set card by card and Forge's
  auto-pass each shorten the wait; Arena's makers found that earlier digital Magic slowed "while waiting for an opponent
  to react" [read: kin R1, R5, R11, R14]. Hearthstone cut all play in the opponent's turn for the time it cost [read:
  kin R18]. Arena skips "priority passes in the least used cases" [read: magic R25].
- Nothing the player does can happen in the foe's turn in the yard's core: `cannotPlay` refuses, and `endTurn` runs the
  foes' whole turn in one step [read: engine R6, R8]. Blocks picked after the foe declares and answers in the foe's
  turn are a large core change; blocks named on the player's turn against shown intents fit the contract as it is
  [inferred: engine section 3, K4 and K5].
- So LN2028's answers, kept only if the screen can make them plain, meet the engine's own limit: an answer armed on
  the player's turn fits both, and a window in the foe's turn needs core first [judged: binds section 5, item 5].

**4. The foe is a real fork: readability and cost favour intents, and "a Magic player knows it on sight" favours a
deck.**
- The makers who wrote about intents chose them so the player can plan and own each loss [read: foe R2, R3, R4]. The
  yard took them as its default because scripted action tables are "far easier to balance and evaluate" [read:
  docs/yard/BRIEF.md, section 3].
- Every single-player game read that plays Magic itself gives the foe a deck, and a deck plus one rule of its own is
  the cheap way to many foes: 42 Dungeon Run bosses, 52 Gauntlet bosses, 465 Forge Adventure foes [read: foe R15, R17,
  R19, R34; counted: foe section 1].
- No game read gives the foe a shuffled deck and shows its next play. A deck foe must attack, block and answer under
  hidden cards [counted: foe section 2; read: foe R36]. The computer players read do it credibly at best: their makers
  aimed at play "excellent 99% of the time" or call it "easy to overcome knowing its weaknesses", critics find it
  weaker than a person, and no source measures it against people (section 10.2) [read: kin R5; read: foe R18, R22,
  R34; inferred: foe section 3].
- The foe reader judges that paper does not settle the fork, and that T5 should probe a mixed foe beside the two pure
  ones (LN2029) [judged: foe section 5].

**5. The mana button can be built from a checked formula, and its one line does not say whether it meets its aim.**
- `mana/table.py` reproduces Karsten's 2022 40-card table whole, his 60-card tables at 25 and 30 sources, his 2018
  tables and every 2017 land-drop figure; three figures miss by one source at the margin of his simulated ones [counted:
  mana section 3.5, 374 figures].
- The aim, 90% on curve for a one-mana spell and a point more for each mana above, is one writer's judgment from
  experience; no Wizards text read gives a probability [read: mana R1, R6, R7].
- Arena's Suggest Lands, Magic Online's Add Basic Lands and Forge's dialog add basics for the player, and none shows a
  reason or a probability [read: mana section 6].
- The line "N sources: a of one colour, b of another, for a curve of c" reads the same on a 39-card deck whose two-pip
  spells are cast on curve in 70.2% of games against an aim of 92% [counted: mana section 7.2]. So LN2030's line needs
  a second fact when the aim is missed (Q-mana-5) [inferred: mana section 7.3].

**6. A small deck promises less, and two colours are the most the count holds without sources of two colours.**
- A 15-card deck holds 6 sources at a mean cost of 3: no seven-drop on curve, a two-pip two-drop asks 5 of the 6, and
  no flood of 8 [counted: mana section 5.1]. At an equal share its early land drops are a little steadier than a
  40-card deck's and its later ones less so: three by turn three in 93.1% of games against 89.6%, five by turn five in
  49.4% against 52.4% [counted: mana section 5.1].
- Two colours with single-pip three-drops fit the count at every size from 15 to 40. Two-pip three-drops in both
  colours fit at none without sources that make both colours. Three colours with single-pip three-drops fit at none
  [counted: mana section 5.4].
- So LN2031's turn to a second colour is cheap at single pips and dear at double ones, and a third colour needs sources
  of two colours (Q-mana-8) [inferred: mana section 5.4].

**7. No game read leans rewards to the deck's colours by a weight that never reaches zero, and the engine draws offers
at even odds.**
- The single-player roguelikes lock offers to a class, clan or faction; Dungeon Run alone leans by what the deck took
  ("slightly more likely"), and Shandalar and Forge's Adventure lean by place [read: growth R22, R23, R8, R1, R2, R9,
  R13].
- LN2031's "never to nothing" has no exact match among the games read [inferred: growth section 10].
- `rollOffer` draws a card at even odds within a rarity and reads no deck and no colour, so a stated weight is a small
  core change [read: engine R10; inferred: engine section 1, finding 7].

**8. Every game whose deck holds its sources sets a floor under the deck and gives the basic source free, and a spell
taken brings sources with it.**
- Magic's Limited asks 40 cards and lets a player add basic lands freely; Forge's Adventure asks 40 and fills a short
  deck; Eternal asks a third of a deck to be power; Shandalar asks 25 to 40 by difficulty and alone sells basic lands,
  20 gold each at par [read: growth R9, R13, R15, R8, R10].
- Rosewater: a floor of forty cards and nothing else "allowed complete degeneracy"; four copies give "some consistency"
  without a card "always drawn every game" [read: growth R16].
- In a Limited deck a spell past the 23rd brings about three quarters of a source with it, or cuts a spell [inferred:
  growth section 3.2]. The starters of these games are weak by design, and their makers say so [read: growth R9, R2,
  R18].

**9. The deep's science is wonder and living light; its games sell dread and mostly do not fight.**
- On 240 MBARI dives, 76% of 350,536 animals seen could make light, evenly over depth; the light is mostly blue, from
  violet to yellow-green, and rarely red [read: deep R11, R5].
- Of 19 deep-sea games, 5 fight as a core verb, 3 evade and 5 fight nothing; 12 carry a horror tag and 4 a calm one
  [counted: deep section 5; counted: deep section 1, the store tags; read: deep R93]. Subnautica's makers chose no
  lethal guns [read: deep R54].
- The deep runs on four energies: sunlight at the top, marine snow below it, chemistry at vents and seeps, and the odd
  whale fall [read: deep R1, R6, R7, R22]. With living light's hues, they are a palette the deep owns, for colours of
  Pelagic's own (Q-deep-6) [judged: deep section 1]. A whale fall drawn as a source of power meets Nauctis's dead whale
  demigods, whose carcasses leave divinity where they lie, so only the real fall, food for the floor, is free (owned-38)
  [read: owned R4; judged: owned section 5].

**10. The deep's blue is the yard's blue; a look of Pelagic's own comes from the floor, the craft and the print.**
- 28 of the 58 references lead cyan, azure or blue. Subnautica sits 0.20 from beast's look, nearer than delve's voxel
  look sits to beast's (0.29), the look the owner called too like the others [counted: look section 6; read:
  yard/runs/pelagic/late-notes.md, LN2018].
- The barred look, in the deep, is a black ground: the deep games average 56% near-black, and Iron Lung's screenshots
  52% to 100% [counted: look section 7].
- Five directions sit 0.50 to 0.68 from the nearest yard look, none led by orange or near-black; C (cyan smoke) is the
  nearest to the yard, and B (sulphur yellow) carries the most orange [counted: look section 8].

**11. The yard has spent the sea once and the word "deep" three times, and creatures that stay must not read as cards
that fire by themselves.**
- Mothlight crosses three coasts by night among jellies, rays and crabs; Only Skating's Deep End, Everybody Back In's
  Deep Cells and Her Mark's Deep Shift use the word, and Her Mark's Act 2 also holds a Diver [read: binds R10, R12, R9,
  R7].
- Last Train's cars and the King Below's course fire by themselves; Magic's creatures attack only when declared and
  block when the defender picks them [read: binds R11, R6, R13].
- The King Below has spent a descent toward a great creature at the bottom, lit by glowing moss [read: deep section 1;
  read: docs/yard/delve/story/draft-4.md, sections 5.6 and 10].

## 2. The fight

### 2.1 Magic as a player knows it

Caption: the rules a Magic player knows on sight, as magic's D3r writes them in plain words, LN2028's list first; each
rule's source, its date, what changed and the makers' reason are in that table [read: magic section 3].

- One deck holds the mana sources and the spells, and each player draws from it.
- One source a turn may be put into play, in the player's own main phase, at no cost and with no answer.
- Mana has five colours; a cost asks for mana of its colours and an amount of any mana.
- The deck has a curve: cheap cards for early turns and fewer dear ones.
- Tapping turns a permanent sideways to show it is used; all untap at the start of their controller's turn.
- Mana empties at the end of each step and phase.
- Creatures stay; a creature attacks, or taps for an ability, only once its controller has held it since the turn
  began.
- A turn has five phases: beginning (untap, upkeep, draw), main, combat, a second main, and the end.
- The attacker chooses attackers among untapped creatures, and attacking taps them.
- The defender chooses blockers; each blocks one attacker, and several may block the same attacker.
- Attackers and blockers deal damage to each other at once; an unblocked attacker damages the player.
- Damage stays on a creature until the turn ends; damage equal to its toughness destroys it.
- Instants may be cast whenever a player has priority; other spells only in the player's own main phase.
- Spells and abilities wait on the stack; the last added resolves first; priority passes after every action.
- Each player starts at 20 life and loses at 0, or on drawing from an empty library.
- The mulligan, the graveyard, the card types, a hand of seven at the turn's end, and flying and reach as who may block
  whom.

- **What the first page teaches.** Wizards' How to Play page teaches what shows on the table; the stack, priority,
  several blockers on one attacker, the hand's limit and the empty library live in the Comprehensive Rules [read:
  magic R2, R1]. The rules a player meets first are the ones that show on the table [inferred: magic section 1].
- **Why the rules are as they are.** Every big change read was made to fit a player's first instinct or to cut a rule
  that rarely came up: the stack in 1999, Magic 2010's combat damage and mana burn, damage assignment order in 2024
  [read: magic R4, R5, R3, R6]. Garfield costed cards on "the probability that the more difficult the card was to cast,
  the longer it would probably take to cast"; Rosewater calls mana screw "a necessary bi-product of the backbone of the
  game"; the mulligan changed four times to give fewer "non-games" [read: magic R10, R8, R11, R7].
- **The founder's screens.** `parity.json` holds Arena's screens, 24 rows: first launch and the tutorial; the Color
  Challenge and practice; home; the play blade; events; profile; the deck list; the collection; the deck builder; the
  mulligan; the play screen in seven rows (battlefield, hand and zones; the phase ladder and stops; the pass button and
  Full Control; the stack and targeting; attack and block; paying mana; the timer); the game's end; the draft pick;
  Limited deck building; the store; mastery; options; direct challenge [read: magic section 4; counted: parity.json, 24
  rows]. It loads with the harness's reader beside the reference's 15 rows; T2 marks each row ours, changed or absent
  (DESIGN 6.6) [counted: `parityTables('pelagic')`, `[ 15, 24 ]`].
- **What Arena keeps and hides.** Arena keeps every rule and skips "priority passes in the least used cases"; a stop
  comes back by Full Control, a stop on a step, or a stop Arena adds for a card [read: magic R30, R25, R26, R38]. In
  best-of-one it draws two hands and leans to the one whose lands are nearest the deck's average [read: magic R22, R39].
  Best-of-one matches averaged "roughly 6 minutes" in 2019 [read: magic R39].
- **Arena's look is Arena's.** Its phase ladder of icons, its pass button, its rope, its arrows and its board are
  interface and look rows magic-1 to magic-15; a stop, a pass and an arrow as ideas are any game's [read: magic section
  7; counted: belongs/magic.json, 15 rows].

### 2.2 The games that kept Magic's fight alone

Caption: what each single-player game that plays like Magic, or keeps its combat, kept of LN2028's list, from kin's D1
table; "count" is mana that grows by itself each turn, "other" a route of the game's own, and "narrowed" an answer
kept in a smaller form [read: kin section 3; counted: kin section 3, D1's 15 rows].

| Game | Sources in the deck | Blocks the defender chooses | Answers in the foe's turn |
|---|---|---|---|
| Shandalar (1997) | yes | yes | kept, with break-points |
| Duels of the Planeswalkers (2009 to 2014) | yes | yes | kept, with a pausable timer |
| Magic Duels (2015) | yes | yes | kept |
| Arena, solo play | yes | yes | kept, with stops set card by card |
| Forge and its Adventure mode | yes | yes | kept, with auto-pass |
| Eternal's Forge and Gauntlet | yes, power cards | yes | kept, as fast spells |
| Legends of Runeterra's Path of Champions | no, a count | yes | narrowed, by spell speeds |
| Hearthstone's Dungeon Run | no, a count | no: the attacker picks; Taunt guards | narrowed, to Secrets |
| The Elder Scrolls: Legends | no, a count | no: the attacker picks, in two lanes | narrowed, to Prophecy |
| Shadowverse | no, a count | no: the attacker picks; Ward guards | not read |
| Gwent: Rogue Mage | no, an energy | none: points decide | not read |
| Mythgard | other: a card burned for a gem | no: lanes | not read |
| Faeria | other: wells and tiles | no: a hex board | not read |
| Inscryption | other: blood by sacrifice | no: the lane opposite | not read |
| Astralight: Pilgrim's Duel (coming soon) | not read | not read | not read |

- **The pattern.** The five games that run Magic's rules keep all of LN2028's list; Eternal, made with Magic
  professionals, keeps all of it but sends attacks only at the player [read: kin R30, R35]. Every game that dropped
  sources from the deck and whose answers were read also narrowed or cut them [inferred: kin section 3].
- **The reasons read.** Speed of play is the reason given for every cut read: Dodds on reactions, Riot on alternating
  attack, Arena's and Forge's makers on stops and passes [read: kin R11, R14, R18, R29]. Accessibility is the reason
  for Duels' cut of deck building, which Magic Duels restored [read: kin R5, R9]. kin found no maker's reason for
  dropping lands; mana read three: Hearthstone's crystal a turn "kept the speed up", Runeterra's makers named in-game
  randomness "too high", and Gwent pays its costs in deck building as "an auction" [read: mana R21, R22, R23].
- **How a block is made plain.** Runeterra moves attackers onto a battlefield where blockers meet them, and marks each
  half with a sword or a shield; Hearthstone draws a guard on the guarding piece and refuses an attack past it;
  Inscryption's lane is the block [read: kin R23, R25, R20; read: docs/yard/delve/research/deckbuilders.md R6].
- **How a response is made plain.** Five ways are read: break-points the player sets, a pausable timer after every
  action, stops set by card, auto-pass with yields and interrupts, and a stack shown when a spell is cast; Hearthstone's
  Secret is an answer with no wait, set in one's own turn [read: kin R1, R5, R11, R14, R27, R21]. How any of them draws a
  block on a phone's width was not read [inferred: kin section 4].
- **Life between fights is a resource in every run read.** Shandalar from 10, Forge's Adventure 15 to 7 by difficulty,
  Dungeon Run 15 plus 5 a boss, Path of Champions carried and healed at nodes [read: kin R4, R15, R19, R24].
- **The computer is made to play a Magic fight credibly, and is judged so, not measured.** Duels' AI looks about three
  moves ahead, its makers' aim being that it be "excellent 99% of the time"; Shandalar's computer "does make a pretty
  credible opponent most of the time" and "will do something flat-out stupid every once in a while" [read: kin R5,
  R3]. Neither is a measure of its play against people, and foe reads the same games' computers as weaker than a
  person (section 10.2) [inferred: kin R3, R5; read: foe section 3].
- **LN2024's second half.** This table and kin's sections 3 and 4 are its answer: what each game kept of sources,
  colours, creatures that stay, attackers and blockers and instant speed, what it dropped, and how its screen makes a
  block and a response plain [read: yard/runs/pelagic/late-notes.md, LN2024; read: kin section 3].

### 2.3 The foe both ways, and which the evidence favours

- **The fifteen games.** Five show the foe's next act or fix it by rule (Slay the Spire, Into the Breach, Monster
  Train, Wildfrost, Cobalt Core); two are mixed (Inscryption's queued cards, Hearthstone's Mercenaries); eight give the
  foe a deck and show none of its next plays, two of them with a standing power (Dream Quest, Shandalar, Forge, Dungeon
  Run, Path of Champions, Eternal, Gwent's Rogue Mage, Arena's bot) [counted: foe section 2, fifteen rows].
- **What a deck foe must decide.** Which creatures attack, which cards to play from its hand, and which of its creatures
  block which attacker, without seeing the other side's hand; research play samples the hidden cards [read: foe R36].
  Forge's computer is heuristic and "pretty bad" with most combo decks; Arena's bot "makes poor decisions" [read: foe
  R22, R34].
- **A deck foe's bad draws are fixed out of sight.** Forge's cheat shuffle puts seven lands at fixed places in the
  first sixteen cards and is off by default; Arena's bot runs 28 to 30 basics of one colour; Dungeon Run's mana is a
  count [read: foe R20, R34, R23].
- **Difficulty.** In the deck games it rises through the foe's life, deck or rule, not through better play; Forge's
  hardest profile is the exception, and the player picks it [inferred: foe section 4].

Caption: foe's D2f, a row a claim, with the way it points and how strong its evidence is; the evidence and its
population are in that table [read: foe section 5; judged: the column "How strong", the foe reader's].

| Claim | Favours | How strong |
|---|---|---|
| The player can see the threat and plan blocks | intents | strong: three makers, stated reasons |
| Making intents legible costs iterations | neither: a cost of intents | medium: one game's account |
| Seeing the foe's act has a price | intents | medium |
| A deck foe can be learned | a deck | weak: reviews |
| A foe's bad draws add luck the player did not cause | intents | medium |
| Fairness can be fixed for a deck foe | a deck | medium: each fix is hidden or off |
| Variety per foe is cheap with a deck plus one rule | a deck | strong for count |
| A deck foe is a character | a deck | medium: one team |
| Cost to build and tune | intents | strong |
| The yard already ships intents | intents | strong, for cost |
| A shown next act can sit beside creatures that stay | intents, or mixed | medium: four games, none with a shuffled foe deck |
| Magic's blocks are the defender's choice after attacks are declared | a deck, or mixed | medium |
| A Magic player knows the foe on sight | a deck | strong for LN2003 |
| Players judge a computer opponent as a player | intents | medium |
| A roguelike run can carry deck foes | a deck | medium |

- **Which evidence favours which.** Intents hold readability, tuning cost and what the yard already ships. A deck holds
  LN2003: every game read that plays Magic gives its foe a deck, a deck plus one rule makes many foes cheaply, and a
  Magic fight needs a foe that blocks and may answer, which a foe that only announces its own turn never does. The
  fairness evidence cuts both ways [inferred: foe section 5].
- **What T5's probe must show (LN2029).** For each kind built to the same budget: wins and health lost with their
  spread, the share of fights decided by the foe's own source draws, whether the player's plan for the foe's turn
  covered its damage, how often the foe blocks or answers and whether that reads as Magic, and the sim's cost a fight
  [judged: foe section 5].
- **What each kind asks of the pilot.** Intents need no model of the foe beyond its pattern; a deck needs a foe player
  that attacks, blocks and answers with hidden cards; a mixed foe fixes its next play a turn early and needs a policy
  only for its blocks and answers [inferred: foe section 6].

### 2.4 A pool's share of its mechanics, and the cards that join its lines

- **The reference's share.** In Slay the Spire a character's core mechanic is acted on by 6.7% to 40.0% of its 75
  cards, strict, counted and checked once; kin counts nothing again [read:
  docs/yard/research/reference-mechanic-share.md, sections 2 and 8].
- **A Magic set's share (LN2013).** In both sets read, every mechanic but prepare has more cards that start it than
  cards that read it, and among commons from 1.4 to 14 times as many [counted: magic section 5, over Scryfall's cards of
  each set, 2026-12-19].

Caption: magic's D3s, the cards that make a mechanic and the cards that read it, commons in brackets, over Lorwyn
Eclipsed (268 cards, 81 commons) and Secrets of Strixhaven (266 cards, 86 commons); the search and the rule for each
row are in that table [counted: magic section 5, Scryfall's API, 2026-12-19].

| Set | Mechanic | Cards that make it | Cards that read it |
|---|---|---|---|
| Lorwyn Eclipsed | -1/-1 counters, and blight | 47 (14) | 21 (3) |
| Lorwyn Eclipsed | Vivid | 61 (14) | 14 (1) |
| Lorwyn Eclipsed | Convoke | every creature | 15 (5) |
| Secrets of Strixhaven | Repartee | 64 (27) | 12 (3) |
| Secrets of Strixhaven | Opus | 136 (43) | 10 (4) |
| Secrets of Strixhaven | Infusion (life gained this turn) | 45 (16) | 12 (4) |
| Secrets of Strixhaven | A card leaving the graveyard | 38 (9) | 6 (2) |
| Secrets of Strixhaven | Converge | 19 (9) fix colours | 9 (1) |
| Secrets of Strixhaven | Increment | every spell | 9 (2) |
| Secrets of Strixhaven | Prepare | 2 (1) besides its carriers | 36 carry it |

- **How a set joins its lines (LN2014).** Lorwyn Eclipsed puts one hybrid common in each of its ten pairs, prints 10
  hybrid uncommons and 16 changelings that count as every creature type, and gives each pair one or two two-colour
  uncommons; its makers wanted typal "felt, but not in every archetype" and hybrid as "the mana-smoothing aspect of
  Limited play" [counted: magic section 6; read: magic R46]. Secrets of Strixhaven keeps five pairs, 19 cards that fix
  colours, 9 that reward three, and seven two-colour uncommons a college; its makers asked that the joins "have
  individual cards that help bring the deck together" [counted: magic section 6; read: magic R50].
- **What the pool stage takes.** A pool that many cards read keeps makers among its commons, and joins its lines with a
  few cards made for it: hybrids, fixers, a card of every type (LN2013, LN2014) [inferred: magic sections 5 and 6].

## 3. The deck's mana

### 3.1 The mathematics, its formulas and tables, and the button's line

- **The published writing (LN2007).** Karsten's coloured-source tables come in three versions (2017, 2018, 2022),
  each with its deck sizes, its mulligan and what it counts as a source; his 2022 land-count fit gives a 60-card deck's
  sources from its mean mana value and its cheap draw [read: mana R1, R2, R3, R4]. Wizards' guidance gives counts, not
  probabilities: "Seventeen lands is the industry standard" for forty cards, and "a touch over 40%" of a deck [read:
  mana R6, R7]. The figures players quote are directions; mana reads each with its reason [read: mana section 2.6].
- **The designers on screw and flood.** Rosewater lists five upsides of mana screw; Karsten says the rate "shouldn't be
  0%, as in Hearthstone"; Duke says the variance "enriches Magic"; Garfield "wanted no land" in his next game [read:
  mana R8, R4, R7, R9].
- **The reasoning.** The sources seen by a turn are a handful drawn without putting back, so the counts are
  hypergeometric; drawing without putting back shrinks the spread by (N − n)/(N − 1), which is why the deck's size
  matters [inferred: mana section 3.1]. Karsten's question is, among games that have drawn enough sources by turn M, the
  share in which P or more are of the spell's colour; the sources needed are the fewest that reach 90% plus a point a
  mana [read: mana R1, R2].

The formulas, as mana writes them; h is the opening hand, d the cards drawn a turn, N the deck, K the sources of a
colour, L all sources, m the spells' mean mana value [read: mana sections 3.1, 3.2 and 3.4].

```
P(X = k)        = C(K, k) C(N - K, n - k) / C(N, n)          exactly k of the K sources among n cards of N
seen(M)         = h + d (M - 1) on the play;  h + d M on the draw
consistency(K)  = P(c >= P and c + o >= M) / P(c + o >= M)  over the cards seen by turn M
needed          = the least K with consistency(K) >= 0.90 + 0.01 (M - 1)
sources(N, m, d) = N/60 x (19.59 + 1.90 m) - 0.28 d          d: cheap card-draw or ramp spells
```

Caption: an excerpt of the D5s table, on the play, with a hand of 7, one draw a turn and the London mulligan as
Karsten models it: the sources of one colour a spell needs on curve, at six deck sizes; "2C" is two mana of any colour
and one of the colour; the whole table, on the play and on the draw for every size from 15 to 40, is mana's section 4
[counted: `mana/table.py md` over `mana/tables.json`, columns taken by the integrator; test_research.py checks them].

| Cost | Turn | 15 | 20 | 25 | 30 | 35 | 40 |
|---|---|---|---|---|---|---|---|
| sources in the deck, at a mean cost of 3 |  | 6 | 8 | 11 | 13 | 15 | 17 |
| C | 1 | 3 | 5 | 6 | 7 | 8 | 9 |
| 1C | 2 | 3 | 4 | 6 | 7 | 8 | 9 |
| CC | 2 | 5 | 7 | 9 | 11 | 12 | 14 |
| 2C | 3 | 3 | 4 | 5 | 6 | 7 | 8 |
| 1CC | 3 | 4 | 6 | 8 | 9 | 11 | 12 |
| 3C | 4 | 2 | 3 | 4 | 5 | 6 | 7 |
| 2CC | 4 | 4 | 5 | 7 | 8 | 10 | 11 |
| 4C | 5 | 2 | 3 | 4 | 5 | 5 | 6 |

- **What changes with the deck's size.** A single-pip two-drop asks 3 of 6 sources at 15 cards and 9 of 17 at 40;
  rounding the count makes a sawtooth between neighbouring sizes; a 15-card deck draws its last card on turn 9 on the
  play [counted: mana section 5.1; inferred: mana section 5.1].
- **With cheap draw and sources that are not basic.** Karsten's fit takes 0.28 of a source off for each cheap
  card-draw or ramp spell; his coloured-source article counts a dual source fully for both colours, a fragile mana
  creature as half and a mana artifact as three quarters, and calls these estimates [read: mana R1, R3].
- **The button's line.** `table.py answer` turns a deck's spells into "N sources: a of one colour, b of another, for a
  curve of c": it sets the count from the fit, gives each colour the need of its hardest spell, and splits the rest by
  pips [read: mana section 7.1]. On a 15-card two-colour deck it prints "6 sources: 3 of one colour, 3 of another, for a
  curve of 2.6", both colours meeting the aim; on a 25-card deck "11 sources: 6 of one colour, 5 of another, for a
  curve of 3.4"; on a 39-card deck with a two-pip three-drop in each colour "16 sources: 8 of one colour, 8 of another,
  for a curve of 2.9", whose two-pip spells meet the aim in 70.2% of games against 92% [counted: mana section 7.2].
- **What the line leaves out.** Whether the counts meet the aim; the aim and whose it is; which spell sets each count;
  the hand, draws, play and mulligan assumed; how non-basic sources and cheap draw were counted; that the fit misses by
  2.75 lands on average at 60 cards; that "curve" is the mean mana value; and what changed when the player overrules
  it [inferred: mana section 7.3].

### 3.2 The tools that already answer it

- **Adding basics for the player.** Arena's Suggest Lands adds basics by the deck's colours to 24 or 17, is on by
  default and switches itself off when the player edits lands; Magic Online's Add Basic Lands suggests basics to the
  minimum deck from the deck's mana symbols and asks the player to "double-check"; Forge's dialog splits basics by the
  share of coloured symbols and shows each share [read: mana R14, R26, R15, R17]. None shows a reason or a probability
  [inferred: mana section 6].
- **Smoothing the hand instead.** Arena's best-of-one draws two hands and leans to the one nearer the deck's average
  mix, "to reduce the variance inherent to the game"; Eternal's first hand always holds a power card and a non-power
  card [read: mana R11, R24, R18].
- **What the button adds.** LN2030 asks for what none of these gives: the answer said in one line, and the player's
  overrule [read: yard/runs/pelagic/late-notes.md, LN2030; inferred: mana section 6].

### 3.3 A growing deck with its sources in it (LN76)

- **Floors and free basics.** Every game read whose deck holds its sources sets a floor and fills a short deck itself:
  Shandalar with random basics, Forge's Adventure with Wastes, Eternal's Forge with 15 power [read: growth R9, R13,
  R8]. Five games give their basic source for nothing, and none read asks coin to take one out [inferred: growth
  section 9].
- **What a card taken must beat.** The deckbuilders keep a better basic source always on sale beside the starter's
  (Silver and Gold, the Mystic, the Explorer, Fire Gems), so a reward's bar is a spell's [read: growth R17, R18, R20,
  R21; inferred: growth section 8.2].
- **A thin deck.** A thin deck keeps its share of sources and draws each spell more often; Forge's guide gives 2.5% a
  card in 40 against 1.6% in 60 [read: growth R13; inferred: growth section 3.2]. Shandalar alone ties copies to deck
  size: one copy under 20 cards, two under 40, three under 60, four from 60 [read: growth R9].
- **Weak starters, said so.** Shandalar's starting deck "might not work well together"; Dungeon Run's is "a little
  under powered"; Ascension's rules advise banishing the starter [read: growth R9, R2, R18].

Caption: growth's table of basic sources pulled in (LN2005), what each game asks for one [read: growth section 9].

| Game | The basic source | How it is added or removed | What it costs |
|---|---|---|---|
| Magic: Limited | the five basic lands | any number, while building and between games | nothing |
| Eternal | the five sigils | any number in any deck; in its Forge the game adds 15 power | nothing |
| Forge's Adventure mode | the basic lands | from the deck builder's control; a short deck is filled | no price named |
| Shandalar | the five basic lands | bought and sold in towns; a short deck padded for the duel | 20 gold at par |
| Dominion | Copper | bought from the Supply; trashed by Chapel and others | nothing but the buy |
| Inscryption | Squirrel | a side deck of ten, drawn by choice | nothing |

### 3.4 Rewards that lean to the deck's colours

- **Locks, not leans.** Slay the Spire offers only the character's cards unless a shop's shard opens every colour;
  Monster Train's drafts hold its two clans; Eternal's Forge locks to two factions from the sixth pick [read: growth
  R22, R23, R8].
- **A lean by what the deck took.** Dungeon Run offers three bundles of three from twelve themed buckets of the class,
  and a bucket taken comes "slightly more likely" after; Kosak: "a lot of stuff going on behind the scenes to kind of
  help you build the deck" [read: growth R1, R2]. Forge's reward data can filter to the player's colours, and none of
  its 465 enemies' rewards uses it [counted: growth section 4.2].
- **A lean by place.** Shandalar's towns sell "almost exclusively" the colour of the land around them, and Forge's shops
  sell by biome; a player turns to a second colour by walking to it [read: growth R9, R13].
- **What LN2031 asks that none gives.** A stated weight toward the deck's colours that never reaches zero; the engine
  draws at even odds today, so the weight is a small core change kept to the seed's rolls (K10) [inferred: growth
  section 10; read: engine section 3, K10].

## 4. Story matter

### 4.1 The deep as it is

Caption: deep's D7z, the zones as its sources bound them; where two sources differ, both are given, and pressure is
worked from NOAA's rate of one atmosphere every 10 m [read: deep section 2; inferred: the pressures, deep section 2].

| Zone | Depth | Light | Pressure | Life a player would know |
|---|---|---|---|---|
| Sunlit (epipelagic) | 0 to about 200 m | enough for plants | 1 to about 21 atmospheres | phytoplankton, tuna, marine mammals, sea turtles |
| Twilight (mesopelagic) | 200 to 1,000 m | fading fast; none for plants | about 21 to 101 | shrimp, swordfish, hatchetfish; lanternfish by day; 80% of its animals make light |
| Midnight (bathypelagic) | 1,000 to about 4,000 m | none from the sun | about 101 to 401 | anglerfish, giant squid; sperm whales dive to hunt them |
| Abyssal | 3,000 to 6,500 m (WHOI), 4,000 to 6,000 m (NOAA's Ocean Service) | none | about 301 to 651 | sea cucumbers on the plains, eating marine snow; scavengers |
| Hadal, in trenches | 6,000 to 11,000 m | none | to about 1,100 at 10,935 m | snailfish to 8,336 m; below about 8,200 to 8,400 m no fish |
| Vents, on the floor | the floor's depth | none | the depth's | giant tube worms; the scaly-foot snail |

- **Darker, colder, emptier, stranger.** Below about 200 m the water averages 4 °C; food grows scarce with depth, so
  animals grow fewer, and MBARI's counts fall to their lowest at 3,650 m; some deep animals grow larger than their
  shallow kin [read: deep R4, R11, R24].
- **The bounds are conventions.** Three sources draw the abyss three ways, so a game that names its acts by the zones
  may draw its own lines [inferred: deep section 2].
- **Living light.** Animals use their light to lure prey, to hide their silhouette from below, to startle, and as a
  "burglar alarm" that lights a predator for a bigger one; only a few dragonfishes make red light [read: deep R12, R13,
  R14, R15].
- **The way down.** HMS Challenger sounded the oceans from 1872 to 1876; Beebe and Barton reached 923 m in a steel ball
  in 1934; Trieste reached the Challenger Deep's floor in 1960; Alvin found vents full of life in 1977; the giant squid
  was first photographed alive in 2004 [read: deep R37, R39, R40, R42, R26]. The 2023 loss of a tourist submersible is
  recorded as fact, and the research proposes no use of it [read: deep R51; read: the architect's contract, rule 8].
- **Monsters stand on animals.** The kraken legend may come from sightings of giant squid, and sea serpents from whales
  tangled in gear and from oarfish [read: deep R83, R85].

### 4.2 The deep as games and fiction tell it

- **The works.** deep's D7w reads 32 works of the deep: games, films, books and the public-domain sea of Verne,
  Melville and Lovecraft [counted: deep section 5]. The public-domain deep is rich, and its Lovecraftian part is spent:
  5 of 19 deep games carry a "Lovecraftian" tag, "Call of Cthulhu" has been a role-playing game's title since 1981, and a
  Lovecraftian deep-sea deckbuilder exists [counted: deep section 1; read: deep R81, R95].
- **Plain phrases are titles.** The Abyss, Under The Waves, Sunless Sea, Song of the Deep, Under Pressure, SILT,
  Narcosis, Sphere, Underwater and The Meg are each a work's title; "The Abyss" is also a whole Magic card title [read:
  deep section 1; counted: owned section 4].
- **Fighting through.** The deep's fights are a craft against creatures (Barotrauma, Sunless Sea, Diluvion, Fathom
  Reach), a diver against the deep, or evasion instead of a fight (Subnautica, SOMA, DREDGE), and evasion is the
  commonest stance; Pelagic's theme asks for the other one [read: deep section 8; inferred: deep section 8].
- **Depth as the run's shape.** The games give depth four jobs: zones as acts, pressure as a rising cost, light as a
  resource that runs down, and air as a clock [read: deep section 8].

Caption: deep's D7e, what a player of deep-sea games expects, with how many of the store descriptions name it [read:
deep section 7; counted: deep section 7, over 18 store descriptions and 19 games' tags, 2026-12-19].

| What a player expects | How many |
|---|---|
| The descent: going down, zone by zone, is the progress | 16 of 18 |
| The unknown below | 16 of 18 |
| A creature far bigger than the player | 16 of 18 name a monster or creature |
| The craft and its upgrades | upgrades 13 of 18, a craft 10 |
| Failing light and the dark | 11 of 18 |
| Fear and the mind giving way | 8 of 18 |
| A base to come back to | 6 of 18 |
| Air running out | 5 of 18 |
| Sonar and scans | 5 of 18 |
| Pressure and the crush depth | 3 of 18 |
| Horror more than calm | horror 12 of 19, calm 4 of 19 |
| A card game | 0 of 19 |

- **What a card fight can carry of it.** Going down, the unknown below and a creature bigger than the player fit a run
  of fights: acts by depth, foes not seen before, a boss far larger than the rest. Where light, air and pressure live
  (the fight's rules, the run, or the look) is T3's question, since the fight stays Magic's (Q-deep-8) [inferred: deep
  section 7].

### 4.3 Frames

Caption: deep's three story-frame seeds, each holding LN2002 and LN2003 and naming no person, place or vessel; none is
final, and T2 may write others [judged: deep section 10].

- **F-deep-1.** The player is the crew of a small deep-diving craft sent to sound a bottom nobody has seen. The deep
  fights back because the craft's light and noise are a lure in a sea where every light is a hunter's. The deck is the
  expedition's stores and orders, its mana power drawn zone by zone, and the creatures that stay the craft's small
  machines and the animals drawn into its light. Wonder sits in what the light shows; dread in what it calls.
- **F-deep-2.** The player is a colony of the deep, many members acting as one, swept up by a storm and fighting back
  down to the depth it was made for. The deck is the colony's members, its mana the deep's own energy, a kind for each
  zone (light at the top, falling snow, the chemistry of the vents), and the creatures that stay members budded into
  the fight. Wonder sits in the living light; dread in the dark between the zones.
- **F-deep-3.** A great body has sunk from the surface, and every hunter of every zone races down to it. The player is
  one of them; the deck is the hunter's means, its mana what each zone gives, and the creatures that stay the followers
  it gathers. Wonder sits in the floor's oasis; dread in the race.
- **What the frames must clear.** The King Below's descent toward a great creature lit by glowing moss, Nauctis's
  tiers and whale gods, Nauctis's dead whale demigods whose carcasses leave pockets of divinity across the floor,
  Fathom Reach's chambers down to a core, and Mothlight's night water (section 8) [inferred: deep section 9; read:
  owned section 6]. F-deep-3's great body sunk to the floor is the nearest to Nauctis: it stays the real sea's whale
  fall, food for the floor, with no god in it and no power left where it lies (owned-38) [read: owned R4; judged:
  deep section 10].

### 4.4 Every proper name or coined word the research uses for the game

Caption: every name or coined word a reader or the join uses for the game, checked by `python3
yard/tools/research/belongs.py check --dir docs/yard/pelagic/research docs/yard/pelagic/research/research.md --section
"4.4"` and by `titles.py check` on each name; none is final, and the research proposes no proper name (the architect's
D4) [judged: the readers' words, listed by the integrator].

- **The title:** Pelagic.
- **The frames (4.3):** F-deep-1 to F-deep-3, untitled.
- **The reference families:** the glow; the midnight; the floor; the vessel; the plates; the deep games; the table.
- **The look directions:** lime mat; sulphur and lamp yellow; cyan smoke; emerald brine; an engraved deep with one lime
  glow.
- **The sea's own words, nature's and free:** the sunlit zone; the twilight zone; the midnight zone; the abyssal zone;
  the hadal zone; marine snow; living light; vents; seeps; whale fall; trenches.
- **The plain rule words, any card game's (LN2026):** source; spell; creature that stays; attacker; blocker; answer;
  curve; basic source; the button.
- **Kept off this list:** the deep's phrases that are works' titles (section 4.2), Magic's keyword words (section 5),
  and every name of Magic's undersea plane (owned-26 to owned-36, owned-38).
- **The owner's own words,** never match strings: the lines of `belongs/own.txt`.

The names check finds no hit in this section, and none of its names is a title on `titles/` [counted: `belongs.py check
--section "4.4"` and `titles.py check` over the names above, exit 0 each, at the join, 2026-12-19]. A Magic card's name
planted in the reference families' line fails the titles check (`test_research.py`) [counted: the test, below].

The names the research proposes, searched against existing works in five sources by `yard/tools/research/names.py` and
judged in `names/searched.json`: the owner's title, which stands, and from the story stage on every name the story proposes, searched the same way
[counted: `python3 yard/tools/research/names.py lint --dir docs/yard/pelagic/research --research`, exit 0, 2026-12-19].

Caption: each name the research or the story proposes, searched on 2026-12-19 in five sources through each one's API (English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam), one request at a time; "What exists" lists the works whose title holds the name [counted: `python3 yard/tools/research/names.py search`, 95 names; judged: the column "Taken as"].

| Name | What exists | Taken as |
|---|---|---|
| Pelagic | Pelagic zone; Pelagic fish; Pelagic sediment; Pelagic thresher; Pelagic cormorant; Pelagic cod; pelagic zone (any water that is neither close to the bottom nor near the shore); Pelagic Records (German record label); and 67 more | as proposed |
| Maren | Maren Morris; Maren Lundby; Maren Ade; Maren Mjelde; Maren Seidler; Girl (Maren Morris album); The Middle (Zedd, Maren Morris and Grey song); Maren Grøthe; and 86 more | as proposed, for the octopus: a common given name; people, places and works carry it, and it is no one work's |
| Bosun | Bosun (dinghy); Bosun's chair; Bosun Ayeni; Bosun Lawal; Bosun Tijani; Ektu Sore Bosun; Bosun (operatic character in the opera Billy Budd by Benjamin Britten); Bosun (type of sailing dinghy); and 21 more; MusicBrainz did not answer (HTTP 503) | as proposed, for the grouper: the sailors' word for a boatswain, used as a nickname |
| Whisk | Whisk; Fly-whisk; Whisk Broom II; Whisk broom scanner; Sauna whisk; Molinillo (whisk); Whisk (ballroom dance); whisk (kitchen utensil used for mixing and/or whipping ingredients); and 48 more | as proposed, for the goatfish: a plain word, said for the whiskers under his chin; a small game on Steam has it as its title, and here it is a fish's nickname and no title |
| Old Hollis | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed, for the sleeper shark: nothing of that name found |
| Carmine | Carmine Coppola; Carmine; Carmine Falcone; Carmine Appice; Carmine Abbagnale; Santa Maria del Carmine, Florence; Carmine Infantino; Carmine Gentile; and 105 more | as proposed, for the squid and for his fight's title: a colour and a common given name, said for the colour he flashes; characters of several works carry it, none a squid and none of the sea |
| Agnes | Agnes of Rome; Agnès Varda; Agnes Moorehead; Agnes Scott College; St. Agnes Church (New York City); Ágnes Szávay; Agnes de Mille; Sainte-Agnès, Jura; and 64 more; MusicBrainz did not answer (HTTP 503) | as proposed, for the vampire squid: a common given name, no one work's |
| Broadbill | USS Broadbill (AM-58); Black-and-yellow broadbill; Hose's broadbill; Whitehead's broadbill; African broadbill; Black-and-red broadbill; Rufous-sided broadbill; Green broadbill; and 21 more | as proposed, for the swordfish and for his fight's title: the fishermen's own name for a swordfish |
| Auntie Glim | nothing in the five | as proposed, for the anglerfish and for her fight's title: nothing of that name found |
| a squid of the pack | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: a plain description of a speaker with no name |
| the crab | Crab Nebula; The Crab and the Monkey; Crab Pulsar; Crab-eating fox; Attack of the Crab Monsters; The Crab with the Golden Claws; The Crab (sculpture); Crab-eating raccoon; and 97 more | as proposed: a plain description of a speaker with no name, the animal's common name |
| a firefly squid | Firefly squid; 彼岸帰航 ～ Riverside View -a firefly squid taste- (recording, Get The Rabbit Out!) | as proposed: a plain description of a speaker with no name, the animal's common name |
| a sea pig | nothing in the five | as proposed: a plain description of a speaker with no name, the animal's common name |
| The Blue | Blue Ridge Mountains; Toronto Blue Jays; Columbus Blue Jackets; The Blue Marble; Blue screen of death; Blue whale; Blue Angels; Blue Dog Coalition; and 51 more; MusicBrainz did not answer (HTTP 503) | as proposed, for Act 1: a plain word for the twilight water; a band and albums carry it, no game or place of a game |
| The Sparks | Los Angeles Sparks; The Sparks Brothers; Sparks (band); Born into Trouble as the Sparks Fly Upward; 2016 Los Angeles Sparks season; 2009 Los Angeles Sparks season; 2015 Los Angeles Sparks season; Sparks Street; and 54 more | as proposed, for Act 2: a plain word for the living lights of the depth; a band is called Sparks and a 2014 novel has the title, neither a game nor of the sea |
| The Lights | All of the Lights; Phoenix Lights; With the Lights Out; Friends (Francis and the Lights song); Hit the Lights; The Night the Lights Went Out in Georgia; Turn On the Lights (song); Francis and the Lights; and 88 more | not taken: weighed for Act 2 and left, many works have the title |
| The Midnight | Midnight Sons; The Midnight Club; The Midnight Express (professional wrestling); Midnight Sun (disambiguation); The Midnight Gospel; It Came Upon the Midnight Clear; In the Midnight Hour; The Midnight Special (TV program); and 120 more | renamed The Sparks: another game of this yard has a coast with Midnight in its name, and a band has the name |
| The Bottom | Kisses on the Bottom; Started from the Bottom; Voyage to the Bottom of the Sea; Voyage to the Bottom of the Sea (TV series); The Bottom; Race to the bottom; Bottom quark; Bottom feeder; and 102 more | as proposed, for Act 3: a plain word for the sea floor; a town, songs and albums carry it |
| The Whale Goes Down | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Red and White | Rose the Red and White Lily; Irish Red and White Setter; Cart with Red and White Ox; Red and white giant flying squirrel; Red and White (2021 video game developed by Rukashi); Red and White (video game developed by Forget Me Not Games); red and white; Red and White (painting by Edvard Munch); and 28 more; MusicBrainz did not answer (HTTP 503) | renamed Hundreds of Them: two video games have the title |
| Stragglers | Jason Boland & The Stragglers; It's All About the Stragglers; Stragglers--French Wounded in the Retreat of Chateau-Thierry (painting by Claggett Wilson); Stragglers Member (stratigraphic layer in WA, Australia); Stragglers Point; Stragglers and Deserters from the Royal Navy During the Seven Years' War (scientific article published on 12 October 2007); Stragglers and femoral lesions in broilers. A pathomorphologic study (scientific article published in December 1982); Stragglers and laggards; and 36 more | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 9 existing works of other kinds carry it (such as The Stragglers (E. J. Kahn, 1962)) |
| A Curtain of Threads | nothing in the five | as proposed: nothing of that title found |
| A Mouthful of Fangs | nothing in the five | as proposed: nothing of that title found |
| The Old Den | The Old Den | renamed Somebody Lived Here: a football ground has the name |
| Everything's Going Up | nothing in the five | as proposed: nothing of that title found |
| Where the Light Runs Out | nothing in the five | as proposed: nothing of that title found |
| The Last Ledge | nothing in the five | as proposed: nothing of that title found |
| Lights Below | Lights Below; Lights Below (Canadian musical group); The Lights below (Carl MacDougall, 1993); Lights Below, The (Carl MacDougall, 1994); Lights Below Special Header (MacDougall); The Lights Below (release group, Dusty Gorilla); Lights Below Sunrise (release group, Wasted Bullet); Lights Below (recording, Self Defense Family); and 9 more | renamed Lights All the Way Down: a band and a novel have the title |
| A Cloak in the Dark | nothing in the five | as proposed: nothing of that title found |
| A Little Lamp | Light a little lamp (Elsie Reif Ziegler, 1961); Mary Had a Little Lamp (Jack Lechner, 2008); A little lamp and other short stories from Telugu (Sītādēvi, Gōvindarāju, 1996); Mary Had a Little Lamp (recording, Buddy Guy); Mary Had a Little Lamp (recording, Stevie Ray Vaughan and Double Trouble); Many Had a Little Lamp (recording, [unknown]); Maijan karitsa - Mary Had a Little Lamp (recording, Ryhmä Tapiolan Yhteiskoulun oppilaita) | as proposed: nothing of that title found |
| Teeth That Don't Fit | nothing in the five | as proposed: nothing of that title found |
| Cold Squid | nothing in the five | as proposed: nothing of that title found |
| Where the Snow Piles | nothing in the five | as proposed: nothing of that title found |
| A Great Eye | Injustice of Legal System : a Great Eye Opener to the Educational System (Demetrius Schiermeier, 2021) | as proposed: nothing of that title found |
| The Canyon's Mouth | Concrete Settles In The Canyon's Mouth (release group, berzica) | as proposed: nothing of that title found |
| Out of the Canyon | Out of the Canyon (Jeffrey C. Tucker, 2016); Out of the canyon (Art Daily, 2009); Out of the Canyon (recording, Remedy for Ruin) | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 3 existing works of other kinds carry it (such as Out of the Canyon (Jeffrey C. Tucker, 2016)) |
| On the Plain | Sermon on the Plain; Fires on the Plain (1959 film); Fires on the Plain; Fires on the Plain (2014 film); On the Plain (painting by Erik Werenskiold); On the Plain Historicism of ZHANG Xue-cheng’s Historical Studies (scholarly article in Journal of Lanzhou University (Social Sciences), no. 2, 2005); Fires on the plain (Shōhei Ōoka, 1957); Fires on the Plain (Tuttle Classics) (Shohei Ooka, 2001); and 28 more | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 1 existing work of other kinds carries it (such as On the Plain (painting by Erik Werenskiold)) |
| The First Ones There | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Hagfish | Hagfish; Pacific hagfish; Hagfish (band); Inshore hagfish; White-headed hagfish; Broadgilled hagfish; Hagfish (album); Southern hagfish; and 54 more | as proposed: the animal's common name, for a piece that shows it |
| Shell and Legs | nothing in the five | as proposed: nothing of that title found |
| Frozen Squid | nothing in the five | as proposed: nothing of that title found |
| By the Chimney | By the Chimney With Care (Tony Burton, 2006); Hung by the Chimney (WinterLust 1) (Rayna Dylan, 2011); MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| The Garden | Garden of Eden; Over the Garden Wall; The Garden of Earthly Delights; Madison Square Garden; Agony in the Garden; Boston Garden; Garden city movement; Tuileries Garden; and 58 more; MusicBrainz did not answer (HTTP 503) | renamed Like the Reef: a 2016 video game has the title, with films and novels |
| Round the Whale | nothing in the five | as proposed: nothing of that title found |
| Somewhere Soft | Somewhere Soft (recording, Miniature Tigers); Somewhere Soft to Land (recording, Tone Damli Aaberge); Somewhere Soft to Land (recording, Tone Damli) | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 1 existing work of other kinds carries it (such as Somewhere Soft (recording, Miniature Tigers)) |
| Carmine's Pack | nothing in the five | as proposed: nothing of that title found |
| Jellies on the Current | nothing in the five | as proposed: nothing of that title found |
| Lanternfish | Lanternfish; Hector's lanternfish; Longfin lanternfish; Southern lanternfish; Flaccid lanternfish; Benoit's lanternfish; Lanternfish Press (publisher); Lanternfish (Myctophidae) zoogeography off eastern Australia: a comparison with physicochemical biogeography. (scientific article); and 8 more | as proposed: the animal's common name, for a piece that shows it |
| Barracudinas | nothing in the five | as proposed: the animal's common name, for a piece that shows it |
| The Ghost Net | nothing in the five | as proposed: nothing of that title found |
| The Long One | Spoz's Shorts and the Occasional Long One (Giovanni Esposito, Joseph Witchall, 2018); The road will be a long one, the struggle hard; but the peoples will win. (1974); The Long One (release group, Daniel Diaz); The Long One (recording, Josh Gracin); The Long One (recording, Charlottefield); The Long One (recording, Ozark Soundscape); The Long One (recording, Daniel Diaz); The Long One (recording, Bill Camplin); and 14 more | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 14 existing works of other kinds carry it (such as The Long One (release group, Daniel Diaz)) |
| Hatchetfish | Marine hatchetfish; Common hatchetfish; Black-winged hatchetfish; Marbled hatchetfish; Hatchetfish; Silver hatchetfish; Hatchetfish cloaking strategies unveiled (scientific article published on 01 May 2017); Hatchetfish (Wikimedia disambiguation page); and 3 more | as proposed: the animal's common name, for a piece that shows it |
| Blue Shark | Blue shark; K745 Blue Shark; USCGC Blue Shark; K745 Blue Shark (South Korean Lightweight Torpedo); Blue Shark (Japanese masked wrestler); Blue Shark (offshore supply vessel built in 2002); Blue Shark (jackup platform built in 1982); Blue Shark Fishing Charters (Blue Shark Fishing Charters a professional charter operation specializing inBig-Game Shark Fishing & Deep Sea Fishing expeditions off Halifax Harbour, Nova Scotia.); and 12 more | as proposed: the animal's common name, for a piece that shows it |
| A Sunken Boat | nothing in the five | as proposed: nothing of that title found |
| The Pack Again | Right through the pack again (Ron Klinger, 2008); Right Through the Pack Again (Ron Klinger, 2008) | as proposed: nothing of that title found |
| A Cloud of Stingers | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Snake Mackerel | Snake mackerel; Black snake mackerel; Blacksail snake mackerel | as proposed: the animal's common name, for a piece that shows it |
| Carmine's Biggest | nothing in the five | as proposed: nothing of that title found |
| A Gulper | Gulper shark | as proposed: the animal's common name, for a piece that shows it |
| Thick Snow | Thick Snow, Thin Ice (recording, Lions!Tigers!Bears!) | as proposed: nothing of that title found |
| Dragonfish | Dragonfish Nebula; Grand Rapids Dragonfish; Dragonfish; Little dragonfish; Mawson's dragonfish; Dragonfish (novel); Scaleless dragonfish; Black dragonfish; and 26 more | as proposed: the animal's common name, for a piece that shows it |
| The Pack in the Dark | nothing in the five | as proposed: nothing of that title found |
| Fangtooth | Fangtooth; Fangtooth moray; Shorthorn fangtooth; fangtooth (genus of fishes); Fangtooth moray (species of fish); Fangtooth Fish Are Strange (Natalie Humphrey, 2022); Fangtooth Fish (Kristen Rajczak Nelson, 2017); Fangtooth's Brother (Adam Ward Burns, 2019); and 8 more | as proposed: the animal's common name, for a piece that shows it |
| A Jelly Made of Rainbows | nothing in the five | as proposed: nothing of that title found |
| A Red Light | Red-light district; Red light camera; A Red-Light-Activated Ruthenium-Caged NAMPT Inhibitor Remains Phototoxic in Hypoxic Cancer Cells. (scientific article published on 30 June 2017); A red light-controlled synthetic gene expression switch for plant systems (scientific article); A red light for blue light (scientific article published in October 2005); A red light in mitosis (scientific article published on August 1, 2012); A red light signal distinct from the far-red-absorbing form of phytochrome in anthocyanin induction of Sorghum bicolor (scholarly article); A Red-Light-Activated Ruthenium-Caged NAMPT Inhibitor Remains Phototoxic in Hypoxic Cancer Cells (article by Lucien N. Lameijer et al published 9 August 2017 in Angewandte Chemie); and 22 more; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Agnes's Trick | nothing in the five | as proposed: nothing of that title found |
| Viperfish | Viperfish; Pacific viperfish; Sloane's viperfish; Viperfish (band); viperfish (genus of fishes); Viperfish (Bulgarian progressive punk rock band); Viperfish Journal (Viperfish Designs, 2018); The Incredible Adventures of Viperfish Otter (Paola Chiappini, 1995); and 6 more | as proposed: the animal's common name, for a piece that shows it |
| The Long Arms | The long arms of anencephaly: A refutation (scientific article published on 01 August 2009); THE LONG ARMS OF CHILDHOOD INTELLIGENCE AND EDUCATION ON TERMINAL DECLINE: EVIDENCE FROM LOTHIAN BIRTH COHORT 1921 (scholarly article in Innovation in Aging, vol. 3, Suppl 1, November 2019); The Long Arms of Radiology: Emergence of Radiologists as Public Health Practitioners (scientific article published on 27 October 2016); The Long Arms (Michael Kanaly, 2012) | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 1 existing work of other kinds carries it (such as The Long Arms (Michael Kanaly, 2012)) |
| Swallower | Black swallower; Tail Swallower and Dove; swallower (prototypical agent (PAG) for predicate "swallow_up.02": swallow completely); swallower (prototypical agent (PAG) for predicate "slug.04": swallow in a single shot); swallower (prototypical agent (PAG) for predicate "swallow.01": cause to go down the throat); Bullet Swallower (Elizabeth Gonzalez James, 2024); Swallower (release group, RYANN); Life Swallower (release group, Alpha & Omega); and 36 more | as proposed: the animal's common name, for a piece that shows it |
| The Slow One | The Slow One (recording, Alex Wise); The Slow One (recording, Max Merritt & the Meteors); The Slow One (recording, Mat and Simon); The Slow One (recording, The Suede Chain); The Slow One (recording, Brinsley Schwarz); The Slow One (recording, The Orange Peels); The Slow One (recording, Gnarled Bikers); Jane's Song (The Slow One) (recording, December's Children); and 1 more | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 7 existing works of other kinds carry it (such as The Slow One (recording, Alex Wise)) |
| Rattails | nothing in the five | as proposed: the animal's common name, for a piece that shows it |
| The Lake on the Bottom | nothing in the five | as proposed: nothing of that title found |
| Isopods | List of isopods of Sri Lanka; Isopods collected by the American Museum Congo Expedition. Bulletin of the AMNH ; v. 43, article 5 (1920); Isopods Associated with Fishes: A Synopsis and Corrections (scientific article published on 01 October 1998); Isopods as indicators of the copper content of soil and litter (scientific article published on 01 June 1976); Isopods and Their Terrestrial Environment (scientific article published in 1987); Isopods of the genus Arcturella (Valvifera: Arcturidae) from the expedition FAUNA I (S. Spain) with description of a new species (scientific article published on 30 March 2002); Isopods Failed to Acclimate Their Thermal Sensitivity of Locomotor Performance during Predictable or Stochastic Cooling (scientific article published on June 17, 2011); Isopods collected in the Northwest Pacific by the U. S. Bureau of Fisheriessteamer Albatross in 1906; and 24 more; MusicBrainz did not answer (HTTP 503) | as proposed: the animal's common name, for a piece that shows it |
| The One That Hasn't Eaten | nothing in the five | as proposed: nothing of that title found |
| The Warm Water | THE WARM-WATER LUGWORMS OF THE WORLD (ARENICOLIDAE, POLYCHAETA) (scientific article published on 20 August 2009); An annotated checklist of the Western Atlantic warm water Opisthobranchs (Eveline Marcus, 1977); Proceedings of the Symposium on Warm Water Zooplankton (Symposium on Warm Water Zoooplankton, National Institute of Oceanography 1976., 1977); The warm-water game fishes of California (Brian Curtis, 1949); The artificial propagation of warm-water finfishes (E Woynarovich, 1980); The biology and chemistry of a warm-water stream (Morris L. Brehmer, 1968); Warm water pathways in the northeastern North Atlantic (Heather H. Furey, 2001); Bleeding & warm water! or, The allied doctors bringing Boney to his sense's (George Cruikshank, 1813); and 9 more | as proposed: nothing of that title found |
| Sea Pigs | Sea Pigs (Herrmann Watzlawek Books, 2020); boatFISH (A Tale of Two Sea Pigs) (version 2.0) (2003) (recording, Nmesh); boatFISH (A Tale of Two Sea Pigs) (version 3.0) (2003) (recording, Nmesh); boatFISH (A Tale of Two Sea Pigs) (version 1.0) (2003) (recording, Nmesh) | as proposed: the animal's common name, for a piece that shows it |
| Long Legs | Daddy Long Legs (sculpture); Daddy-Long-Legs (1919 film); My Daddy Long Legs; Daddy Long Legs (1955 film); Daddy Long Legs (1931 film); Daddy-Long-Legs (novel); Daddy Long Legs (1938 film); Daddy Long Legs (musical); and 66 more | kept: a plain phrase for what the scene or thing shows, inside the game and never its title; 27 existing works of other kinds carry it (such as Long Legs (painting by Mary-Louise Browne)) |
| Hairy Crabs | nothing in the five | as proposed: the animal's common name, for a piece that shows it |
| The Pack, Freezing | nothing in the five | as proposed: nothing of that title found |
| Bring everyone through | nothing in the five | as proposed, for an optional deed: plain words, nothing of that title found |
| Don't get touched | nothing in the five | as proposed, for an optional deed: plain words, nothing of that title found |
| Win in a crowd | nothing in the five | as proposed, for an optional deed: plain words, nothing of that title found |
| the whale | Whale shark; The Squid and the Whale; Noah and the Whale; Humphrey the Whale; The Whale (2022 film); Mystery of the Whale Tattoo; Bulgy the Whale; The Whale (The Office); and 105 more | as proposed, for the hook's object: the plain word; a film and other works have the title, and it names an animal here |
| Maren's eggs | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| the old bones | Old Bones The Wonder Horse (Mildred Mastin Pace, 1955); For the Love of Old Bones (Michael Jecks, 2016); Old Bones, Old Ways : The Manticore's Shadow (E. Scott Clevenger, Greyson Black, 2025); Old Bones the wonder horse (Mildred Mastin Pace, 1983); Secret of the Old Bones (D. J. Panec, 2017); Madame Badobedah and the Old Bones (Sophie Dahl, Lauren OHara, 2023); Old Bones the Wonder Horse (Mildred Mastin Pace, 1956); Old Bones The Wonder Horse; and 14 more | as proposed: nothing of that title found |
| the fish from the net | nothing in the five | as proposed: nothing of that title found |
| the squid left behind | nothing in the five | as proposed: nothing of that title found |
| Glow | GLOW (TV series); Glow stick; Glow (Drake song); Glow discharge; Voodoo Glow Skulls; Warm-glow giving; Dream Glow; Joe Glow, the Firefly; and 97 more | as proposed to the mechanic stage, for a colour of mana: a plain word for light; games, a television series and songs have it as a title, and here it is a rule word and never a title |
| Drift | Ice Age: Continental Drift; The Fast and the Furious: Tokyo Drift; Continental drift; Genetic drift; Battle of Rorke's Drift; Drift ice; Drift Prairie; Longshore drift; and 93 more | as proposed to the mechanic stage, for a colour of mana: a plain word for what falls and settles; games and songs have it as a title, and here it is a rule word and never a title |
| Heat | Heat; Miami Heat; Heat pump; Heat sink; Heat (1995 film); Heat exchanger; Heat transfer; Heat wave; and 99 more | as proposed to the mechanic stage, for a colour of mana: a plain word for the chimneys' warmth; games and a film have it as a title, and here it is a rule word and never a title |
| Hundreds of Them | There's hundreds of them (August Stowe, 1917); There's Hundreds of Them: And Other Poems .. (August Stowe, 1917); There's Hundreds Of Them (recording, Caitlin Yeo) | as proposed: nothing of that title found |
| Somebody Lived Here | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Lights All the Way Down | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed: nothing of that title found |
| Like the Reef | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed, for the turn's scene: Bosun's words for what he sees; nothing of that title found |
| The Eel in the Hold | nothing in the five | as proposed, for a scene's title: nothing of that name found |

## 5. What is Magic's own, and what any card game may hold

- **The method of play is free; the name, symbols and worlds are marked.** US patent 5,662,332, reissued as RE37957,
  claims building a library from a reservoir of cards and turning a card to bring it into play; Google Patents gives its
  status as ceased and its anticipated expiry as 2014-06-22 [read: owned R2]. Wizards' rules list Magic: The Gathering,
  Magic, their logos and ten world names as marks, and the register holds live Magic: The Gathering, Dominaria and
  Zendikar marks [read: owned R3, R22].
- **Wizards guards what a player sees.** Its Fan Content Policy says "Don't use Wizards' IP in other games ... regardless
  of whether it is distributed for free"; it sued Cryptozoic over Hex: Shards of Fate as "nearly a clone", settled in
  2015 [read: owned R29, R15].
- **What is Magic's own (D4).** Its name and marks; its mana symbols and the tap and untap symbols; its five colours as
  it arranges, names and means them, on a wheel with allies and enemies and named pairs and triples; its colour-pie
  wording; its card frame's layout and drawing, and its card back; its card names and rules text; its sets, blocks,
  worlds and characters; its creature types of its own coinage; its art [read: owned section 2; read: owned R7, R12,
  R32, R23, R29]. owned's 40 belongs rows hold them, Nauctis's among them, with its card art (owned-39) and its rules
  text's wording (owned-40) read by eye, and its card and set names in `titles/` [counted: belongs/owned.json].
- **What any card game may hold (LN2026).** A deck that holds its own resources, costs, creatures with attack and
  health, attackers and blockers, and responses; Eternal's five factions and Lorcana's six inks are colours meant
  otherwise [read: owned section 2; read: owned R16, R35].
- **Keywords (D4k).** Of Magic's 172 one-word keyword abilities, 154 are in the system word list; of its 60 one-word
  keyword actions, 53. Of the evergreen ones only deathtouch, hexproof and lifelink are in neither that list nor
  Wiktionary [counted: owned section 3; read: owned R36]. Other card games give the same rules other words: Lifesteal or
  Drain for lifelink, Poisonous or Lethal for deathtouch, Overwhelm for trample, Charge for haste [read: owned R18, R19,
  R20, R21]. The register holds no mark of Wizards' on HEXPROOF, TRAMPLE, LIFELINK, FLYING or DEATHTOUCH as searched
  [read: owned R22]. LN2011 gives each of Pelagic's mechanics a keyword in its own words, so D4k is what those words
  avoid [inferred: owned section 3].
- **The titles lists.** `titles/magic-cards.json` holds 34,015 Magic card names read from Scryfall's checklist pages on
  2026-12-19, and `titles/magic-sets.json` 360 set titles from English Wikipedia's list, about ten of them the table's
  group labels; there is no worlds list, and the planes are belongs row owned-23 [counted: `titles.py lint`, 34,375
  titles; read: owned section 4]. A two-faced card stays one title "A // B" until ask `T1-titles-faces` is answered, and
  owned lists 30 sea faces by hand [read: owned section 4].
- **Plain sea words are already whole card titles.** "The Abyss", "Leviathan", "Undertow", "Lure", "Drowned" and
  "Island" are; "Pelagic", "Kraken", "Trench", "Benthic", "Hadal", "Thermocline", "Fathom", "Brine", "Deep", "Depths",
  "Coral" and "Reef" are not [counted: owned section 4, `titles.py check`].
- **The sea in Magic's pool.** Beside Nauctis, Magic holds sea peoples of its own coinage (cephalids, homarids as
  lobster-folk, vodalians), sea characters (Thassa, Kiora) and sea worlds (Theros, Zendikar, Ixalan); the octopus,
  squid, shark, whale, eel and anglerfish are nature, and the kraken, the leviathan, the sea serpent and merfolk old
  myth [read: owned R27, R28]. A manta ray, a whale, a whale fall that feeds the floor, a diver in a suit and a barrier
  of colder water stay free; the tiers as Nauctis names and stages them, its five magics under five gods, a dead god's
  carcass that leaves divinity on the floor, and its words are the set's [judged: owned section 5].

## 6. The look

- **The references.** 58 references in seven families, 276 pictures (139 Commons files, 137 store screenshots),
  measured by `refs.py` with the art check's measure, none failed, method `2bc4891dcaca`, sealed [counted: look section
  3; `refs.py verify`, exit 0]. No picture of Magic, Arena, Magic Online or Wizards of the Coast, no real person's face
  and nothing of the 2023 loss was fetched (the architect's D2) [read: look section 2].

Caption: each family's means, every reference weighed alike, as `refs.py counts` prints them [counted: look section
3, `refs.py counts` over references.json, 2026-12-19].

| Family | References | Leads | Near-black | Chroma | Red + orange |
|---|---|---|---|---|---|
| The glow | 7 | azure 3, orange 2, cyan 1, blue 1 | 51% | 26.2 | 6% |
| The midnight | 6 | azure 2; red, orange, emerald, cyan 1 each | 47% | 15.8 | 4% |
| The floor | 8 | cyan 4; red, orange, lime, azure 1 each | 25% | 19.2 | 3% |
| The vessel | 7 | azure 3, orange 2, yellow 1, grey 1 | 24% | 15.8 | 5% |
| The plates | 7 | orange 3, yellow 2, red 1, green 1 | 16% | 9.1 | 6% |
| The deep games | 13 | azure 6, orange 3, cyan 3, grey 1 | 56% | 15.0 | 3% |
| The table | 10 | orange 5, azure 3, red 2 | 50% | 17.5 | 10% |

- **The yard's looks.** The five composed looks (beast's gloss, delve's voxel and print, Last Train's night-line, Only
  Skating's hot-rose) each average under 0.3% near-black and lead azure, violet or blue; Her Mark keeps only act
  backgrounds, and Mothlight has no art run [counted: look section 5, table Y, `screen.py` over 31 kept screens and
  three backgrounds]. They are not sealed: refs.py takes only store and Commons pictures, so the numbers live in
  look.md until ask `T1-yard-looks` is answered [read: look section 5].
- **The deep without the yard's blue.** The water and the glow lead the yard's bands; a lead of its own comes from the
  floor (the whale fall leads lime), the craft (the bathysphere yellow) and the print (Verne's engravings yellow,
  Panceri's plate green) [counted: look section 6].
- **The deep without orange on black.** Lures, vents, rust and a submarine's dark interior pull toward the owner's
  barred look; the deep's red animals filmed at depth are red on black, 68% to 93% near-black [counted: look section 7].
- **The lines the references set for T6.** Red plus orange averages 5.5% over the 58 references; chroma's p10 to p90
  is 4.8 to 25.8, and the most vivid glows run above it (NOAA's blue-light corals at 73.4); the plates and the floor are
  busy in the figure band (28.3% and 22.8% edges), the glow, the midnight and the deep games quiet (7.0% to 7.9%)
  [counted: look sections 3 and 10].

Caption: look's five directions, each the look reader's proposal; its figures are its references' [judged: look
section 8; counted: look section 8, `refs.py counts` and the distance over table Y].

| Direction | Lead of the saturated pixels | Red + orange | Near-black | Nearest yard look, distance |
|---|---|---|---|---|
| A. Lime mat | lime 31%, yellow 26%, emerald 15% | 0.5% | 12% | Last Train, 0.67 |
| B. Sulphur and lamp yellow | yellow 38%, orange 15%, cyan 14% | 4.6% | 38% | Only Skating, 0.59 |
| C. Cyan smoke | cyan 71%, azure 12%, yellow 6% | 2.5% | 34% | Everybody Back In, 0.51 |
| D. Emerald brine | emerald 33%, cyan 19%, green 14% | 1.5% | 30% | Her Mark's backgrounds, 0.50 |
| E. An engraved deep with one lime glow | yellow 28%, lime 27%, orange 14% | 0.8% | 25% | Last Train, 0.68 |

- **For scale.** The yard's own looks sit 0.18 to 0.82 apart on the same distance; delve's voxel look, the one the owner
  called too like the others (LN2018), sits 0.29 from beast's [counted: look section 8].
- **What code can make.** Glow, fog, marine snow, light falling off with depth and lamp cones are light that code
  makes; the anglerfish, the vampire squid and the gulper read by silhouette and need forms (LN2033, LN2035) [inferred:
  look section 10]. The shell's cinema route builds a fight in three dimensions from a game's world and cast, and three
  games fill its renderer slot [read: engine R22].

## 7. What binds, what the yard has spent, what the engine carries

- **Pelagic's rows.** LN2001 to LN2008 are the ledger's rows for this game, each held by a judge and none by a check;
  LN2009 to LN2018 stand as every game's; LN2019 to LN2035 are late notes in no ledger row, and LN2019 to LN2021 are set
  aside as another trunk's by LN2022, their lessons LN2013, LN2017 and LN2018 kept [counted: binds section 2; read:
  yard/runs/pelagic/late-notes.md, LN2022].
- **The every-game rows.** They grew from 253 to 291 since only-skating's account, none removed and five changed
  [counted: binds, its findings in brief, item 2].
- **Two rows that pull apart.** LN412 loosens real names in words for every game; LN2003, LN2026 and LN2027 take none
  of Magic's names for Pelagic; binds reads the later, narrower rows as holding for Magic here [judged: binds section 5,
  item 1].
- **What the yard has spent.** A descent to a ruler below who sends things up (the King Below); a crossing of night
  water (Mothlight); cards on a row that fire by themselves (Last Train, the King Below); a chain of cards played
  (Mothlight); a turn whose worth lands at its end (Only Skating, Her Mark); four acts between fights that set the deck
  [read: binds section 4]. LN2005's free sources and LN2006's button are the first between-fights act that changes what
  the deck holds of its mana [inferred: binds, its findings in brief, item 6].
- **The search.** The turn search changed since only-skating's account, so delve's probe was run again on the five
  built games: no decision hit the cap; the median decision made 110 to 243 engine calls on four games and 3,918 on Her
  Mark; unbounded, Her Mark's search passed the limit `search.decision-steps` in 220 of 2,008 decisions and the others in
  none [counted: engine section 4]. Attacking with a chosen set of c creatures is 2^c ways, and b blockers each on one
  of a attackers or none is (a+1)^b, so a Magic-like turn leans on that bound [inferred: engine section 1, finding 11].
- **The harness's measures.** The checks that read fight length, a card far stronger, a turn's spike and the boss's
  threat are named by limit id in engine's section 6; a boss whose every attack is blocked reads idle there unless a
  blocker dies, and `pace.*`, `bold.goes-off` and `bold.big-turn` are read by no check [read: engine section 6;
  counted: engine section 1].
- **Prior art.** Magic's rules were built once in this repository, in Python, at about nine thousand lines, the stack
  and priority more than half of it; it is not the yard's engine [counted: engine section 5; read: engine R28].

Caption: engine's D8 sizes, a row a kind, as the engine reader sizes it from the code at the lane's head [read: engine
section 3; inferred: every size, engine section 3].

| Kind | Rows | Size |
|---|---|---|
| K1 a deck of sources and spells, one source put down a turn | LN2003, LN2028 | core none, or S to read the pool from sources; module S; client S to M |
| K2 coloured costs and sources; mana that empties | LN2003, LN2027 | core none; module M; client M |
| K3 creatures that stay, tapped and untapped, the turn they cannot attack | LN2028 | core none; module M; client M |
| K4 combat: attackers, the defender's blockers, damage both ways | LN2028 | (a) against shown intents: core none, module M, client M; (b) inside the foe's turn: core L, sim L, client M |
| K5 answers at instant speed | LN2028 | as Magic has it: core L, sim L, client L; armed answers: module M, client M |
| K6 a foe with a deck of its own, and its player | LN2029 | core S to M; module L; sim M; client M |
| K7 a foe with shown intents beside creatures that stay | LN2029, L8 | core none; module M; client M |
| K8 basic sources added and removed between fights | LN2005, LN2030 | core none, or S for a removal verb; module S; client M |
| K9 the mana button and its line | LN2006, LN2030 | core none; module S; client S |
| K10 rewards weighted toward the deck's colours | LN2008, LN2031 | core S; module S |
| K11 every rule word a wiki term | LN2011, LN2032 | content S; core none |
| K12 the pilot | LN2028, LN2029 | engine section 4 |
| K13 a look built in code | LN2033, LN2035 | core none; client M |

- **Where the core changes come from.** Only three: blocks or answers inside the foe's turn (L), a foe whose hand is
  hidden from the search (S to M), and offers weighted by the deck (S) [inferred: engine section 3]. Each is an ask to
  the harness when a T3 or T4 draft takes it [inferred: engine section 7].
- **The energy counter.** `hasEnergyPool` reads only the economy's energy, so a game whose energy comes only from
  sources draws no energy counter in the client template [read: engine R10, R23].

## 8. Copy checks

Caption: one shape G table from every reader's rows and the yard's own; the first three columns are read in the reader
named, the fourth is judged; Magic: The Gathering itself is the standing check for every stage [read: the copy-check
sections of kin, foe, magic, owned, growth, deep and look, and binds section 4; judged: the fourth column].

| Game | Its defining thing | What this game shares | The line that keeps this game its own | Row (reader) |
|---|---|---|---|---|
| Shandalar (MicroProse's Magic: The Gathering, 1997) | Magic's own rules and cards in a run across a plane of five coloured terrains: cards won by ante, towns held by colour, life raised by mana links, five colour wizards and a five-colour boss | A fight that plays like Magic inside a run, mana of colours, a deck grown between fights | Pelagic keeps the rules a Magic player knows and takes none of Magic's cards, colours or names (LN2027); its run goes down through the sea (LN2002), not across a map of coloured lands; ante, towns held by colour and a five-wizard order are Shandalar's | kin-2, kin-5 (kin) |
| Hearthstone's Dungeon Run | A 10-card class starter grown by picking one of three bundles of three cards after each win, with treasures and passives at set rounds, against eight bosses of rising difficulty | A small starter grown by picks against harder foes | Pelagic's deck holds its sources and the player pulls basic mana in (LN2004, LN2005); its rewards lean to the deck's colours (LN2008), not to class bundles; its combat keeps attackers and blockers (LN2028), where Dungeon Run has none | kin-11, kin-12 (kin) |
| Legends of Runeterra's Path of Champions | A champion who levels, with powers, relics and items, on a map of hidden nodes; attack that alternates by round, spell mana | A run of fights with creatures that stay and blocks the defender chooses | Pelagic's mana comes from sources in its deck (LN2003, LN2005); a champion who levels, the attack token and spell mana are Runeterra's own | kin-13, kin-14, kin-15 (kin) |
| Eternal's Forge | A draft of 25 cards from threes, held to two factions, with 15 power cards added, played to seven wins or two losses against the computer | Sources in the deck, colours that gate cards, a series of fights against the computer | Pelagic's run starts from a starter deck and grows by rewards between fights, with a button for its mana (LN2004, LN2006, LN2008); a draft to a set ladder, influence counted apart from cost and the Market are Eternal's | kin-16, kin-17 (kin) |
| Inscryption | Four lanes, creatures paid in blood by sacrifice, a scale tipped five teeth ahead, the foe's next cards shown a turn ahead | Creatures that stay and fight a foe's creatures | Pelagic pays with mana from sources and keeps Magic's combat of attackers and blockers (LN2003, LN2028); lanes fought across, sacrifice as the cost and the scale are Inscryption's | kin-28, kin-29 (kin) |
| Slay the Spire | an icon over each enemy for its next move, the weapon growing in seven sizes by damage, with the number and hits; a relic that trades sight of intents for energy | a shown next act, if the fork goes to intents | a shown next act is free (Into the Breach, Cobalt Core, Mercenaries show one); Slay the Spire's glyph set, its seven sizes and the trade for energy are not | foe-11 (foe) |
| Hearthstone's Dungeon Run | eight bosses a run, each with a hero power of its own and a themed deck that grows, against a small starting deck that grows by bundles of three | a boss with a deck and a rule of its own, if the fork goes to decks | a boss with a rule and a deck built to it is common (Eternal's Gauntlet, Path of Champions); the run of eight, the hero powers and the bundles are Hearthstone's | foe-12 (foe) |
| Inscryption | the foe's cards set a turn early in a back row, then moving into the lanes against the player's | a foe's next play shown a turn early, if the fork goes to a mixed foe | showing the next play is free; the back row that feeds lanes, on a board of columns, is Inscryption's | foe-13 (foe) |
| Into the Breach | each foe's blow shown on the grid before the player moves, and the player pushing foes so the blow lands elsewhere | a foe whose attack is shown before the player answers it | shown blows are free; redirecting them by shoving foes on a grid is Into the Breach's | foe-3 (foe) |
| Magic: The Gathering Arena, its play screen | Magic's rules dressed in Arena's own interface: a phase ladder of icons beside each avatar with stops lit by turn, a large button that passes priority and an arrow that passes the turn, the rope with hourglass timeouts, Full Control, smart stops, avatars, companions and set playing fields | A digital two-player fight where creatures stay, attackers and blockers face each other, and a pass button moves the game on | Pelagic's screen draws its own steps, buttons, timer and dress; any digital card game's cues are free (a list of steps, a pass button, a hand along the bottom, two sides facing), Arena's icons, colours, names and companions are not | magic-1, magic-2, magic-3, magic-4, magic-5, magic-8, magic-14, magic-15 (magic) |
| Magic: The Gathering, its turn and combat as rules | The turn of untap, upkeep, draw, main, combat and end; attackers chosen, blockers chosen by the defender, damage both ways, damage gone at the turn's end | The fight plays like Magic in rules a Magic player knows (LN2003) | The rules are any card game's to hold (LN2026); Pelagic says them in its own words and draws them in its own look, and Magic's step names, symbols and Arena's icons for them stay Magic's and Arena's | the standing row for Magic: The Gathering, not this unit's; magic-1 for Arena's look of the steps (magic) |
| Magic: The Gathering (the standing check) | A trading card game of five colours of mana on a wheel, lands that make them, creatures that stay, attackers and blockers, instants and a stack, under its name, symbols, frame, back, keyword words, worlds and characters | The fight plays like Magic, in rules a Magic player knows on sight (LN2003) | The rules are any card game's (LN2026): Pelagic says them in its own words and draws them in its own look. It takes no name, logo, mana or tap symbol, colour-pie word, motto, colour wheel, frame, back, coined keyword, plane, character or card title of Magic's, and its colours are not white, blue, black, red and green under other names | owned-1 (owned) |
| Magic: The Gathering Arena's look | Wizards' free digital Magic, with a rules engine that offers a response only when a card can make one | A digital fight where creatures stay and the other side may answer in a player's turn | Its own table, buttons and dress; Arena's interface is listed in look rows apart from this name row, and nothing in Pelagic's screen is drawn from it | owned-4 (owned) |
| Nauctis: The Sunken Realm (Magic's deep-sea set, 2027) | An underwater plane of tiers (cosy shallows, a merfolk middle sea, a horror Abyss under a barrier), five whale gods, whale demigods whose fallen carcasses leave pockets of divinity across the floor, divers in suits, Dive in place of flying | The deep sea as a place to fight down through, sea creatures, an abyss of horror and bioluminescence, a great body fallen to the floor | No tiers named or staged as Nauctis's, no whale gods granting five magics, no dead god or demigod whose carcass leaves divinity or power where it lies, no Revenists, Stranders, fathom knights or Hyper-Ox, no manta-ray mark, no evasion called Dive; the real sea's zones, light and creatures, and a whale fall that feeds the floor, are nature's and free | owned-26 to owned-36, owned-38 (owned) |
| Dominion | Copper, Silver and Gold, worth 1, 2 and 3 coins and bought from a basic supply always on the table, beside a starter of seven Coppers | sources in the deck; a basic source the player adds freely | Pelagic's basic sources are its own mana, named in its own words, and none is a Treasure ladder bought with coins | growth-2 (growth) |
| Hearthstone's Dungeon Run | after each boss, three bundles of three cards from themed class buckets, a bucket taken coming more often | rewards that lean to what the deck holds | a lean stated by weight toward the deck's colours (LN2031), never themed three-card bundles from a class's buckets | growth-8 (growth) |
| Eternal's Forge | a run's deck drafted one of three until locked to two factions, then power added by the game | colours that steer offers; the game sets the deck's sources | offers never lock to the deck's colours (LN2031), and the player's button sets the sources (LN2006) | growth-9 (growth) |
| Inscryption | a side deck of free resource cards drawn by choice | a free basic resource | Pelagic's basic mana sits in the one deck with its spells (LN2028) | growth-10 (growth) |
| Subnautica | a crash survivor on an alien ocean planet builds bases, crafts tools and vehicles, and dives deeper as each vehicle's crush depth allows, among leviathans, without lethal guns | an ocean gone down into, great creatures, a craft that must stand the pressure | Pelagic fights through a sea of the game's own, not an alien planet's; no crash, no base-building, no crafting loop, no leviathan class, no depth modules | deep-2 (deep) |
| DREDGE | a fisherman's boat on an archipelago; calm days, nights of panic that bring monsters; aberrant catch | the sea's horror and things dredged up from below | Pelagic goes down through the water, not across islands; no fishing, no day-and-night panic, no aberrant catch | deep-13 (deep) |
| SUNLESS SEA | a steamship captain on a sea beneath the earth; terror held down by a light that burns fuel; a successor inherits | a dark sea, light against fear, a run that ends in death | Pelagic's sea is the real sea's deep, not a sunken London's underground sea; no ports, no terror bar, no will to an heir | deep-15 (deep) |
| Barotrauma | a crew runs a submarine under Europa's ice; hull, flooding, oxygen and guns simulated; factions | a craft fought from inside, monsters, pressure | Pelagic's fight is a card fight a Magic player knows, not a crew simulation; no Europa, no factions | deep-9 (deep) |
| BioShock | Rapture, a fallen city under the Atlantic built for a free society; a first-person shooter | a place built beneath the sea, fallen | Pelagic holds no fallen undersea city, no founder's ideal society, no Little Sisters | deep-23 (deep) |
| Fathom Reach | a salvage sub fights chamber by chamber down into sea-floor bases to a "Pressure-Heart"; foes show their next move; hull Integrity carries over | a solo roguelike deckbuilder that fights its way down the deep | Pelagic plays like Magic (mana in the deck, colours, creatures that stay, blocks), and its way down is the sea's own, not a raid on bases to their core | deep-34 (deep) |
| Lagan Salvage Run | a co-op crew loots a sinking wreck as the water rises, deck built from what it finds | a deckbuilder of the sea | Pelagic is solo and goes down, not into a wreck before the water rises | deep-36 (deep) |
| Bathyscraft | a submarine built from cards as rooms, going down under rising pressure | a craft and cards on the way down | Pelagic's cards are spells and creatures played in a fight, not rooms of a craft | deep-38 (deep) |
| Menace from the Deep | a Lovecraftian deckbuilder of an occult society in the 1920s United States and a monolith, the Heart of the Sea | a deckbuilder and the menace below | Pelagic takes nothing of the Mythos' frame, its decade, its occult society or its monolith | deep-40 (deep) |
| Subnautica | An alien ocean seen first-person from a diver's mask: turquoise shallows, glowing alien plants, a base of round modules | The sea, its glow and its craft | The real deep's animals, vents and craft; no alien flora, no diver's hands, no modular base | look-1 (look) |
| Barotrauma | A crewed submarine drawn side-on as a cutaway of rooms, a round green sonar, red emergency light | A craft going down among monsters | No cutaway of a crewed hull's rooms; no green round sonar as the main screen | look-6 (look) |
| Iron Lung | A windowless rust-red cabin in near-black, the outside seen only as grainy stills | A small craft in a hostile deep | The deep is shown, not withheld; no rust red on black, which is the owner's barred look | look-5 (look) |
| In Other Waters | The whole world drawn as a dive suit's map display, teal contours and yellow markers | Reading the deep through instruments | The deep's animals are seen and fought, never read off a display; any map is the shell's own | look-8 (look) |
| Diluvion: Resubmerged | A riveted brass submarine in a blue drowned world under a ceiling of ice, its crew as painted portraits on its panels | A craft side-on in the deep | No brass storybook submarine under ice, no crew portrait panels; Pelagic's figures are its own | look-13 (look) |
| DREDGE | A trawler on a fog-green sea and a hold drawn as a grid of tiles | Something wrong in the water | No hold as a grid, no fishing boat at dusk; the deck of cards is what the player carries | look-4 (look) |
| Slay the Spire | One painted hero facing monsters, intents over their heads, a hand fanned below | The kind's fight screen | The shell's own plates and hand; Pelagic's own figures, set in the deep | look-14 (look) |
| Mothlight | A night ferry guided home along three coasts; jellies, rays and crabs; four cards that grow with the cards played this turn | The sea, its creatures, the night water | Pelagic goes down, not across; its creatures and places are named its own; its turn grows from the board, not from cards played | house-37, house-38, house-43 (binds) |
| Last Train | Cards laid on flatcars that fire by themselves each turn's start, front to back; Berths set before a fight | Cards that stay in play and act over turns; an act between fights that sets the deck | A creature attacks and blocks only when the player names it, and the deck's mana is set between fights, not its opening cards | house-50, house-52 (binds) |
| The King Below | A dig down toward the King, who sends things up; a course of built things that fire at every Work | A descent; things that stay and act | The deep is water and what lives in it, not a king's country; nothing fires in a row by itself | house-13, house-18 (binds) |
| Only Skating | The Deep End; a line of tricks landed at the turn's end; the dark gods' debt | The word "deep" for the goal; a turn's end that decides | Pelagic's deepest place has its own name; its fight is decided over turns by attacks and blocks | house-55, house-58 (binds) |
| Everybody Back In | The Deep Cells; a cage that holds the foes | The word "deep"; foes held on a board | Foes are fought through, not caged | house-31 (binds) |
| Her Mark | The Diver who shields a boss; the Deep Shift of miners | A diver; the word "deep" | A diver is the sea's; Pelagic's divers shield no one by that name's design, and nothing of Pelagic's is called a deep shift | house-12, house-61 (binds) |

## 9. Questions for later stages

Every reader's questions, each by its id and placed once, under the first stage it names. The full question and what
raised it are in the reader [read: the Questions sections of every reader; counted: the ids, 86, each in one reader
and once here].

### 9.1 T2: the story, the cast, the words and the run

Caption: each question as its reader asks it, by its id, with the rows it serves and the other stages it names [read: each id's reader].

- **Q-kin-5** (B5.25-kind, LN2003; also T6): what do the kind's screens need beside a battlefield: both sides facing across the screen, sources in play and in the deck, a graveyard, the map, and rewards that show colour?
- **Q-kin-6** (B5.25-kind, LN2002, LN2003, LN2027; also T3): what keeps Pelagic from reading as Shandalar or as Hearthstone's Dungeon Run?
- **Q-kin-8** (L5, LN2003, LN2028; also T3): how many fights make a run when each fight plays a Magic game?
- **Q-foe-8** (LN2002, LN2029; also T3): who is the foe in the deep, and which kind reads true for it: a rival that plays the same game from its own deck, or a creature of the deep that acts from a pattern the player can read?
- **Q-magic-3** (B5.25-kind, LN2003; also T6): which of Arena's screens does a roguelike keep, change or drop?
- **Q-owned-1** (LN2027, owned-12 to owned-18, owned-33; also T3): what are Pelagic's colours called and what does each stand for, in words that are none of the colour pie's?
- **Q-owned-5** (LN2027, B5.26-send-up; also T3, T4, A3): what must every name a later stage proposes pass?
- **Q-owned-6** (LN2002, LN2027, owned-26 to owned-36, owned-38): how does Pelagic's deep differ on sight from Nauctis, released seven weeks after this research?
- **Q-deep-1** (LN2002): who is the player down there: a diver, a craft and its crew, or a creature of the deep, and what do they want at the bottom?
- **Q-deep-2** (LN2002, B5.25-kind; also A3): are the run's acts the sea's real zones (sunlit, twilight, midnight, abyssal, hadal), and how many does a run pass through?
- **Q-deep-3** (LN2002, LN2003; also T3): what does "fighting through" ask of each fight, and why does each foe stand in the way down?
- **Q-deep-4** (LN2002): what does the deep hold against the player, and why is the way down and not out: is the last foe a creature, the pressure, the dark, or what lies on the floor?
- **Q-deep-5** (LN2002, B5.25-kind; also T6): where do dread and wonder sit?
- **Q-deep-6** (LN2027, LN2003; also T3): how does the setting give Pelagic colours of mana of its own, with nothing of Magic's five colours' identities: the hues living light takes (blue most, violet to yellow-green, red rarest), the deep's four sources of energy (sunlight, falling snow, vent and seep chemistry, a whale's fall, kept to the real fall since Nauctis's dead whale demigods leave divinity where they lie, owned-38), or something else?
- **Q-deep-7** (LN2003, LN2028; also T3): in the chosen frame, what is the deck, what are the mana sources in it, and what are the creatures that stay: the craft's machines, animals drawn into a light, members of a colony, or followers?
- **Q-deep-9** (B5.26-send-up; also A3): which of the deep's titles and phrases does the game keep clear of, since plain phrases are titles (The Abyss, Under The Waves, Sunless Sea, Song of the Deep, Under Pressure) and the Lovecraftian sea, though public domain, is the most spent frame?
- **Q-deep-10** (LN2002): does the story tell real dives (the Bathysphere, Trieste, Alvin's vents), and if it does, how, given that real persons' words are not put in their mouths and the 2023 loss is left out?
- **Q-deep-11** (LN2002; also T6): how does the player see that they have gone deeper: a depth figure, colours falling away as Beebe saw them until violet and blue are left, marine snow, fewer and stranger animals?
- **Q-deep-12** (B5.26-send-up, LN2002; also T3): what keeps Pelagic from reading as Fathom Reach, the one released deep-sea roguelike deckbuilder, whose sub fights chamber by chamber down to a core against foes that show their next move?
- **Q-look-6** (LN2002; also T6): does the light change as the run goes down: daylight and the craft at the surface, the glow in open water, a lamp's pool on the floor?
- **Q-house-10** (LN2002, B5.16-own-turn): how does Pelagic's way down differ from the King Below's dig toward a king who sends things up?
- **Q-house-12** (LN2002, LN2027): which of the sea's creatures and places does Pelagic name, and how are they kept from Mothlight's jellies, rays and coasts and from Only Skating's Deep End?

### 9.2 T3: the mechanic, the foe, the mana and the balance

Caption: each question as its reader asks it, by its id, with the rows it serves and the other stages it names [read: each id's reader].

- **Q-kin-1** (LN2003, LN2028): which of Magic's fight does a single fight against one foe keep: sources in the deck, colours, creatures that stay, blocks the defender chooses, several blockers on one attacker, answers in the foe's turn?
- **Q-kin-2** (LN2028, L80): what did the nearest games' cuts cost and buy?
- **Q-kin-3** (LN2028, LN2009; also T7): how does the fight make a block plain on a phone's width: arrows, attackers and blockers facing on a battlefield (Runeterra), a lane (Inscryption), or a guard drawn on the piece (Taunt, Ward)?
- **Q-kin-4** (LN2028; also T7): how does the fight make an answer plain when only one side is a person: break-points, a pausable timer, stops set by card, auto-pass with interrupts, a shown stack, or a hidden answer that fires by itself?
- **Q-kin-7** (LN2004, LN2028): where does life sit between fights: carried and healed at nodes (Path of Champions), raised by what the run wins (Shandalar, Forge's Adventure), or reset higher by the ladder (Dungeon Run)?
- **Q-foe-1** (LN2003, LN2029): what must a foe with a deck hold to read as a Magic opponent: its sources and spells in one deck, one source a turn, creatures that stay and block, answers in the player's turn, and which of these may it drop without a Magic player missing them?
- **Q-foe-2** (LN2029, LN2028, L8): if the foe shows its next act, what does it show when it holds creatures and answers: its attackers, its next play a turn early, or its blocks, and what stays hidden so an answer can still surprise?
- **Q-foe-3** (LN2029, LN2003; also T5): can a foe with a deck be dealt mana trouble the player does not resent: a seeded shuffle, one colour with many sources, or mana that is not in its deck, and is the help shown to the player?
- **Q-foe-4** (LN2029; also T5): what does each kind ask of the yard's pilot and tuning, and is a foe player that attacks, blocks and answers under hidden cards within the engine's budget?
- **Q-foe-6** (L8, LN2029): how does the foe's difficulty rise through the run: its numbers, its deck, a rule of its own, more foes, or rules the player picks?
- **Q-foe-7** (LN2003, LN2028): if the foe shows intents, who chooses its blocks when the player attacks, and when: a block plan shown with its intent, or a choice its computer makes after the player declares?
- **Q-magic-1** (LN2003, LN2028): which of Magic's rules does a single fight against one foe keep, and which can go without a Magic player missing them?
- **Q-magic-2** (LN2028, LN2029; also T6): how does the fight show the stack and priority when only one side is a person?
- **Q-magic-4** (LN2005, LN2006, LN2030; also T6): what does the owner's mana button do that Arena's Suggest Lands does not?
- **Q-magic-5** (LN177, LN2013): what share of a pool makes each mechanic, and how many of those are commons?
- **Q-magic-6** (LN2014; also T4): which cards join the lines, and of what kind?
- **Q-magic-7** (LN2003, LN2028): which rule changes does the fight take as settled?
- **Q-magic-8** (LN2004, LN2028; also T4): does the fight's opening hand get help, and does the player see it?
- **Q-owned-2** (LN2027, owned-10, owned-11; also T6): what do Pelagic's cost marks and its mark for a used card look like, so no player reads them as Magic's mana symbols or tap symbol?
- **Q-owned-3** (LN2027, owned-8, owned-9; also T6): what does Pelagic's card frame hold, where, and what is on its back?
- **Q-owned-4** (LN2011, owned-21, owned-22, owned-31, owned-32, owned-37): which keyword words does Pelagic use?
- **Q-owned-7** (LN2003, LN2026; also T6): does Pelagic call its zones and actions by the words of Magic's rules (library, graveyard, battlefield, tap) or by words of its own?
- **Q-mana-1** (LN2006, LN2030): what consistency does the button aim at, and whose reason does it take?
- **Q-mana-2** (LN2003, LN2023): what are Pelagic's opening hand, its draws a turn, who draws on turn one, and its mulligan?
- **Q-mana-3** (LN2006, LN2030): how does the button count a source that is not basic, if Pelagic has any?
- **Q-mana-4** (LN2023, LN2030): does the button count cheap card draw, and how?
- **Q-mana-5** (LN2030; also T4): what does the line say when the player overrules it, and does it say when its own counts fall short of the aim?
- **Q-mana-6** (LN2023, LN2030): what can the button promise a deck of 15 cards that it cannot promise a deck of 40?
- **Q-mana-7** (LN2003, LN2030): does Pelagic smooth the opening hand, as Arena's best-of-one and Eternal do, or leave the shuffle as a Magic player knows it?
- **Q-mana-8** (LN2008, LN2030): how many colours can a deck hold before the button's line cannot meet its own aim?
- **Q-mana-9** (LN2030; also T4): what does "curve" mean on screen?
- **Q-growth-1** (LN76, LN2004): how weak is Pelagic's starter beside its first rewards, and is it meant to be replaced?
- **Q-growth-2** (LN76, LN2005, LN2030): what must a card taken beat when a share of the deck is sources: the weakest spell, or a spell plus the sources it brings?
- **Q-growth-3** (LN2005, LN2030): does pulling in a basic source cost anything, and does removing one?
- **Q-growth-4** (LN2008, LN2031; also A3): how do the deck's colours steer its rewards, and where does a second colour come from when no reward is ever locked?
- **Q-growth-5** (LN2006, LN2023, LN2030): how does the deck's size between fights price the button's answer?
- **Q-growth-6** (LN76, LN2005): does Pelagic set a minimum deck, and what fills a deck below it?
- **Q-growth-7** (LN76; also T4): does the copies allowed depend on the deck's size?
- **Q-growth-8** (LN2008, LN2031; also A3): is there an always-available better source beside the basic one, as Ascension's Mystic and Star Realms' Explorer are?
- **Q-growth-9** (LN2031): can a reward offer a colour the deck does not hold, and how often?
- **Q-growth-10** (LN2004, LN2005): does the starter hold its own sources, or do they come from the button?
- **Q-deep-8** (LN2002, LN2003): does the run price depth as a rising cost (pressure), light as a stock that runs down, or air as a shared clock, and does each live in the fight's rules, in the run, or only in the look, given that the fight stays Magic's?
- **Q-house-1** (LN2028, LN2029): are blocks named on the player's turn against shown intents, or picked inside the foe's turn, which core cannot do today?
- **Q-house-2** (LN2028): which answers at instant speed does the fight keep, and how is each armed, given that no action can happen in the foe's turn?
- **Q-house-3** (LN2029, L8; also T5): if the foe has a deck of its own, how is its hand hidden from the search, and what of its next act does the screen show?
- **Q-house-4** (LN2003, LN2027; also T4): is mana core's energy, read from the sources in play, or the module's own pool by colour, and how does a card's face show a cost of two parts?
- **Q-house-5** (LN2008, LN2031; also A3): what weight does each offered card get from the deck's colours, and how is it read by a draw that stays tied to the seed?
- **Q-house-6** (LN2005, LN2006, LN2030; also T7): are adding a source, removing one and the button three offers on the board and reward screens, and which screen draws them?
- **Q-house-7** (LN2029, L8; also A4): what does a boss take on a turn when the player blocks all its attacks, so its turns still threaten as the boss checks read a threat?
- **Q-house-8** (LN2028; also A2): how do the payload's seeds and growth keep a turn of attacks and blocks within the search's cost, and what does the wide-beam share read on T4's pack?
- **Q-house-11** (LN2028, B5.16-own-turn): in one sentence, how does a board of creatures that stay differ from Last Train's cars and the King Below's course, which fire by themselves?
- **Q-house-13** (L7, LN2003): is the fight's life the run's health, and how does the screen tell a Magic player that it carries?
- **Q-house-14** (LN2005, LN324): are adding a source, removing one and the button offers the taking-everything check reads, or the deck's shape set freely?
- **Q-house-15** (LN2011, LN238; also T4): which words are keywords, and which synergies stay unnamed?

### 9.3 T5: the probe

Caption: each question as its reader asks it, by its id, with the rows it serves and the other stages it names [read: each id's reader].

- **Q-foe-5** (LN2029): does the probe show, for the intent foe, the deck foe and a mixed foe, the measures section 5 names: wins and health lost with their spread, fights decided by the foe's draws, readability of the foe's turn, blocks and answers seen as Magic, and the sim's cost?

### 9.4 T6: the look

Caption: each question as its reader asks it, by its id, with the rows it serves and the other stages it names [read: each id's reader].

- **Q-magic-9** (LN2009): which of Arena's controls rest on a pointer or a key, and what does a phone's touch put in their place?
- **Q-look-1** (LN2025, LN2034): which direction does each T6 seat take, and does each built treatment, measured on its composed screens, stay as far from the yard's looks as its references do?
- **Q-look-2** (LN2018, L58): how does a screen of the midnight zone stay dark without being led by near-black: a coloured ground that darkens with depth, with black kept to silhouettes?
- **Q-look-3** (L57): does a treatment as vivid as the owner asked fit the references' chroma band, or must the glow run above it?
- **Q-look-4** (LN2033, LN2035; also A3): which of the deep's animals can be built in code from primitives and light (jellies, siphonophores, comb jellies, pyrosomes), and which need a modelled or drawn silhouette (anglerfish, vampire squid, gulper)?
- **Q-look-5** (L57): how does the floor stay calm in the figure band?
- **Q-look-7** (LN2003): how does the fight screen read as the deep and as a table a Magic player knows: where do the deck's mana sources, the creatures that stay and the attackers and blockers sit, and what light marks each?
- **Q-house-9** (LN2033, LN2035; also T7): does Pelagic's look fill the shell's 3D renderer slot, as three games do, and what does each figure's cast look like in code?
- **Q-house-16** (LN2025, LN2034): which look carries the deep away from Mothlight's night sea and Last Train's coloured nights?

## 10. Where readers disagree, and the forks

### 10.1 One question, asked by several readers

- **How much of Magic's fight a single fight keeps:** Q-kin-1, Q-kin-2, Q-magic-1, Q-magic-7, Q-foe-1 and Q-house-2 ask
  it from the games that kept it, from Magic's rules, from the foe and from the engine [counted: section 9].
- **How a block and an answer are made plain:** Q-kin-3, Q-kin-4, Q-magic-2, Q-magic-9, Q-foe-7 and Q-house-1 [counted:
  section 9].
- **What the foe is:** Q-foe-1, Q-foe-2, Q-foe-8, Q-house-3, Q-house-7 and Q-deep-3 [counted: section 9].
- **The button:** Q-mana-1 to Q-mana-9, Q-magic-4, Q-growth-5, Q-house-6 and Q-house-14 [counted: section 9].
- **Pelagic's colours:** Q-owned-1, Q-deep-6, Q-mana-8, Q-growth-4, Q-growth-9 and Q-house-5 [counted: section 9].
- **The opening hand:** Q-magic-8, Q-mana-2 and Q-mana-7 [counted: section 9].
- **What keeps Pelagic its own:** Q-kin-6, Q-owned-6, Q-deep-9, Q-deep-12, Q-house-10 and Q-house-12 [counted:
  section 9].
- **The light as the run goes down:** Q-look-6, Q-deep-11, Q-look-1 and Q-house-16 [counted: section 9].

### 10.2 Where readers lean differently

- **The foe.** kin finds that every Magic-like game read gives the foe a deck and hides its hand; foe reads the evidence
  as split and asks T5 to probe a mixed foe beside the two pure ones; engine finds that intents fit the contract with no
  core change, while a deck foe needs its hand hidden from the search and a player of its own [read: kin section 2; read:
  foe section 5; inferred: engine section 3, K6 and K7]. LN2029 settles the way: T3 drafts both and T5 probes them
  [judged].
- **Answers at instant speed.** magic finds that Arena keeps them by hiding most passes; kin finds that every game
  keeping them spent work on the wait; engine finds that core has no action in the foe's turn [read: magic section 1;
  read: kin section 1; read: engine section 1, finding 2]. An answer armed on the player's turn is the shape all three
  allow; T3 says whether it reads as Magic (LN2028) [judged].
- **How many colours.** mana finds two colours fit the count at single pips and three only with sources of two
  colours; growth finds no game read that grows a second colour from offers; owned finds Magic's five colours are its
  own as arranged and meant; deep offers the four energies and living light's hues as a palette of the deep's own [read:
  mana section 5.4; read: growth section 10; read: owned section 2; judged: deep section 1]. T2 names the colours and T3
  sets how many a deck may hold [judged].
- **The deep's palette against the yard's.** deep reads the deep's light as mostly blue; look measures that blue as the
  yard's, and takes its directions from the floor, the craft and the print [read: deep R5; counted: look section 6].
  T6 measures each treatment against table Y before it is taken (LN2034) [judged].
- **How well a computer plays a Magic fight.** kin leaned to well enough most of the time, from Duels' makers' aim,
  "excellent 99% of the time", and a historian's "pretty credible opponent most of the time" for Shandalar; foe leaned
  to weak, from Forge's makers ("easy to overcome knowing its weaknesses"), Draftsim on Arena's bot ("makes poor
  decisions") and GameSpot on the 1997 game [read: kin R5, R3; read: foe R22, R34, R18]. Both rest on aims and
  verdicts, and foe finds no source that measures a deck foe against people [read: foe section 3.1]. Read together:
  credible most of the time, beaten once its weaknesses are known; the foe fork (LN2029) turns on it, so T5's probe
  measures it (Q-foe-4, Q-foe-5), and kin's finding now says only what its sources hold [judged].
- **Why games dropped lands from the deck.** kin found no maker's reason; mana read three (Hearthstone's speed,
  Runeterra's randomness, Gwent's auction) [read: kin section 3; read: mana section 2.4]. mana's reading stands [judged].
- **A name two units met.** kin holds "shandalar" under MicroProse's game, though Shandalar is also a world of Magic's;
  foe holds Arena's bot's name, Sparky, as a character row while magic writes its look; foe's Dungeon Run and Inscryption
  rows overlap kin's as mechanic rows with no match strings; deep holds "dredge" for DREDGE, and owned writes no row for
  Magic's mechanic of that name [read: belongs/kin.json, belongs/foe.json, belongs/magic.json and belongs/deep.json, as
  each unit's report names them]. Lint refuses none of them, and the join moves no row [counted: `belongs.py lint`, exit
  0; judged].

### 10.3 Forks

Caption: each fork, its options, and what settles it [judged: from the readers named in each row].

| Fork | Options | What settles it |
|---|---|---|
| The foe (foe, engine) | a deck of its own; shown intents; a mixed foe | T3's two drafts and T5's probe (LN2029) |
| Blocks (kin, engine) | named on the player's turn against shown intents; picked inside the foe's turn | K4's sizes, and whether a Magic player reads the first on sight (T5) |
| Answers in the foe's turn (kin, magic, engine) | none; armed on the player's turn; a window and an order of answers | K5's sizes and LN2028's "kept only if the screen can make them plain" |
| Energy (engine) | core's energy read from sources; the module's own pool by colour | T3 (Q-house-4) |
| Colours a deck may hold (mana, growth) | one; two; three with sources of two colours | T3, against mana section 5.4 (Q-mana-8) |
| The button's aim (mana) | Karsten's 90% and a point a mana; another, with its reason | T3 (Q-mana-1) |
| The opening hand (magic, mana) | Magic's shuffle and mulligan; smoothed as Arena's best-of-one or Eternal | T3 (Q-mana-7, Q-magic-8) |
| Life between fights (kin, binds) | carried and healed; raised by the run; reset by the ladder | T3 (Q-kin-7, Q-house-13) |
| Who goes down (deep, binds) | a craft and its crew; a creature of the deep; a hunter | T2 (Q-deep-1), against the King Below's Wren and Mothlight's Pip |
| The look (look) | A to E, or another measured as far from the yard | T6 (Q-look-1) |

## 11. What the readers could not reach, and the gaps

### 11.1 Not reached

Caption: each source a reader tried by its page, its API and the browser, and what came back [read: the Not reached
sections of kin, foe, magic, owned, mana, growth, deep, look and engine].

- **Makers' reasons for dropping lands, for Eternal's power cards, Mythgard's burn, Faeria's tiles and Rogue Mage's
  dropped rounds:** searched, none found (kin).
- **Two interviews:** TouchArcade's 2018 one with Ben Brode answered 403 and its archived copy did not download; PC
  Invasion's on Path of Champions answered 403 and the browser met a bot check (kin).
- **How seven of the Magic-like games draw a block:** no page reached says (kin).
- **Steam's review counts for Dream Quest:** the review API redirected to the store's front page; the reviews page was
  read instead (foe).
- **The MTG Wiki's page on Arena's bot:** 403 from the page and the API, and a headless browser timed out empty (foe).
- **Into the Breach's GDC postmortem slides and Inscryption's reason for its queued row:** not opened, and not found
  (foe).
- **Rosewater's "Mana Action":** 404 at two addresses, and no archived copy (magic).
- **Arena's play screen in words at rest, and its end screen:** no page gives them in words, and pictures are barred
  (magic).
- **The makers' reasons for tapping, for a new creature's wait, for damage wearing off and for Suggest Lands' totals:**
  none read (magic).
- **Trademark mirrors and the Copyright Office's circular:** Cloudflare's challenge or an unreadable PDF; the USPTO's
  own search was read in the browser instead (owned).
- **The MTG Wiki after owned's third batch, and Rosewater's colour pie after 2021:** 403 and 404 (owned).
- **Magic Online's Limited guide, Wizards' own words on Suggest Lands and its best-of-one thread:** read through an
  archived copy, a guide in the browser, and the MTG Wiki instead (mana).
- **Karsten's 2013 tables and his 2022 code, Riot's own words on randomness, Garfield on why lands:** images, a video
  and an audio interview (mana).
- **Wildfrost's and Dicey Dungeons' offers:** a bot check and a wiki module; the browser was not tried, for one cell of
  beast's games each (growth).
- **The Smithsonian's ocean portal and NOAA's JetStream page:** 403; WHOI and NOAA's own fact pages stand in (deep).
- **The fights of Subnautica: Below Zero, Subnautica 2, Under The Waves and Narcosis, and Sphere's fight and tone:** not
  in the pages read (deep).
- **Mothlight's look, Her Mark's play look and a sealed record of the yard's looks:** no art run, backgrounds only, and
  ask `T1-yard-looks` (look).
- **Two of Panceri's plates of 1872 and the firefly squid's photographs:** the image host refused the originals (HTTP
  429), and the photographs were not fetched (look).
- **The web, for the house:** not tried, by the brief; a Magic-like turn in the yard does not exist to probe (engine).

### 11.2 The gaps the research leaves

- **The foe's strength and fairness.** No source read measures how strong a deck foe plays against people, or whether
  players resent a foe's mana trouble; Q-foe-3 and Q-foe-5 carry both to T3 and T5 [read: foe section 5; inferred: from
  the Not reached above].
- **Makers' reasons.** No reason was read for free basic lands in Limited, for class-locked rewards, for Eternal's Forge
  adding power, for tapping, for a new creature's wait, for damage wearing off, or for Suggest Lands' totals; the rows
  that need them say "not read" or "none read" [read: growth section 1; read: magic section 3].
- **Arena's play screen.** No screen of Arena was seen in play; the guides that describe it date from 2020 to 2025, so
  later patches may have moved details [read: magic sections 2 and 4].
- **Counts by rule.** magic's D3s matches a set's makers by written rules over rules text, which overcount where a
  broad pattern matches; a count by hand may move them by a few cards [read: magic section 2].
- **Nauctis after this research.** `titles/magic-cards.json` holds the Nauctis cards Scryfall listed on 2026-12-19, ten
  of them; the set's other names arrive with its release on 2027-02-05, so a stage that names cards after that date
  fills the list again [read: owned R24; inferred: owned section 1].
- **The titles tool.** A two-faced card's faces, the sets list's group labels, a worlds list and the files' "from"
  field each wait on an ask to the harness (`T1-titles-faces`, `T1-titles-items-scope`, `T1-titles-from`) [read: owned
  section 4].
- **The references.** The yard's looks stay unsealed until `T1-yard-looks`; a fresh measure from an empty cache met the
  image host's refusals in the look unit's unpaced runs (`T1-refs-originals`), though the join's paced measure of one
  reference a family, from an empty cache, gave the committed values; the midnight family is the thinnest [read: look
  section 5; counted: the gate's section, the join's measure].
- **The mana tables' limits.** The 99-card figures are not modelled; three figures miss by one source at the margin;
  the land-count fit misses by 2.75 lands on average at 60 cards, so its count is a centre, not a rule [counted: mana
  section 3.5; read: mana R3].
- **The search on a Magic-like turn.** The probe ran on the five built games, not on a Magic-like pack; A2 runs it on
  T4's pack [read: engine section 4].

## Belongs to one work

Caption: the table `python3 yard/tools/research/belongs.py table --dir docs/yard/pelagic/research` prints, over the 299 rows of `belongs/`, grouped by owner, then by kind.

| Owner | Kind | Name | Checked by | Instead | Why | Id |
|---|---|---|---|---|---|---|
| a board game (Ascension: Deckbuilding Game) | name | Ascension: Chronicle of the Godslayer | `chronicle of the godslayer` | a title of Pelagic's own | The work's first set's title; 'Ascension' alone is a dictionary word, checked by eye [read R18, R19; judged]. | growth-7 |
| a board game (Call of Cthulhu) | name | Call of Cthulhu, Chaosium's role-playing game since 1981 | `call of cthulhu` | the story of that title is public domain, but a game called Call of Cthulhu is Chaosium's | the game's title [read R81] | deep-53 |
| a board game (Deep Sea Adventure) | name | Deep Sea Adventure | `deep sea adventure` | nothing | the board game's title [read: docs/yard/delve/research/craft-build-dig.md R25] | deep-45 |
| a board game (Deep Sea Adventure) | mechanic | Divers share one supply of air, which each treasure carried drains faster, and turn back with what they hold | a copy check | air as a limit is the deep's; a shared air track drained by treasure is the board game's | the shared air [read: docs/yard/delve/research/craft-build-dig.md R25] | deep-46 |
| a board game (Dominion) | name | Dominion, the deck-building card game | eye: the title Dominion used as this game's name, a mode's, a set's or a card's, above all on a game of cards bought into a deck | a title of Pelagic's own | The work's title; a dictionary word, so the row is checked by eye [read R17; judged]. | growth-1 |
| a board game (Dominion) | mechanic | Treasure cards Copper, Silver and Gold, worth 1, 2 and 3 coins and bought from a basic supply on the table all game (Copper for nothing), beside a starter of seven Coppers and three Estates | a copy check | basic sources of Pelagic's own mana, in its own words, pulled into the deck by its own rule (LN2005), never a ladder of coin cards bought with coins | Dominion's resource ladder, which a later stage asking for a better basic source could copy whole [read R17; read: docs/yard/beast/research/growth.md R10]. | growth-2 |
| a board game (Hero Realms) | name | Hero Realms and its Fire Gems, always for sale beside the market | `hero realms`, `fire gem` | a title of Pelagic's own, and sources named in its own words | The work's title and the card it keeps for sale beside its market [read R21]. | growth-6 |
| a board game (Magic: The Gathering) | name | Magic: The Gathering, the game's name, and its short form | `magic: the gathering`, `the gathering`, `mtg` | nothing | Wizards' rules list Magic: The Gathering and Magic among its trademarks [read R3]; the game took its subtitle because Magic alone was too generic to be a trademark [read R1]; the US register holds live Magic: The Gathering marks of Wizards of the Coast LLC in classes 9, 28 and 41 [read R22]; magic alone is no match string, since it is the plain word for what a spell does [judged] | owned-1 |
| a board game (Magic: The Gathering) | name | Ravnica's ten guilds, the names players give Magic's colour pairs | `azorius`, `dimir`, `rakdos`, `gruul`, `selesnya`, `orzhov`, `izzet`, `golgari`, `boros`, `simic` | Pelagic's own names for its colour pairs, if it names them | the allied and enemy colour pages name each pair by its guild [read R32] | owned-16 |
| a board game (Magic: The Gathering) | name | Alara's shards and Tarkir's wedges, the names players give Magic's three-colour sets | `bant`, `esper`, `grixis`, `jund`, `naya`, `abzan`, `jeskai`, `sultai`, `mardu`, `temur` | Pelagic's own names for its colour sets, if it names them | the shard and wedge pages name each three-colour set [read R32] | owned-17 |
| a board game (Magic: The Gathering) | name | Planeswalker, Magic's coined word for its heroes and a card type | `planeswalker`, `planeswalkers`, `planeswalk` | a hero or a card type under Pelagic's own word | Wizards' rules list Planeswalker Decks among its trademarks [read R3]; its filing for PLANESWALKER alone is abandoned [read R22]; planeswalk is a keyword action and not a word of the dictionary [counted: CR 701 against the dictionary, section 3]; Wiktionary says planeswalker originated in Magic [read R36] | owned-20 |
| a board game (Magic: The Gathering) | name | Nauctis's peoples, orders and factions | `pinneon`, `chordatan`, `chordatans`, `decalid`, `decalids`, `desolators`, `ruiners`, `stranders`, `fathom knight`, `fathom knights`, `revenist`, `revenists`, `revenist front`, `diluvian league`, `diluvian empire`, `catamarine` | Pelagic's own peoples and factions under its own names | the guide's peoples: sealfolk, sharkfolk, squidfolk, magma elementals and their ruiners, the surface Stranders and their diving knights, the merfolk's League and the Revenist Front [read R4] | owned-28 |
| a board game (Magic: The Gathering) | name | Nauctis's products by name | `terror of the abyss`, `merfolk regiment`, `abyssal lotus` | Pelagic's own names | two of the set's four Commander decks, and its headliner card [read R5, R24] | owned-36 |
| a board game (Magic: The Gathering) | character | Magic's characters: its planeswalkers and the sea's gods and heroes | `jace beleren`, `jace`, `liliana vess`, `liliana`, `nicol bolas`, `vraska`, `urza`, `sorin markov`, `nahiri`, `garruk`, `ral zarek`, `niv mizzet`, `tezzeret`, `dovin baan`, `elspeth tirel`, `nissa revane`, `saheeli rai`, `elesh norn`, `vorinclex`, `arlinn kord`, `ob nixilis`, `davriel cane`, `kozilek`, `ulamog`, `valgavoth`, `xantcha`, `thassa`, `kiora`, `tatyova`, `talrand`, `aesi`, `koma`, `emry` | heroes and gods of Pelagic's own | the planes page names these characters [read R26]; Thassa is the god of the sea on Theros and Kiora a merfolk planeswalker of Zendikar [read R28]; Tatyova, Talrand, Aesi, Koma and Emry are legendary merfolk and serpents among the sea cards Commander players use most [read R34] | owned-25 |
| a board game (Magic: The Gathering) | character | Nauctis's gods and named characters | `cambra`, `salinae`, `lodea`, `lothea`, `ruptra`, `ethuo`, `kalekao`, `tecton`, `noble serpent`, `morgriff reven`, `morgriff`, `xeketh`, `goramou`, `captain howler` | Pelagic's own beings of the deep under its own names | the five whale gods, the dead shark god, the first ruiner and the Revenists' leader [read R4]; the wiki spells one god Lothea where the guide says Lodea [read R6]; Scryfall lists The Noble Serpent, Xeketh, Goramou and Tecton among the set's first cards [read R24]; a Commander deck holds Captain Howler, Sea Scourge [read R33] | owned-27 |
| a board game (Magic: The Gathering) | creature | Magic's coined peoples and creature types, the sea's first | `cephalid`, `cephalids`, `vodalian`, `vodalians`, `viscerid`, `viscerids`, `eldrazi`, `phyrexian`, `phyrexians` | real sea creatures (octopus, lobster, squid, shark, whale) and the myths (kraken, leviathan, sea serpent, merfolk) are nature's and every story's; Pelagic's peoples get names of its own | Cephalids were octopus-folk made to stand in for merfolk in Odyssey; Homarids are lobster-folk of Dominaria's cold waters [read R27], but homarid is also zoology's word for a lobster of its family, so it is no match string [read R36]; the planes list names the Eldrazi and Phyrexians [read R26] | owned-24 |
| a board game (Magic: The Gathering) | place | Magic's planes, the worlds its sets are set on | `alara`, `alacria`, `alkabah`, `amonkhet`, `antausia`, `aranzhur`, `arcavios`, `arkhos`, `avishkar`, `aykan`, `azgol`, `azoria`, `belenon`, `bloomburrow`, `cabralin`, `capenna`, `cridhe`, `diraden`, `dominaria`, `duskmourn`, `echoir`, `eldraine`, `equilor`, `ergamon`, `fabacin`, `fiora`, `gargantikar`, `gastal`, `gobakhan`, `ikoria`, `ilcae`, `innistrad`, `iquatana`, `ixalan`, `kaladesh`, `kaldheim`, `kamigawa`, `karsus`, `kephalai`, `kinshala`, `kodisha`, `kolbahan`, `kylem`, `kyneth`, `lorwyn`, `shadowmoor`, `luvion`, `mercadia`, `mirrankkar`, `mirrodin`, `moag`, `mongseng`, `muraganda`, `obsidias`, `parnash`, `phyrexia`, `new phyrexia`, `pyrulea`, `rabiah`, `ravnica`, `regatha`, `serra's realm`, `shenmeng`, `skalla`, `tarkir`, `tavelia`, `theros`, `thunder junction`, `tolvada`, `torwynn`, `ulgrotha`, `valla`, `vatraquaz`, `vryn`, `xerex`, `zendikar`, `strixhaven` | a world and places of Pelagic's own | the MTG Wiki's named planes [read R26]; Wizards' rules list Mirrodin, Kamigawa, Lorwyn, Zendikar, Innistrad, Ravnica, Ixalan, Dominaria, Ikoria and Kaldheim among its trademarks [read R3]; Dominaria and Zendikar are live US registrations [read R22] | owned-23 |
| a board game (Magic: The Gathering) | place | Nauctis, Magic's first underwater plane, and its set's title | `nauctis`, `sunken realm` | a sea of Pelagic's own under its own name; the real sea's zones are nature's | Nauctis: The Sunken Realm releases on 5 February 2027 as 'Magic's first underwater plane' [read R4, R5]; the name comes from 'nautical' [read R6]; the US register held no mark for it on 2026-12-19 [read R22] | owned-26 |
| a board game (Magic: The Gathering) | place | Nauctis's places | `grand marine`, `walking sea`, `aribamar`, `ferroan`, `hulldown`, `maratheon`, `piccia`, `halsia`, `bluefields`, `chasefields`, `howler's mount`, `feastmount`, `bulwark thermocline`, `hadalmaw`, `drowned world`, `noble serpent tower`, `blessed grove` | Pelagic's own places; thermocline, hadal and abyss are the real sea's words and free alone | the guide's water column and places [read R4] | owned-29 |
| a board game (Magic: The Gathering) | brand | Deckmaster, the word on Magic's card back | `deckmaster` | nothing | the word sits at the foot of every card back, added at the last minute by the chief executive [read R11]; Wizards' own filings for the word alone are dead and 'Magic the Gathering Deckmaster' is pending [read R22] | owned-7 |
| a board game (Magic: The Gathering) | logo | Magic's logo and Wizards of the Coast's logos | eye: the Magic: The Gathering wordmark as printed on packs, the card back and the site, and Wizards' own marks | a wordmark of Pelagic's own | Wizards' rules list 'their respective logos' among its trademarks [read R3]; its Fan Content Policy asks fans not to use Wizards' logos and trademarks [read R29] | owned-6 |
| a board game (Magic: The Gathering) | logo | Magic's mana symbols: the five coloured symbols and the numbered generic ones | eye: the five coloured mana symbols and the numbered grey circles printed in a card's cost | a cost in a corner is any card game's; Pelagic draws its own marks for its own colours (LN2027) | the rules define the mana symbols {W}, {U}, {B}, {R}, {G}, {C} and the numbered ones [read R3]; Scryfall's notice names mana symbols among the material that is Wizards' copyright [read R23] | owned-10 |
| a board game (Magic: The Gathering) | logo | The tap symbol and the untap symbol | `tap symbol`, `untap symbol` | turning a card to show it is used is a rule any game may hold (Eternal calls it exhausted); Pelagic draws and names its own mark | the rules define both symbols [read R3]; the untap symbol came in Shadowmoor and players read it as the tap symbol [read R10]; the patent that claimed rotating a card to bring it into play is ceased [read R2] | owned-11 |
| a board game (Magic: The Gathering) | logo | Nauctis's expansion symbol, a manta ray | eye: a manta ray as a set's symbol | a manta ray is nature's; as Pelagic's emblem or mark it would echo the set | the set's symbol is a manta ray [read R5] | owned-35 |
| a board game (Magic: The Gathering) | look | Magic's card back | eye: a brown back with four red rivets, a blue oval holding the original Magic logo, the five-colour wheel and the word Deckmaster | a card back of Pelagic's own; a patterned back of one design is any card game's | no legal card has a different back, so the back stayed unchanged even through the Eighth Edition frame revision; the oval is meant as the cover of a book of spells [read R11] | owned-8 |
| a board game (Magic: The Gathering) | look | Magic's card frame and where it puts each part | eye: a border coloured by the card's colour (gold for several), the name at the upper left, the cost as mana symbols at the upper right, the art over the upper half, the type line under the art with the set's symbol at its right, the text box over the lower half, and power and toughness as two numbers with a slash at the lower right | the parts are any card game's (a name, a cost, art, a type, rules text, attack and health); Pelagic places and draws them in a frame of its own | each colour has its own frame [read R12]; the rules place each part [read R3]; Hex: Shards of Fate was sued as 'nearly a clone' of Magic [read R15] | owned-9 |
| a board game (Magic: The Gathering) | look | Nauctis's water column as the set's tiers of feel | eye: a sunlit, cosy shallows, a high-fantasy middle sea of merfolk cities, and an abyss of horror lit by bioluminescence, under a barrier that holds the monsters down | the real zones, their light and their pressure are nature's and free; the tiers as Nauctis names and stages them are this set's | the shallows feel like Bloomburrow, the Grand Marine like Dominaria, the Abyss like Duskmourn and Innistrad, and bioluminescence lights the Abyss [read R5]; the Bulwark Thermocline holds the Abyss's horrors [read R4] | owned-34 |
| a board game (Magic: The Gathering) | look | Magic's card art, each piece as printed | eye: the painting on any Magic card, as printed or as Scryfall and Arena show it, and a picture redrawn from one | art of Pelagic's own, built in code in the client (LN2033) | Scryfall's notice names card images among the material about Magic that is Wizards' copyright [read R23]; the Fan Content Policy counts pictures and artwork as Wizards' IP and says not to use it in other games [read R29] | owned-39 |
| a board game (Magic: The Gathering) | phrase | The colour pie's words | `color pie`, `colour pie`, `mechanical color pie`, `mechanical colour pie`, `council of colors`, `wubrg` | Pelagic's own words for how its colours share out the game's effects | the colour pie names Magic's colours' flavour and mechanics, kept by a Council of Colors; WUBRG is the colours' order on the wheel [read R7]; Rosewater's Mechanical Color Pie articles of 2017 and 2021 list which effects each colour holds, updated 'from time to time' [read R8] | owned-12 |
| a board game (Magic: The Gathering) | phrase | The five colours' mottos | `peace through structure`, `perfection through knowledge`, `power through opportunity`, `freedom through action`, `growth through acceptance` | each Pelagic colour says what it wants in its own words | the MTG Wiki heads each colour with its motto [read R7] | owned-13 |
| a board game (Magic: The Gathering) | phrase | Allied and enemy colours | `allied colors`, `allied colours`, `enemy colors`, `enemy colours` | Pelagic's own words for how its colours stand to each other | neighbours on the wheel are allied, opposites enemies [read R7, R1] | owned-14 |
| a board game (Magic: The Gathering) | phrase | Basic land, Magic's term for its free sources | `basic land`, `basic lands` | the owner's own words, basic mana (belongs/own.txt) | the rules' supertype for the five land types [read R3]; Limited players get basic lands free [read R1] | owned-19 |
| a board game (Magic: The Gathering) | phrase | Magic's coined evergreen keyword words | `deathtouch`, `hexproof`, `lifelink` | the rules are any card game's: Hearthstone says Poisonous and Lifesteal, Eternal Deadly and Lifesteal, Runeterra Lifesteal, The Elder Scrolls: Legends Lethal and Drain (section 3) | each is an evergreen keyword and none is a word of the dictionary [read R13; counted: CR 702 against the dictionary, section 3] or has an entry in Wiktionary [read R36] | owned-21 |
| a board game (Magic: The Gathering) | phrase | Magic's other coined keyword words | `landwalk`, `islandwalk`, `swampwalk`, `mountainwalk`, `forestwalk`, `plainswalk`, `soulshift`, `gravestorm`, `fateseal`, `compleated`, `daybound`, `nightbound`, `fathomless descent` | the rule each names may be Pelagic's under a word of its own (LN2011) | keyword abilities, actions and ability words of the rules that are no word of the dictionary [read R3; counted: CR 701, 702 and 207.2c against the dictionary, section 3]; Wiktionary has no entry for any but compleated, an old form of compleat that Magic uses in a sense of its own [read R36] | owned-22 |
| a board game (Magic: The Gathering) | phrase | Nauctis's coined things | `hyper ox`, `deepcalling`, `godsong`, `godsongs`, `marine steel`, `cavitation sword`, `cuttleray`, `cuttlerays`, `years of crying bells`, `silk cucumber`, `silk cucumbers` | Pelagic's own gear, magic and history under its own words | the fathom knights' liquid oxygen and sword, the Revenists' summoning, the whale gods' songs, the League's alloy and steeds, and the years of civil conflict [read R4] | owned-30 |
| a board game (Magic: The Gathering) | phrase | Magic's rules text, as its cards word it | eye: a card's rules text that reads, word for word or nearly, as a Magic card's Oracle or printed text, Scryfall's text of the card read beside it | Pelagic's own wording for every rule, a rule any card game may hold included (LN2026, LN2027) | Scryfall's notice names 'the literal and graphical information' it presents about Magic as Wizards' copyright [read R23]; the Fan Content Policy counts text as Wizards' IP and says not to use it in other games [read R29] | owned-40 |
| a board game (Magic: The Gathering) | mechanic | Magic's five colours as Magic arranges and means them | a copy check | colours of mana are any card game's: Eternal has five factions with meanings of its own, Lorcana six inks; Pelagic's colours, their names and what they stand for are its own and none maps one to one onto Magic's five (LN2027) | white, blue, black, red and green on a wheel, each with its philosophy, its basic land type and its mechanics [read R7]; blue is tied to water and air and draws mana from islands [read R1] | owned-15 |
| a board game (Magic: The Gathering) | mechanic | Five basic land types, each making one colour | a copy check | the owner's basic mana (LN2005): sources free to add, named and drawn in Pelagic's world, not five land types tied one to one to five colours | Plains, Islands, Swamps, Mountains and Forests each produce one colour [read R7] | owned-18 |
| a board game (Magic: The Gathering) | mechanic | Dive, Nauctis's evasion mechanic in place of flying | a copy check | evasion is any card game's (Runeterra's Elusive, Eternal's Unblockable); dive is a plain English verb, but a rule of Pelagic's that makes an attacker hard to block takes a keyword word of its own, not Dive | Nauctis is the first premier set without flying; a creature that dives can't be blocked until it deals combat damage once while attacking [read R5] | owned-31 |
| a board game (Magic: The Gathering) | mechanic | Flow, Nauctis's cycling with a +1/+1 counter | a copy check | discarding a card to draw one is any game's; a rule of Pelagic's like it takes a word and a shape of its own | pay, discard the card, draw a card, put a +1/+1 counter on a creature, only at sorcery speed [read R5] | owned-32 |
| a board game (Magic: The Gathering) | mechanic | The five magics of Nauctis as the sea's colours | a copy check | colours tied to the sea are any sea game's; Pelagic's colours are not air, tide, brine, sound and algae magic granted by five gods | air, tide, brine, sonic and algae magic, each granted by one whale god [read R4]; the set keeps Magic's five colours, with Salinae a blue whale god [read R24] | owned-33 |
| a board game (Magic: The Gathering) | mechanic | Nauctis's fallen whale demigods: their carcasses as pockets of divinity across the ocean floor | a copy check | a whale fall is nature's: a carcass on the floor that feeds a succession of life in stages (deep R22, R23); Pelagic's fall is that one, with no god or demigod in it and no divinity or power left where it lies | whale demigods escort their chosen god, and 'when they die, their fallen carcasses create pockets of divinity across the ocean floor' [read R4]; the guide's five whale gods grant the set's five magics [read R4] | owned-38 |
| a board game (Star Realms) | name | Star Realms | `star realms` | a title of Pelagic's own | The work's title [read R20]. | growth-3 |
| a board game (Star Realms) | phrase | The trade row, Star Realms' name for the five face-up cards offered to both players | `trade row` | a row of offered cards named in Pelagic's own words | Star Realms' rules term for its market [read R20]. | growth-4 |
| a board game (Star Realms) | mechanic | A random trade row of five, refilled as cards are bought, beside a pile of Explorers always for sale at 2 that give 2 Trade | a copy check | offers by Pelagic's own rule (LN2008, LN2031), and any better basic source set by its own mana | Star Realms' offer and its always-available better source [read R20; read: docs/yard/last-train/research/growth.md R12]. | growth-5 |
| a board game (Vampire: The Eternal Struggle) | name | Vampire: The Eternal Struggle, first sold as Jyhad, Richard Garfield's second trading card game, made with no land cards | `vampire the eternal struggle`, `jyhad`, `vtes` | nothing | Garfield's interview of 2001 on why it has no land [read: mana R9] | mana-8 |
| a company (China State Shipbuilding Corporation) | name | Fendouzhe, also called Striver | `fendouzhe` | a craft of the game's own | the bathyscaphe its builder made, at the Challenger Deep in 2020 [read R50] | deep-74 |
| a company (Hasbro) | brand | Hasbro, Wizards' parent company | `hasbro` | nothing | Wizards of the Coast LLC is a subsidiary of Hasbro, Inc. [read R4]; Hasbro bought Wizards in 1999 [read R1] | owned-3 |
| a company (OceanGate) | name | Titan, OceanGate's submersible, lost with all five aboard on 18 June 2023 | `oceangate`, `titan submersible` | nothing | the 2023 loss, recorded as fact [read R51] | deep-75 |
| a company (Wizards of the Coast) | brand | Wizards of the Coast, its name and short form | `wizards of the coast`, `wotc` | nothing | the publisher, a subsidiary of Hasbro, named in every notice [read R3, R4] | owned-2 |
| a film (20,000 Leagues Under the Sea, 1954) | look | The Nautilus as Disney's 1954 film pictured it | eye: a submarine drawn after the 1954 film's Nautilus | Verne's text, Nemo and the Nautilus as Verne wrote them are public domain in the USA; a craft of the game's own design | a modern adaptation of a public-domain novel [read R77, R82] | deep-50 |
| a film (Finding Nemo, 2003) | name | Finding Nemo | `finding nemo` | Nemo is Verne's captain's name and public domain; the film's title and its fish are Pixar's | the film's title [read R89] | deep-49 |
| a film (Sphere, 1998) | name | Sphere | eye: the title 'Sphere' on the game or an act, read by eye | nothing | the film's title, after Michael Crichton's novel [read R73] | deep-32 |
| a film (The Abyss, 1989) | name | The Abyss | eye: the title 'The Abyss' on the game, an act or a card, read by eye | the abyss as the zone's name is nature's | the film's title [read R72] | deep-30 |
| a film (The Abyss, 1989) | character | The Abyss's non-terrestrial intelligences, glowing beings in the deep | `non-terrestrial intelligence`, `non-terrestrial intelligences` | beings of the deep of the game's own, never an alien intelligence named so | the film's name for its beings [read R72] | deep-31 |
| a film (The Meg, 2018) | name | The Meg | `the meg` | the megalodon is a real extinct shark and nature | the film's title, after Steve Alten's novel of 1997 [read R75] | deep-48 |
| a film (Underwater, 2020) | name | Underwater, and its station Kepler 822 of Tian Industries at the bottom of the Mariana Trench | `kepler 822`, `tian industries` | the trench is nature; a station of the game's own | the film's station and company [read R74] | deep-33 |
| a person (Carl Chun) | person | Carl Chun | `carl chun` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the Valdivia expedition [read R38] | deep-65 |
| a person (Don Walsh) | person | Don Walsh | `don walsh` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | Trieste's crew in 1960 [read R40] | deep-59 |
| a person (Edith Widder) | person | Edith Widder | `edith widder` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the 2012 film of a living giant squid [read R47] | deep-63 |
| a person (Frank Karsten) | person | Frank Karsten, the writer of the published mana tables this research rebuilds | `frank karsten`, `karsten` | the method, counting sources drawn by the hypergeometric law, is mathematics and free; his name is not for a card or a character | the author of the articles read [read: mana R1, R2, R3, R4, R5] | mana-7 |
| a person (George Nares) | person | George Nares | `george nares` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | HMS Challenger's captain [read R37] | deep-66 |
| a person (Jacques Piccard) | person | Jacques Piccard | `jacques piccard` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | Trieste's crew in 1960 [read R40] | deep-58 |
| a person (James Cameron) | person | James Cameron | `james cameron` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | Deepsea Challenger's pilot in 2012 and The Abyss's director [read R46, R72] | deep-60 |
| a person (Mark Rosewater) | person | Mark Rosewater, Magic's head designer, whose column defends mana screw | `mark rosewater`, `rosewater` | the reasons he gives for variance in a resource drawn from the deck are any designer's to weigh; his name is not for a card or a character | the author of the column read [read: mana R8] | mana-15 |
| a person (Marshall Sutcliffe) | person | Marshall Sutcliffe, the writer of Wizards' guide to booster draft | `marshall sutcliffe`, `sutcliffe` | his figures are read as directions; his name is not for a card or a character | the author of the guide read [read: mana R6] | mana-18 |
| a person (Otis Barton) | person | Otis Barton | `otis barton` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the Bathysphere's designer, who dived with Beebe [read R39] | deep-57 |
| a person (Reid Duke) | person | Reid Duke, the writer of the land-count articles on Wizards' site and on TCGplayer | `reid duke` | his figures are read as directions with his reasons; his name is not for a card or a character | the author of the articles read [read: mana R7, R10] | mana-17 |
| a person (Richard Garfield) | person | Richard Garfield, the designer of Magic, who says he wanted no land in his next game | `richard garfield` | his reason is read and weighed; his name is not for a card or a character | the interview and the essay read [read: mana R9, R25] | mana-16 |
| a person (Robert Ballard) | person | Robert Ballard | `robert ballard` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | Titanic's finder [read R44] | deep-64 |
| a person (Sylvia Earle) | person | Sylvia Earle | `sylvia earle` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the JIM suit dive of 1979 [read R43] | deep-62 |
| a person (Tsunemi Kubodera) | person | Tsunemi Kubodera | `kubodera` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the 2004 photographs and the 2012 film of a living giant squid [read R26, R47] | deep-67 |
| a person (Victor Vescovo) | person | Victor Vescovo | `vescovo` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the Five Deeps Expedition [read R49] | deep-61 |
| a person (William Beebe) | person | William Beebe | `beebe` | an explorer of the game's own; a real dive may be told as history, without the person's name, face or words | the naturalist of the Bathysphere's dives [read R39] | deep-56 |
| a short story (Dagon, H. P. Lovecraft) | name | Dagon: a castaway on a risen sea floor, a monolith, and a vast creature that comes to it | `dagon` | free to use as public domain; a choice, since the Lovecraftian sea is the deep games' most spent frame | the story, of 1917, first published in 1919 [read R79]; no evidence that anyone owns Lovecraft's copyrights [read R80] | deep-51 |
| a short story (The Call of Cthulhu, H. P. Lovecraft) | name | Cthulhu and R'lyeh, the sunken city where he sleeps | `cthulhu`, `r'lyeh` | free to use as public domain; a choice, since the Lovecraftian sea is the deep games' most spent frame | the story, first published in 1928, and its being and city [read R79]; public domain in the USA [read R82] | deep-52 |
| a short story (The Shadow over Innsmouth, H. P. Lovecraft) | name | The Deep Ones, Innsmouth, Devil Reef and the undersea city Y'ha-nthlei | `deep ones`, `innsmouth`, `devil reef`, `y'ha-nthlei` | free to use as public domain; a choice, and 'the deep ones' in Pelagic's own text would read as Lovecraft's | the story's beings, town, reef and city [read R79]; public domain in the USA [read R82] | deep-54 |
| a short story (The Temple, H. P. Lovecraft) | mechanic | A U-boat commander of the First World War, his boat sunk to the floor, walks in a diving suit to the temple of a sunken city | a copy check | free to use as public domain; a choice | the story, first published in 1925 [read R79]; public domain in the USA [read R82] | deep-55 |
| a site (ChannelFireball) | brand | ChannelFireball, the site that first ran Karsten's mana articles | `channelfireball`, `channel fireball` | nothing | the site of the 2013, 2017 and 2018 articles [read: mana R2, R4, R5] | mana-9 |
| a site (Deconstructor of Fun) | brand | Deconstructor of Fun, a site on the business of games | `deconstructor of fun` | nothing | its account of Runeterra's reveal [read: mana R22] | mana-13 |
| a site (HearthPwn) | brand | HearthPwn, a Hearthstone fan site | `hearthpwn` | nothing | its notes of the 2013 panel [read: mana R21] | mana-12 |
| a site (MTG Arena Zone) | brand | MTG Arena Zone, a guide site for Arena | `mtg arena zone`, `arena zone` | nothing | the guide read for Arena's land button [read: mana R14] | mana-11 |
| a site (MTG Melee) | brand | MTG Melee, a tournament site whose decklists Karsten's 2022 regression counts | `mtg melee` | nothing | the population of the regression [read: mana R3] | mana-19 |
| a site (TCGplayer) | brand | TCGplayer, the store and site that runs the 2021 and 2022 articles | `tcgplayer`, `tcg player` | nothing | the site of the 2021 and 2022 articles [read: mana R1, R3, R10] | mana-10 |
| a television series (Avatar: The Last Airbender) | phrase | The bending verbs of Avatar: The Last Airbender, keywords on Magic's Avatar cards | `waterbend`, `waterbending`, `waterbender`, `airbend`, `airbending`, `earthbend`, `earthbending`, `firebend`, `firebending` | a word of Pelagic's own, if any of its rules shapes water | the rules hold airbend, earthbend and waterbend as keyword actions and firebending as a keyword ability, and name Avatar: The Last Airbender and its related titles as Viacom's trademarks [read R3] | owned-37 |
| a video game (ABZU) | name | ABZU | `abzu` | the Sumerian deep, Abzu, is myth and free in a story of its own; as a game's title it is Giant Squid's | the game's title, taken from the Sumerian deep [read R63, R87] | deep-19 |
| a video game (ABZU) | look | ABZU's lone diver among vast schools of fish | eye: a small diver in a white suit swimming through sunlit cyan water among whales and great spiralling schools of flat-shaded fish, shafts of light through kelp, coral in pink and orange | the deep, not the sunlit reef; no lone diver in a white suit leading a school; a school of fish is nature and any game's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R38, words mine]. | look-3 |
| a video game (Astralight: Pilgrim's Duel) | name | Astralight: Pilgrim's Duel, a roguelike that shares its cards with a card game | `astralight` | Pelagic's own words | Its store page's title [read: kin R44]. | kin-30 |
| a video game (Barotrauma) | name | Barotrauma | `barotrauma` | the medical word for injury from pressure may describe such an injury in prose; as a title, a card's name or a keyword it names FakeFish's game | the game's title [read R61, R92] | deep-7 |
| a video game (Barotrauma) | name | Barotrauma's Europa: the Europa Coalition, the Jovian Separatists, the Children of the Honkmother, the Church of the Husk and the Eye of Europa | `europa coalition`, `jovian separatists`, `honkmother`, `church of the husk`, `eye of europa` | Europa itself is a real moon and nature; the factions and the goal are the game's own | the game's factions and goal [read R61] | deep-8 |
| a video game (Barotrauma) | look | Barotrauma's submarine cutaway and its round sonar | eye: a submarine drawn side-on as a cutaway of rooms with its crew walking the decks, red emergency light inside, a round green sonar screen with returns, a monster's outline outside | no side-on cutaway of a crewed submarine's rooms, no green round sonar as the main screen; sonar as an idea is any game's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R41, words mine]. | look-6 |
| a video game (Barotrauma) | mechanic | A crew runs a submarine from inside, with oxygen, power, weapons and hull integrity simulated; breaches flood rooms, and a diver in a deep flooded room is crushed | a copy check | damage to a craft as the player's health is any sub game's; Pelagic's fight is a card fight, not a crew simulation | Barotrauma's simulation [read R61] | deep-9 |
| a video game (Bathyscraft) | name | Bathyscraft | `bathyscraft` | nothing | the game's title [read R95] | deep-39 |
| a video game (Bathyscraft) | mechanic | A small submarine grown from cards as rooms, going down to the bottom under rising pressure | a copy check | cards played as spells and creatures in a fight, not rooms of a craft | Bathyscraft's store description [read R95] | deep-38 |
| a video game (Beyond Blue) | name | Beyond Blue | `beyond blue` | nothing | the game's title [read R69, R92] | deep-25 |
| a video game (Beyond Blue) | look | Beyond Blue's documentary blue ocean and its lab interface | eye: documentary-real blue open water with sperm whales and a diver, a vent's lights in the dark, a research submersible's round hatch, a scanner interface on a lab screen | the real deep drawn in Pelagic's own way, not a documentary rendering; no lab-screen scanner interface | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R45, words mine]. | look-10 |
| a video game (BioShock) | name | BioShock and its city Rapture, built under the Atlantic in 1946 by Andrew Ryan, and its Little Sisters | `bioshock`, `rapture`, `andrew ryan`, `little sisters` | a city under the sea is the genre's and Atlantis is myth; a fallen city built for a free society is BioShock's | the game, its city, founder and characters; the store page read is BioShock Remastered's [read R71, R93] | deep-23 |
| a video game (Cobalt Core) | name | Cobalt Core, the game's title | `cobalt core` | a ship that fights other ships is a free premise; this title is its makers' | [read: foe R13] | foe-8 |
| a video game (Cobalt Core) | look | Cobalt Core's two pixel ships facing each other | eye: two small pixel-art ships seen from above, one at the top and one at the bottom, each a row of part tiles; a red or blue starfield; animal crew portraits at the left | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no two pixel ships in columns | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R53, words mine]. | look-18 |
| a video game (Cobalt Core) | mechanic | Cobalt Core's ships on facing rows: shots fired from a cannon's place, the foe's next actions shown, evasion spent as a status to slide out of a shot | a copy check | a foe's shown next action is free; ships sliding along facing rows to dodge shots aligned to cannon positions are Cobalt Core's | [read: foe R11, R13; read: docs/yard/delve/research/deckbuilders.md R21] | foe-9 |
| a video game (DAVE THE DIVER) | name | DAVE THE DIVER and its chef Bancho | `dave the diver`, `bancho` | real blue holes are landforms and nature | the game's title and its chef [read R64] | deep-20 |
| a video game (Dicey Dungeons) | name | Dicey Dungeons | `dicey dungeons` | a title of Pelagic's own; dice as a resource are any game's | The work's title; its starters and slots are beast's reading [read: docs/yard/beast/research/growth.md R18, R19]. | growth-16 |
| a video game (Diluvion: Resubmerged) | name | Diluvion | `diluvion` | nothing | the game's title [read R70, R92] | deep-27 |
| a video game (Diluvion: Resubmerged) | look | Diluvion's brass submarine under a drowned world's ice | eye: a riveted brass submarine cruising a blue drowned world under a ceiling of ice; its crew as painted portraits on the ship's panels | no brass storybook submarine under an ice ceiling, no crew portrait panels framed as Diluvion frames them | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R48, words mine]. | look-13 |
| a video game (Dream Quest) | name | Dream Quest, the game's title | `dream quest` | a dungeon whose monsters play cards from decks of their own is a free premise; this title is its maker's | [read: foe R15, R16] | foe-10 |
| a video game (DREDGE) | name | DREDGE | `dredge` | dredging as the act of the real trade may be told in prose; as a title, a card's name or a rules word it names the game | the game's title [read R58, R92] | deep-10 |
| a video game (DREDGE) | creature | Aberrations, DREDGE's mutated catch, fish with many eyes | `aberration`, `aberrations` | deep creatures of the game's own, named in its own words | the game's name for its mutated fish [read R58] | deep-12 |
| a video game (DREDGE) | place | DREDGE's archipelago: The Marrows, Greater Marrow, Little Marrow and Blackstone Isle | `the marrows`, `greater marrow`, `little marrow`, `blackstone isle` | the game's own places | the starting region and its places [read R59] | deep-11 |
| a video game (DREDGE) | interface | DREDGE's trawler and its grid of a hold | eye: a small fishing boat on a fog-green sea at dusk in soft low-polygon shapes; the cargo hold drawn as a grid in which caught fish are fitted like tiles; aberrant fish and a lighthouse | no fishing boat on a fog-green sea, no hold drawn as a grid of tiles; a deck of cards is Pelagic's inventory | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R39, words mine]. | look-4 |
| a video game (DREDGE) | mechanic | Panic: fear rises at night away from docks and light and, stage by stage, brings phantom hazards and monsters; it falls by day, near light and when docked | a copy check | dread in the dark is the deep's; a staged fear meter that spawns hazards is DREDGE's (and kin to Sunless Sea's terror) | the wiki's account of panic [read R59] | deep-13 |
| a video game (Eternal Card Game) | name | Eternal Card Game, Dire Wolf Digital's game | `eternal card game` | none needed: "eternal" alone is a dictionary word and not matched | Its store page's title [read: kin R46]. | kin-16 |
| a video game (Eternal Card Game) | look | Eternal's painted arena board | eye: a painted round arena board seen from above with cards of painted fantasy portraits in a row across its middle, life in shields at either end, a draft and forge menu over painted heroes | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; a row of creatures facing a row is any card game's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R54, words mine]. | look-19 |
| a video game (Eternal Card Game) | phrase | Sigil, Eternal's name for its basic power cards, one for each of its factions | `sigil`, `sigils` | a basic source of one colour is any card game's; its name is the game's own to coin | the Eternal Wiki's page on power [read: mana R19] | mana-4 |
| a video game (Eternal Card Game) | mechanic | A run's deck drafted one card in three, 25 times, held to the first faction for four picks, forced to a second at the sixth, then locked to those two, with 15 power added by the game (Eternal's Forge) | a copy check | offers that lean to the deck's colours and never lock (LN2031), and sources set by the player's own button (LN2006) | Forge's draft and its power, the nearest read to a game that sets a deck's sources for the player [read R8]. | growth-9 |
| a video game (Eternal Card Game) | mechanic | Eternal's influence and Market: a power card gives one power and one influence of a faction, a card asks for influence apart from its cost, and merchants fetch from a small Market | a copy check | a source that pays and gates a colour is the kind of rule any card game may hold; influence counted apart from cost, and the Market, are Eternal's | The game's rules [read: kin R30, R33, R35]. | kin-17 |
| a video game (Eternal Card Game) | mechanic | Eternal's opening hand: the first seven always hold a power card and a non-power card, and the one redraw of seven holds two, three or four power cards, each a third of the time; a deck is at least a third power and a third non-power | a copy check | smoothing the opening hand of a deck that holds its own mana is open to any digital card game; these numbers are Eternal's | the Eternal Wiki's Basic Gameplay and Power pages [read: mana R18, R19] | mana-5 |
| a video game (Faeria) | name | Faeria, Abrakam's card game | `faeria` | Pelagic's own words | Its store page's title [read: kin R46, R42]. | kin-26 |
| a video game (Faeria) | look | Faeria's hexagon board built tile by tile | eye: a hexagon board that the players build tile by tile from forest, lake, mountain and desert, creatures standing on the hexes, wells of a resource at the corners | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no board of land hexes built by the players | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R56, words mine]. | look-21 |
| a video game (Faeria) | mechanic | Faeria's board: a hex map built from land tiles placed by a power wheel, wells that give more mana, creatures that move | a copy check | none: Pelagic's mana is in its deck (LN2003, LN2005) | The game's rules [read: kin R42]. | kin-27 |
| a video game (Fathom Reach) | name | Fathom Reach, and its Pressure-Heart | `fathom reach`, `pressure-heart` | nothing | the game's title and its goal [read R95] | deep-35 |
| a video game (Fathom Reach) | mechanic | A salvage sub fights chamber by chamber down into sea-floor bases to the core that seals each, a Pressure-Heart; every foe shows its next move; hull Integrity carries across chambers; a branching sonar chart; a chosen Pressure; a base other players raid | a copy check | a descent through the sea's own zones in a fight that plays like Magic; no raid on bases to their core | Fathom Reach's store description [read R95] | deep-34 |
| a video game (Forge) | name | Forge's Adventure mode, the open-source engine's Shandalar remake | `forge adventure` | a run of Pelagic's own; "forge" alone is a dictionary word and not matched | The mode's own documentation [read: kin R13]. | kin-9 |
| a video game (Forge) | name | Mana shards, Forge Adventure's own resource that pays for items and abilities | `mana shard`, `mana shards` | a resource of Pelagic's own words (LN2011) | Its documentation calls it "a custom resource created for Adventure Mode" [read: kin R16]. | kin-10 |
| a video game (GWENT: The Witcher Card Game) | name | Gwent, and its single-player expansion Rogue Mage | `gwent`, `rogue mage` | Pelagic's own words | Its store pages' titles [read: kin R46, R37]. | kin-18 |
| a video game (GWENT: The Witcher Card Game) | look | GWENT's two-row wooden board | eye: a long wooden board split into rows on each side, gold-framed cards of gritty medieval art in each row, a leader portrait at the side, fire and smoke over the board | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no long wooden board of rows with gold frames | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R55, words mine]. | look-20 |
| a video game (GWENT: The Witcher Card Game) | mechanic | Gwent's fight: units on two rows scored as points, best of three rounds, ended by passing | a copy check | none: Pelagic's fight plays like Magic (LN2003) | The game's rules [read: kin R36]. | kin-19 |
| a video game (GWENT: The Witcher Card Game) | mechanic | Gwent's provisions: each card has a provision cost and the deck a limit (150 and the leader's share, 25 cards at least), so cards are paid for in deck building and the fight has no mana | a copy check | a deck-building budget is any card game's; Gwent's numbers and its word for them are not taken | the makers' own design article [read: mana R23] | mana-6 |
| a video game (Hearthstone) | name | Hearthstone, and its Dungeon Run mode | `hearthstone`, `dungeon run` | Pelagic's own words for its game and its run | The game's and the mode's names [read: kin R18, R19]. | kin-11 |
| a video game (Hearthstone) | look | Hearthstone's board: a game opened from a box, cards that slam down, a board with corners to play with, a Taunt minion set in a shield | eye: a tavern table in a box, with clickable corners, cards that slam and shake the board, a guarding minion in a shield | a guard drawn on the guarding piece is any card game's cue; the box, the playable corners and the shield frame are Hearthstone's | The game's account of its board, and its Taunt page [read: kin R18, R20]. | kin-31 |
| a video game (Hearthstone) | phrase | Mana Crystal, Hearthstone's name for its resource, one more gained each turn up to ten | `mana crystal`, `mana crystals` | a resource that grows by itself each turn is common to several card games; the name is Hearthstone's | the makers' panel of 2013 and the Hearthstone Wiki [read: mana R20, R21] | mana-3 |
| a video game (Hearthstone) | mechanic | Dungeon Run's bosses: eight a run from the forty-two in the wiki's table, each with a hero power of its own and a themed deck that grows with the player's, the last boss starting with two mana crystals | a copy check | a boss with a rule of its own and a deck built to use it is common (Eternal's Gauntlet, Path of Champions); these bosses, their powers and the run of eight are Hearthstone's | [read: foe R23, R25] | foe-12 |
| a video game (Hearthstone) | mechanic | Mercenaries' shown abilities: in its Bounty encounters each foe's chosen ability and the order of play are shown, updated as the player chooses | a copy check | a shown next act for each foe on a board of units is free; three abilities a mercenary, chosen together and resolved in a shown order, are Mercenaries' | [read: foe R35] | foe-15 |
| a video game (Hearthstone) | mechanic | After each boss, three bundles of three cards, each drawn from one of a class's twelve themed buckets; a bucket taken comes more often after, its key card in the first bundle (Dungeon Run) | a copy check | rewards that lean to the deck's colours by a stated weight and never to nothing (LN2031), by a rule of Pelagic's own, never themed three-card bundles from class buckets | Dungeon Run's reward, which a later stage asking how rewards lean could copy whole [read R1, R2]. | growth-8 |
| a video game (Hearthstone) | mechanic | Dungeon Run's shape: a 10-card class starter, one of three bundles of three themed cards after each win, passives after rounds 1 and 5, treasures after rounds 3 and 7, eight bosses with hero powers, one loss ends the run | a copy check | a small starter grown by picks against harder foes is the kind's; picking bundles of three by class, and its treasures and passives at set rounds, are Dungeon Run's | The mode's rules [read: kin R19, R22, R48]. | kin-12 |
| a video game (In Other Waters) | name | In Other Waters and its biologist Ellery Vas | `in other waters`, `ellery vas` | nothing | the game's title and heroine [read R65] | deep-21 |
| a video game (In Other Waters) | interface | In Other Waters' world drawn as a dive suit's map display | eye: the whole screen a diving suit's display: a teal field of contour lines, circles and yellow markers, gauges in a row, the creatures read only as text | the creatures are drawn and seen; no teal contour-map display standing in for the world | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R43, words mine]. | look-8 |
| a video game (Inscryption) | name | Inscryption, the card game whose first act is a roguelike | `inscryption` | Pelagic's own words | Its store page's title [read: kin R46]. | kin-28 |
| a video game (Inscryption) | look | Inscryption's candlelit table and its captor's eyes | eye: cards played on a wooden table in a dark cabin by candlelight, a looming captor's glowing eyes across it, four lanes of card slots, a brass scale for damage | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; lanes of slots are any game's, a dark cabin table and a scale for damage are Inscryption's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R50, words mine]. | look-15 |
| a video game (Inscryption) | mechanic | Inscryption's foe: a script of cards set a turn early in a back row, then moving forward into the lanes to face the player's | a copy check | showing the foe's next play a turn early is free; a back row that feeds the lanes on a board of columns is Inscryption's | [read: docs/yard/delve/research/deckbuilders.md R6] | foe-13 |
| a video game (Inscryption) | mechanic | A side deck of ten free resource cards, drawn instead of the main deck when the player chooses and sacrificed to pay (Inscryption's Squirrels) | a copy check | basic mana in the one deck with the spells (LN2028) | Inscryption's free resource outside the deck, the nearest read to a free basic source [read: docs/yard/beast/research/growth.md R20]. | growth-10 |
| a video game (Inscryption) | mechanic | Card choices shown face down with only the cost, or only the tribe, visible (Inscryption's Cost Choice and Tribe Choice) | a copy check | offers shown by Pelagic's own rule, leaning by a stated weight (LN2031) | Two of Inscryption's card choice variants, a way to steer offers without seeing them [read R24]. | growth-11 |
| a video game (Inscryption) | mechanic | Inscryption's fight: creatures paid in blood by sacrificing others, four lanes fought across, a scale tipped five teeth ahead, the foe's next cards shown a turn early | a copy check | a foe's next play shown early is the foe fork's (LN2029); sacrifice as the cost, lanes across and the scale are Inscryption's | The game's rules [read: docs/yard/delve/research/deckbuilders.md R6; read: docs/yard/delve/research/deckbuilders.md R7]. | kin-29 |
| a video game (Into the Breach) | name | Into the Breach, the game's title | `into the breach` | a foe whose next blow is shown before the player moves is any game's; this title is its makers' | Its title and its telegraphed attacks [read: foe R3, R5]. | foe-1 |
| a video game (Into the Breach) | creature | The Vek, Into the Breach's giant monsters | `vek` | giant creatures that rise to attack in waves are a trope; this name for them is Into the Breach's | The game's foes, as its encyclopedia entry names them [read: foe R5]. | foe-2 |
| a video game (Into the Breach) | mechanic | Into the Breach's shown blows: each foe's attack marked on the grid before the player moves, turned aside by pushing foes so the blow lands elsewhere | a copy check | showing a foe's next blow is free (Slay the Spire, Cobalt Core and Mercenaries show one); redirecting it by shoving foes on a grid is Into the Breach's | [read: foe R4, R5] | foe-3 |
| a video game (Iron Lung) | name | Iron Lung, the game and its submarine | `iron lung` | the medical device of the same name is real; as a craft's or a game's name it is Szymanski's | the game's title and its sub's nickname [read R60] | deep-16 |
| a video game (Iron Lung) | look | Iron Lung's windowless rust-red cabin and its grainy photographs | eye: the inside of a tiny riveted submarine with no window, rust-red and near-black, lit by dials; a grainy monochrome photograph of the outside on a small screen; a coordinate chart | the craft may be seen from outside, and the deep shown, not withheld; no camera that returns grey stills; a lamp and dials are any submarine's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R40, words mine]. | look-5 |
| a video game (Iron Lung) | mechanic | A windowless submarine steered blind by a map and a camera's still photographs through an ocean of blood on a desolate moon | a copy check | seeing by sonar or a camera is any deep game's; no windowless sub steered by photographs | Iron Lung's premise [read R60] | deep-17 |
| a video game (Lagan Salvage Run) | name | Lagan Salvage Run | `lagan salvage run` | nothing | the game's title [read R95] | deep-37 |
| a video game (Lagan Salvage Run) | mechanic | A co-op crew loots a sinking wreck before the water rises, its deck built from cards found as it pushes in; runs from shared seeds | a copy check | a solo descent, not a raid on a wreck before the water rises | Lagan Salvage Run's store description [read R95] | deep-36 |
| a video game (Legends of Runeterra) | name | Legends of Runeterra, and its Path of Champions mode | `runeterra`, `path of champions` | Pelagic's own words for its game and its run | The game's and the mode's names [read: kin R23, R24]. | kin-13 |
| a video game (Legends of Runeterra) | phrase | The words "attack token" and "spell mana", Runeterra's names for the two | `attack token`, `spell mana` | Pelagic's own words (LN2011) | The game's terms [read: kin R23, R25]. | kin-15 |
| a video game (Legends of Runeterra) | mechanic | After the first combat, three options of two copies of another champion and two copies each of two cards of the champion's archetype (Path of Champions' Reinforcement) | a copy check | rewards by Pelagic's own rule (LN2008, LN2031) | Path of Champions' fixed reward node [read R5]. | growth-13 |
| a video game (Legends of Runeterra) | mechanic | Runeterra's attack token, which alternates attack and defence each round, and its spell mana, up to three unspent mana kept for spells | a copy check | mana that grows or empties as Magic's does is any card game's; an attack that alternates by round, and unspent mana banked for spells, are Runeterra's | The game's rules [read: kin R23, R29]. | kin-14 |
| a video game (Magic Duels) | name | Magic Duels, the 2015 successor to Duels of the Planeswalkers | `magic duels` | none: a Magic product's name | Its store page's title [read: kin R46, R9]. | kin-8 |
| a video game (Magic: The Gathering (MicroProse, 1997)) | name | Shandalar, the name players and its wiki give MicroProse's 1997 Magic game | `shandalar` | a run of Pelagic's own through the sea; Shandalar is also a plane of Magic's, which the titles lists hold | The game is "often referred to as Shandalar" [read: kin R1, R2]. | kin-2 |
| a video game (Magic: The Gathering (MicroProse, 1997)) | name | ManaLink, the multiplayer upgrade, and the mana links won in towns that raise the player's life | `manalink`, `mana link`, `mana links` | life raised by what the run wins is the kind's; the name is Shandalar's | The upgrade and the town rewards [read: kin R1, R4]. | kin-4 |
| a video game (Magic: The Gathering (MicroProse, 1997)) | character | Arzakon, the five-colour planeswalker who is the campaign's last foe | `arzakon` | a last foe of Pelagic's own | The campaign's final antagonist [read: kin R1, R2]. | kin-3 |
| a video game (Magic: The Gathering (MicroProse, 1997)) | mechanic | Copies of a card allowed by the deck's size (one under 20 cards, two under 40, three under 60, four from 60), and a short deck padded with random basic lands for a duel and taken back after | a copy check | a deck size and copy rule of Pelagic's own, if any, set by its own reasons | Shandalar's two deck limits, which a later stage pricing a thin deck could copy whole [read R9]. | growth-12 |
| a video game (Magic: The Gathering (MicroProse, 1997)) | mechanic | Shandalar's run: cards won from foes by ante on a real-time map of five coloured terrains, towns held by colour, five colour wizards who send minions at towns, life from 10 raised by town links | a copy check | a run of fights for cards on a map is the kind's; wagering cards, towns held by colour and the five-wizard order are Shandalar's | The campaign as its pages describe it [read: kin R1, R3, R4]. | kin-5 |
| a video game (Magic: The Gathering - Duels of the Planeswalkers 2012) | name | Duels of the Planeswalkers, Stainless Games' Magic series | `duels of the planeswalkers` | none: a Magic product's name; Pelagic names its own modes | The 2012 release's store title, the series' name on the MTG Wiki [read: kin R46, R6]. | kin-6 |
| a video game (Magic: The Gathering - Duels of the Planeswalkers 2012) | interface | The response timer of Duels of the Planeswalkers: a brief timer after every action, which any player may pause to answer | eye: a short timer bar after every action, with a control to pause it and answer | a pause in which the player may answer the foe's act is any digital card game's; Duels' timer bar as drawn is its own | The series' account of its timer [read: kin R5]. | kin-7 |
| a video game (Magic: The Gathering Arena) | name | Magic: The Gathering Arena, the digital release, and its short forms | `magic: the gathering arena`, `mtg arena`, `mtga` | nothing | Wizards' digital release of Magic [read R30]; this row holds the name only, and Arena's interface is listed in look rows of its own | owned-4 |
| a video game (Magic: The Gathering Arena) | character | Sparky, the practice bot of Magic: The Gathering Arena | `sparky` | a computer opponent to practise against is any game's; this name for it is Arena's | [read: foe R34] | foe-14 |
| a video game (Magic: The Gathering Arena) | look | Arena's dress of the table: a portrait avatar for each player, an animated companion (once called a pet) at each side, a set-themed playing field, card sleeves and emotes | eye: each side of the table with its avatar, an animated creature or object at the left for the player and the right for the opponent, and a moving backdrop themed to a set | A portrait for each side and a backdrop are any digital card game's; Arena's avatars, companions, playing fields and sleeves are its own and Magic's | The look of Arena's table, which the MTG Wiki likens at its start to Hearthstone's [read: magic R22, R40]. | magic-5 |
| a video game (Magic: The Gathering Arena) | look | Arena's battlefield keyword icons: small icons on a creature in play for its evergreen keywords | eye: a small icon for each keyword on a creature on the battlefield, shown on the MTG Wiki in a picture this unit did not fetch | Marking a creature's keywords where it stands is any digital card game's; Pelagic's marks and the words they stand for are its own | Arena's way of showing keywords in play [read: magic R22]. | magic-8 |
| a video game (Magic: The Gathering Arena) | look | Sparky, Arena's guide in the tutorial and its practice opponent: a small glowing sprite that comments on the board and answers emotes | eye: a little glowing sprite, described by the MTG Wiki as a cat and by Wizards as an orb | A guide who teaches the first fights, and a practice foe, are any game's; Arena's sprite, its look and its name are Arena's | The face of Arena's teaching [read: magic R22, R40]. | magic-9 |
| a video game (Magic: The Gathering Arena) | interface | Arena's phase ladder: the turn's steps as icons beside each avatar, with stops set by a click and lit orange on the player's turn and blue on the opponent's | eye: a column of small icons by each avatar: dots for the beginning and end, rectangles for the main phases, a sword, a shield and an explosion for combat's steps; a lit stop orange or blue | Showing a turn's steps in order, and letting a player stop in one, is any digital card game's; Pelagic's steps, their marks and their colours are its own | Arena's own way of drawing Magic's steps and stops [read: magic R26, R27]. | magic-1 |
| a video game (Magic: The Gathering Arena) | interface | Arena's pass button and pass-turn arrow: a large orange button at the bottom right that passes priority, and an orange arrow beside it that passes the whole turn | eye: a large orange button in the bottom right corner, which a guide calls Next, and a smaller orange arrow by it | A button that ends the player's part and moves the game on is any digital card game's; Pelagic's button, its place, colour and words are its own | The button a player presses most in Arena [read: magic R26, R27]. | magic-2 |
| a video game (Magic: The Gathering Arena) | interface | Arena's rope and timeouts: a timer called the rope, and banked timeouts shown as small hourglasses that each add thirty seconds | eye: a running timer players call the rope, and small hourglasses beside the player for timeouts earned | A turn timer is any online game's; Pelagic, one player against the computer, need not copy the rope or the hourglasses | Arena's rule for stalling, as a developer set it out [read: magic R28, R38]. | magic-3 |
| a video game (Magic: The Gathering Arena) | interface | Arena's Full Control and smart stops: priority passed for the player except where Arena judges an answer likely, and a key or a held avatar that takes every pass back | eye: Ctrl for one priority pass and Ctrl with Shift to hold it; on mobile, press and hold the avatar; stops added by card in the patch notes | Passing for the player by default, with a way to hold for a response, is found in other digital card games; the names Full Control and smart stops, and Arena's rules for them, are Arena's | Arena's answer to priority on a screen [read: magic R25, R26, R38]. | magic-4 |
| a video game (Magic: The Gathering Arena) | interface | Arena's Suggest Lands: a deck-builder button that adds basic lands by the deck's colours, on by default and off once the player changes the lands | eye: a button by the land filter in the deck builder, named Suggest Lands | Adding basic lands by a deck's colour share is any deck builder's task; the owner's own button (LN2006, LN2030) sets sources from the run's mana mathematics and says why in one line, and its name and words are Pelagic's | The control nearest the owner's mana button [read: magic R25, R38]. | magic-6 |
| a video game (Magic: The Gathering Arena) | interface | Arena's Play blade: a vertical pane at the right, opened by the Play button, split into Events and Find Match, with a switch to All Play Modes | eye: a scrollable pane at the right of Home, events above and free queues below | A menu of modes is any game's; Pelagic's run starts from its own screen | Arena's way into its modes [read: magic R25, R38]. | magic-11 |
| a video game (Magic: The Gathering Arena) | interface | Arena's look-glow: a white glow on a card the other player is looking at, in play or in the graveyard | eye: a card outlined in white while the other player hovers it | With one person at the table, nobody else looks; Pelagic need not show it | Arena's way to show each player the other's attention [read: magic R27]. | magic-14 |
| a video game (Magic: The Gathering Arena) | interface | Arena's gameplay automation: Auto Tap with a preview of the sources it will use, Auto Order Triggered Abilities, Auto Choose Replacement Effects, Auto Assign Combat Damage, Evergreen Keyword Reminders and Gameplay Warnings | eye: a set of switches in the options, named as listed | Letting the game pay costs and order effects, with the player able to take them back, is any digital card game's; the switches' names are Arena's | Arena's help for a player who would rather not do every chore [read: magic R25, R38]. | magic-15 |
| a video game (Magic: The Gathering Arena) | interface | Suggest Lands, the label of Arena's deck-builder button that fills a deck with basic lands by its colours | `suggest lands` | a control that sets the deck's sources from its spells is any deck builder's (Forge's dialog does it too); Arena's label and look are not taken | Arena's patch notes name the button, and a guide says it adds basics only, 24 in Constructed and 17 in Limited, on by default [read: mana R12, R13, R14] | mana-1 |
| a video game (Magic: The Gathering Arena) | mechanic | Arena's best-of-one opening hand: drawn from two shuffles of the deck, leaning to the hand whose mix of lands and spells is nearest the deck's average | a copy check | A mulligan, and smoothing the opening hand, are rules any card game may hold; Arena's two-shuffle draw is its own | A rule Arena's makers chose 'after working through lots of math' with the card designers [read: magic R22, R39]. | magic-7 |
| a video game (Magic: The Gathering Arena) | mechanic | Arena's Color Challenge: after the tutorial, a mono-colour deck for each colour, won through matches against planeswalker opponents to a final match | a copy check | Teaching colours one at a time, and a ladder of fights, are any card game's; Arena's challenge by colour against Magic's characters is Arena's and Magic's | Arena's first steps for a new player [read: magic R22, R32]. | magic-10 |
| a video game (Magic: The Gathering Arena) | mechanic | Arena's wildcards and the Vault: a card traded for any card of its rarity, and a vault that fills with fifth copies and opens to wildcards | a copy check | Arena's economy of owning cards; a run that offers cards between fights has no need of it | Arena's crafting [read: magic R34, R22, R25]. | magic-12 |
| a video game (Magic: The Gathering Arena) | mechanic | Arena's mastery track: a free track and a paid pass for each set, levelled by daily and weekly wins and quests, with orbs that unlock looks | a copy check | A track of rewards for play is any free-to-play game's; Pelagic's rewards between fights are its own (LN2008) | Arena's reward for play across a set [read: magic R35, R25]. | magic-13 |
| a video game (Magic: The Gathering Arena) | mechanic | Arena's best-of-one opening hand: two hands drawn from two shuffles, the one whose mix of spells and lands is nearer the deck's average given, colour aside | a copy check | keeping an opening hand from the worst draws is open to any digital card game (Eternal does it its own way); this two-shuffle rule is Arena's | the MTG Wiki quotes Wizards' own description [read: mana R11, R24] | mana-2 |
| a video game (Magic: The Gathering Online) | name | Magic: The Gathering Online, the older digital release, and its short forms | `magic: the gathering online`, `magic online`, `mtgo` | nothing | Wizards' first full digital release of Magic [read R31] | owned-5 |
| a video game (Magic: The Gathering Online) | interface | Add Basic Lands, the label of Magic Online's Limited deck-building button that suggests basics to the minimum deck size by the deck's mana symbols | `add basic lands` | a step that fills a Limited deck with free basic sources is any deck builder's (Forge has one); Magic Online's label and look are not taken | Magic Online's own Limited guide [read: mana R26] | mana-14 |
| a video game (Menace from the Deep) | name | Menace from the Deep, and its monolith the Heart of the Sea | `menace from the deep`, `heart of the sea` | nothing | the game's title and its monolith [read R95] | deep-41 |
| a video game (Menace from the Deep) | mechanic | A Lovecraftian roguelike deckbuilder of an occult society in the 1920s United States and a monolith called the Heart of the Sea | a copy check | nothing of the Mythos' frame, its decade, an occult society or a monolith | Menace from the Deep's store description [read R95] | deep-40 |
| a video game (Monster Train 2) | look | Monster Train 2's stacked floors of a train car | eye: a train car drawn as three stacked floors of units under a burning heart, angels and demons in gold and violet, a depot town between fights | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no stacked floors and no burning heart to defend | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R51, words mine]. | look-16 |
| a video game (Monster Train) | name | Monster Train, the game's title | `monster train` | a vessel the foes board and fight through is a free setting; this title is its makers' | [read: foe R6, R7] | foe-4 |
| a video game (Monster Train) | mechanic | Monster Train's foes that board on the bottom floor, fight the units there and climb floor by floor to the Pyre, while a flying boss moves floor each turn and freezes the floors behind it | a copy check | foes that advance by stages toward the player's heart is a tower-defence trope; these floors, the Pyre that strikes back and the frozen floors are Monster Train's | [read: foe R6] | foe-5 |
| a video game (Monster Train) | mechanic | A run of two clans, a primary and an allied, with drafts offering one card of each | a copy check | colours the deck holds by the player's own picks, with rewards leaning by a stated weight (LN2031) | Monster Train's clan pair and its draft [read R23]. | growth-15 |
| a video game (Mythgard) | name | Mythgard, Rhino Games' card game | `mythgard` | Pelagic's own words | Its store page's title [read: kin R46, R38]. | kin-20 |
| a video game (Mythgard) | look | Mythgard's board of slots and its modern-myth comic art | eye: a board of card slots in two rows with lanes for enchantments, comic-styled modern-myth art, gem-coloured costs | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no comic modern-myth art | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R57, words mine]. | look-22 |
| a video game (Mythgard) | mechanic | Mythgard's burn: once a turn a card goes back into the deck for a mana gem of its colour; seven lanes; lane enchantments | a copy check | a card that can be spent for mana is any card game's; burning into a gem of the card's colour, and seven lanes with enchantments, are Mythgard's | The game's rules [read: kin R38]. | kin-21 |
| a video game (Narcosis) | name | Narcosis | eye: the title 'Narcosis' on the game, an act or a card, read by eye | nothing | the game's title [read R92] | deep-26 |
| a video game (Narcosis) | look | Narcosis' view from inside a hard suit's helmet | eye: the inside of a heavy diving suit's helmet framing near-black water, a lamp's cone, a crumbling undersea facility | no helmet-framed first-person view; a lamp's cone in dark water is any deep-sea picture's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R47, words mine]. | look-12 |
| a video game (Oceans) | mechanic | The Deep, a deck of hidden, overpowered traits a player discovers over many games | a copy check | the deep's unknown as the game's own; no deck of hidden traits named for it | Oceans' store description [read R95] | deep-44 |
| a video game (Shadowverse CCG) | name | Shadowverse, Cygames' card game | `shadowverse` | Pelagic's own words | Its store page's title [read: kin R46, R39]. | kin-22 |
| a video game (Shadowverse CCG) | mechanic | Shadowverse's evolution points, which evolve a follower, two for the first player and three for the second | a copy check | a piece that grows in play is any card game's; evolution points split by turn order are Shadowverse's | The game's rules [read: kin R39]. | kin-23 |
| a video game (Shadowverse: Worlds Beyond) | look | Shadowverse: Worlds Beyond's anime board and lobby | eye: bright anime card art and leader portraits, a board of five slots a side with evolve gems, a versus screen, a 3D lobby of small avatars | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no anime leader portraits or evolve gems | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R58, words mine]. | look-23 |
| a video game (SILT) | name | SILT | eye: the title 'Silt' on the game, an act or a card, read by eye | silt itself is nature | the game's title [read R68, R92] | deep-24 |
| a video game (SILT) | look | SILT's monochrome ink abyss | eye: a world drawn in black ink and white light with no colour: a diver in an old helmet as a silhouette, huge biomechanical creatures and chained structures | colour, not black-and-white ink; no helmeted diver silhouette among biomechanical giants; a monochrome print as such is any artist's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R44, words mine]. | look-9 |
| a video game (Slay the Spire) | name | Slay the Spire, the reference game's title | `slay the spire` | the reference game, named in research and never in the game | Its store page's title [read: kin R46]. | kin-1 |
| a video game (Slay the Spire) | look | Slay the Spire's intent glyphs over each enemy | eye: an icon over each enemy for its next move: a weapon that changes in seven steps with the damage, the damage and hits beside it, and icons of their own for block, buff, debuff, escape, sleep, stun and unknown | a shown next act with its damage number is free (Into the Breach, Cobalt Core); this glyph set, its seven weapon steps and the relic that trades the sight of them for energy are Slay the Spire's | [read: foe R1] | foe-11 |
| a video game (Slay the Spire) | interface | Slay the Spire's fight screen | eye: the hero standing at the left facing its foes at the right, an intent icon over each foe's head, a fan of cards along the bottom, an energy orb at the bottom left, the map as a torn parchment | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; a hand along the bottom edge is any card game's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R49, words mine]. | look-14 |
| a video game (Slay the Spire) | mechanic | A relic sold only in shops that opens card rewards to every class's cards and colorless cards (Slay the Spire's Prismatic Shard) | a copy check | a second colour reached by the stated weight of LN2031, never a bought item that opens every colour | Slay the Spire's one way out of its class-locked rewards [read R22]. | growth-14 |
| a video game (SOMA) | name | SOMA and its world: the station PATHOS-II, its hero Simon Jarrett and the WAU | `soma`, `pathos ii`, `simon jarrett`, `wau` | a station of the game's own, if any | the game's title, station, hero and machine mind [read R62] | deep-18 |
| a video game (SOMA) | look | SOMA's drowned research station in teal murk | eye: a ruined research station on the sea floor seen first-person, teal murk and cables, floodlights in the silt, corridors in near-black | no first-person drowned station; the deep's open water and its floor, not a facility's corridors | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R42, words mine]. | look-7 |
| a video game (Song of the Deep) | name | Song of the Deep | `song of the deep` | whales' songs and the deep's sounds are nature; the phrase as a title is Insomniac's | the game's title [read R88, R92] | deep-28 |
| a video game (Subnautica) | name | Subnautica | `subnautica` | nothing | the game's title [read R54, R92] | deep-1 |
| a video game (Subnautica) | name | The Seamoth, the Cyclops and the Prawn Suit, Subnautica's vehicles, and the depth modules that raise their crush depth | `seamoth`, `cyclops`, `prawn suit`, `depth module` | the game's own craft and upgrades; the Cyclops of myth is free in a story of its own, but a submarine named Cyclops is Subnautica's | the wiki's vehicles and the Seamoth's crush depths of 200 m to 900 m [read R55] | deep-4 |
| a video game (Subnautica) | name | Subnautica's world: Ryley Robinson, Planet 4546B, the Alterra Corporation, the Degasi and the Kharaa bacterium | `ryley robinson`, `4546b`, `alterra`, `degasi`, `kharaa` | the game's own people, places and perils | the game's hero, planet, company, wreck and plague [read R54] | deep-5 |
| a video game (Subnautica) | creature | The leviathan class of Planet 4546B: the Reaper, Ghost, Sea Dragon, Sea Emperor, Reefback and Shadow Leviathans and the Glow Whale | `reaper leviathan`, `ghost leviathan`, `sea dragon leviathan`, `sea emperor`, `reefback`, `shadow leviathan`, `glow whale` | the leviathan of the Psalms, Job and Isaiah is myth and free; a great creature of the game's own, never a 'leviathan class' of named kinds | the wiki's list of the leviathan class [read R55] | deep-3 |
| a video game (Subnautica) | look | Subnautica's alien sea seen from a diver's mask | eye: first-person from a diver's suit: turquoise shallows, glowing violet and green alien plants, red lava caves, a seabase of round modules and portholes, a many-legged leviathan in the gloom, the game's logo at the top right | the real deep's own animals, vents and craft, lit as the references show them, in Pelagic's own drawing; no alien flora palette, no first-person diver's hands, no modular base; a craft, a lamp and a glow are any sea game's | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R36, words mine]. | look-1 |
| a video game (Subnautica) | mechanic | A crash survivor on an alien ocean planet builds bases, crafts tools and vehicles, and dives deeper as each vehicle's crush depth allows, among leviathans, without lethal guns | a copy check | a descent of the game's own through the real sea's zones; pressure as a limit is nature's, while crush depths raised by modules and a crash-and-escape survival loop are Subnautica's | Subnautica's loop and its makers' reasons [read R54, R55] | deep-2 |
| a video game (Subnautica: Below Zero) | name | Subnautica: Below Zero | eye: the title, read by eye; deep-1's match string already finds it in text | nothing | the sequel's title [read R56, R92] | deep-6 |
| a video game (Subnautica: Below Zero) | look | Below Zero's icy alien sea and its vehicle cockpits | eye: turquoise water under ice, red alien kelp, glowing blue fish, a cockpit dashboard of a small sea vehicle, a frozen surface with a crashed tower | the real deep's own animals, vents and craft, lit as the references show them, in Pelagic's own drawing; no ice-capped alien world, no vehicle cockpit framed as Below Zero frames it | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R37, words mine]. | look-2 |
| a video game (SUNLESS SEA) | name | SUNLESS SEA and its world: the Unterzee, Fallen London, zee monsters, and the Zubmariner expansion | `sunless sea`, `unterzee`, `fallen london`, `zee monster`, `zee monsters`, `zubmariner` | Coleridge's 'sunless sea' in Kubla Khan is public domain, but as a title or a sea's name the phrase is Failbetter's | the game's title, sea, city, foes and expansion [read R66] | deep-14 |
| a video game (SUNLESS SEA) | mechanic | Terror rises in the dark and away from shore; the ship's light, which burns fuel, holds it down; at 100 the crew mutinies; a dead captain's successor inherits through a will | a copy check | the dark as a threat is the deep's; terror bought down with fuel, mutiny at a threshold and heirs are Failbetter's | Sunless Sea's terror, light and fuel, and its successors [read R66, R67] | deep-15 |
| a video game (The Drowned Table) | name | The Drowned Table, a dice roguelike that descends eight depths to The Abyss | `the drowned table` | nothing | the game's title and its descent [read R95] | deep-47 |
| a video game (The Elder Scrolls: Legends) | name | The Elder Scrolls: Legends, Bethesda's card game | `elder scrolls` | Pelagic's own words | Its store page's title, its marks dropped [read: kin R46, R41]. | kin-24 |
| a video game (The Elder Scrolls: Legends) | mechanic | The Elder Scrolls: Legends' runes and Prophecy: every 5 health lost breaks a rune and draws a card, and a Prophecy card drawn so may be played at once | a copy check | drawing a card when hurt is any card game's; runes at set health and a free play from them are this game's | The game's rules [read: kin R41]. | kin-25 |
| a video game (Under Pressure) | name | Under Pressure | eye: the title 'Under Pressure' on the game, an act or a card, read by eye | nothing | the game's title [read R95] | deep-42 |
| a video game (Under Pressure) | mechanic | A two-player card duel in which a diver climbs from the abyss, card 0, to the surface, card 42, while the kraken guesses the cards he played; an adaptation of Tim Fowers's card game Fugitive | a copy check | the kraken is myth and free; no climb from 0 to 42 against a guessing hunter | Under Pressure's store description [read R95] | deep-43 |
| a video game (Under The Waves) | name | Under The Waves | eye: the title 'Under the Waves' on the game, an act or a card, read by eye | the phrase in prose is everyone's | the game's title [read R92] | deep-22 |
| a video game (Under The Waves) | look | Under The Waves' 1970s diver and little yellow submersible | eye: a saturation diver in a 1970s suit beside a small yellow submersible in dark green-blue water; an orange retro interior of a seabed base | no 1970s saturation diver and yellow submersible pair; no orange retro base interior | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R46, words mine]. | look-11 |
| a video game (We Need To Go Deeper) | name | We Need To Go Deeper | `we need to go deeper` | nothing | the game's title [read R92] | deep-29 |
| a video game (Wildfrost) | name | Wildfrost, the game's title | `wildfrost` | a frozen setting and foes on timers are free; this title is its makers' | [read: foe R8, R10] | foe-6 |
| a video game (Wildfrost) | look | Wildfrost's snowy town and its rows of counters | eye: a snowbound town in soft round cartoon; two rows of chubby companions facing two rows of foes, each with a round counter of its own | Pelagic's own table: its sources, creatures and blocks drawn in its own frame; no snow-town cartoon and no counter bubble on every unit as Wildfrost draws it | Seen on its store screenshots as listed on 2026-12-19 [read: docs/yard/pelagic/research/look.md R52, words mine]. | look-17 |
| a video game (Wildfrost) | mechanic | Wildfrost's counter on every card of both sides: the turns until it acts, counted down each turn with the foes first, stopped by Snow, beside a bell that redraws the hand | a copy check | a timer before a foe acts is a common idea; one counter stat on every card of both sides, stopped by Snow, with the redraw bell, is Wildfrost's | [read: foe R8; read: docs/yard/delve/research/deckbuilders.md R60] | foe-7 |
| an organisation (Inkfish) | name | Limiting Factor, the craft of the Five Deeps, renamed Bakunawa | eye: the name 'Limiting Factor' or 'Bakunawa' on a craft, read by eye | a craft of the game's own | sold to the research group Inkfish in 2022 and renamed [read R48] | deep-73 |
| an organisation (Japan Agency for Marine-Earth Science and Technology) | name | Shinkai 6500 | `shinkai` | a craft of the game's own | JAMSTEC's submersible [read R45] | deep-71 |
| an organisation (Japan Agency for Marine-Earth Science and Technology) | name | JAMSTEC, the Japan Agency for Marine-Earth Science and Technology | `jamstec` | an institution of the game's own, if any | Shinkai 6500's operator [read R45] | deep-79 |
| an organisation (Monterey Bay Aquarium Research Institute) | name | MBARI, the Monterey Bay Aquarium Research Institute | `mbari` | an institution of the game's own, if any | the institute whose dives counted the glowing animals [read R11, R52] | deep-78 |
| an organisation (National Oceanic and Atmospheric Administration) | name | NOAA, the National Oceanic and Atmospheric Administration | `noaa` | an institution of the game's own, if any | the source of this file's zones and facts [read R2, R5] | deep-76 |
| an organisation (United States Navy) | name | Trieste, the bathyscaphe that reached the Challenger Deep in 1960 | `trieste` | a craft of the game's own; the city of Trieste is a real place | bought by the Navy's Office of Naval Research in 1958 [read R40] | deep-68 |
| an organisation (Wildlife Conservation Society) | name | The Bathysphere, Beebe and Barton's steel ball of 1930 to 1934 | eye: a steel ball with windows lowered on a cable, as the 1930s one was | the word for the kind of craft is everyone's; a craft of the game's own design | donated by Barton to the New York Zoological Society, now the Wildlife Conservation Society [read R39] | deep-70 |
| an organisation (Woods Hole Oceanographic Institution) | name | Alvin, the submersible | `alvin` | a craft of the game's own | Woods Hole's submersible since 1964 [read R42] | deep-69 |
| an organisation (Woods Hole Oceanographic Institution) | name | Deepsea Challenger | `deepsea challenger` | a craft of the game's own | Cameron's craft, given to Woods Hole [read R46] | deep-72 |
| an organisation (Woods Hole Oceanographic Institution) | name | Woods Hole Oceanographic Institution | `woods hole`, `whoi` | an institution of the game's own, if any | the source of this file's zones; Alvin's operator [read R1, R42] | deep-77 |
| this yard's game (Everybody Back In) | name | Everybody Back In, the third game's title (id beast) and one of its cards | `everybody back in` | Pelagic's own title and card names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's title and card [read: docs/yard/pelagic/research/what-binds.md R9]. | house-24 |
| this yard's game (Everybody Back In) | name | Head Count, the third game's card, and the head count its cells pay by | `head count` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's card and pay [read: docs/yard/pelagic/research/what-binds.md R16]. | house-29 |
| this yard's game (Everybody Back In) | name | A Hundred Days, the third game's card that shuts a thing in a cell of its own | `a hundred days` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-30 |
| this yard's game (Everybody Back In) | name | Prize money, the third game's word for its run's money | `prize money` | Pelagic's own word for its money. A reuse is a choice, said in the stage that makes it, never by default. | The third game's money [read: docs/yard/pelagic/research/what-binds.md R9]. | house-33 |
| this yard's game (Everybody Back In) | name | The Crowd Goes Wild, Hype Man, Crowd Pleaser, Stunt Mat and Double Dare, the third game's cards and trophies | `the crowd goes wild`, `hype man`, `crowd pleaser`, `stunt mat`, `double dare` | Pelagic's own card and relic names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's cards and trophies [read: docs/yard/pelagic/research/what-binds.md R16]. | house-36 |
| this yard's game (Everybody Back In) | character | The Beast, the third game's hero, a monster who loves cages | eye: a huge shaggy monster hero who keeps a camera on himself | Pelagic's own hero. A reuse is a choice, said in the stage that makes it, never by default. | The third game's hero [read: docs/yard/pelagic/research/what-binds.md R16]. | house-25 |
| this yard's game (Everybody Back In) | character | The Porter, the third game's villain, who holds every door open ('After you') | eye: a villain who holds every door open and says 'After you' | Pelagic's own villain, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The third game's villain [read: docs/yard/pelagic/research/what-binds.md R16]. | house-26 |
| this yard's game (Everybody Back In) | character | The Counting Man, the Director and SCP-3125, the third game's bosses | `counting man`, `scp-3125` | Pelagic's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The third game's bosses [read: docs/yard/pelagic/research/what-binds.md R9]. | house-27 |
| this yard's game (Everybody Back In) | character | Nan, Gus, Ruth and the Thing from the Bottom, the third game's recurring cast | `thing from the bottom` | Pelagic's own creatures of the deep: a thing from the sea's floor is the sea's, but this name is the third game's. A reuse is a choice, said in the stage that makes it, never by default. | The third game's cast [read: docs/yard/pelagic/research/what-binds.md R9]. | house-28 |
| this yard's game (Everybody Back In) | place | The Deep Cells, the Offices and the Yard, the third game's acts | `deep cells` | Pelagic's own zones of the sea. A reuse is a choice, said in the stage that makes it, never by default. | The third game's acts [read: docs/yard/pelagic/research/what-binds.md R9]. | house-31 |
| this yard's game (Everybody Back In) | interface | The Beast's video: the run told to his own camera, the screen his video as it is watched, with Hype and a crowd | eye: a game screen framed as a video being watched, its host talking to the camera before a crowd | Pelagic's own frame. A reuse is a choice, said in the stage that makes it, never by default. | The third game's frame [read: docs/yard/pelagic/research/what-binds.md R16]. | house-34 |
| this yard's game (Everybody Back In) | mechanic | The cage: Fright to a thing's nerve runs it into the cage; bars cover its push; the turn's end shuts the door on it | a copy check | Foes fought through, not held on a board. A reuse is a choice, said in the stage that makes it, never by default. | The third game's defining module [read: docs/yard/pelagic/research/what-binds.md R16]. | house-32 |
| this yard's game (Everybody Back In) | mechanic | The dare: a bet named on the card, judged at the next door; met it pays prize money, missed its forfeit lands next turn or at the next fight's first turn | a copy check | A risk of Pelagic's own, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The third game's risk module [read: docs/yard/pelagic/research/what-binds.md R16]. | house-35 |
| this yard's game (Her Mark) | name | Her Mark, the first game's title (id four-dollars) | `her mark` | Pelagic's own title, which is the owner's (LN2001). A reuse is a choice, said in the stage that makes it, never by default. | The first game's title [read: docs/yard/pelagic/research/what-binds.md R16]. | house-1 |
| this yard's game (Her Mark) | name | Double Shift, the first game's rare skill card | `double shift` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The first game's card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-7 |
| this yard's game (Her Mark) | name | Crowd Control, the first game's uncommon skill card | `crowd control` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The first game's card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-8 |
| this yard's game (Her Mark) | character | Augie Sloane, the ex-cop detective | `augie sloane` | Pelagic's own hero. A reuse is a choice, said in the stage that makes it, never by default. | The first game's hero [read: docs/yard/pelagic/research/what-binds.md R16]. | house-2 |
| this yard's game (Her Mark) | character | Dot Pruitt and Ida Pruitt, the girl sold on account and her mother | `dot pruitt`, `ida pruitt` | Pelagic's own cast. A reuse is a choice, said in the stage that makes it, never by default. | The first game's hook and recurring cast [read: docs/yard/pelagic/research/what-binds.md R16]. | house-3 |
| this yard's game (Her Mark) | character | Alderman Corwin Ashworth, the villain in gray gloves | `corwin ashworth`, `alderman ashworth` | Pelagic's own villain, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The first game's villain behind its three bosses [read: docs/yard/pelagic/research/what-binds.md R16]. | house-4 |
| this yard's game (Her Mark) | character | Silas Fenn, the Ragman, and Mayor Ambrose Hale, the first two bosses | `silas fenn`, `ambrose hale`, `mayor hale` | Pelagic's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The first game's bosses [read: docs/yard/pelagic/research/what-binds.md R16]. | house-5 |
| this yard's game (Her Mark) | character | The Diver, the first game's Act 2 foe who stands between the hero and Mayor Hale and gives Hale its Block | eye: a foe named the Diver who shields a boss by standing between it and the hero | A diver of the sea is the sea's own word and free; what is Her Mark's is a foe named the Diver whose part is to shield a boss. A reuse is a choice, said in the stage that makes it, never by default. | The first game's Act 2 foe [read: docs/yard/pelagic/research/what-binds.md R7]. | house-12 |
| this yard's game (Her Mark) | character | The Deep Shift, the first game's Act 2 miner foe, and Sluice Gate Nine where the Diver stands | `deep shift`, `sluice gate nine` | Pelagic's own names for what it meets below; a shift of miners is not the sea's. A reuse is a choice, said in the stage that makes it, never by default. | The first game's Act 2 foes [read: docs/yard/pelagic/research/what-binds.md R7]. | house-61 |
| this yard's game (Her Mark) | place | Harrow, the city, 1931 | eye: the place name Harrow given to a place of the game | Pelagic's own places. 'Harrow' is a common word and a farm tool, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The first game's city [read: docs/yard/pelagic/research/what-binds.md R7]. | house-6 |
| this yard's game (Her Mark) | mechanic | The first game's turn: a card played for energy, or kept in hand and spent at the turn's end for symbols that fill a case's steps | a copy check | A turn whose worth comes from the board over turns, not from a spend at the turn's end. A reuse is a choice, said in the stage that makes it, never by default. | The first game's turn [read: docs/yard/pelagic/research/what-binds.md R16]. | house-9 |
| this yard's game (Her Mark) | mechanic | Drunk, the first game's risk: a drink now, its cost on later turns | a copy check | A risk of Pelagic's own, if it has one, under L62. A reuse is a choice, said in the stage that makes it, never by default. | The first game's risk module [read: docs/yard/pelagic/research/what-binds.md R16]. | house-10 |
| this yard's game (Her Mark) | mechanic | The rival meter: a named foe's Advance fills it, a card drains it, and full it does its result once | a copy check | Pelagic's own measure of a foe on the move, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The first game's rival meter [read: docs/yard/pelagic/research/what-binds.md R16]. | house-11 |
| this yard's game (Last Train) | name | Last Train, the fourth game's title (id last-train), and the name the owner called it by in passing, The Last Train Out of Hell | `last train`, `last train out of hell` | Pelagic's own title (LN2001). A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's title [read: docs/yard/pelagic/research/what-binds.md R11]. | house-46 |
| this yard's game (Last Train) | name | The owner's card and boss names for the fourth game: Dead Man's Switch, Runaway Boiler, Coal Shovel, Steam Hammer, Salvage Crew, Dining Car, Coupling Rod, The Hangman Express, The Company Town | `dead man's switch`, `runaway boiler`, `coal shovel`, `steam hammer`, `salvage crew`, `dining car`, `coupling rod`, `hangman express`, `the company town` | Pelagic's own card and boss names. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's owner's names [read: docs/yard/pelagic/research/what-binds.md R11]. | house-53 |
| this yard's game (Last Train) | character | Daisy, Clinker, Buck, Bright and the Cash Cow, the fourth game's hero and recurring cast | eye: a dead cow hero named Daisy, a stoker named Clinker, oxen named Buck and Bright, or a trader called the Cash Cow | Pelagic's own cast. Each name is a common word, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's cast [read: docs/yard/pelagic/research/what-binds.md R11]. | house-48 |
| this yard's game (Last Train) | character | The Devil Himself and the Hangman, the fourth game's villain and first boss | `the devil himself` | Pelagic's own villain and bosses. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's villain and boss [read: docs/yard/pelagic/research/what-binds.md R11]. | house-49 |
| this yard's game (Last Train) | place | Cow Hell, CowTrain and CowTrans, the fourth game's underworld, its railway and the authority over its roads and rails | `cow hell`, `cowtrain`, `cowtrans` | Pelagic's own places and bodies. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's setting [read: docs/yard/pelagic/research/what-binds.md R11]. | house-47 |
| this yard's game (Last Train) | mechanic | The fourth game's turn: a card played, or laid on a flatcar; coupled cars fire by themselves at each turn's start, front to back | a copy check | Creatures that attack and block only when the player names them each turn. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's turn [read: docs/yard/pelagic/research/what-binds.md R11]. | house-50 |
| this yard's game (Last Train) | mechanic | Ash: a highball's Cinders on top of the next draw, burning for health | a copy check | A risk of Pelagic's own, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's risk module [read: docs/yard/pelagic/research/what-binds.md R11]. | house-51 |
| this yard's game (Last Train) | mechanic | Berths: a card set between fights to open each fight, coupling free on its flatcar | a copy check | Pelagic's own act between fights sets the deck's mana (LN2005, LN2006), not its opening cards. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's act between fights [read: docs/yard/pelagic/research/what-binds.md R11]. | house-52 |
| this yard's game (Mothlight) | name | Mothlight, the Moth game's title | `mothlight` | Pelagic's own title (LN2001). A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's title [read: docs/yard/pelagic/research/what-binds.md R10]. | house-39 |
| this yard's game (Mothlight) | name | The night ferry guided home by three beacons | `night ferry` | Pelagic's own craft and its want. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hook [read: docs/yard/pelagic/research/what-binds.md R10]. | house-42 |
| this yard's game (Mothlight) | name | Coral Crown, the Moth game's relic | `coral crown` | Pelagic's own relic names; coral is nature and free. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's relic [read: docs/yard/pelagic/research/what-binds.md R10]. | house-45 |
| this yard's game (Mothlight) | character | Velvet Ray, Organ Ray, Choir Gull, Blue Chime, Moon Drop and Noon Eater, the Moth game's foes by name | `velvet ray`, `organ ray`, `choir gull`, `blue chime`, `moon drop`, `noon eater` | Pelagic's own names for its creatures; a ray or a jelly of the deep is nature and free. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's foes [read: docs/yard/pelagic/research/what-binds.md R10]. | house-38 |
| this yard's game (Mothlight) | character | Pip, the Moth game's hero | eye: a small moth hero named Pip | Pelagic's own hero. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hero in its words [read: docs/yard/pelagic/research/what-binds.md R10]. | house-40 |
| this yard's game (Mothlight) | character | The Buoy King, Mother of Bells and the Last Eclipse, the Moth game's bosses | `buoy king`, `mother of bells`, `last eclipse` | Pelagic's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's bosses [read: docs/yard/pelagic/research/what-binds.md R10]. | house-41 |
| this yard's game (Mothlight) | place | Glass Harbour, the Drowned Choir and Midnight Sound, the Moth game's three coasts | `glass harbour`, `drowned choir`, `midnight sound` | Pelagic's own zones of the deep; the sea's real zones are nature and free. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's acts [read: docs/yard/pelagic/research/what-binds.md R10]. | house-37 |
| this yard's game (Mothlight) | mechanic | The Moth game's chain: 'chain your cards in the right order'; four cards that grow with the cards played this turn, a starter card among them | a copy check | A turn whose worth grows from the board over turns, not from the cards played this turn. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hook and cards [read: docs/yard/pelagic/research/what-binds.md R10]. | house-43 |
| this yard's game (Mothlight) | mechanic | The wick: end the turn with exactly one energy to gain Grit | a copy check | Pelagic's own rule for mana left at the turn's end. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's defining module [read: docs/yard/pelagic/research/what-binds.md R10]. | house-44 |
| this yard's game (Only Skating) | name | Only Skating, the sixth game's title (id only-skating) | `only skating` | Pelagic's own title (LN2001). A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's title [read: docs/yard/pelagic/research/what-binds.md R12]. | house-54 |
| this yard's game (Only Skating) | character | Scuff, Wheels and Nibs, the sixth game's hero and allies | eye: a skater hero named Scuff, her mentor Wheels or a brute ally named Nibs | Pelagic's own cast. Each name is a common word, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's cast [read: docs/yard/pelagic/research/what-binds.md R12]. | house-56 |
| this yard's game (Only Skating) | character | Velvet, Sergeant Tolley, Colonel Grimshaw, Suet the Cook and Lord Alabaster, the sixth game's villain, chaser and bosses | `sergeant tolley`, `colonel grimshaw`, `suet the cook`, `lord alabaster` | Pelagic's own villain and bosses. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's cast [read: docs/yard/pelagic/research/what-binds.md R12]. | house-57 |
| this yard's game (Only Skating) | place | The Deep End, the oldest pool, the sixth game's hero's want and its third act | `the deep end` | Pelagic's own name for its deepest place; the deep sea is the owner's word (own.txt) and free. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's goal and act [read: docs/yard/pelagic/research/what-binds.md R12]. | house-55 |
| this yard's game (Only Skating) | interface | The zine: the run drawn as a skater's zine, its notes in an old skater's hand | eye: a run's map and notes drawn as a photocopied zine in an old hand | Pelagic's own frame for its run. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's frame [read: docs/yard/pelagic/research/what-binds.md R12]. | house-60 |
| this yard's game (Only Skating) | mechanic | The line: tricks that deal nothing as played join a line, and the turn ends landing it on a foe or riding on | a copy check | A fight decided over turns by attacks and blocks, not by one landing at the turn's end. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's defining module [read: docs/yard/pelagic/research/what-binds.md R12]. | house-58 |
| this yard's game (Only Skating) | mechanic | The debt: the dark gods' power now, a Bailiff later, waived by a landed 720 | a copy check | A risk of Pelagic's own, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The sixth game's risk module [read: docs/yard/pelagic/research/what-binds.md R12]. | house-59 |
| this yard's game (The King Below) | name | The King Below, the second game's title (id delve) | `the king below` | Pelagic's own title (LN2001). A reuse is a choice, said in the stage that makes it, never by default. | The second game's title [read: docs/yard/pelagic/research/what-binds.md R8]. | house-14 |
| this yard's game (The King Below) | name | Drive Home, the second game's starter card | `drive home` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The second game's starter card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-19 |
| this yard's game (The King Below) | name | Raise the Fold, the second game's card | `raise the fold` | Pelagic's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The second game's card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-20 |
| this yard's game (The King Below) | character | The King, the ruler under the ground who wants his sky back with nothing built on it ('You're building on my roof') | eye: an old ruler below who sends things up because the hero builds on ground he counts as his roof or sky | What waits in Pelagic's deep is its own, not an old ruler below who sends things up to clear his roof. A reuse is a choice, said in the stage that makes it, never by default. | The second game's villain and his lines [read: docs/yard/pelagic/research/what-binds.md R8]. | house-13 |
| this yard's game (The King Below) | character | Wren, Keld, Tansy and Marl, the second game's hero and recurring cast | eye: a character of the game named Wren, Keld, Tansy or Marl | Pelagic's own cast. Each name is a common word or a short given name, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The second game's cast [read: docs/yard/pelagic/research/what-binds.md R8]. | house-15 |
| this yard's game (The King Below) | character | The Great Tor and the Mason, the second game's first two bosses | `great tor` | Pelagic's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The second game's bosses [read: docs/yard/pelagic/research/what-binds.md R8]. | house-16 |
| this yard's game (The King Below) | place | The Long Meadow and the King's Stair, the second game's first two acts | `long meadow`, `king's stair` | Pelagic's own zones and acts. A reuse is a choice, said in the stage that makes it, never by default. | The second game's acts [read: docs/yard/pelagic/research/what-binds.md R16]. | house-17 |
| this yard's game (The King Below) | mechanic | The course: a row of blocks fired left to right by one Work; built things keep their block and fire at every Work | a copy check | Creatures that attack and block only when the player names them, not things that fire in a row by themselves. A reuse is a choice, said in the stage that makes it, never by default. | The second game's defining module [read: docs/yard/pelagic/research/what-binds.md R6]. | house-18 |
| this yard's game (The King Below) | mechanic | Swing Through: fire the next card on the row twice | a copy check | Pelagic's own act-again rule, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The second game's act-again card [read: docs/yard/pelagic/research/what-binds.md R16]. | house-21 |
| this yard's game (The King Below) | mechanic | The noise: an arrival told now, brought in a turn later | a copy check | Pelagic's own way of telling what comes, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The second game's risk module [read: docs/yard/pelagic/research/what-binds.md R16]. | house-22 |
| this yard's game (The King Below) | mechanic | The forge: ore dug in a fight raises a card's tier between fights | a copy check | Pelagic's own act between fights: its basic sources and its button (LN2005, LN2006). A reuse is a choice, said in the stage that makes it, never by default. | The second game's act between fights [read: docs/yard/pelagic/research/what-binds.md R6]. | house-23 |
