# Only-skating research: what the readers found, and the forks it opens

Stage T1 (research) for the sixth YARD game, `only-skating`, round 1, 2026-12-13. This is the stage's one document. It
joins the nine units' files in this folder: seven readers on the web, the measured visual references, and the house's
account of the engine and of what binds the game. It adopts earlier research and does not repeat it: the reference
game's economy, screens, spikes, card craft and the LN177 share (`docs/yard/research/`); delve's fifteen deckbuilders
(`docs/yard/delve/research/deckbuilders.md`); beast's growth, depth and waiting readings (`docs/yard/beast/research/`);
and last-train's reading of the kind, of placed pieces and of the engine (`docs/yard/last-train/research/`). One card
pool, the reference game's, is enough (L5). The theme names Warhammer 40,000's Imperial Guard, Orks, Trazyn and Chaos.
The session declined to build that setting's names, characters, designs, art or look under any name (BRIEF 5.39), so
the research reads the owner's parties as roles and wants: an empire's conscripts after the skater's loot, brutes who
want to eat the skater, an ancient collector who wants the skater off his ground, and dark gods whose power costs later
unless a big enough trick lands (LN274). The reason is the session's limit, never Games Workshop's possible objection,
which the owner gives no weight (LN265). Research informs and does not decide: the hero, the world, the parties' names,
the mechanic and the look belong to later stages.

| Short name | File | Subject |
|---|---|---|
| skate | `skate.md` | Skating as players know it: twelve skating games, the tricks with the 720 first, chains and bails, skating against a hostile world, which skating, skating's words |
| founder | `founder.md`, `parity.json` | The skating kind's founder, Tony Hawk's Pro Skater 1 + 2: its 24 screens as a parity table, what each is for, its own interface |
| genre | `genre.md` | What a player of the roguelike deckbuilder expects; deckbuilders whose turn builds a chain; skating and sports card games; a growing deck when the turn is a chain; the chain's share of a pool |
| chaos | `chaos.md` | Power taken now and paid later; dark gods who sell power; feats that beat the bargain; the dark side's tropes |
| grimdark | `grimdark.md` | The grim dark far future as a kind; Warhammer 40,000's factions counted; the fanatic empire's tropes; "booty"; the setting's own names |
| xenos | `xenos.md` | The outsiders: the brutes, the collector and his metal dead, and the far future's other alien tropes; eating and keeping ground in play |
| style | `style.md` | The two style candidates' sources: the fan film's finish, and 1980s British punk-gothic science fiction and skate-zine ink |
| look | `look.md`, `references/` | 52 visual references in six families, measured for hue, chroma and edges; the two candidates measured; five look directions |
| engine | `engine-costs.md`, `engine/` | What the engine carries for a skating turn, a bargain and many parties (K1 to K12); how many parties the yard can carry |
| binds | `what-binds.md` | The rows that bind only-skating; the yard's five earlier games as spent stories and turns |
| belongs | `belongs/*.json`, `belongs/own.txt` | What belongs to one work, person or company, with what the game uses instead; the owner's own words, never a match string; no `titles/` file was kept |
| tools | `yard/tools/research` | The harness's one copy: `tags.py` (the gate's tag count) and `belongs.py` (the names check) |

**Tags.** Every claim in sections 1 to 10 carries one. **read**: a reader read it at the source; the citation names the
reader and that reader's own reference id, as [read: skate R2], or a repository path. **counted**: a reader counted it
(the method and population are in that reader's file, at the section named), or I counted it here (the method is
given). **inferred**: it follows from the named claims. **judged**: an opinion, the reader's or mine. A tag covers its
own sentence and those before it in its block, so a block that holds a tag ends with one. A table or list under a
tagged caption takes the caption's tag. A bold headline restates the bullets under it and adds no claim of its own.
The owner's rows are cited as LN257 to LN274 of this run's `late-notes.md`. A size S, M or L is always inferred.

## The gate

The T1 gate is the registered check `research.tags` (gate), which `pnpm yard check --stage T1 --game only-skating`
runs: every claim tagged read, counted, inferred or judged, every citation resolved and no address, over this file and
every reader its table names, and at least the limit `research.references` of measured references, none failed.
Only-skating's run has stops (1, 2 and 3). At the join it passes, examined 1,636: 1,584 blocks over 11 files and
52 references [counted: `pnpm yard check --stage T1 --game only-skating` in the lane's `yard/`, 2026-12-13, at the
join]. After the fixer's round it passes, examined 1,638: 1,586 blocks and 2,261 citations over 11 files [counted: the
same check and `tags.py --json`, 2026-12-13, the fixer]. Part by part:

1. **Every claim tagged read, counted, inferred or judged.** Met. `yard/tools/research/tags.py` lists nothing on this
   file and the ten readers: 1,584 blocks and 2,249 citations, all resolved [counted: `tags.py --dir
   docs/yard/only-skating/research`, exit 0, and `tags.py --json` file by file, at the join]. By file, blocks and
   citations: this file 406 and 219; skate 123 and 260; founder 89 and 278; genre 107 and 215; chaos 78 and 191;
   grimdark 124 and 240; xenos 96 and 186; style 60 and 120; look 302 and 301; engine-costs 92 and 177; what-binds 107
   and 62 [counted: the same].

   ```
   python3 yard/tools/research/tags.py --dir docs/yard/only-skating/research
   pnpm yard check --stage T1 --game only-skating
   ```

2. **The measured references.** Met. 52 references in six families (the finish 8, the eighties 9, the cathedral 8,
   the bowl 10, the skate game 9, the table 8), 282 pictures, none failed, each measured by the art check's own
   `measure.py`, unchanged (`references/references.json`, method `6fb7d8d6992a`, sealed). Measured again from an empty
   cache in the integrator's scratch, the list gave the same file: 52 references, 282 pictures, 0 failed, every value
   and the seal equal [counted: `measure_refs.py measure` with `--cache` a new empty folder and `-j 2`, compared key by
   key with `references/references.json`]. The script's tests pass: 39, one skipped without the cache [counted:
   `python3 -B -m unittest discover -s references -p test_measure_refs.py`, exit 0, with and without
   `$ONLY_SKATING_REF_CACHE`]. The research tools' own tests pass: 50 [counted: `pytest
   yard/tools/research/test_tools.py`, exit 0].
3. **The names.** `belongs.py lint` reads 9 files and 540 rows and refuses none; the check of section 4.4
   finds no hit; no `titles/` file was kept, so `titles.py lint` has nothing to read [counted: `belongs.py lint --dir
   docs/yard/only-skating/research`, exit 0; `belongs.py check ... --section "4.4"`, exit 0]. The folder's test holds
   what lint does not: 11 single-word match strings that are dictionary words, alone or by stem, each kept with its
   reason [counted: `test_research.py`, 10 tests, exit 0].
4. **The questions.** 93 question ids in section 8 and 93 in the readers, the same set both ways [counted:
   `test_research.py`, `Join`].
5. **The founder's table.** `parity.json` loads with the harness's reader beside the reference's: `[15, 24]`
   rows [counted: `parityTables('only-skating')` from the lane's `yard/`, exit 0]; every row has a tagged `serves`, a
   `source` and `checked` [counted: `test_research.py`, `Data`].
6. **The rest of the T1 row.** Every figure carries its population, in the reader that counted it. No entries file is
   owed: no text or picture is taken under a share-alike licence; 67 of the 116 Commons files measured are under one,
   measured and never shipped [read: look section 9]. The deckbuilders are delve's reading and the reference game's
   card pool the first game's, cited and not repeated (L5) [read: genre section 2].

## 1. Findings that should change what later stages do

Strongest first, by how much each changes a later stage's work; each headline restates the bullets under it [judged:
the integrator].

**1. The skating turn already exists in cards, so the chain alone is not this game's own.**
- Every skating game read builds its turn the same way: tricks chained into one line, cashed on landing, lost on a bail
  [read: skate R7, R8, R9, R18, R20, R31]. A card turn that does not chain will not read as skating [inferred: skate
  section 2].
- Grab Your Deck, a skating deckbuilder released on 2026-11-11, fuses cards into named tricks, links them with manuals
  and grinds that raise a multiplier, spends a ten-pip balance meter per trick and keeps a quarter of the line on a bail
  [read: genre R27, R28]. The tabletop Skate Summer (2022) already lays a line of tricks on a balance track that is
  landed or bailed [read: genre R31].
- The founder's combo scores base times multiplier, which is Balatro's chips times mult; Balatro's maker says he could
  swap "chips" for "points" [read: genre R25, R5, R2].
- What none of them holds is the owner's: a grim dark far future in which named parties are after the skater for loot,
  for a meal and for their ground, and dark gods who sell power that a big trick lets the skater skip (LN258 to LN264)
  [judged: genre section 7; skate section 8]. Section 7's table holds T2 and T3 to that line [judged].

**2. The chain must count something the player arranges, and be priced before it lands.**
- Core already counts cards played this turn, and Mothlight's chain is built on that count: five of its cards and a
  relic grow with it, a starter card among them [read: engine R4, R15; counted: engine finding 2]. A skating chain that
  counts cards played repeats Mothlight's turn [inferred: binds finding 5].
- `bold.spike-proved` reads a pay-off that every card feeds as pool-fed; B5.24-routes names a count the player
  arranges as the fix [read: engine R17, R22]. So the chain counts a kind of trick, a spin step or a landing, not cards
  played [inferred: engine finding 3].
- The turn search values each node as a leaf that ends the turn there; a chain banked only on a landing card shows no
  worth until the landing unless the module's `value` prices the open chain [read: engine R10; inferred: engine finding
  11].
- Where the player chooses when to cash a chain, something can break it, and the references weigh the two: Fights in
  Tight Spaces loses combo to movement and cashes it with End Combo cards; Grab Your Deck keeps a quarter on a bail;
  Skate Summer loses half [read: genre R10, R11, R28, R31].
- Makers tuned the bail, not the chain: OlliOlli cut its bail from replaying the level to losing speed and the combo,
  Rollerdrome removed the fall, and the founder kept the bail harsh but made the chain longer; OlliOlli's maker called
  the gamble "the core pillar" [read: skate R18, R19, R20, R31, R5, R6, R11].

**3. The 720 has a real ceiling behind it, and the references allow a big payoff only when it is rare and hard.**
- Tony Hawk first landed the 720 in 1985; nothing bigger was landed until his 900 in 1999, and the first woman landed a
  720 in competition in 2023 [read: skate R2, R57, R60]. It came by accident, in under an hour, and he landed it
  "consistently ever since" [read: skate R2]. Rare across the field and repeatable for whoever has it is the shape
  LN263 asks for [inferred: skate section 1].
- Every source counts spin in steps of 180, so the 720 is four half turns, a count a card game can add up [read: skate
  R2, R7, R62; inferred: skate section 3.1]. A spin the player builds to 720 is neither a countdown nor an announced
  turn, so L75 does not bar it; beast's stricter promise binds beast alone [inferred: binds finding 8].
- Slay the Spire's makers accepted an overpowered combo when it was "rare and difficult to pull off" [read:
  docs/yard/research/spire-economy.md, section 9]. Dead Cells' lifted curse is held by 68.3% of its Steam owners and its
  twelve no-hit boss achievements by 1.5% to 19.9% [read: chaos R10, R11, R28]. A 720 that skips a cost is that kind
  of payoff [inferred: chaos section 1].

**4. The dark gods' bargain gives first and bills later; the folk sellers' concession is the owner's line; four gods
with numbers and colours is Games Workshop's.**
- Six of the ten game rows read charge their price at once and for the whole run, two at a threshold, Dead Cells
  until a feat, and Hades charges first and pays after: the reverse of LN262's order [counted: chaos section 2].
- Players fight the prices they cannot see: Golden Idol's hidden trap, Isaac's lost angel rooms, Diablo's random
  shrines; Darkest Dungeon's players asked to see its hidden counter [read: chaos R4, R9, R21; read:
  docs/yard/beast/research/waiting.md R28]. The debt is best shown before it lands [inferred: chaos section 1].
- In five of seven folk and song bargains the seller judges the feat and concedes in a sentence, as LN264's dark gods
  do with the 720 [counted: chaos section 4].
- Four rival gods, each with a domain, a sacred number and colours, is Games Workshop's own structure; Revelation's four
  riders and the seven princes of the sins are free [read: chaos R29, R50, R51]. Warhammer took its Chaos from
  Moorcock by its makers' account, and Moorcock drew the eight-arrowed sign [read: chaos R43, R44, R46].
- Warhammer's champion is drawn to its god by "a spectacular deed of courage" and ends as a daemon prince or a spawn
  [read: chaos R35, R36]. The game's feat must end a debt, not start that road [inferred: chaos section 1].
- Beast's dare already keeps a debt in the run, bills it next turn or next fight, and lets a met bet void it [read:
  engine R12; binds R10]. The dark gods differ by giving first [inferred: engine finding 4]. L62 bars a cost that takes
  the defining mechanic's progress; the engine holds that only for a cost kept in the risk module [read: engine R3, R22;
  inferred: engine finding 5].

**5. Every party is an older trope; what belongs to Games Workshop is the drawing and the names, and one other game
already took the plain-trope road.**
- The setting's maker names Tolkien, Lovecraft, Dune, Paradise Lost and 2000 AD as sources; a Guard regiment is "based
  on World War I Germany" [read: grimdark R2]. Its Orks are "based on the traditional orcs of high fantasy", its Necron
  designs evoke the Terminator's cyborgs and Egypt, its Tyranids Giger's art [read: xenos R73].
- The research counts 17 tropes on the empire's side, 16 on the outsiders' and 5 on the dark gods' [counted: grimdark
  section 4; xenos section 2; chaos section 5]. Each row names cues seen in two works not by Games Workshop and cues that
  are its own [read: the D5 tables of grimdark, xenos and chaos].
- One Page Rules' Grimdark Future names 27 factions by trope in plain words (Human Defense Force, Machine Cult, Robot
  Legions, Orc Marauders), and 19 of them pair with one of Games Workshop's 34 [read: grimdark R15; judged: grimdark
  section 6]. A plain two-word party name is checked against grimdark-80 too [inferred: grimdark section 6].
- The setting's nearest things to a skater are on its alien side: the dark elves' Hellions on trophy "Skyboards" who
  "flip and jink", the clown troupe's flip-belts, and the brutes' belief that red "goes fasta" [read: xenos R11, R10,
  R12, R2]. The skater's board, leaps and speed are skating's own, never these (Q-xenos-6) [judged: xenos section 4].
- Two of the trope names the readers wrote hit belongs rows: "the throne-bound god-emperor" hits grimdark-6 and "the
  street judges" hits grimdark-85 [counted: `belongs.py check --items` over section 4.4's candidates, 2026-12-13]. This
  file and grimdark's section 4 call them "the ruler bound to a throne" and "the police who sentence on the spot"
  [judged].

**6. The owner's three wants each have deeper roots than the theme's names, and one is spent in the yard.**
- "Eat" is Tolkien's orc and the folk tales': Tolkien's orcs have "a taste for human flesh", while Games Workshop's
  Orks fight for the fight and have "no concept of cannibalism" [read: xenos R22, R1, R73].
- "Off his ground" is skating's real history: drained pools, owners who banned skaters and fitted anti-skate devices,
  Norway's ban from 1978 to 1989, LOVE Park rebuilt in 2002 "to intentionally destroy the skateable elements" and the
  Southbank Undercroft saved in 2014 [read: skate R39, R50, R52, R69, R70; read: xenos R61].
- It is also the setting's frame for its Necrons, who wake to reclaim lands from those who "squat amongst the ruins",
  while Trazyn keeps what he takes and pushes no one off [read: xenos R3, R4]. The collector needs a reason of his own to
  push rather than keep (Q-xenos-3) [inferred: xenos section 1].
- The yard has spent an old owner who wants his ground clear: the King Below's King wants "his sky back, with nothing
  built on it" [read: binds R9]. The founder's series has "Stay off my lawn!" as a bail line [read: founder R29].
- "Booty" in its first sense is an army's plunder; in 1818 Crabb set "the soldier gets his booty" beside "the
  carnivorous animal his prey", the owner's conscripts and brutes as a pair [read: grimdark R18, R19]. Its second sense
  is vulgar slang, and how far the pun goes is T2's [inferred: grimdark section 5].

**7. Many parties is a matter of acts, the pack and the art, and each needs its own chase and its own outline.**
- The yard's packs hold 8 to 43 enemy kinds, painted 4 or 5 times a kind and once more a boss, with no picture reused
  [counted: engine R19, R20; read: engine R22]. An act's path meets about nine fights, so an act that shows each party
  twice shows four or five parties, and a run six to twelve [inferred: engine section 4].
- Namco's Pac-Man gave each ghost its own colour and its own chase "to prevent the game from becoming too boring or
  impossibly difficult"; Games Workshop dropped its space dwarves for lacking "a clear identity" [read: xenos R62,
  R19]. A party carried as a reskin of another is the known failure [inferred: xenos section 1].
- A pursuer whose turns only take gold, or only close a gap, reads idle to the boss measure, and a fight has no escape
  outcome; a module may take every foe off as fled [read: engine R18, R5, R6]. Ask `T1-threat-loot` asks the harness to
  read gold taken [read: engine finding 8].

**8. The finish as games sell it is the owner's barred look; cold or coloured light keeps the grit, and the eighties
keep black as line on paper.**
- Four of the finish's five games lead with orange; the five average 55% near-black at L* 24, the four 63% at L* 20
  [counted: look section 6, the finish's games; `references/references.json`, the `mean` of the four orange-led].
  Cold light keeps the grit: HELLDIVERS 2's blue nights are 23% near-black and Dead Space's teal corridor is cyan-led
  at 34% [counted: look section 5].
- No source read describes Astartes' light or grade in words; its maker wanted "a cold, grounded way" and the press
  praised its weight and its sound [read: style R1, R2, R8]. The finish's light is read from cinema: Blade Runner's
  hard backlight through smoke with neon as a source, Saving Private Ryan's desaturated blue cast [read: style R10, R13].
- The eighties' prints are 15% near-black at L* 58, its games 37% at L* 37; its risk is busyness (24.2% edges where
  figures stand) and red with yellow [counted: look section 6; read: style R30, R42].
- Five directions follow, none led by orange or near-black: A cold blue haze (the finish), B paper and one hot rose (the
  eighties), C violet nave, D azure noon, E acid lime on grey concrete [judged: look section 7].

**9. Two of the owner's words split the readers: "skater" and green.**
- "Skater" means an ice skater in British English, by the founder's makers' account; they renamed their game in Europe
  for it [read: skate R12].
- LN269's rule names "green brutes"; the xenos reader found green skin in one work not by Games Workshop (Warcraft) and
  did not count it as the trope's [read: xenos section 2; inferred: Q-xenos-9]. The owner's row stands as given;
  direction E's lime sits against it (Q-look-4) [judged].

## 2. The kind

### 2.1 Skating as players know it

- **The games.** Twelve skating games read in D1's columns: the founder's series, 720° (1986), Skate (2007), OlliOlli
  and OlliOlli World, Session, Skater XL, Jet Set Radio, Bomb Rush Cyberfunk, Skate Story, Rollerdrome, SSX and Skate or
  Die! [read: skate section 2].
- **Two schools.** The arcade school chains named tricks into a line with a multiplier, a meter and a bail; its makers
  "consciously prioritized fun over realism". The simulation school (Skate, Session, Skater XL) maps sticks to feet and
  keeps no score [read: skate R4, R16, R23, R25]. A card game can take only the arcade school's pieces [inferred: skate
  section 2].
- **What makes a game read as skating.** A chain of named tricks of a few kinds (air, flip, grab, grind, lip, manual),
  cashed on a landing that can fail; short sessions with goals at spots; concrete, rails and ramps [inferred: skate
  section 2, F1].
- **The meter.** The founder's special meter rose with each trick; SSX's boost bar and Bomb Rush Cyberfunk's boost pay
  tricks as speed; Rollerdrome's tricks pay ammunition, so a skater who stops tricking cannot shoot [read: skate R9,
  R33, R28, R31].
- **The bail as a joke.** The founder's bail lines ("Shark bait!", "Stay off my lawn!") and Skate's Hall of Meat make
  the fall a joke as well as a cost [read: skate R8, R14].
- **Skating against a hostile world.** Rollerball (1975), Jet Set Radio, Bomb Rush Cyberfunk, Rollerdrome and Skate
  Story set a skater against an authority or a dark power; in every one the skater keeps moving and tricking, and none
  fights on foot [read: skate R36, R26, R28, R31, R30; inferred: skate section 5]. The nearest is 2000 AD's Chopper, a
  board-rider hunted by a fanatic future city's Judges [read: skate R47, R48].
- **Which skating.** Skateboard, inline and quad share their verbs; ice skating counts the same spins but has no grind
  and no street; a board of the far future keeps the skateboard's tricks only if it keeps its wheels or its rails
  [read: skate R63, R64, R62; judged: skate section 6]. The hoverboard as an idea is a 1967 novel's and free; 2000 AD's
  Powerboard is 2000 AD's [read: skate R43, R47].
- **Words.** Ollie, kickflip, grind, manual and the spins by degree are the sport's common words; gnarly, stoked, sick
  and shred are surf slang that no one work owns [read: skate R56, R72]. Trick names that carry a person, a celebrity,
  a company or an insult belong to others [read: skate R2, R53].

Caption: the spin ladder, each step of spin on a skateboard and when it was first landed [counted: skate section 3.1].

| Step | Turns | First landed | Years since the step before |
|---|---|---|---|
| 540 | 1.5 | 1984 | not read |
| 720 | 2 | 1985 | 1 |
| 900 | 2.5 | 1999 | 14 |
| 1080 | 3 | 2012 (mega ramp); 2020 (vert) | 13 |
| 1260 | 3.5 | 2019 | 7 |

### 2.2 The founder's screens

- **The release.** Tony Hawk's Pro Skater 1 + 2 (2020), the current form of the first game, whose "goal-based
  progress" was "mimicked in similar games for years to come" [read: founder R36, R11]. Its 24 screens are rows of
  `parity.json`, each with affordances, words at rest, a tagged reason and its source [counted: `parity.json`, 24 rows].
- **Before skating:** first launch, the hub, skater select, Create-A-Skater, tricks and trick slots, stats and stat
  points [read: founder section 3.1].
- **A tour and its sessions:** tour and park select, loading, a park's goal list, the skating screen and its display,
  the chain, a bail, competition parks, the end of a session, pause, the gaps list [read: founder section 3.2].
- **Around the tour:** challenges, the shop and level, profile, free skate, speed runs, Create-A-Park, multiplayer,
  options [read: founder section 3.3].
- **The run is a two-minute session played again and again,** with goals kept between sessions; the timer was dropped,
  missed, restored and in 2025 stretched to an hour at the player's choice [read: founder R3, R12, R14, R36, R38].
- **Growth comes in three kinds, priced apart:** stat points found in parks, trick slots earned by challenges, and cash
  that buys looks only [read: founder R3, R4, R5, R15].
- **Unread:** the end-of-session screen's words and the display's layout and type [read: founder section Not reached].

### 2.3 The deckbuilder and the chain

- **The kind (D2e).** Last-train's 13 rows of what a player of the kind expects stand; a skating turn adds a line and
  its count as a fourth place beside the piles, and pursuers whose intents show a bail coming [read: genre section 2;
  inferred: Q-genre-12].
- **Chains in deckbuilders (D2).** The Silent's shivs and counters, the Watcher's stances, Balatro's chips times mult,
  Fights in Tight Spaces' combo, Neon White's cards as movement, Cobalt Core's lane, Shogun Showdown's line,
  Hearthstone's Combo, Magic's storm and Grab Your Deck [read: genre section 3].
- **Most chains end with the turn;** the Watcher's stance and Balatro's Ride the Bus and Obelisk carry on [read: genre
  R12, R6, R23].
- **The makers cap or answer long chains:** Time Eater ends the turn at 12 cards, Normality allows 3; Mega Crit keeps
  infinites rare; Rosewater calls storm "probably the most broken mechanic"; Hearthstone nerfs popular combo decks
  [read: genre R24, R19, R22; read: docs/yard/research/card-craft.md, finding 7].
- **Movement is priced against the chain** where a game has a place: Fights in Tight Spaces built combo so movement
  would not be "wildly overpowered"; Cobalt Core banks movement; each Shogun Showdown move takes a turn [read: genre R7,
  R15, R16].
- **Skating and sports card games (D2s).** Four skating card games were found: Grab Your Deck, Skate Summer, Skate: The
  Card Game and Kickflip; every one makes a card a trick, and three make a turn a line at risk [read: genre R27, R31,
  R32, R33]. The sports deckbuilders found make a card a play or a player, not a chain [read: genre R30].
- **The share (LN177).** Balatro: 95 of 150 jokers act on the score (63.3%); the Watcher: 24 of 75 cards on stances
  (32.0%); Fights in Tight Spaces: 32 of 141 card pages name combo (22.7%); the Silent's shivs: 6.7% strict, on counters
  many cards read [counted: genre section 6]. The chain is a game's core where its share is a third or more [inferred:
  genre section 6].

### 2.4 A growing deck when the turn is a chain (LN76)

- **A thin deck finds its chain more often:** Balatro's 40-card deck, the Watcher's slimmed infinite, Cobalt Core's loop
  at 10 cards, Monster Train's lean deck [read: genre R5, R23; read: docs/yard/delve/research/deckbuilders.md R4, R23].
- **Yet winning decks grow:** one expert's 120 winning Ascension 20 decks end at a median of 33 cards [read:
  docs/yard/last-train/research/growth.md R4].
- **A large deck stays worth building where the multipliers sit outside it:** Balatro's jokers, Slay the Spire's Kunai
  and Shuriken, Grab Your Deck's stickers [read: genre R4, R27].
- **Decay or pay decides which deck wins:** the founder degrades a repeated trick (100, 75, 50, 25, 10) and Obelisk
  grows only while the most played hand is not played; Grab Your Deck pays repeats [read: genre R25, R6, R28]. Decay
  rewards many kinds; pay rewards a thin deck of one kind [inferred: genre section 1].
- **No starter read is a chain by itself:** Fights in Tight Spaces' starters hold 5 combo cards of 15, the Silent's
  none that makes a Shiv [read: genre R11; read: docs/yard/beast/research/growth.md, section 2.1].
- **The founder grows a skater by points found and slots earned, never by buying power** [read: founder R3, R5].

### 2.5 Power now, pay later, and the feat

- **The price is in another currency.** Slay the Spire pays energy and takes gold, rests or sight; Isaac pays items and
  takes heart containers; Risk of Rain 2 pays damage and takes health; Monster Train makes every later fight harder
  [read: chaos R1, R9, R14, R25].
- **Four forms of price:** the hero made weaker, the world made harder, a road closed, a debt carried in the deck or
  purse [inferred: chaos section 2].
- **Feats that beat the bargain (D4f).** Folk voids a bargain on its own terms (a name guessed, a tune out-played) or by
  its letter, so the buyer sees the feat coming; games put the judge in a counter, as Dead Cells' ten kills [read:
  chaos R58, R63, R10, R11; inferred: chaos section 4].
- **Voices.** The dark powers speak through a go-between or a voice: Mephistopheles, Nyarlathotep, Hades' Chaos ending
  "Answer.", Dead Cells' teasing chest [read: chaos R53, R6, R11].
- **The nearest work** to a stunt performer who takes a devil's power is Ghost Rider, a stunt motorcyclist who gives
  his soul to a devil [read: chaos R64].
- **The makers' reasons are thin:** none was found for Hades' order, Isaac's heart price, Dead Cells' kill count,
  Diablo's shrines or Balatro's stickers, so those numbers are directions [read: chaos section Not reached; judged:
  chaos section 1].

## 3. The parties after the skater

### 3.1 The census

- **Games Workshop lists 34 Warhammer 40,000 armies:** 19 of the Imperium's (13 Space Marine entries and 6 other
  armies), 7 of Chaos and 8 xenos, on its news site's menu, read 2026-12-13; its December 2026 balance update heads 28
  [counted: grimdark section 3].
- **The 13 Space Marine entries are one trope,** the armoured knight, in different colours [inferred: grimdark section
  3]. The menu leaves out parties the setting holds: the assassins sit in Imperial Agents, the Harlequins and Ynnari
  under the Aeldari [read: grimdark R12, R2].
- **The setting's names are belongs rows** under `a board game (Warhammer 40,000)`, split by side among grimdark,
  xenos and chaos: 124 rows in all under that owner [counted: `belongs/*.json`, rows by owner, 2026-12-13].

### 3.2 The cast map

Caption: the tropes of the three D5 tables side by side, each by its trope in plain words, the Warhammer 40,000 faction
that holds it (its row), whether two works not by Games Workshop show its cues, and its want of the skater, the owner's
where he gave one and a reader's seed otherwise; two of grimdark's trope names are reworded here (finding 5) [read:
grimdark section 4; read: xenos section 2; read: chaos section 5; judged: the seeds, the readers'].

| Trope | Side | Holds it in the setting (row) | Cues in two non-GW works | Its want of the skater |
|---|---|---|---|---|
| the armoured knights | empire | Space Marines (grimdark-9) | yes | seed: the skater stopped, as a thing that moves without orders |
| the conscripts | empire | Imperial Guard (grimdark-12) | yes | the owner's: the skater's loot (LN259) |
| the political officers | empire | commissars (grimdark-15) | one source | seed: the skater made an example |
| the machine priests | empire | Adeptus Mechanicus (grimdark-17) | yes | seed: the board, an unlicensed machine |
| the warrior nuns | empire | Adepta Sororitas (grimdark-19) | yes | seed: the skater to repent |
| the inquisitors | empire | Inquisition (grimdark-21) | yes | seed: the skater examined, the bag confiscated |
| the golden guard | empire | Adeptus Custodes (grimdark-22) | yes | seed: the skater nowhere near the throne |
| the walkers, cathedral-sized and knightly | empire | Titans, Imperial Knights (grimdark-23, grimdark-24) | yes | seed: none, the skater as ground; a joust |
| the ruler bound to a throne | empire | the Emperor (grimdark-6) | yes | seed: nothing; his servants want everything |
| the licensed privateers | empire | Rogue Traders (grimdark-26) | one source | seed: the loot too, with a licence |
| the assassins of a secret order | empire | Officio Assassinorum (grimdark-25) | one source | seed: a contract on the skater |
| the police who sentence on the spot | empire | Adeptus Arbites (grimdark-27) | one source | seed: the skater off the street |
| the clerks who run the empire on paper | empire | Administratum (grimdark-29) | yes | seed: the skater's papers |
| the state church | empire | Ecclesiarchy (grimdark-28) | one source | seed: a confession |
| the skull-servants | empire | servitors, servo-skulls (grimdark-31) | none read | seed: the skater recorded |
| the big and the small auxiliaries | empire | ogryns, ratlings (grimdark-32) | none read | seed: sit on the skater; bet on the run |
| the empire's witches | empire | psykers (grimdark-30) | one source | seed: the skater tested for the sight |
| the brutes | outsiders | Orks (xenos-1) | yes | the owner's: to eat the skater (LN260) |
| the collector | outsiders | Trazyn (xenos-15) | yes | the owner's: the skater off his ground (LN261) |
| the collector's metal dead | outsiders | Necrons (xenos-14) | yes | seed: clear the ground, as his hands |
| the god who eats stars | outsiders | C'tan (xenos-31) | one source | none |
| the space elves | outsiders | Aeldari (xenos-32) | one source | seed: kept off a path they foresaw |
| the dark elves | outsiders | Drukhari (xenos-36) | yes | seed: a captive |
| the clown troupe | outsiders | Harlequins (xenos-42) | one source | seed: cast in their play |
| the devouring swarm | outsiders | Tyranids (xenos-45) | yes | seed: eat the ground, the skater with it |
| the hidden cult | outsiders | Genestealer Cults (xenos-47) | yes | seed: brought into the fold |
| the tech-diplomats | outsiders | T'au (xenos-48) | yes | seed: skate by their rules |
| the bird-headed hirelings | outsiders | Kroot (xenos-52) | none read | seed: hired by another party |
| the space dwarves | outsiders | Leagues of Votann (xenos-54) | yes | seed: collect what the skater owes |
| the minor aliens | outsiders | the minor races (xenos-57) | none read | none |
| the abductors | outsiders | none | one source | seed: a specimen |
| the trophy hunter | outsiders | none | one source | seed: the hardest prey |
| the assimilators | outsiders | none | yes | seed: joined to the whole |
| the dark gods | dark | Chaos Gods (chaos-38) | yes | the owner's: sell power that always costs later, and let a big trick off (LN262, LN263, LN264) |
| the traitor knights | dark | Chaos Space Marines (chaos-52) | yes | seed: recruit the skater, or take the tricks for their god |
| the cultists | dark | the cults (chaos-59) | yes | seed: an offering, or a saint |
| the daemons | dark | Chaos daemons (chaos-46) | yes | seed: collect the debt when it comes due |
| the mutants | dark | spawn and the Lost and the Damned (chaos-50) | yes | seed: the price landed, shared |

- **38 tropes, four wants given.** The owner gave wants to the conscripts, the brutes, the collector and the dark gods;
  the readers seeded the other 34 [counted: the table above].
- **Thin rows.** Eight empire rows and five outsider faction rows rest on one source or none for their cues; more
  reading would raise them before a later stage leans on them [counted: grimdark section 4; xenos section 2].
- **Five rows held back.** The skull-servants, the big and the small auxiliaries, the bird-headed hirelings and the
  minor aliens have no root outside the setting read, and the god who eats stars has one other work's alone
  (Galactus); the setting's gods broken into shards and held by the metal dead are its own invention. As drawn they are
  the setting's designs, so section 4.4 holds them back until a later stage reads two roots outside it (LN266, LN274)
  [counted: the column "Cues in two non-GW works", the four rows "none read"; read: xenos section 2, the C'tan row;
  judged: the fixer, 2026-12-13].
- **The theme's own words for the parties are others'.** "Imperial Guard", "Orks", "Trazyn" and "Chaos" are rows
  grimdark-12, xenos-1, xenos-15 and chaos-38; none of them is on the game's own list (LN274) [read:
  belongs/own.txt; counted: the four rows' match strings].

### 3.3 The four wants the owner gave, and the seeds for the rest

- **The conscripts want the skater's loot (LN259).** "Booty" is an army's plunder in its first sense [read: grimdark
  R18, R19]. A foe takes gold today through a module's enemy operation calling `gainGold` with a negative delta; a card
  or relic taken for the run has no verb [read: engine R7, R3; inferred: engine K7]. The conscripts' trope is mass,
  "weak but plentiful" [read: grimdark R2].
- **The brutes want to eat the skater (LN260).** In folk the meal escapes by a trick, a run or a friend; in games, eating
  is a capture that hitting the eater undoes (Darkest Dungeon's Hag, Zelda's Like Like) [counted: xenos section 3.1].
  A bite is core's `mend`; a grab is module state; a swallow is module M and client M [inferred: engine K8].
- **The collector wants the skater off ground he counts as his (LN261, LN270).** Skating's keepers ban, fine, fit
  devices and rebuild the ground so it cannot be skated; two of ten keepers read change the ground itself, both
  skating's [counted: xenos section 3.2]. Every collector read keeps what he takes, so this one's push needs its own
  reason [inferred: xenos section 3.3]. Ground is module state with `aimable` and `hitWords`, module M and client M
  [inferred: engine K9].
- **The dark gods sell power that always costs later, unless a big enough trick lands (LN262 to LN264).** Their offer
  fits a risk module's `hub` between fights, the bill at `turnStart`, and the waiver read from the defining module's
  events [read: engine R3; inferred: engine findings 4 to 6, 12].
- **Seeds for the rest** are in section 3.2's last column and each reader's D5 table; all are [judged] and none is
  the owner's [read: grimdark section 4; read: xenos section 2; read: chaos section 5].

### 3.4 How many parties the game can carry

Caption: the house's census of the yard's built packs at `4f39e6467` [counted: engine section 4, from
`engine/census.json`].

| Game, pack | Enemy kinds | Kinds in one fight, median and most | Pictures a kind (boss extra) |
|---|---|---|---|
| Her Mark, `noir` | 43 | 4, 6 | no pose plan |
| The King Below, `delve-probe` | 17 | 1, 2 | 5 (1) |
| Everybody Back In, `beast-probe` | 8 | 2, 3 | 4 (1) |
| Only Skating, `scaffold` | 1 | 1, 1 | no pose plan |

- **No limit caps the number of enemy kinds;** `content.counts` names the enemy types, and every enemy has its own
  picture (B5.14-skin) [read: engine R17, R22].
- **At two to four kinds a party,** the first game's pack would hold 10 to 21 parties; an act showing each party twice
  shows four or five, a run six to twelve [inferred: engine section 4].
- **A party of three kinds costs 12 to 15 pictures** [inferred: engine section 4]. LN269 names five tropes, which fit
  one act; LN273's "as many as possible" is a matter of acts, the pack's size and the art [inferred: engine section 4].

## 4. Story matter

### 4.1 Frames

Four frames joined from the nine seeds; each holds LN258 to LN264 as roles and wants read through LN274, and names no
party, place or person [judged: the integrator, from the seeds named in each].

- **Frame 1** (F-skate-1, F-grimdark-1, F-xenos-2). A kid skates the wreck of a city in a grim dark far future at war,
  one session at a time, because skating is the one thing in it nobody ordered. The kid carries a board and a bag worth
  having. The conscripts are sent to collect the bag; the brutes have the kid's scent and want a meal; the collector
  wants the kid off ground he has counted as his for ages, as every owner of a drained pool or a plaza did. The dark
  gods offer speed now for a price later, which never ends well, unless the kid lands a trick big enough, a 720, and
  the gods shrug that "consequences are for other people". The joke sits on the wants, small and personal against a
  whole war; the war, the hunger, the falls and the price are played straight [judged].
- **Frame 2** (F-xenos-1, F-skate-1). The smoothest ground left is the halls and causeways of an ancient collector's
  tomb-city, polished by ages, and the skater wants every line of it. The collector wants the skater off ground he
  counts as his and sends his metal dead to clear it, and he changes the ground itself, as owners fitted devices and
  rebuilt plazas. The conscripts want the skater's loot and the brutes want to eat the skater; the dark gods offer power
  that always costs later unless a big enough trick lands, the 720 among them. The joke is how each party sees the
  skater (a trespasser, a payday, a meal); the ruin and the ages are played straight [judged].
- **Frame 3** (F-chaos-1, F-chaos-3, F-skate-2). The skater has bailed too often to win clean. Several dark gods, rival
  sellers with no number or colour between them, keep a ledger of every skater who borrows their power for speed and
  air, and come to collect when the run turns. The conscripts, the brutes and the collector are after the skater
  meanwhile. One trick is big enough to make the gods tear the page out: a 720, and "consequences are for other
  people". The joke sits with the gods as bored lenders who have seen every trick; the debt and what it does when it
  lands are played straight [judged].
- **Frame 4** (F-grimdark-2). Seen from the empire's side: a sergeant has an order for the skater's loot and no way to
  catch anything that fast; the brutes are after the same skater to eat; the collector's ground is the best skating in
  the city and he wants the skater off it; the dark gods sell the skater speed for a price paid later, which a big
  enough trick, a 720, lets the skater skip. The conscripts never joke; the comedy is their orders and paperwork taken
  at their word [judged].

- **One seed is not carried.** F-chaos-2 makes the dark gods the far future's crowd who bet on skaters and cheer from
  the rail; a crowd, its hype and its stunts are spent once, by beast's video frame [read: binds R10; judged: binds
  finding 6].

### 4.2 Tone

- **Satire played straight.** Four of the sixteen works of the kind are called satire or irony by their makers or
  critics; in each the state speaks for itself and the work never winks [counted: grimdark section 2.4]. The risk is
  being read as the thing mocked, as Starship Troopers (1997) was [read: grimdark R9].
- **Where the joke sits.** Every frame seed puts it on the parties' wants or on the dark gods' indifference, and plays
  the war, the hunger, the bail and the price straight [counted: the nine F seeds]. The founder and Skate Story joke on
  the pursuer and the bail; Rollerball was mocked for having no joke (Q-skate-11) [inferred: skate section 5].
- **"Booty".** Cambridge gives the loot, the buttocks in US slang, and "an amount of money or things of value";
  Wiktionary gives the vulgar senses too [read: grimdark R18, R19]. No source read shows a work playing both senses
  together; how far the pun goes is T2's, held to the voice page (Q-grimdark-4) [counted: grimdark R72; read:
  docs/yard/harness/WORDS.md, section The rules].
- **Skating's slang** goes in the mouths that would say it, and the game's own words to the player stay plain [read:
  docs/yard/harness/WORDS.md, section The rules].
- **The owner's line.** The dark gods' "consequences are for other people" is his example, built first as given
  (LN264) [read: yard/runs/only-skating/late-notes.md, LN264]. His opening line holds Warhammer 40,000's tagline;
  whether it appears was T2's (Q-grimdark-8) [inferred: grimdark section 6]. On 2026-12-19 he made it the game's
  description, word for word, so it stands there and nowhere else, and grimdark-3 matches the tagline's ending alone
  [read: yard/runs/only-skating/late-notes.md, row LN535].

### 4.3 What the game takes nothing of

- **Warhammer 40,000:** its title, tagline, millennium, emperor, factions, chapters, regiments, characters, phrases,
  war cries, designs and art, under its names or others; the standing check (grimdark-1) [read: grimdark section 6;
  judged: grimdark section 8].
- **Its looks by sight:** the shoulder guards with badges, the chest eagle, purity seals, the cog-and-skull, the
  fleur-de-lis crest, the death's-head cap, the ankh and green-lit pyramids, the Hellions' skyboards, the flip-belts,
  red-paint speed, the four gods' colours, numbers, marks and star [read: grimdark section 4; read: xenos section 2;
  read: chaos section 3].
- **Games Workshop:** its name, marks, typefaces, other games (Blood Bowl's turnover among them) and the setting's video
  games as their stores head them [read: grimdark section 6].
- **Astartes' designs:** its armour, squad, ship, chapter, shots and story; the finish is taken, the designs never
  (style-2) [judged: style section 5].
- **Games Workshop's 1980s look:** Blanche's and Miller's pictures, Ratspike, the Rogue Trader art; the roots are taken
  at first hand and no prompt names these artists (style-32 to style-35) [read: style R25, R26, R27, R28].
- **Real skaters and their tricks:** pros as persons, trick names that carry a person, a celebrity, a company or an
  insult; the series' names, parks, goal kinds, display, sounds and bail lines [read: skate section 7; read: founder
  section 7].
- **No notice** that a character is someone's copyright, and no line saying so (LN268, LN270) [read:
  yard/runs/only-skating/late-notes.md, LN268 and LN270].

### 4.4 Every proper name or coined word the research uses for the game

Caption: every name or coined word a reader or the join uses for the game, checked by `python3
yard/tools/research/belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/research/research.md
--section "4.4"`; none is final, and the research proposes no proper name (the architect's D6) [judged: the readers'
words, listed by the integrator].

- **The parties, by trope:** the conscripts; the brutes; the collector; the collector's metal dead; the dark gods; the
  armoured knights; the political officers; the machine priests; the warrior nuns; the inquisitors; the golden guard;
  the cathedral walkers; the knightly walkers; the ruler bound to a throne; the licensed privateers; the assassins of a
  secret order; the police who sentence on the spot; the clerks who run the empire on paper; the state church; the
  empire's witches; the traitor knights; the cultists; the daemons; the mutants; the space elves; the dark elves; the
  clown troupe; the devouring swarm; the hidden cult; the tech-diplomats; the space dwarves; the abductors; the trophy
  hunter; the assimilators.
- **Held back, not offered:** the skull-servants; the big and the small auxiliaries; the god who eats stars; the
  bird-headed hirelings; the minor aliens. As drawn they are the setting's own designs (section 3.2, "Five rows held
  back"); a later stage takes none of them until it reads two roots outside the setting (LN266, LN274).
- **Frames (4.1):** Frame 1 to Frame 4, untitled.
- **The style candidates and the reference families:** the finish; the eighties; the cathedral; the bowl; the skate
  game; the table.
- **Look directions (look section 7):** A, cold blue haze; B, paper and one hot rose; C, violet nave; D, azure noon; E,
  acid lime on grey concrete.
- **Skating's common words the readers mark free:** ollie; nollie; kickflip; heelflip; shove-it; grind; slide; manual;
  fakie; switch; goofy; vert; coping; half-pipe; quarter pipe; the spins by degree, 180 to 1260; gnarly; stoked; sick;
  rad; shred; sesh; sketchy; poser; bail; slam.
- **Public-domain figures the readers offer as free:** Faust and Mephistopheles; Stingy Jack; Rumpelstiltskin; Tam
  Lin; Dunstan and the Devil; the Devil's Bridge; the four horsemen; the seven deadly sins and their princes; Milton's
  rebel angels; Beowulf's orcneas; the mummy; the Fisher King; the Spanish Inquisition; Matthew Hopkins; Joan of Arc;
  the Praetorian and Varangian guards; letters of marque; the Order of Assassins; the harlequin and the hellequin; the
  Hellfire Clubs; Wells' Beast Folk and Martian fighting machines.
- **The owner's own words,** never match strings: the lines of `belongs/own.txt`.

The names check finds no hit in this section [counted: `python3 yard/tools/research/belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/research/research.md --section "4.4"`, exit 0, at the join, 2026-12-13]. A planted held name in the parties' line fails it
(`test_research.py`) [counted: the test, below].

### 4.5 Every name proposed, searched

The names later stages propose for the game (its cards, foes and parts at T4, the Cook's at T7, the story's own at
T2's second round) are searched against
existing works in five sources by `yard/tools/research/names.py` and judged, row by row, in `names/searched.json`
(LN358). This table is that file as `names.py table` prints it [counted: `python3 yard/tools/research/names.py lint --dir
docs/yard/only-skating/research --research`, exit 0, 2026-12-19].

Caption: each name the research or the story proposes, searched on 2026-12-14 to 2026-12-19 in five sources through each one's API (English Wikipedia, Wikidata, Open Library, MusicBrainz, Steam), one request at a time; "What exists" lists the works whose title holds the name [counted: `python3 yard/tools/research/names.py search`, 148 names; judged: the column "Taken as"].

| Name | What exists | Taken as |
|---|---|---|
| Dues | Light dues; Union dues; Sound Dues; Everybody's Gotta Pay Some Dues; Paid My Dues; San Francisco Dues; Paid Dues; Dues (family name); and 53 more | as proposed |
| Sign Here | Sign Here, Here and Here; Sign Here (article published in Word Ways magazine); Sign Here (2024 film directed by Enrique Vázquez); Sign Here: _________ (2018 video game); Sign Here! : Handwriting in the Age of New Media (book); Sign Here, Here and Here (extended play by The Company Band); Sign Here: How to Conduct Informed Consent With Deaf Individuals (clinical trial); Sign Here!: Handwriting in the Age of New Media (book 2006); and 54 more | as proposed |
| Unbending Sentry | nothing in the five | as proposed |
| Unbending Captain | nothing in the five | as proposed |
| Provost's Man | nothing in the five | as proposed |
| Gun Crew | Gun Crew (painting by Henry Lamb (1883–1960), York Art Gallery); Navy Gun Crew (Lt. John F. Childs, 2019); Navy gun crew (John Farnsworth Childs, 1943); GUN CREW'S MARCH (recording, 長嶌寛幸) | as proposed |
| Pebble | Pebble Mill Studios; Pebble Beach, California; Pebble; AT&T Pebble Beach Pro-Am; The Pebble and the Penguin; Pebble-bed reactor; Pebble (watch); Pebble Beach Concours d'Elegance; and 97 more | as proposed |
| Bless the Wheels | nothing in the five | as proposed |
| Grab at the Wheels | nothing in the five | as proposed |
| Load the Strongbox | nothing in the five | as proposed |
| Call the Watch | Call the watch (John Batten, 1944); Boatswain Call the Watch (Recitation & Song) & Narrative (recording, Tom Cornealy) | as proposed |
| Organ Blast | nothing in the five | as proposed |
| Door Shields | nothing in the five | as proposed |
| Plate Wall | Under the Plate (Wall Market) - Final Fantasy VII (Playstation) (recording, Low Legend) | as proposed |
| Armour Plates | Report on various experiments carried out under the direction of the ordnance Selection Committee relative to the penetration of iron armour plates by steel shot, to which is added a memorandum on the penetration of iron-clad ships by steel and other projectiles (W. H. Noble, 1866); Banana Shaped Armour Plates (recording, Jam Baxter); Clashings on Armour Plates (recording, Van Canto) | as proposed |
| Great Hammer | The Great Hammer (recording, David King) | as proposed |
| Turning Round | Turning round: multipotent stromal cells, a three-dimensional revolution? (scientific article published on 22 June 2011); Turning round NHS deficits: ...is more difficult for PCTs (scientific article published in February 2006); Turning round a general practice (scholarly article published on 9 June 2010); Turning round NHS deficits: who says there are surplus hospital beds? (scientific article published in February 2006); Turning round NHS deficits: clinical governance, 1998-2006: RIP. (scientific article published in February 2006); Turning round NHS deficits: deficits are not for turning (scientific article published in February 2006); Turning round the Ashgrove (Melanie Swift, 2000); Turning Round / You Can Be My Baby (release group, The Red Squares); and 18 more | as proposed |
| Rope Off | Rope Off the Tigers (release group, Soft Plastics); Rope off the Tigers (recording, Soft Plastics); Rope Off the Tigers (recording, Soft Plastics) | as proposed |
| Hand Bell | Hand Bell (bell at the Metropolitan Museum of Art (MET, 1987.142.243)); Hand Bell (bell at the Metropolitan Museum of Art (MET, 1987.142.26)); Hand Bell (bell at the Metropolitan Museum of Art (MET, 1987.142.237)); Hand Bell (bell at the Metropolitan Museum of Art (MET, 1987.142.242)); Hand Bell (bell at the Metropolitan Museum of Art (MET, 1987.142.236)); The A.B.C. of musical hand-bell ringing, or the hand-bell ringers' instructor (Samuel B. Goslin, 1879); The Abc. of Musical Hand-Bell Ringing, or the Hand-Bell Ringers' Instructor (Samuel B Goslin, 2018); Hand-Bell Catalogue, Jubilee Year, A. D. 1887 (John Taylor & Co, 2018); and 24 more | as proposed |
| Rifle Butt | Rifle Butt Rhinoplasty (recording, xsavagex) | as proposed |
| Shakedown | Shakedown cruise; Shakedown: Return of the Sontarans; Shakedown (testing); Shakedown Street (vending area); Shakedown Street; Nervous Shakedown; Shakedown (Bob Seger song); Las Vegas Shakedown; and 106 more | as proposed |
| Stained Glass | Stained glass; Conservation and restoration of stained glass; Medieval stained glass; British and Irish stained glass (1811–1918); stained glass (colored glass used as an art material); stained-glass window (window with a image created by pieces of stained glass); stained-glass artist (artist active in (flat, window) glass); Stained Glass (South Korea television drama series); and 101 more | as proposed |
| Call a Trooper | nothing in the five | as proposed |
| Sister of the Stair | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| Greedygut | nothing in the five | as proposed |
| Crawler | Web crawler; Crawler-transporter; Bottom crawler; Kerb Crawler; Night Crawler (album); Focused crawler; Crawler (1986 - Amstrad Computer User); Crawler (Sinclair ZX Spectrum Soft. ; 1983 CRL Group PLC London, England); and 80 more | as proposed |
| Owing Skater | nothing in the five | as proposed |
| Licensed Privateer | nothing in the five | as proposed |
| Front Trooper | nothing in the five | as proposed |
| Crater Attendant | nothing in the five | as proposed |
| Gorged Crawler | nothing in the five | as proposed |
| Gallery Attendant | nothing in the five | as proposed |
| Long Mask | nothing in the five | as proposed |
| Footsore Trooper | nothing in the five | as proposed |
| Oathless Knight | nothing in the five | as proposed |
| Glowing Cleaver | nothing in the five | as proposed |
| Patience | Patience (opera); Patience; Echoes, Silence, Patience & Grace; Patience Worth; Olivier Patience; Patience (Take That song); The Clock (patience); German Patience; and 106 more | as proposed |
| Strongbox | The Strongbox; Strongbox; StrongBox (scientific article published on 07 November 2022); StrongBox (scientific article published on 22 March 2018); StrongBox (scientific article published in 2018); Strongbox (Terry Sue Harms, 2020); Saratoga strongbox (Stephen Dobyns, 1998); Saratoga Strongbox (Stephen Dobyns, 1998); and 16 more | as proposed |
| Gristle the Cook | nothing in the five | renamed Suet the Cook (near a 2016 animated film's King Gristle, whose kind eat the small heroes; T2 referee finding 7) |
| Suet the Cook | nothing in the five | as proposed |
| Scuff | Ripley and Scuff; SCUFF(ED) (2022 video game); Scuff (Amelia Hickman, 2017); Scuff, the seal (Lida., 1937); Scuff Occasionally (Abram Labrand, Ben Heckel, Dabney Collins, Jason Linden, Murphy Betrobe, 2020); SUPAGARD Scuff Remover Kit (2004); Scuff marks on the ceiling (Denise Turner, 1986); The influence of low-cycle fatigue properties of metals on scuff resistance (Kitae Kim, 1993); and 29 more | as proposed |
| Wheels | Hot Wheels; Hell on Wheels (TV series); Palace on Wheels; Wheels (given name); Wheels (1971 novelette by Robert Thurston); Wheels (2009 single by Foo Fighters); Wheels (episode of Glee (S1 E9)); Wheels of Aurelia (2016 video game by Santa Ragione); and 81 more | as proposed |
| Velvet | The Velvet Underground; Blue Velvet (film); Velvet Revolver; Velvet Revolution; Red Velvet (group); Velvet; Red velvet cake; The Velvet Underground & Nico; and 111 more | as proposed |
| Nibs | Nibs Price; NIBS Buses; His Nibs (film); NIBS; Nibs (lost boy from Disney‘s Peter Pan); Nibs (lost boy from Barrie‘s Peter Pan); Nibs Price (American football and basketball coach (1889–1968)); NIBS Buses (English bus and coach operator); and 30 more | as proposed |
| Sergeant Tolley | nothing in the five | as proposed |
| Colonel Grimshaw | nothing in the five | as proposed |
| Lord Alabaster | nothing in the five | as proposed |
| the Huntsman | Snow White and the Huntsman; The Huntsman: Winter's War; The Huntsman (short story); Huntsman; Jon M. Huntsman School of Business; The Huntsman (horse); Huntsman Mental Health Institute; The Huntsman (short story by Anton Chekhov); and 84 more | as proposed |
| the Pay Wagon | nothing in the five | as proposed |
| the Wrights | The Wrights (Australian band); The Wrights (duo); The Wrights; Wrights Range Lights; The Wrights (US musical group); The Wrights (Australian rock supergroup); The Wrights (Wikimedia disambiguation page); The Wrights (Patrick M. O. Evans, 1975); and 2 more | as proposed |
| the Unbending | The Unbending Trees; The Unbending Trees (band); The unbending (Judah L. Waten, 1954); A note on the plastic bending and unbending of sheet or strip material (B. Fogg, 1964); The Unbending Tree (recording, Havasi); The Unbending One (recording, River of Souls); The Unbending Chinese Tree (recording, Havasi) | as proposed |
| The Teeming | If the universe is teeming with aliens-- where is everybody? (Stephen Webb, 2002); The Teeming Universe (Christian Cline, 2021); The teeming millions of the East (Bettany, G. T., 1889); Tiny Tales for the Teeming Mind (Prabha Girish, 2024); The Shrouding of steel flow for casting and teeming (1986); Teeming Millions of the East : Being a Popular Account of the Inhabitants of Asia (G. t. 1850-1891 Bettany, 2015); Mris. Rvmp brought to bed of a monster, with her terrible pangs, bitter teeming, hard labour, and lamentable travel from Portsmouth to VVestminster, and the great misery she hath endured by this ugly deformed, ill-begotten babe or monster of new reformation, with the great care of nurse Haserlig and Mris London (1660); Mistris Parliament Brought to Bed of a Monstrous Childe of Reformation. With her 7 Yeers Teeming, bitter Pangs, and hard Travaile, that she hath undergone in bringing forth her first-borne, (Being a Precious Babe of Grace.) VVith the cruelty of Mistris London her Midwife; and great Affection of Mrs. Synod her Nurse, Mrs. Schisme, Mrs. Priviledge, Mrs. Ordinance, Mrs. Universall Toleration, and Mrs. Level- ler her Gossips. ... (8 lines of verse?) (McAlpin Collection of British History and Theology (Burke Library at Union Theological Seminary), 1648); and 12 more | as proposed |
| the Licensed | The Licensed Dealers (Conduct of Business) Rules 1983 (UK Statutory Instrument 1983 No. 585); The Licensed Betting Offices (Amendment) Regulations 1993 (UK Statutory Instrument 1993 No. 51); The Licensed Legal Services (Maximum Penalty and Interest in respect of Approved Regulators) (Scotland) Regulations 2012 (Scotland Statutory Instrument 2012 No. 155); The Licensed Legal Services (Complaints About Approved Regulators) (Scotland) Regulations 2018 (Scotland Statutory Instrument 2018 No. 341); The Licensed Legal Services (Complaints and Compensation Arrangements) (Scotland) Regulations 2012 (Scotland Statutory Instrument 2012 No. 153); The Licensed Victuallers' National Homes (Charter Amendment) Order 2000 (UK Statutory Instrument 2000 No. 1348); The Licensed Betting Offices (Amendment) Scotland Regulations 1993 (UK Statutory Instrument 1993 No. 68 (S. 5)); The Licensed Betting Offices (Amendment) Regulations 1995 (UK Statutory Instrument 1995 No. 578); and 18 more | as proposed |
| the Bought | Bought deal; Bought out deal; Bought priesthood; The Bought Husband (1913 film directed by Yakov Protazanov); The bought patient : The ethical value of per capita flat rates from a legal viewpoint (scientific article published on 01 August 2009); The bought patient : The ethical value of per capita flat rates from a medical viewpoint (scientific article published on 01 August 2009); The Greek's Bought Wife (Helen Bianchin, 2005); Bought by the Greek Tycoon (Jacqueline Baird, 2006); and 31 more | as proposed |
| the Attendants | The Attendants of Mary, Henry VIII's Sister (scholarly article published on 8 May 1937); The attendants of Mary, Henry VIII's sister (scholarly article published on 3 July 1937); Handbook for the Instruction of Attendants on the Insane (Royal Medico-Psychological Association, 2018); Handbook for attendants on the insane (Royal Medico-psychological Association, 1899); The Attendants (release group, The Attendants); The Attendants (release group, Erdbeerschnitzel); Split w/The Attendants (release group, Diego Pallavas, The Attendants); The Attendants & Heavy Heart (release group, Heavy Heart, The Attendants); and 2 more | as proposed |
| the Deep End | Off the Deep End; The Deep End (2010 TV series); The Deep End (2022 TV series); The Deep End, Volume 1; Diary of a Wimpy Kid: The Deep End; The Deep End of the Ocean (film); The Deep End (film); Penn & Teller: Off the Deep End; and 54 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| the Forewarned | The forewarned investor (Brett S. Messing, Steven A. Sugarman, 2006); The sinner forewarned (John Woodbridge, 1832); Resilient - among the Forewarned (Adam K. Ogden, 2023); The incorrigible sinner forewarned of his doom (John Woodbridge, 1828); Forewarned is forearmed, or, The police vs. the people (Eugene H. Richter, 1988); 'forewarned, but Not Forearmed', Letters on the Invasion and Defence of Britain (Forewarned, 2023); The Drunkard forewarned and the swearer caution'd in a late judgement on the body of Dowee Sitses (1682); Forewarned : why the government is failing to protect us, and what we must do to protect ourselves; and 2 more | as proposed |
| the Oathless | nothing in the five | as proposed |
| the Bailiffs | The Bailiffs; Mr Honeywood Introduces the Bailiffs to Miss Richland as His Friends; The Bailiffs (1932 film); The Bailiffs House (house in Capel, Tunbridge Wells, Kent, England, UK); The bailiffs, provosts and sheriffs of the city of Dublin (scientific article); The Bailiffs of Derby: Urban Governors and their Governance, 1513–1638 (scholarly article); Bailiffs and the law (David Swan, 2008); After the Bailiffs (recording, Rex Dawe) | as proposed |
| the Levy | Lévy distribution; Levy Economics Institute; Wrapped Lévy distribution; Paul Lévy (mathematician); Horserace Betting Levy Board; Levy County Nuclear Power Plant; Eady Levy; Lévy–Prokhorov metric; and 36 more | as proposed |
| The Provosts | List of provosts of Oriel College, Oxford; The Provosts House (house in Portsmouth, Hampshire, England, UK); The Provosts and Fellows of Oriel College, Oxford. By George Chatterton Richards B.D., F.S.A., Fellow of Oriel College, and the late Charles Lancelot Shadwell D.C.L., Provost of the same College. 8½ × 5½; pp. xv + 238. Oxford: Basil Blackwell. 192; Memorials of the Aldermen, Provosts, and Lord Provosts of Aberdeen, 1272-1895 (Munro Alexander MacDonald, 2022) | as proposed |
| the Sisters of the Stair | nothing in the five | as proposed |
| the Greedyguts | nothing in the five | as proposed |
| the Mummers | Mummers Parade; The Mummers' Dance; The Mummers; Mummers' play; The Mummers (UK musical group); The Mummers (painting by Richard Ernst Eurich (1903–1992), Brighton & Hove Museums); The Mummers (painting by Richard Ernst Eurich (1903–1992), Nottingham Castle); The Mummers' Dance (1997 single by Loreena McKennitt); and 28 more | as proposed |
| Only Skating | nothing in the five | as proposed |
| Consequences Are for Other People | nothing in the five | not offered |
| Off His Ground | nothing in the five | not offered |
| Holy Ground | Holy Ground (Taylor Swift song); Battle of Holy Ground; Holy Ground: NYC Live with the Wordless Music Orchestra; Holy Ground; The Holy Ground; The Holy Ground (album); Holy Ground (song performed by Taylor Swift); holy ground (design pattern); and 83 more | as proposed |
| No Man's Land | No man's land; Batman: No Man's Land; No Man's Land (2001 film); No Man's Land (play); No Man's Land (Koda Kumi song); No Man's Land (Billy Joel song); No Man's Land (disambiguation); No Man's Land (Greene novel); and 112 more | as proposed |
| Ultimate | Super Smash Bros. Ultimate; Ultimate Fighting Championship; Ultimate frisbee; Ultimate fate of the universe; Ultimate tensile strength; Ultimate Marvel; Ultimate Warrior; Ultimate Frisbee Association; and 113 more | free, as the owner's word (LN509) |
| the Owing | The Owing (a video game) | renamed the Bought (a roguelike about debt, announced on Steam, is titled The Owing) |
| The Overdue | The Overdue Life of Amy Byler (novel by Kelly Harms); The overdue promise of short tandem repeat variation for heritability. (scientific article); The overdue obstetrical patient (scientific article published on 01 February 1948); The overdue promise of E-procurement (scientific article published on 01 November 2001); The Overdue Life of Amy Byler (Kelly Harms, 2019); Overdue, or, The strange story of a missing ship (Harry Collingwood, 1911); The long overdue library book (Sandy M. Bradley, 2013); Long Overdue at the Lakeside Library (Holly Danvers, 2022); and 18 more | not offered |
| Bought Skater | nothing in the five | as proposed |
| The Kitchen Hands | nothing in the five | as proposed |
| the Lantern Men | The lantern men (Laurence Moody, 1951) | not offered |
| an Attendant | Portrait of a Noblewoman with an Attendant; An Attendant Figure; EN ATTENDANT SES DIX-HUIT ANS (Aichetou, 2009); Secondary syphilis communicated to an infant by an attendant (Samuel Leonard Abbot); An introduction to Crossroads care attendant schemes (Gavin Weightman, 1981); An insider's secrets to becoming a flight attendant (Luauna Rule, 1997); An Attendant of Time (recording, Sonic Hybrid Orchestra); An attendant que Tu reviennes (recording, Père Elie); and 3 more | as proposed |
| a trooper | Trooper (rank); The Trooper of Troop K; Isuzu Trooper; A Trooper's Heart (1911 film by Allan Dwan); A Trooper's Burden (poem by Liu Zhongyong); Trooper of Royal Horse Guards, in Walking-Out Dress (painting by William Bruce Ellis Ranken); A Trooper of Royal Horse Guards (in undress uniform) (painting by William Bruce Ellis Ranken (1881–1941), National Army Museum); A Trooper of the Royal Horse Guards, in Stable Dress (painting by William Bruce Ellis Ranken (1881–1941), National Army Museum); and 28 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| a Wright | Jeremiah Wright; James A. Wright (Pennsylvania politician); Joseph A. Wright; Eric Wright (cornerback, born 1985); Tom Wright (politician); Jack Wright (American football); James Wright; Augustus R. Wright; and 37 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| the Provost | Provost (education); Provost marshal; Percival Provost; Provost (religion); Military Provost Guard Service; United States Army Provost Marshal General; Provost of Imperial College London; The Provost and the Aldermen of Paris in Prayer before the Holy Trinity (painting by Unknown Artist, Flemish, 16th century); and 37 more | as proposed |
| one of the Unbending | nothing in the five | as proposed |
| a brute | In the Hands of a Brute; Brute-force attack; Brute-force search; Brute fact; A brute-force approach to vegetation classification; A brute force postgenome approach to identify temperature-sensitive mutations that negatively interact with separase and securin plasmids (scientific article published on 01 April 2003); A brute force dichotomization approach to quantitative trait linkage analysis (scientific article published on 01 January 1995); A brute-force spectral approach for wave estimation using measured vessel motions (scholarly article published in July 2018); and 19 more | as proposed |
| the floating man | Floating man; The Floating Man (episode of 77 Sunset Strip (S5 E5)); The Floating Man (recording, Joey Boy); The Floating Man (recording, Gio Rossi); The Floating Man (recording, And Also The Trees); The Floating Man (recording, Equinox); The Floating Man (recording, The Real Tuesday Weld); Plavayushchiy Chelovek (The Floating Man) (recording, The Real Tuesday Weld) | as proposed |
| one of the Bought | nothing in the five | as proposed |
| a Mummer | Mummer (disambiguation); A Mummer's Wife (novel by George Moore); A mummer's wife (George Moore, 1884); A mummer's tale (Anatole France, 1921); A Mummer's Wife (George Moore, 1936); A mummer's wife (George Moore, 1922); A Mummer's Tale (Anatole France, 2018); Murder wears a mummer's mask (Brett Halliday, 1943); and 13 more | as proposed |
| one of the Forewarned | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| a Bailiff | Bailiff; Bailiff (order); Bailiff (France); County Court bailiff; A Bailiff's List and Chronicle from Worcester; Tales of a Water Bailiff (Bob Davison, 1995); The office of bailiff of a liberty (Ritson, Joseph, 1811); The Bailiff's Maid: A Romance (E. Marlitt, 2010); and 16 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Zine | SCAM (zine); The Zine That Has No Name (science fiction fanzine); The Zine Dump (science fiction fanzine); The zine anthology as archive: archival genres and practices (journal article; published in 2013); The Factsheet Five Zine Reader (R. Seth Friedman, 1997); The Zine yearbook, volume III (1999); Crippled Zine the Interview Zine (Evan Tooley, 2020); The Zine Yearbook (Angel, Jen (EDT)/ Kucsma, Jason, 2003); and 21 more | as proposed |
| Back Pay | Back Pay (1930 film); Back Pay (1922 film); Back Pay; Back Pay (episode of M*A*S*H (S8 E24)); Back Pay (1922 film by Frank Borzage); Back Pay (1930 talking pre-code American drama film directed by William A. Seiter); Back Pay for Trafficked Migrant Workers: An Indonesian Case Study; Back Pay (Wikimedia disambiguation page); and 9 more | as proposed |
| Boots on the Stair | nothing in the five | as proposed |
| Wrights at the Bottom | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Morning Bell | The Morning Bell (woodcut by Winslow Homer); The Morning Bell (print by Winslow Homer (American, 1836-1910) (1942.1315)); The Morning Bell (print in the National Gallery of Art (NGA 32786)); The Morning Bell (print in the National Gallery of Art (NGA 67180)); Morning Bell Brings the Broken Hearted (Jennifer Manuel, 2023); Evening Drum and Morning Bell( The Young Kangxi Emperor) (Chinese Edition); MusicBrainz did not answer (HTTP 503) | as proposed |
| The Stash | The Stash Spot; Jay and Silent Bob's Secret Stash; The Stash (1976 film by Ángel del Pozo); The Stash Spot (album by E.D.I. Mean); The stash plan (Laura Prepon, 2016); The Stash Plan (Laura Prepon, Elizabeth Troy, 2016); The stash book (Peter Hjersman, 1978); The yarn stash workbook (Laura Militzer Bryant, 2006); and 23 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Lift | Lift hill; Lift-to-drag ratio; Lift coefficient; Lift (force); Lift-induced drag; Peterborough Lift Lock; Barrakka Lift; Krasnoyarsk ship lift; and 67 more | as proposed |
| The Gate | Brandenburg Gate; Barbarians at the Gate (film); Gate Theatre; At Eternity's Gate (film); Lion Gate; India Gate; Wolves at the Gate (comics); Ishtar Gate; and 93 more | as proposed |
| Through the Gate | Through the Gate in the Sea (2017 novel by Howard Andrew Jones); Through the Gate of the Media Luna: Slavery and the Geographies of Legal Status in Colonial Cartagena de Indias (scholarly article published in 2020); Through the gate of horn; a clinical approach to precognitive dreams (scientific article published on 01 April 1955); Through the gate. Progress along the proposed new pay scales will be linked to a knowledge and skills framework (scientific article published on 01 January 2003); Through The Gate (S. L. Seib, 2017); Going through the Gate (Janet Anderson, 1997); Through the gate of my book house (Olive Beaupré Miller, 1937); Naked Through the Gate (Joel Morwood, 1988); and 6 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Pressed Men | Pressed Men (Keith Mapp, 2012); Volunteers and Pressed Men (Roger Broad, 2016); MusicBrainz did not answer (HTTP 503) | as proposed |
| The Holy Stair | The Holy Stair (work by James Tissot); MusicBrainz did not answer (HTTP 503) | as proposed |
| Clear the whole stair in one | nothing in the five | as proposed |
| Sisters on the Stair | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Wrights' Shrine | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| Grind the shrine's rail from end to end | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| Wanted | FBI Ten Most Wanted Fugitives; The Wanted; America's Most Wanted; Madagascar 3: Europe's Most Wanted; Wanted (2008 film); FBI: Most Wanted; Wanted poster; Need for Speed: Most Wanted (2005 video game); and 45 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Ride the wall over every poster | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Bell Tower | Drum Tower and Bell Tower of Beijing; The Bell Tower; Bell tower (Chinese Buddhism); Bell Tower of Xi'an; The Bell Tower (episode of Outer Banks (S1 E9)); The Bell Tower (opera by Ernst Krenek); The Bell-Tower (edition of work by Herman Melville); The Bell Tower (school building in Brackley, South Northamptonshire, England, UK); and 61 more | as proposed |
| Ring every bell on the way down | nothing in the five | as proposed |
| The Walking Cathedral | nothing in the five | as proposed |
| Hit every pipe | nothing in the five | as proposed |
| Pressed Men Again | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Nave | Nave; The Nave and Choir of the Mariakerk in Utrecht, seen from the West (painting by Pieter Jansz. Saenredam); The Nave of the Buurkerk in Utrecht from South to North (painting by Pieter Saenredam, Amsterdam Six Collection); The Nave of Saint Patrick's Cathedral, Dublin (painting by John Cruise); The nave of Antwerp Cathedral (painting by Pieter Neefs); The nave of St. David's Cathedral, Pembrokeshire (print); The Nave of Rievaulx Abbey, Yorkshire (drawing by anonymous artist or maker); The nave of Llandaff cathedral in ruins, taken from the N. W (landscape print; view of the ruins of Llandaff Cathedral; published in Some Account of the Condition of the Fabric of Llandaff Cathedral); and 61 more | as proposed |
| Cross the whole nave on one push | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| Spoken For | Spoken For; Spoken For (song); Spoken For (vocal track by We Are Scientists); Spoken For (2008 song by We Are Scientists); Spoken For (album by MercyMe); Spoken For (2002 single by MercyMe); Spoken for (Robin Jones Gunn, 2014); Spoken For (Rick Amidon, 2005); and 4 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Closed Bridge | nothing in the five | as proposed |
| The Dinner Pot | nothing in the five | as proposed |
| Scouts | Girl Scouts of the USA; World Association of Girl Guides and Girl Scouts; Cub Scouts (Scouting America); Boy Scouts of America v. Dale; Scouts BSA; International Union of Guides and Scouts of Europe; List of Eagle Scouts; Scouts Guide to the Zombie Apocalypse (2015 film directed by Christopher Landon); and 81 more | as proposed |
| The Bunker | The Bunker (1981 film); Grandpa in his bunker; Bankstown Bunker; Sechsschartenturm, Heavy MG bunker, La Mare Mill; Bunker Hill Monument; The Bunker (book); Rock Around the Bunker; Battle of Britain Bunker; and 52 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Cook's Fire | nothing in the five | as proposed |
| The Old Road | The Old Road to Ennery at Pontoise (painting by Camille Pissarro); The Old Road to the Sea (painting by William Merritt Chase (American, 1849-1916) (1938.333)); The old road off U1040 Lough Lane, Lurgan (Abandonment) Order (Northern Ireland) 2016 (Northern Ireland Statutory Rule 2016 No. 323); The Old Road to Deering (painting by Chauncey Foster Ryder); The old road, South Coast (painting by James R Jackson); The Old Road to Paradise; The Old Road to Paradise (1918 edition of the poetry collection by Margaret Widdemer); The Old Road, Glenfinlas (painting by James Whitelaw Hamilton (1860–1932), CultureNL); and 59 more | as proposed |
| The Dome | Dome of the Rock; Under the Dome (TV series); The Dome at America's Center; Millennium Dome; Under the Dome (novel); United States Capitol dome; WeBuyCars Dome; Heads Will Roll (Under the Dome); and 107 more | as proposed |
| The Long Trench | nothing in the five | as proposed |
| Ride it to the far end | nothing in the five | as proposed |
| More Licences | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Crater | Battle of the Crater; Crater depth; Chicxulub crater; Koga (crater); Srīpur (crater); Dinorwic (crater); Meteor Crater; Tugaske (crater); and 59 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Carve the whole rim | nothing in the five | as proposed |
| Get high enough to hand him a can | nothing in the five | as proposed |
| The Larder | Larder Lake; Larder River (Ontario); Larder Lake (Ontario); The Larder Invaded; The larder (painting by Paul de Vos); The Larder (painting by Antonio Maria Vassallo); The larder (painting by Frans Snyders); The Larder (London cafe brand); and 30 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Field Kitchen | Field kitchen; MusicBrainz did not answer (HTTP 503) | as proposed |
| Knock every pot over | nothing in the five | as proposed |
| The Flyover | Kalayaan Flyover; Estrella Flyover; Maa Flyover; Chiswick flyover; Hitchin Flyover; Chandni Chowk Flyover; Bletchley Flyover; Anna Flyover; and 18 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Jump the gap | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Teeming, Grown | nothing in the five | as proposed |
| Please Keep Off | Please Keep Off the Dinosaur (Adventures with Jeremy James) (David Henry Wilson, 1993); MusicBrainz did not answer (HTTP 503) | as proposed |
| The Play | The Play (American football); Julius Caesar (play); The Play (episode of Zoey 101); The Play (episode of The Middle (S3 E9)); The Play (episode of Mr. Belvedere (S2 E22)); The Play (episode of Matlock (S8 E1)); The Play (2013 film by Ranjay Ray Choudhury); The Play (2005 film directed by Pelin Esmer); and 66 more | as proposed |
| The Wall | The Wall Street Journal; The Wall; Great Wall of China; Berlin Wall; Hadrian's Wall; Another Brick in the Wall; Off the Wall; Western Wall; and 61 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Exhibits | THE EXHIBITS (scientific article published on 01 October 1941); THE EXHIBITS WILL BE ON HAND (scientific article published on 01 December 1914); The exhibits of the liberal arts at the panama pacific international exposition at San Francisco in 1915 (scientific article published on 30 May 2014); The Design of Educational Exhibits (M. B. Alt, 1988); Fucking the Exhibits (recording, Faker); Rootling Around the Exhibits (recording, Malady of Knots, pestzone); Part 04: Abduction, Chapter 034-01: The Exhibits in the Case (recording, Diana Gabaldon, Davina Porter); Part 04: Abduction, Chapter 034-03: The Exhibits in the Case (recording, Diana Gabaldon, Davina Porter); and 2 more | as proposed |
| One Session | One-session Treatment for Spider Fears (clinical trial); One-session treatment for specific phobias (scientific article published on 01 January 1989); One session of high frequency repetitive transcranial magnetic stimulation (rTMS) to the right prefrontal cortex transiently reduces cocaine craving (scientific article published on 12 September 2006); One session cognitive behavioural therapy for elderly patients with chronic obstructive pulmonary disease (scientific article published on May 2001); One-session treatment of specific phobias in youth: a randomized clinical trial in the United States and Sweden. (scientific article); One-Session treatment of specific phobias in youths: a randomized clinical trial (scientific article published in October 2001); One session of repeated parietal theta burst stimulation trains induces long-lasting improvement of visual neglect (scientific article); One-session cognitive treatment of dental phobia: preparing dental phobics for treatment by restructuring negative cognitions (scientific article published on 01 November 1995); and 17 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Other People | Other People (2016 film directed by Chris Kelly); Other People (vocal track by LP; 2016 studio recording); Other People (2021 film by Aleksandra Terpińska); Other People's Money (1991 film directed by Norman Jewison); Other People (novel by Martin Amis); Other People (literary work by Dorota Masłowska); Other People (2016 single by L.P.); Other People (2016 short film directed by Daniel Guerrier); and 93 more | as proposed |
| Still Skating | Still Skating Forward Amazing People Celebrating Life And Skating (Joanne Jamrosz, 2012) | as proposed |
| The Last Page | The Last Page; The Last Page (episode of Magnum, P.I. (S2 E20)); The Last Page (episode of What's Happening!! (S3 E19)); The Last Page (1952 film by Terence Fisher); The Last Page (2023 film); The Last Page (2010 novel by Anthony Huso); The Last Page: Question (scientific article published on June 19, 2014); The Last Page: Answers to questions from issue 54(2) (scientific article published on June 19, 2014); and 53 more | as proposed |
| The Plaza | Plaza Hotel; Jazz at the Plaza Vol. I; Grand Army Plaza (Manhattan); Plaza de Mayo; Freedom Plaza; Jazz at the Plaza Vol. II; Mothers of Plaza de Mayo; Plaza Hotel & Casino; and 56 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Grind every ledge | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| More Attendants | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |
| The Ditch | Belmont Anti-Tank Ditch; Ditch (fortification); Nico Ditch; Grand Ditch; Heelstone Ditch; Crossing the Ditch; Madaket Ditch; Sirens of the Ditch; and 37 more; MusicBrainz did not answer (HTTP 503) | as proposed |
| Ride it to the end | If You Ride It to the End, You'll Get What You Came For (recording, Man in Gray) | as proposed |
| The Play, Again | nothing in the five | as proposed |
| A Long Way for a Bag | nothing in the five | as proposed |
| The Stairs of Old | nothing in the five | as proposed |
| Go down them in one | nothing in the five | as proposed |
| The Unbending, Kept | nothing in the five; MusicBrainz did not answer (HTTP 503) | as proposed |

## 5. The look

### 5.1 The two candidates

- **The finish (LN267).** Astartes is a fan film of 2018 to 2020; its maker wanted "a cold, grounded way", and the press
  praised its weight, its silence and its sound design; no source read describes its light [read: style R1, R2, R8]. A
  still carries the light, haze, weight and grade, not the camera, pace or sound [judged: style section 1].
- **Its sources for light:** Blade Runner's hard backlight and smoke, with neon as the primary source; Saving Private
  Ryan's desaturated blue grade and deeper blacks; bleach bypass's "muted colors but rich blacks"; Aliens' dark hive
  [read: style R10, R13, R12, R14].
- **The eighties (LN271, LN272).** Black line on paper with a loud flat spot colour: punk's black and grey and cut
  letters, photocopied zines, 2000 AD's black-and-white strips, Jamie Reid's dayglo sleeve [read: style R17, R30, R32,
  R38]. British skate zines went their own way rather than copying American skate graphics [read: style R42, R44].
- **The shared roots.** Games Workshop's 1980s look grew from 2000 AD, punk, Blade Runner and Aliens, so the game takes
  those roots at first hand and copies no Games Workshop picture [read: style R26, R27; inferred: style section 3.3].
- **Where each falls.** The finish falls to near-black and to orange where fire is the only light, and stays vivid in
  coloured practical light through haze; the eighties falls to black, to red with yellow and to busy, and stays vivid
  with one flat spot colour off red on a pale ground [read: style section 4; judged: style section 4].

### 5.2 The six families, measured

Caption: each family's means over its references, each weighed alike, from `references/references.json`; 52
references and 282 pictures, none failed [counted: look section 6].

| Family | References | Chroma | Near-black | Mean L* | Red + orange | Edges in the figure band | Lead bands |
|---|---|---|---|---|---|---|---|
| The finish | 8 | 14.0 | 48% | 29 | 12% | 12.7% | orange, azure, yellow |
| The eighties | 9 | 16.1 | 30% | 44 | 13% | 24.2% | red, orange, yellow |
| The cathedral | 8 | 11.8 | 29% | 40 | 8% | 29.3% | orange, azure, yellow |
| The bowl | 10 | 10.4 | 15% | 50 | 3% | 29.7% | azure, orange, yellow |
| The skate game | 9 | 15.9 | 31% | 39 | 17% | 14.8% | orange, red, azure |
| The table | 8 | 17.3 | 46% | 32 | 6% | 11.2% | azure, orange, violet |

- **The lines T6 reads:** red plus orange 9.8% (the references' mean), the vibrancy band 6.6 to 22.9 (chroma p10 to
  p90), figure-band edges 7.8% to 42.0% [counted: look section 9].
- **Six references run over the band,** the most vivid card and skate games among them (Cobalt Core 32.3, OlliOlli
  World 31.0); a treatment as vivid as the owner asked may fail it (Q-look-5) [counted: look section 1].
- **No picture made by or for Games Workshop,** no Warhammer 40,000 game's screenshot and no frame of Astartes was
  fetched; pictures with a real person as subject were passed over [read: look section 9].

### 5.3 Five look directions

Caption: each direction is the look reader's proposal; its figures are its seven references' [judged: look section 7;
counted: look section 7].

| Direction | Hue and light | Carries | Red + orange | Near-black | Edges | Watch |
|---|---|---|---|---|---|---|
| A, cold blue haze | blue and azure, a cold haze lit from behind; sparks the only warm points | the finish (LN267) | 8.3% | 43.8% | 20.0% | near the black line; blue sits by delve's kept style |
| B, paper and one hot rose | paper-white at high key; black only as line; one flat rose | the eighties (LN271) | 7.8% | 28.7% | 22.9% | keep the rose off red; rose is beast's hero's pink |
| C, violet nave | violet and magenta lamps in a Gothic or brutalist hall at night | the cathedral | 9.4% | 40.1% | 18.1% | violet is delve's kept dark; tracery is busy |
| D, azure noon | pale concrete under a full blue sky; the grim carried by scale | the bowl | 11.1% | 9.2% | 26.6% | concrete is low in chroma; azure is delve's |
| E, acid lime on grey concrete | grey concrete under white overcast; one acid lime on paint and the board | the step further | 5.6% | 20.6% | 31.5% | the busiest; lime against the brutes' green |

## 6. What binds, what the yard has spent, what the engine carries

### 6.1 The rows that bind only-skating

- **Eighteen rows, LN257 to LN274:** thirteen kept instructions, one loose example (LN264), one kept verdict (LN265)
  and three loose guidelines; sixteen wait on harness checks no stage of this game writes, and LN274 has no holder but
  the session's judge [counted: binds finding 1]. Its names half can be held by `research.names`, which reads the
  belongs rows in the game's words (ask `T1-ln274-holder`) [read: yard/harness/checks/research/names.check.ts].
- **The every-game rows are unchanged since last-train's account:** 253 [counted: binds finding 2].
- **The rows that press:** L62 (a drawback paid later never takes the defining mechanic's progress), L75 (nothing counts
  down; a session clock is barred by default), B5.14-skin (no enemy picture reused), B5.13-summons (one call at a time),
  B5.16-own-turn (a turn unlike each earlier game's), B5.24-routes (a count the player arranges), LN76 and LN177 [read:
  binds section 3; read: engine R22].
- **Readings the house took:** LN274 and BRIEF 5.39 decide LN266 and LN272 for every stage; a 720 the player builds is
  not barred by L75; the dark power always comes due and the trick waives it as it lands [judged: binds section 5].

### 6.2 What the yard has spent

Caption: the five earlier games, and what only-skating must not repeat [read: binds section 4; judged: its last
column].

| Part | Spent by | What only-skating must not repeat |
|---|---|---|
| Hook | Her Mark, the King Below, Everybody Back In, Mothlight, the Last Train | a paper trail; a ruler below who sends things up; a breakout undone; guiding a vehicle home; escaping a hell on a stolen vehicle |
| Hero's want | the same five | bring someone home; keep a house; cage everyone; get out |
| Villain | the King Below; the Last Train | an owner who wants the intruder off his ground; a robbed devil who hunts |
| Turn | Mothlight; the King Below; the Last Train | a chain counted on cards played; a row fired in order |
| Risk | Her Mark (Drunk); the King Below (noise); Everybody Back In (the dare) | pay later, three times; a feat that voids a debt |
| Frame | Everybody Back In; the Last Train | a video and its crowd; puns as the joke |

### 6.3 What the engine carries

Caption: each kind's size and what carries it, from the house's D8 table [read: engine section 3; inferred: the sizes].

| Kind | Row | Size | What carries it |
|---|---|---|---|
| K1 a trick chain within a turn | LN258 | core none; module S; client S | a module count grown by each card's `mech`, cashed at `turnEnd` or by a landing card |
| K2 a bail | LN258 | core none; module S | `beforeBlock` sees every hit; `canPlay` refuses a card; foes hit after the turn |
| K3 spin | LN263, LN264 | core none; module S | a module count read at 720 in `tuning`, with a dated comment |
| K4 power now, cost later | LN262 | core none; module M | a risk module's run state, billed at `turnStart`, offered through `hub` |
| K5 a cost skipped by a feat | LN263 | core none; module S | the risk module reads the defining module's events; only a write is refused |
| K6 many parties | LN269, LN273 | L at many parties | content naming and the encounters' make-up; no party field |
| K7 loot taken | LN259 | gold: module S; a card or relic for the run: core S each | `gainGold` with a negative delta |
| K8 eaten | LN260 | bite none; grab S; swallow M, client M | `mend`; module marks; `canPlay` and `aimable` |
| K9 ground | LN261 | module M; client M | module state, `aimable`, `hitWords` |
| K10 pursuit | LN259 to LN261 | meter none; a gap and escape: module M, client M | the rival meter; `defeatEnemies` as fled |
| K11 sessions | LN258 | timer barred; a goal a module fills: core S | acts and stops; L75 |
| K12 the pilot | LN258 | read at A2 | a five-card hand has 120 orders; seeing every line takes 206 expansions, past the search's cap of 120 |

- **No piece needs a large core change;** core asks come only if a card or relic is taken for the run, or a session
  goal is filled by a module [inferred: engine finding 1, section 6].

## 7. Copy checks

Caption: one shape G table from every reader's rows and the yard's own; the first three columns are read in the reader
named, the fourth is judged [read: the copy-check sections of skate, founder, genre, chaos, grimdark, xenos, style,
look and binds; judged: the fourth column].

| Game | Its defining thing | What this game shares | The line that keeps this game its own | Row (reader) |
|---|---|---|---|---|
| Warhammer 40,000 | a grim far-future empire and its factions, names, designs, art and tagline | the kind; parties on the same tropes | the standing check: nothing of it, under its names or others; every party named and drawn the game's own way | grimdark-1 (grimdark) |
| Warhammer 40,000's Chaos | four rival gods with domains, numbers, colours and marks; a champion's road to daemonhood | dark gods who sell power | none of the four, their numbers, colours, marks or star; no road of marks and gifts | chaos-44 (chaos) |
| Warhammer 40,000's Orks | green fungal brutes who fight for the fight, talk Cockney, pay in teeth | brutes after the skater | they want to eat; no fungal skin, glyphs, Cockney, teeth-money or red-paint speed | xenos-13 (xenos) |
| Warhammer 40,000's Necrons | skeletal androids waking in Egyptian-styled tombs to reclaim their worlds | metal dead for an ancient | drawn from the tomb's and the endoskeleton's older cues; no ankh, glyphs or green-lit pyramids | xenos-29 (xenos) |
| Trazyn | a collector who keeps the living as hard-light statues | an ancient collector | he wants the skater off his ground, with a name and design of his own; nothing kept as hard light | xenos-22 (xenos) |
| The Hellions; the Harlequins; the Kult of Speed | dark-elf sky-gangs on trophy boards; masked leapers on flip-belts; red paint goes faster | a board that rides; leaps; a speed gang | the board, crew, leaps and speed come from skating | xenos-40, xenos-44, xenos-10 (xenos) |
| Blood Bowl | Games Workshop's violent sport; a turnover ends the turn on one failed action | a sport among violent parties; a chain a failure ends | the skater is alone; the bail is skating's own, never a turnover | grimdark-44 (grimdark) |
| Grimdark Future | Warhammer 40,000's tropes named in plain words | the method | no party name is one of its 27 | grimdark-80 (grimdark) |
| Astartes | silent armoured super-soldiers in a cold, weighty finish | the finish | the finish only; never its armour, squad, ship, shots or story | style-2 (style) |
| Games Workshop's 1980s look | a dark, gothic, punkish line and wash | the roots | roots at first hand; no Games Workshop picture, figure or design | style-35 (style) |
| 2000 AD | grotesque comics of fanatic future states | the decade's ink; satire of authority | the way of drawing only; no characters, helmets, places or title | style-13 (style) |
| 2000 AD's Chopper | a sky-surfer hunted by a future city's Judges | a board-rider hunted by a grim future's law | the conscripts want loot, not an arrest; no Judges, Supersurf or Powerboard | skate-37 (skate) |
| Tony Hawk's Pro Skater (the series) | a two-minute session scored by chains of named tricks, with goals kept | the kind's verbs | none of its names, parks, goal kinds, display, sounds or bail lines; the chain is played in cards | founder-21 (founder) |
| Grab Your Deck | trick primitives fused into named tricks; manuals and grinds raise a multiplier; ten balance pips; stickers | skating as the verb; a trick as a card; a line at risk | pursuers with wants break the line; no fused trick names, pips, stickers, zine or three-city tour | genre-22 (genre) |
| Skate Summer | a tabletop line of tricks on a balance track | trick cards landed or bailed | no balance track, left-or-right placement or park map | genre-25 (genre) |
| Balatro | chips times mult against a target with no foe; jokers outside the deck | a count multiplied at the cash-in | pursuers act every turn; no poker hands, no joker row | genre-5 (genre) |
| Fights in Tight Spaces | combo per landed hit, lost by moving, cashed by End Combo | a string of moves cashed by a finisher | no grid of pushes, no momentum, no End Combo; tricks, not blows | genre-8 (genre) |
| Neon White | a card is a gun or, discarded, a move | a card's other use as movement | no gun cards, no discard for movement, no level clock | genre-10 (genre) |
| The Silent's and the Watcher's chains | shivs and cards-played counters; stances | many plays read by payoffs; a state that raises gain and risk | the count is the trick line's; no Calm, Wrath, Divinity or Mantra | genre-2, genre-3 (genre) |
| Rollerdrome | a skater in a blood sport where tricks reload guns | tricks that feed a fight | no guns reloaded by tricks; no arena tournament | skate-17 (skate), look-21 (look) |
| Jet Set Radio | inline gangs tag turf while police chase | skaters chased by an authority | no graffiti goal, rival turf or pirate radio | skate-11 (skate), look-19 (look) |
| Bomb Rush Cyberfunk | crews tag boroughs for REP as police escalate; a combo count | pursuit that grows; boost from combos | no REP, crews or boroughs; the pursuers want things from the skater | skate-13 (skate), look-22 (look) |
| Skate Story | a glass demon skates the Devil's underworld on a deal | a skater in a hellish place; a deal | no deal as the run's frame, no glass demon, no Moon | skate-15 (skate), look-17 (look) |
| OlliOlli World | a skate utopia and its skate gods | gods who care about tricks | dark gods who sell power that costs later; no utopia or wizard | skate-5 (skate) |
| Hades | Chaos's boons: health at a gate, a Curse first, then a Blessing | a dark power taken by choice | the cost comes after the gift; no gate paid in health | chaos-2 (chaos) |
| The Binding of Isaac: Rebirth | items bought with heart containers; angel rooms lost | power bought with life | no heart price; the feat skips a cost, it opens no shop | chaos-5 (chaos) |
| Dead Cells | a talking cursed chest; one hit kills until ten kills | a cost lifted by a feat | the feat is a trick landed, not a kill count | chaos-11 (chaos) |
| Ghost Rider | a stunt rider sells his soul and becomes a hellfire-headed rider | a stunt performer who takes a devil's power | power by choice, skippable; no soul for another, no flaming skull | chaos-30 (chaos) |
| Elric of Melniboné | a hero bound to a Lord of Chaos by a soul-fed sword | power from a dark lord at a cost | no Law, Balance or soul-drinking sword | chaos-26 (chaos) |
| Monster Train | Pact Shards: pay when gained, foes stronger, a last battle at 100 | a harder world as the price | no shards; no threshold that opens a last god | chaos-37 (chaos) |
| Helldivers 2 | a satirical empire spreading "managed democracy"; caped, visored troopers | a straight-faced empire; armoured troops | the empire chases the player; no capes, stratagems or democracy joke | grimdark-87 (grimdark), look-4 (look) |
| Starship Troopers | powered armour; the newsreels' "Would you like to know more?" | satire played straight | no newsreels with that line, no bug war, no citizenship by service | grimdark-83, grimdark-84 (grimdark) |
| Warcraft's orcs | tusked orcs of a Horde | brutes | the design drawn new from the trope's cues | xenos-62 (xenos) |
| The Terminator | a chrome skeleton under skin that hunts one person | metal dead | a tomb's sleepers, not a hunter from the future | xenos-66 (xenos) |
| Marvel's Collector | an ancient keeper of a museum of the living | an ancient who collects | "the collector" stays a trope word; title and look the game's own | xenos-73 (xenos) |
| Alien; StarCraft's Zerg | Giger's biomechanical killer; an assimilating swarm | a devouring alien | the swarm's look and want drawn new | xenos-69, xenos-71 (xenos) |
| Mad Max 2 and Fury Road | marauder gangs and war rigs in a continuous chase | a chase by brutes | machines drawn from the far future, not wrecked hot rods | xenos-81, xenos-84 (xenos) |
| Darkest Dungeon's Hag; Zelda's Like Like | a foe that takes the hero to eat him | a foe that eats | eating, if staged, is the game's own rule | xenos-98, xenos-99 (xenos) |
| Pac-Man | power pellets turn hunters into prey | a chase a big moment turns | the turn comes from a trick, never a pellet | xenos-100 (xenos) |
| Untitled Goose Game | villagers who shoo the intruder | a keeper who wants the intruder gone | the collector's push is his own | xenos-96 (xenos) |
| Dead Space | an engineer whose suit's spine of lights is his health | a cold-lit finish | no health on a suit's spine | look-1 (look) |
| MÖRK BORG Heresy Supreme | grim pages in black and acid yellow | a grim world drawn as a zine | no yellow-and-black page design | look-12 (look) |
| Lorelei and the Laser Eyes | one hot magenta on a monochrome picture | one spot colour | B's colour sits on paper, not black | look-14 (look) |
| Slay the Spire | one painted hero facing monsters, intents above, cards below | the kind's fight screen | the shell's own plates and hand | look-23 (look) |
| Mothlight | cards that grow with the cards played this turn | a turn whose worth grows with what was played | the chain counts tricks of kinds the player orders and lands | house-38 (binds) |
| Everybody Back In | the dare: a bet met voids its forfeit; the Beast's video and crowd | a debt voided by a feat; stunts before a crowd | power given first and paid later; a trick landed, not a bet; no video frame | house-40 (binds) |
| The King Below | the King who wants his roof clear | an owner who wants the intruder off his ground | the collector's ground and want are his own; nothing fires in a row | house-13 (binds) |
| Her Mark | Drunk, a cost paid later; the runner's rival meter | a cost paid later; a meter a foe fills | the cost is the dark gods'; the pursuers chase the skater | house-10, house-41 (binds) |
| The Last Train Out of Hell | a stolen vehicle out of a hell; the Devil who hunts it | a dark power; a run on the move | the dark gods sell and do not hunt; nothing fires by itself | house-48, house-49 (binds) |

## 8. Questions for later stages

Every reader's questions, each by its id and placed once, under the first stage it names; within a stage, grouped by
the rows it serves. The full question and what raised it are in the reader [read: the Questions sections of every
reader; counted: the ids, below].

### 8.1 T2: the story, the cast, the words and the run

Caption: the kind and the screens (B5.25-kind, LN258) [read: each id's reader].

- **Q-skate-1** (LN258): which skating, and whether "skater" survives British readers.
- **Q-skate-6** (LN258; T3): what of a skating session the run carries.
- **Q-skate-11** (LN258, LN269): where the joke sits when the grim future chases a skater.
- **Q-skate-12** (LN258; T6): whether the places are skating's own concrete in the grim future's architecture.
- **Q-founder-1** (B5.25-kind, D1): which of the 24 founder screens a deckbuilder keeps, changes or drops.
- **Q-founder-5** (B5.25-kind; T4): which goal kinds become a fight's or an act's goals.
- **Q-genre-9** (B5.25-kind; T3): what keeps the game from reading as Grab Your Deck.
- **Q-genre-12** (B5.25-kind, LN258; T6): how the kind's screens hold a skating turn.
- **Q-grimdark-6** (LN258): what is played straight, and where the joke sits.
- **Q-grimdark-7** (LN258, LN274): what the setting is called.
- **Q-grimdark-8** (LN258, LN274): whether the owner's opening line appears.
- **Q-house-12** (LN258, L75; T3): a session's clock, or goals only.
- **Q-house-13** (LN258, B5.16-own-turn): the skater's want, with escape spent.
- **Q-house-14** (LN258, B5.26-send-up; A3): which spent crowd and stunt words are taken again.

Caption: the parties and their wants (LN259 to LN261, LN269, LN270, LN273) [read: each id's reader].

- **Q-skate-8** (LN261; T3): whether the collector's ground is a skate spot.
- **Q-founder-7** (LN261, LN274): how "off his ground" is said in the game's own words, not the series' bail line.
- **Q-grimdark-1** (LN273, LN269): how many of the 17 empire tropes a run shows.
- **Q-grimdark-2** (LN269; T6): which cue carries each party at a glance.
- **Q-grimdark-3** (LN259; T3): what the conscripts take.
- **Q-grimdark-4** (LN259): how far the "booty" pun goes.
- **Q-grimdark-5** (LN269, LN273): what the armoured knights want.
- **Q-grimdark-9** (LN273, LN274; A3): every party name checked against Grimdark Future's.
- **Q-xenos-3** (LN261, LN270): why the collector wants the skater gone, and where his ground sits on the map.
- **Q-xenos-4** (LN269, LN273): each outsider's want.
- **Q-xenos-6** (LN258, LN266, LN274; T6): the board, leaps and speed clear of the Hellions, the flip-belts and the
  Kult of Speed.
- **Q-xenos-8** (LN270): the collector's name, clear of "the Collector" and Trazyn's names.
- **Q-house-7** (LN273; A3, T6): how many parties a run shows, in how many acts.
- **Q-house-9** (LN261, LN270, B5.16-own-turn): how the collector differs from the King Below's King.

Caption: the dark gods (LN262 to LN264) [read: each id's reader].

- **Q-skate-5** (LN263, LN264; T6): how a landed 720 looks and sounds big.
- **Q-founder-4** (LN263, LN264; T3): what the two-minute session becomes, and whether the retry stays.
- **Q-chaos-1** (LN262; T3): what the dark gods sell, and in what form.
- **Q-chaos-5** (LN264): what the dark gods sound like, with his line built first as given.
- **Q-chaos-6** (LN262, LN269, LN273): one party or several, and on what split.
- **Q-chaos-7** (LN262; T4): whether the debt shows on the skater, and whether it can end a run.
- **Q-chaos-8** (LN269, LN273, LN274; A3): which dark-side tropes the game carries, each known at a glance.

### 8.2 T3: the mechanic, the foes and the balance

Caption: the chain, the bail and the spin (LN258, LN263, B5.25-kind) [read: each id's reader].

- **Q-skate-2** (LN258, B5.25-kind; T4, A3): whether a trick is a card, and which six kinds the pool holds.
- **Q-skate-3** (LN258): what a chain risks and what a bail costs.
- **Q-skate-4** (LN263, LN264; T4): the 720 as four half turns, a count a card game reads.
- **Q-skate-9** (LN258): what the meter that fills with tricks opens.
- **Q-founder-3** (B5.25-kind, LN263): what the trick string and its multiplier become in a card turn.
- **Q-founder-6** (LN263): what the special meter is, beside the big trick that skips Chaos's cost.
- **Q-genre-1** (LN258, LN263, B5.25-kind): what a chain risks and what a bail costs.
- **Q-genre-7** (LN258, LN263): whether a chain ends with the turn.
- **Q-genre-8** (LN263, LN264): whether the 720 is a mark the turn's count crosses.
- **Q-genre-10** (B5.25-kind): what keeps the score from reading as Balatro's chips times mult.
- **Q-genre-11** (B5.25-kind): what keeps the turn from reading as Fights in Tight Spaces.
- **Q-genre-13** (B5.25-kind, LN258): whether the skater moves in the fight, and what a move costs the chain.
- **Q-grimdark-10** (LN269): whether a bail ends the turn, and how it avoids Blood Bowl's turnover.
- **Q-house-1** (LN258, B5.24-routes): what the chain counts.
- **Q-house-2** (LN258; A2): when the chain is cashed, and how `value` prices an open chain.
- **Q-house-3** (LN258): when a bail can happen.
- **Q-house-10** (LN258, B5.16-own-turn): the turn in one sentence against Mothlight's and the King Below's.

Caption: growth and the pool's share (LN76, LN177) [read: each id's reader].

- **Q-founder-2** (LN76; T4): what the trick-slot editor and the stat points become.
- **Q-genre-2** (LN76; T4): what a trick card taken must beat when the turn is a chain.
- **Q-genre-3** (LN76, LN177): whether a repeated trick decays or pays.
- **Q-genre-4** (LN177; A3): what share of the pool acts on the line, through which counters.
- **Q-genre-5** (LN76; A3): whether the chain's multipliers live in the deck or outside it.
- **Q-genre-14** (L80, LN76; A3): how rare a line that never ends should be.

Caption: the pursuers (LN259 to LN261, LN273) [read: each id's reader].

- **Q-skate-7** (LN259 to LN261): what "after the skater" makes of a fight: flee, outscore, outlast.
- **Q-genre-6** (LN259, LN260, LN261): what a pursuer does to a line in progress, and whether its intent shows it.
- **Q-xenos-1** (LN260): what eating means in a fight.
- **Q-xenos-2** (LN261): what the collector's ground is in a fight, and how he moves the skater on.
- **Q-xenos-7** (LN260, LN273): how the brutes and the swarm eat differently.
- **Q-xenos-10** (LN269, LN273): whether each party chases its own way.
- **Q-house-6** (LN259, LN260, LN261; A4): what each party takes on its turns, as a threat.
- **Q-house-8** (LN259, LN260, LN261): whether a fight ends by escape, and how escape is measured.

Caption: the dark gods' bargain (LN262 to LN264, L62) [read: each id's reader].

- **Q-chaos-2** (LN262): when the cost comes due, and how it shows.
- **Q-chaos-3** (LN263, LN264): what the feat is in a card game, and how often it lands.
- **Q-chaos-4** (LN263): whether one feat skips one cost, the next or all.
- **Q-chaos-9** (LN262; A3): whether the bargain sits on the map or in a fight.
- **Q-chaos-10** (LN262, LN263): whether power makes the world harder or the skater weaker.
- **Q-house-4** (LN262, L62): whose module holds the debt, and what it is paid in.
- **Q-house-5** (LN262, LN263, B5.16-own-turn): how the bargain differs from beast's dare.
- **Q-house-11** (LN262, LN263): how the dark power differs from the dare and Drunk.

### 8.3 T4: the plan and the first cards

Caption: the pool's names and parties [read: each id's reader].

- **Q-skate-10** (B5.26-send-up; A3): which trick names cards may use.
- **Q-grimdark-12** (LN259, LN273; A3): whether the conscripts are many weak bodies.
- **Q-xenos-5** (LN273; A3): which tropes are cut first.

### 8.4 T6: the look

Caption: the candidates, the directions and the parties' looks [read: each id's reader].

- **Q-style-1** (LN267): which parts of the finish a still card picture carries.
- **Q-style-2** (LN271, LN272): black as line or mass; one spot colour or a painted plate.
- **Q-style-3** (LN267, LN271, L57): how each stays vivid, calm and off orange on black.
- **Q-style-4** (LN258, LN267, LN271): which candidate suits a skater's speed.
- **Q-style-5** (LN266, LN272, LN274; A3): how prompts keep to the roots and off Games Workshop's look.
- **Q-style-6** (LN271, LN269): how a trope known at a glance reads in each candidate.
- **Q-look-1** (LN267): a cold haze lit from behind as the finish without orange on black.
- **Q-look-2** (LN271, LN272): the eighties' black as line on paper or as a ground.
- **Q-look-3** (LN258; T2): where the skater rides: the cathedral's places, the bowl's, or both met.
- **Q-look-4** (LN269, LN273; A3): how each party is told apart at a glance on one direction's ground.
- **Q-look-5** (L57): a treatment as vivid as asked against the chroma band.
- **Q-look-6** (L57): keeping graffiti, tracery and hatching out of the figure band.
- **Q-look-7** (B5.25-kind): a fight screen that reads as skating and as a deckbuilder.
- **Q-founder-8** (B5.25-kind; A3): which parts of the display the game shows so the kind reads at a glance.
- **Q-grimdark-11** (LN269, LN267, LN271): which public-domain looks carry the empire.
- **Q-xenos-9** (LN260, LN266): whether green-skinned brutes are the setting's look.

### 8.5 A3: the pool

- **A3 asks no question first;** it takes Q-skate-2, Q-skate-10, Q-genre-4, Q-genre-5, Q-genre-14, Q-chaos-8,
  Q-chaos-9, Q-grimdark-9, Q-grimdark-12, Q-xenos-5, Q-style-5, Q-look-4, Q-founder-8, Q-house-7 and Q-house-14 after
  the stage each names first [counted: the stage lists above].

The ids: 93 in this section and 93 in the readers, the same set both ways [counted: `test_research.py`, `test_every_question_is_in_section_8_and_in_a_reader`].

## 9. Where readers disagree, and the forks

### 9.1 One question, asked by several readers

- **What a chain risks and what a bail costs:** Q-skate-3, Q-genre-1, Q-house-3 and Q-grimdark-10 ask it from the
  sport, the deckbuilders, the engine and Blood Bowl's turnover [counted: section 8.2].
- **Whether the 720 is a count the turn crosses:** Q-skate-4, Q-genre-8, Q-chaos-3 and K3 [counted: section 8.2;
  read: engine section 3].
- **What the collector's ground is:** Q-skate-8, Q-xenos-2, Q-xenos-3, Q-founder-7 and Q-house-9 [counted: sections
  8.1 and 8.2].
- **What the parties take:** Q-grimdark-3, Q-house-6, Q-xenos-1 and Q-genre-6 [counted: sections 8.1 and 8.2].
- **How many parties:** Q-grimdark-1, Q-xenos-5, Q-chaos-6, Q-house-7 and Q-look-4 [counted: sections 8.1, 8.3 and
  8.4].

### 9.2 Where readers lean differently

- **The collector's ground.** Skate reads it as a skate spot an owner keeps with signs, devices and guards; xenos reads
  it as the metal dead's frame of reclaimed tomb worlds, with a collector who keeps rather than pushes; founder warns
  that the series already says "Stay off my lawn!"; binds warns that the King Below's King is spent [read: skate section
  5.1; read: xenos section 1; read: founder R29; read: binds R9]. All four fit LN261; T2 picks who he is and what his
  ground is [judged].
- **Green brutes.** LN269's rule names green brutes; xenos counted green skin in one work not by Games Workshop and
  left it to the setting's look; look's direction E puts lime on the ground [read: xenos section 2; read: look section
  7]. The owner's row is built as given; T6 keeps the brutes' green off the ground (Q-look-4, Q-xenos-9) [judged].
- **The dark gods as a crowd.** F-chaos-2 makes them a crowd that bets and cheers; binds marks a crowd and its hype
  spent by beast [read: binds R10]. Section 4.1 carries the other eight seeds [judged].
- **The session clock.** The founder's session is two minutes and its makers kept bringing the timer back; L75 bars a
  countdown by default [read: founder R14, R38; read: binds section 5]. The kind's clock is a fork for the owner at
  stop 1 (Q-house-12, ask `T1-session-clock`) [judged: binds section 5].
- **The bail's size.** The founder loses all; OlliOlli World loses speed and the combo; Grab Your Deck keeps a quarter;
  Rollerdrome removed the fall [read: skate R8, R61, R31; read: genre R28]. No reader settles it; T3 does [judged].
- **Two trope names.** Grimdark's "the throne-bound god-emperor" and "the street judges" hit its own rows grimdark-6
  and grimdark-85; this file and grimdark's section 4 reword them (finding 5) [counted: `belongs.py check --items`,
  2026-12-13].

### 9.3 Forks

Caption: each fork, its options, and what settles it [judged: from the readers named].

| Fork | Options | What settles it |
|---|---|---|
| Which skating (skate section 6) | skateboard; inline; quad; ice; a board of the far future | T2, with "skater" in British English and the 720 on each kind |
| One dark-god party or several (chaos section 3) | one party; several sellers, never four with numbers and colours | T2's cast, against Q-chaos-6 and the census of parties |
| How many parties (engine section 4) | the five LN269 names; four or five an act; six to twelve a run | T2 and A3, with T6's art plan |
| What the chain counts (engine finding 3) | cards played; trick kinds in an order; spin steps; landings | T3, against Mothlight and `bold.spike-proved` |
| When the chain is cashed (engine finding 11) | the turn's end; a landing card; carried | T3, with `value` pricing an open chain |
| Where the skater rides (look section 7) | the cathedral's places; the bowl; both met | T2 and T6 (Q-look-3, Q-skate-12) |
| Where the dark gods' cost lands (engine finding 5) | the risk module's own debt; the defining module's state | T3, under L62 |
| How a pursuit is kept (engine K10) | the rival meter; a module's gap with escape | T3, against Her Mark's runner |

## 10. What the readers could not reach

Caption: each source a reader tried by its page, its API and the browser, and what came back [read: the Not reached
sections of skate, founder, genre, chaos, grimdark, xenos, style, look and engine].

- **720°'s and Skate Story's makers' reasons:** no interview with a transcript was found (skate).
- **A first 720 on inline or quad skates:** none named (skate).
- **The founder's end-of-session screen and its display's layout and type:** no text source describes them (founder).
- **BoardGameGeek:** its XML API now needs a registered token and its search page held a headless browser on a
  challenge (genre).
- **Makers' reasons for the Silent's shivs, the Watcher's stances, Combo, chips times mult, Hades' Chaos, Isaac's devil
  deals and Dead Cells' curses:** none found (genre, chaos).
- **Grab Your Deck's reviews:** the reviews endpoint redirected to the store's front page (genre).
- **Lexicanum:** a security challenge to the page, its API and a headless browser (style); not tried by grimdark or
  xenos, whose wiki answered (grimdark, xenos).
- **Astartes' tools, light and grade in words:** its maker's interview and six press pieces name neither (style).
- **Works that play both senses of "booty":** TV Tropes, Merriam-Webster and Etymonline refused; the browser was not
  tried (grimdark).
- **1980s British punk, comic and skate-zine pages under a free licence:** Commons gave American flyers and recent
  British prints, measured instead (look).
- **English Wikipedia's API** answered 429 to the xenos reader all day; each page answered instead (xenos).
- **Last-train's T2 and the search probe:** not read and not run again, as the search has not changed (engine).

## Belongs to one work

Caption: the table `python3 yard/tools/research/belongs.py table --dir docs/yard/only-skating/research` prints, over the 540 rows of `belongs/`, grouped by owner, then by kind.

| Owner | Kind | Name | Checked by | Instead | Why | Id |
|---|---|---|---|---|---|---|
| a board game (Adeptus Titanicus) | name | Adeptus Titanicus | `adeptus titanicus` | nothing | the Titans' game [read R17] | grimdark-48 |
| a board game (Aeronautica Imperialis) | name | Aeronautica Imperialis | `aeronautica imperialis` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-57 |
| a board game (Battlefleet Gothic) | name | Battlefleet Gothic | `battlefleet gothic` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-54 |
| a board game (BattleTech) | name | BattleTech's BattleMechs | `battletech`, `battlemech`, `battlemechs` | giant piloted walkers ruled by feudal houses are the kind's; these names are BattleTech's | the franchise, 1984, and its 12-metre BattleMechs [read R53] | grimdark-95 |
| a board game (Blackstone Fortress) | name | Blackstone Fortress | `blackstone fortress` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-62 |
| a board game (Blood Bowl) | name | Blood Bowl | `blood bowl` | nothing | Games Workshop's parody of American football, 1986 [read R20] | grimdark-43 |
| a board game (Blood Bowl) | mechanic | Blood Bowl's turnover: a failed action ends the team's turn at once | a copy check | a failed trick that ends a chain is skating's own bail; whether it also ends the turn is T3's, said in the skater's terms | the rule its article calls "arguably the defining feature of Blood Bowl" [read R20] | grimdark-44 |
| a board game (Call of Cthulhu) | mechanic | Sanity as a game resource: Call of Cthulhu's rules for sanity, lost to what the investigator learns | a copy check | knowledge that costs the mind is Lovecraft's and public domain; a sanity score as rules is Chaosium's | the role-playing game's rules [read R55, R52, R54] | chaos-32 |
| a board game (Dark Future) | name | Dark Future | eye | "dark future" is a plain phrase and carries no match string; the setting is not to be called the Dark Future | a Games Workshop board game "similar to Car Wars" [read R17] | grimdark-53 |
| a board game (Dark Millennium) | name | Dark Millennium | `dark millennium` | nothing | a collectible card game of the setting by Games Workshop's subsidiary Sabertooth Games, 2005 [read R2] | grimdark-63 |
| a board game (Dominion) | name | Dominion, the first deckbuilding card game's title | eye: the word Dominion as a card game's title, beside deck, Kingdom card or Copper | named in research only | [read: docs/yard/beast/research/growth.md, section 3]; a dictionary word, so a reader checks it by eye [judged] | genre-37 |
| a board game (Dungeons & Dragons) | character | Lolth and the Underdark of the drow | `lolth`, `underdark` | dark elves by names of the game's own | [read R36] | xenos-93 |
| a board game (Epic) | name | Epic (Epic 40,000, Epic Armageddon) | `epic 40,000`, `epic armageddon` | nothing | Games Workshop's small-scale battle game [read R17] | grimdark-47 |
| a board game (Gorkamorka) | name | Gorkamorka | `gorkamorka` | nothing | a vehicle skirmish game of rival Ork factions on a desert world [read R17] | grimdark-52 |
| a board game (Grimdark Future) | name | Grimdark Future | `grimdark future` | nothing | One Page Rules' free science-fiction wargame [read R33]; the English Wikipedia article on Warhammer 40,000 lists it under See also [read R2] | grimdark-79 |
| a board game (Grimdark Future) | character | Grimdark Future's factions | `human defense force`, `blessed sisters`, `custodian brothers`, `prime brothers`, `machine cult`, `human inquisition`, `titan lords`, `havoc brothers`, `robot legions`, `orc marauders`, `alien hives`, `dark elf raiders`, `high elf fleets`, `elven jesters`, `dwarf guilds`, `eternal dynasty`, `soul-snatcher cults`, `infected colonies`, `wormhole daemons`, `dao union`, `saurian starhost`, `ratmen clans`, `goblin reclaimers`, `voidspace stalkers`, `rebel guerrillas` | a party name that is not the trope in two plain words: this game already named the tropes that way (grimdark.md section 6); "Jackals" is a dictionary word and carries no match string here, and "Battle Brothers" is held by row grimdark-9 | the publisher's factions list, 27 Grimdark Future entries on 2026-12-13 [read R15] | grimdark-80 |
| a board game (HeroQuest) | name | HeroQuest | `heroquest` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-59 |
| a board game (Kickflip) | mechanic | Kickflip, a press-your-luck skateboarding card and dice game: trick cards rolled for success, patterns of flip, grab and grind for rerolls and points, the best single turn wins | a copy check | the title is a trick's name and free; its dice-rolled trick cards are this game's | [read: genre R33] | genre-29 |
| a board game (Kill Team) | name | Kill Team | eye | "kill team" is a plain military phrase and carries no match string; the title is Games Workshop's | a skirmish version of Warhammer 40,000 [read R17] | grimdark-49 |
| a board game (Legions Imperialis) | name | Legions Imperialis | `legions imperialis` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-56 |
| a board game (Magic: The Gathering) | name | Magic: The Gathering, the card game's title | `magic the gathering` | named in research only | [read: genre R18, R19] | genre-19 |
| a board game (Magic: The Gathering) | mechanic | Storm, Magic's keyword: copy the spell for each other spell cast before it this turn (rule 702.40a) | a copy check | a count of plays this turn read by a finisher is the kind's; copying a spell per spell cast is storm | [read: genre R19] | genre-20 |
| a board game (Mordheim) | name | Mordheim | `mordheim` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-55 |
| a board game (MÖRK BORG) | name | Mörk Borg | `mork borg` | nothing | Pelle Nilsson and Johan Nohr's apocalyptic role-playing game [read R31] | grimdark-92 |
| a board game (Necromunda) | name | Necromunda | `necromunda` | nothing | a skirmish game of gangs on a hive world, 1995 [read R17] | grimdark-45 |
| a board game (Skate Summer) | name | Skate Summer, the tabletop skating game's title, its park and its skaters (Pelican Park, Noah Comply) | `skate summer`, `pelican park`, `noah comply` | named in research only | [read: genre R31] | genre-25 |
| a board game (Skate Summer) | mechanic | Skate Summer's trick line: cards laid left or right of the first on a balance track, one more balance die a trick, landed for a skill or bailed for half the Flames; the line's cards then spent to move on a park map | a copy check | a line landed or bailed is skating's; dice-pushed balance and left-or-right placement are Skate Summer's | [read: genre R31] | genre-26 |
| a board game (Skate: The Card Game) | name | Skate: The Card Game's title | `skate the card game` | named in research only | [read: genre R32] | genre-27 |
| a board game (Skate: The Card Game) | mechanic | Skate: The Card Game's play: Foot cards planted to match a Trick's colours, a two-card hand limit, two Eat Pavement cards lose what is planted | a copy check | landing a trick is skating's; colour-matched Foot cards and the two-card limit are this game's | [read: genre R32] | genre-28 |
| a board game (Space Crusade) | name | Space Crusade | `space crusade` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-58 |
| a board game (Space Hulk) | name | Space Hulk | `space hulk` | nothing | a Warhammer 40,000 board game [read R17] | grimdark-46 |
| a board game (Warhammer 40,000) | name | Warhammer 40,000, the title | `warhammer 40,000`, `warhammer 40000`, `warhammer 40k`, `wh40k` | nothing | Games Workshop's miniature wargame, first published in 1987 [read R2] | grimdark-1 |
| a board game (Warhammer 40,000) | name | The 41st millennium, the setting's time | `41st millennium`, `m41` | a far future with no year that is the setting's | most of the fiction is set around 40,000 AD [read R2]; the wiki dates its events in the 41st millennium as M41 [read R78, R40] | grimdark-4 |
| a board game (Warhammer 40,000) | name | The Horus Heresy and the primarchs | `horus heresy`, `primarch`, `primarchs` | a civil war in the empire's past, told the game's own way if at all | the setting's founding civil war and its Black Library series [read R2]; the Emperor's gene-sons [read R81] | grimdark-8 |
| a board game (Warhammer 40,000) | name | The setting's arms and machines | `boltgun`, `boltguns`, `bolt pistol`, `storm bolter`, `heavy bolter`, `chainsword`, `chainswords`, `lasgun`, `lasguns`, `laspistol`, `meltagun`, `multi-melta`, `terminator armour`, `tactical dreadnought armour`, `land raider`, `leman russ`, `baneblade`, `rogal dorn` | weapons named for what they do, in the game's own words; "bolter" is a dictionary word and carries no match string here | bolters, lasguns and Terminator armour appear earlier in Bryan Ansell's Laserburn rules, and Ansell later worked at Games Workshop [read R2]; the arms as the setting uses them [read R87, R88, R89, R12, R40] | grimdark-34 |
| a board game (Warhammer 40,000) | character | Chaos: the dark gods, their power and their followers as Warhammer 40,000 names them (Chaos, Chaos Undivided, the Ruinous Powers) | `chaos`, `chaos undivided`, `ruinous powers` | the dark gods and their power under a name of the game's own (LN274); "the dark gods" is the owner's own phrase and stays | the setting's names for the gods and their cause [read R29, R41] | chaos-38 |
| a board game (Warhammer 40,000) | character | Khorne, the Blood God: war, murder, rage; a brass throne on a mountain of skulls | `khorne`, `blood god` | a god of war is a trope (the red horseman of war is public domain); this name, title and throne are Games Workshop's | the god [read R29, R30] | chaos-39 |
| a board game (Warhammer 40,000) | character | Nurgle, the Plague Lord: disease, despair, decay; a warm and welcoming grandfather of rot | `nurgle` | a god of plague is a trope; this name and a jolly grandfather of rot are Games Workshop's | the god [read R29, R31] | chaos-40 |
| a board game (Warhammer 40,000) | character | Tzeentch, the Changer of the Ways: change, sorcery, fate, hope; skin of shifting faces | `tzeentch`, `changer of the ways` | a god of fate and scheming is a trope; this name and title are Games Workshop's | the god [read R29, R32] | chaos-41 |
| a board game (Warhammer 40,000) | character | Slaanesh, the Dark Prince: pleasure, excess, desire; the youngest, who awoke at the fall of an elder race | `slaanesh` | a god of excess is a trope (the deadly sins are public domain); this name is Games Workshop's | the god [read R29, R33] | chaos-42 |
| a board game (Warhammer 40,000) | character | Malal (later Malice), the renegade fifth god, created by John Wagner and Alan Grant for Games Workshop's Warhammer world | `malal` | nothing | the renegade god and its makers [read R29, R34] | chaos-43 |
| a board game (Warhammer 40,000) | character | the Chaos Space Marines: the Heretic Astartes of the traitor legions | `chaos space marine`, `chaos space marines`, `heretic astartes`, `traitor legion`, `traitor legions` | knights of an empire who turned to the dark gods, as a trope (Milton's rebel angels are public domain), with a name and design of the game's own | the faction [read R37, R42] | chaos-52 |
| a board game (Warhammer 40,000) | character | the traitor legions and warbands: Black Legion, Word Bearers, World Eaters, Death Guard, Thousand Sons, Emperor's Children, Night Lords, Iron Warriors, Alpha Legion, Red Corsairs, Crimson Slaughter | `black legion`, `word bearers`, `world eaters`, `death guard`, `thousand sons`, `emperor's children`, `night lords`, `iron warriors`, `alpha legion`, `red corsairs`, `crimson slaughter` | nothing | the best-known names of the warbands' list; the full catalogue stays a saved page until ask T1-titles-table is answered [read R37, R42] | chaos-53 |
| a board game (Warhammer 40,000) | character | the traitor primarchs: Horus Lupercal, Angron, Mortarion, Fulgrim, Lorgar, Perturabo, Konrad Curze, Magnus the Red, Alpharius | `horus lupercal`, `angron`, `mortarion`, `fulgrim`, `lorgar`, `perturabo`, `konrad curze`, `magnus the red`, `alpharius` | nothing | the legions' fathers as the warbands' list gives them [read R42] | chaos-54 |
| a board game (Warhammer 40,000) | character | Chaos champions and daemons by name: Abaddon the Despoiler, Be'lakor, Fabius Bile, Huron Blackheart | `abaddon the despoiler`, `be'lakor`, `fabius bile`, `huron blackheart` | Abaddon is a biblical name and free; with "the Despoiler" it is Games Workshop's | named servants of Chaos [read R37, R38] | chaos-55 |
| a board game (Warhammer 40,000) | character | the Lost and the Damned (traitor soldiers and mutants) and the Chaos Knights (corrupted war walkers) | `lost and the damned`, `chaos knight`, `chaos knights` | nothing | the factions [read R40] | chaos-59 |
| a board game (Warhammer 40,000) | character | The Emperor of Mankind, the God-Emperor, on his Golden Throne | `emperor of mankind`, `god-emperor`, `master of mankind`, `corpse emperor`, `golden throne` | a throne-bound god-king is older than the setting (Leto II, the Fisher King; section 4); the throne, its name and its look are the game's own | the empire's founder, kept alive on life support and worshipped [read R2]; his titles [read R57]; the throne [read R79] | grimdark-6 |
| a board game (Warhammer 40,000) | character | The Space Marines (Adeptus Astartes, Primaris), and the word battle-brother | `space marine`, `space marines`, `adeptus astartes`, `primaris`, `battle brother`, `battle brothers` | the armoured knights: giants in powered armour of the game's own design. The term "space marine" is older than the setting (1932), but in a grim far future it is Warhammer 40,000's; the bare word "astartes" is left to the fan film's row (style) | the setting's most popular soldiers [read R2]; Games Workshop claimed "space marine" as its European trademark against the e-book Spots the Space Marine in 2012-13 [read R16, R17]; "battle-brother" is its word for one of them [read R74] | grimdark-9 |
| a board game (Warhammer 40,000) | character | The Space Marine chapters Games Workshop lists (Black Templars, Blood Angels, Dark Angels, Deathwatch, Grey Knights, Imperial Fists, Iron Hands, Raven Guard, Salamanders, Space Wolves, Ultramarines, White Scars) | `black templars`, `blood angels`, `dark angels`, `grey knights`, `imperial fists`, `iron hands`, `raven guard`, `space wolves`, `ultramarines`, `white scars` | orders of knights with names, colours and badges of the game's own; "Salamanders" and "Deathwatch" are dictionary words and carry no match string here | Games Workshop's own list on its site, 2026-12-13 [read R11] | grimdark-10 |
| a board game (Warhammer 40,000) | character | The Imperial Guard (Astra Militarum), the Hammer of the Emperor | `imperial guard`, `astra militarum`, `imperial guardsman`, `imperial guardsmen`, `hammer of the emperor` | the conscripts: an empire's mass infantry in uniforms of the game's own. Napoleon's Imperial Guard is history, but in a far future the name is Warhammer 40,000's (LN274) | the empire's mass army, weak but plentiful infantry with strong artillery [read R2]; its tithe of regiments and its nickname [read R40] | grimdark-12 |
| a board game (Warhammer 40,000) | character | The Imperial Guard's regiments (Cadian, Krieg, Catachan, Valhallan, Tallarn, Mordian, Vostroyan) | `cadia`, `cadian`, `cadians`, `death korps`, `krieg`, `catachan`, `valhallan`, `tallarn`, `mordian`, `vostroyan` | regiments named for places of the game's own | the best-known regiments [read R2, R40, R83] | grimdark-13 |
| a board game (Warhammer 40,000) | character | The commissars (Officio Prefectus) and their named heroes | `officio prefectus`, `yarrick`, `commissar yarrick`, `commissar graves`, `ciaphas cain` | a political officer behind the line is history's (section 4); "commissar" is a dictionary word and carries no match string here | the setting's political officers [read R42]; Commissar Yarrick and Commissar Graves [read R12]; Ciaphas Cain's novels [read R84] | grimdark-15 |
| a board game (Warhammer 40,000) | character | The Adeptus Mechanicus, its tech-priests, skitarii and Omnissiah | `adeptus mechanicus`, `mechanicus`, `mechanicum`, `cult mechanicus`, `tech-priest`, `tech-priests`, `skitarii`, `omnissiah`, `belisarius cawl`, `cog mechanicum`, `mechadendrite`, `mechadendrites` | the machine priests: a cult that guards old machines, drawn the game's own way; a ban on thinking machines is Dune's (section 4) | the setting's machine cult [read R2, R43]; Belisarius Cawl [read R12] | grimdark-17 |
| a board game (Warhammer 40,000) | character | The Adepta Sororitas, the Sisters of Battle | `adepta sororitas`, `sororitas`, `sisters of battle`, `morvenn vahl`, `penitent engine`, `penitent engines` | the warrior nuns: armed nuns are older (Joan of Arc, Warrior Nun Areala; section 4); the order, its saints and its machines are the game's own | the state church's all-female military arm [read R2, R46]; Morvenn Vahl [read R12]; penitent engines [read R63] | grimdark-19 |
| a board game (Warhammer 40,000) | character | The Inquisition's ordos, seal and named inquisitors, and the Imperial Agents army | `imperial agents`, `ordo malleus`, `ordo hereticus`, `ordo xenos`, `inquisitorial rosette`, `eisenhorn` | inquisitors are history (section 4); "inquisitor" is a dictionary word and carries no match string here | the empire's secret police and its ordos [read R2, R49]; the Imperial Agents army [read R12]; the rosette as an inquisitor's seal [read R49]; Eisenhorn's novels [read R84] | grimdark-21 |
| a board game (Warhammer 40,000) | character | The Adeptus Custodes, the golden guard | `adeptus custodes`, `legio custodes`, `custodian guard`, `auramite`, `guardian spear` | an emperor's picked bodyguard is history's (the Praetorian and Varangian guards; section 4); golden armour and the spear are this setting's | the Emperor's bodyguard in gleaming auramite with the signature Guardian Spear [read R51] | grimdark-22 |
| a board game (Warhammer 40,000) | character | The Imperial Knights (Questor Imperialis) and Freeblades | `imperial knights`, `questor imperialis`, `questoris`, `freeblade`, `freeblades` | a knight's house in a walking machine of the game's own design (BattleTech's houses and Wells' walkers are older; section 4) | piloted walkers 9 to 12 metres tall, pilots from a feudal aristocracy [read R55]; added to the tabletop in the sixth edition [read R2] | grimdark-23 |
| a board game (Warhammer 40,000) | character | The Titans and their Legions (Collegia Titanica, Warhound, Reaver and Warlord classes) | `titan legions`, `collegia titanica`, `warhound titan`, `reaver titan`, `warlord titan`, `god-engine`, `god-engines` | a walking machine the size of a building is older (Wells' fighting machines, mecha; section 4); these classes and their banners are the setting's | the god-engines of the Mechanicus [read R54] | grimdark-24 |
| a board game (Warhammer 40,000) | character | The Officio Assassinorum and its temples | `officio assassinorum`, `assassinorum`, `callidus`, `eversor`, `vindicare`, `culexus` | a secret order of killers is history's (section 4) | the empire's assassins and their temples [read R60] | grimdark-25 |
| a board game (Warhammer 40,000) | character | The Rogue Traders and their warrants of trade | `rogue trader`, `rogue traders`, `warrant of trade` | a privateer with a licence to take is history's (letters of marque; section 4) | the setting's licensed merchant-explorers [read R58]; the first edition's subtitle [read R2] | grimdark-26 |
| a board game (Warhammer 40,000) | character | The Adeptus Arbites | `adeptus arbites`, `arbites` | the street judge is 2000 AD's (row grimdark-85) and riot police are history's | the empire's law enforcers [read R61] | grimdark-27 |
| a board game (Warhammer 40,000) | character | The state church: the Adeptus Ministorum, the Imperial Cult and its creed | `adeptus ministorum`, `ministorum`, `imperial cult`, `imperial creed` | a state church is history's; "Ecclesiarchy" is a dictionary word and carries no match string here | the state church and its creed [read R63, R64] | grimdark-28 |
| a board game (Warhammer 40,000) | character | The clerks: the Adeptus Terra, the Administratum, the Munitorum, the High Lords of Terra | `adeptus terra`, `administratum`, `departmento munitorum`, `munitorum`, `high lords of terra` | a bureaucracy that treats a catastrophe as paperwork is everyone's (Beetlejuice, Paranoia; section 4) | the empire's clerks [read R62]; the Munitorum Field Manual is the game's points book [read R11] | grimdark-29 |
| a board game (Warhammer 40,000) | character | The psykers and the Adeptus Astra Telepathica | `psyker`, `psykers`, `astra telepathica`, `astropath`, `astropaths`, `sanctioned psyker` | telepaths and witch-hunts are older; the Black Ships are left without a match string, as "black ships" is also history (1853) | the setting's word for its wizards [read R2]; the Telepathica and its astropaths [read R69] | grimdark-30 |
| a board game (Warhammer 40,000) | character | Servitors and servo-skulls | `servo-skull`, `servo-skulls`, `gun servitor`, `combat servitor` | held back (research.md 4.4): no root outside the setting was read for wired bodies and floating skulls; a skull with a lens is this setting's; "servitor" is a dictionary word and carries no match string here | the setting's machine-slaved bodies and floating skulls with spy-lenses [read R65, R66, R46] | grimdark-31 |
| a board game (Warhammer 40,000) | character | The navy and the Navigator houses | `navis imperialis`, `navis nobilite` | a navy is anyone's; these names are the setting's | the empire's navy and its Navigator houses [read R85, R86] | grimdark-33 |
| a board game (Warhammer 40,000) | character | Ork ranks and oddboyz: Warboss, Nobz, Meganobz, Mekboyz, Painboyz, Weirdboyz, Big Meks, Burna Boyz, Flash Gitz, Lootas | `warboss`, `nobz`, `meganobz`, `mekboy`, `mekboyz`, `painboy`, `painboyz`, `weirdboy`, `weirdboyz`, `big mek`, `burna boyz`, `flash gitz`, `lootas`, `ork boyz` | the brutes' ranks in plain words: the boss, the big ones, the mechanic, the sawbones | [read R1] | xenos-4 |
| a board game (Warhammer 40,000) | character | Gork and Mork, the Ork gods ('Mork' alone is left to the eye: another work's alien bears it) | `gork` | the brutes' gods, if they have any, by names of the game's own | [read R1] | xenos-7 |
| a board game (Warhammer 40,000) | character | Ghazghkull Mag Uruk Thraka, the Ork warlord | `ghazghkull`, `mag uruk thraka` | nothing | [read R1] | xenos-8 |
| a board game (Warhammer 40,000) | character | The Ork clans: Goffs, Evil Sunz, Bad Moons, Deathskulls, Blood Axes, Freebooterz | `goffs`, `evil sunz`, `bad moons`, `deathskulls`, `blood axes`, `freebooterz` | the brutes' bands by names of the game's own | [read R1] | xenos-9 |
| a board game (Warhammer 40,000) | character | Trazyn the Infinite, a Necron Overlord who collects history | `trazyn` | the collector, by a name and a design of the game's own (LN270) | [read R4] | xenos-15 |
| a board game (Warhammer 40,000) | character | Orikan the Diviner, Trazyn's rival | `orikan` | nothing | [read R4] | xenos-23 |
| a board game (Warhammer 40,000) | character | Necron rulers: the Silent King Szarekh, Imotekh the Stormlord, Anrakyr the Traveller, Nemesor Zahndrekh | `silent king`, `szarekh`, `imotekh`, `anrakyr`, `zahndrekh` | nothing | [read R3, R4] | xenos-24 |
| a board game (Warhammer 40,000) | character | Necron dynasties: Sautekh, Szarekhan, Nihilakh, Novokh, Mephrit, Maynarkh | `sautekh`, `szarekhan`, `nihilakh`, `novokh`, `mephrit`, `maynarkh` | nothing | [read R3] | xenos-28 |
| a board game (Warhammer 40,000) | character | The C'tan, star gods of Warhammer 40,000: Mag'ladroth the Void Dragon, Aza'gorod the Nightbringer, Mephet'ran the Deceiver; their Aeldari name Yngir | `c'tan`, `mag'ladroth`, `aza'gorod`, `nightbringer`, `mephet'ran`, `yngir`, `star gods` | held back (research.md 4.4): a god who eats worlds is one other work's (Galactus); these names, the epithet 'star gods' and the gods broken into shards and held by the metal dead are the setting's | [read R5, R3]; 'Star Gods' is the setting's own name for them, the Necrontyr's word [read R5, R3] | xenos-31 |
| a board game (Warhammer 40,000) | character | Aeldari figures and warriors: Eldrad, Yvraine, the Avatar of Khaine, the Aspect Warriors (Howling Banshees, Striking Scorpions, Dire Avengers) | `eldrad`, `yvraine`, `avatar of khaine`, `aspect warriors`, `howling banshees`, `striking scorpions`, `dire avengers` | nothing | [read R7, R8] | xenos-34 |
| a board game (Warhammer 40,000) | character | Drukhari powers: Asdrubael Vect, Lelith Hesperax, the Kabals and the Kabal of the Black Heart, the Wych Cults, the Haemonculi | `asdrubael vect`, `lelith hesperax`, `kabal`, `kabals`, `kabalite`, `wych cult`, `wych cults`, `haemonculi`, `haemonculus` | nothing | [read R9, R10] | xenos-38 |
| a board game (Warhammer 40,000) | character | The Harlequins of the Laughing God: Cegorach, the Rillietann, Troupe Masters, Shadowseers, Death Jesters | `cegorach`, `laughing god`, `rillietann`, `troupe master`, `troupe masters`, `shadowseer`, `shadowseers`, `death jester`, `death jesters` | the clown troupe by names of the game's own; harlequin, commedia and the troupe of masked players are public domain | [read R12, R37] | xenos-42 |
| a board game (Warhammer 40,000) | character | T'au commanders: Farsight, Shadowsun, Aun'Va | `farsight`, `shadowsun`, `aun'va` | nothing | [read R16] | xenos-49 |
| a board game (Warhammer 40,000) | creature | Khorne's daemons: the Bloodthirster, bloodletters, flesh hounds | `bloodthirster`, `bloodletters`, `flesh hounds` | horned, hoofed, bat-winged demons are the trope of Christian art; these kinds and names are Games Workshop's | the god's daemons [read R39] | chaos-46 |
| a board game (Warhammer 40,000) | creature | Nurgle's daemons: the Great Unclean One, plaguebearers, nurglings | `great unclean one`, `plaguebearer`, `plaguebearers`, `nurgling`, `nurglings` | nothing | the god's daemons [read R39] | chaos-47 |
| a board game (Warhammer 40,000) | creature | Tzeentch's daemons: the Lord of Change, pink horrors | `lord of change`, `pink horrors` | nothing | the god's daemons [read R39] | chaos-48 |
| a board game (Warhammer 40,000) | creature | Slaanesh's daemons: the Keeper of Secrets, daemonettes | `keeper of secrets`, `daemonette`, `daemonettes` | nothing | the god's daemons [read R39] | chaos-49 |
| a board game (Warhammer 40,000) | creature | the daemon prince and the chaos spawn, the two ends of a champion's road | `daemon prince`, `chaos spawn` | nothing | the two ends [read R35, R36, R41] | chaos-50 |
| a board game (Warhammer 40,000) | creature | Chaos units: plague marines, noise marines, rubric marines, obliterators, the helbrute | `plague marines`, `noise marines`, `rubric marines`, `obliterators`, `helbrute` | nothing | the faction's units [read R35, R37] | chaos-56 |
| a board game (Warhammer 40,000) | creature | The abhumans: ogryns and ratlings | `ogryn`, `ogryns`, `ratling`, `ratlings` | held back (research.md 4.4): no root outside the setting was read for big dim soldiers and small sharp ones; these names are the setting's | the Imperial Guard's abhuman auxiliaries [read R67, R68, R12] | grimdark-32 |
| a board game (Warhammer 40,000) | creature | Orks, Warhammer 40,000's green-skinned brutes, and the spelling 'Ork' | `ork`, `orks` | the brutes, called by their trope or by a name of the game's own; 'orc' with a c is Beowulf's word and Tolkien's, older than the setting | [read R1, R73, R22] | xenos-1 |
| a board game (Warhammer 40,000) | creature | The Orks' small kin and beasts: Gretchin, Snotlings, Squigs and Squiggoths | `gretchin`, `snotling`, `snotlings`, `squig`, `squigs`, `squiggoth` | the brutes' hangers-on and beasts by names of the game's own | [read R1] | xenos-3 |
| a board game (Warhammer 40,000) | creature | The Necrons and the Necrontyr | `necron`, `necrons`, `necrontyr` | the collector's metal dead, by a name of the game's own | [read R3, R73] | xenos-14 |
| a board game (Warhammer 40,000) | creature | Necron ranks and units: Crypteks, Lychguard, Deathmarks, Triarch Praetorians, Canoptek constructs, phaerons, nemesors | `cryptek`, `crypteks`, `lychguard`, `deathmarks`, `triarch praetorians`, `canoptek`, `phaeron`, `nemesor` | the collector's metal dead, by a name of the game's own | [read R3, R4] | xenos-25 |
| a board game (Warhammer 40,000) | creature | Flayed Ones, Necrons with a hunger for flesh, and the flayer virus | `flayed one`, `flayed ones`, `flayer virus` | nothing | [read R6] | xenos-26 |
| a board game (Warhammer 40,000) | creature | The Aeldari (Eldar, a word the setting took from Tolkien), Asuryani, Exodites and Ynnari | `aeldari`, `eldar`, `asuryani`, `exodites`, `ynnari` | space elves by a name of the game's own | [read R7, R73, R35] | xenos-32 |
| a board game (Warhammer 40,000) | creature | The Drukhari (Dark Eldar) | `drukhari`, `dark eldar` | dark elves by a name of the game's own | [read R9, R73] | xenos-36 |
| a board game (Warhammer 40,000) | creature | Tyranids and their bioforms: Hive Tyrants, Hormagaunts, Zoanthropes, Mawlocs | `tyranid`, `tyranids`, `hive tyrant`, `hormagaunt`, `hormagaunts`, `zoanthrope`, `zoanthropes`, `mawloc`, `mawlocs` | the devouring swarm by names of the game's own | [read R13, R14, R73] | xenos-45 |
| a board game (Warhammer 40,000) | creature | Genestealers and Genestealer Cults: the Four-Armed Emperor, acolyte and neophyte hybrids, the wyrm-form mark | `genestealer`, `genestealers`, `four-armed emperor`, `acolyte hybrid`, `acolyte hybrids`, `neophyte hybrid`, `neophyte hybrids`, `wyrm-form` | the hidden cult by names of the game's own | [read R15, R73] | xenos-47 |
| a board game (Warhammer 40,000) | creature | The T'au and the T'au Empire; the Greater Good (Tau'va); the Fire, Water, Earth and Air castes | `t'au`, `tau empire`, `tau'va`, `fire caste`, `water caste`, `earth caste`, `air caste` | the tech-diplomats by names of the game's own | [read R16, R73] | xenos-48 |
| a board game (Warhammer 40,000) | creature | The Kroot and their Krootox | `kroot`, `krootox` | held back (research.md 4.4): no root outside the setting was read for bird-headed hirelings; a hired party of the game's own design | [read R17] | xenos-52 |
| a board game (Warhammer 40,000) | creature | The Leagues of Votann: the Kin, the Votann ancestor cores, Ironkin, Hearthkyn, Hernkyn, Einhyr | `leagues of votann`, `votann`, `ironkin`, `hearthkyn`, `hernkyn`, `einhyr`, `ancestor core`, `ancestor cores` | space dwarves by names of the game's own | [read R18, R73] | xenos-54 |
| a board game (Warhammer 40,000) | creature | The Demiurg, the setting's later stocky trader-miners | `demiurg` | nothing | [read R19, R21] | xenos-56 |
| a board game (Warhammer 40,000) | creature | The setting's minor aliens: Jokaero, Hrud, Khrave, Loxatl, Nicassar, Rak'Gol, Megarachnids, Slann, Krork | `jokaero`, `hrud`, `khrave`, `loxatl`, `nicassar`, `rak'gol`, `megarachnids`, `slann`, `krork` | held back (research.md 4.4): no root outside the setting was read for these; minor aliens of the game's own design, with none of these cues | [read R21, R20, R1] | xenos-57 |
| a board game (Warhammer 40,000) | place | the Warp and the Realm of Chaos: the Immaterium, warp storms, the Eye of Terror | `immaterium`, `the warp`, `warp storm`, `realm of chaos`, `eye of terror` | the dark gods' own place, named and drawn the game's own way | the setting's places [read R29, R41] | chaos-51 |
| a board game (Warhammer 40,000) | place | The Imperium of Man | `imperium of man` | an empire of the game's own under its own name; "empire" is a plain word | the setting's authoritarian, techno-feudal, theocratic human empire [read R2] | grimdark-5 |
| a board game (Warhammer 40,000) | place | Holy Terra and the Astronomican | `holy terra`, `astronomican` | Earth may be named plainly; the psychic beacon is the setting's | the Emperor's mind still generates a psychic beacon called the Astronomican [read R2]; Holy Terra is the setting's name for the throne world [read R80] | grimdark-7 |
| a board game (Warhammer 40,000) | place | Solemnace, Trazyn's tomb world, and its galleries: the Solemnace Galleries and the prismatic galleries | `solemnace`, `prismatic galleries` | the collector's ground by a name of the game's own | [read R4] | xenos-17 |
| a board game (Warhammer 40,000) | place | Craftworlds (Ulthwé, Biel-Tan, Iyanden, Saim-Hann, Alaitoc) and the Webway | `craftworld`, `craftworlds`, `ulthwe`, `biel-tan`, `iyanden`, `saim-hann`, `alaitoc`, `webway` | the space elves' ships and roads by names of the game's own | [read R8, R7, R73] | xenos-33 |
| a board game (Warhammer 40,000) | place | Commorragh, the Drukhari's Dark City in the Webway | `commorragh` | nothing | [read R9, R10] | xenos-37 |
| a board game (Warhammer 40,000) | logo | The Imperial Aquila, the two-headed eagle | eye: a two-headed eagle with spread wings, on armour, banners and buildings; a winged skull beside it | an emblem of the game's own; the two-headed eagle is old heraldry, but on a grim far-future empire it reads as this one | the two-headed eagle sigil of the whole Imperium; a winged skull variant [read R70] | grimdark-36 |
| a board game (Warhammer 40,000) | look | the Star of Chaos as Games Workshop draws it, often with the four gods' marks | eye: an eight-pointed star of arrows from a centre, in the gods' colours | a sign of the game's own for the dark gods | the star in the setting [read R35, R46] | chaos-60 |
| a board game (Warhammer 40,000) | look | the gods' marks: Khorne's rune like a figure eight or a stylised skull; the marks of Nurgle, Tzeentch and Slaanesh | eye: a skull-like figure-eight rune in brass on red; the other gods' runes | marks of the game's own | the marks [read R30] | chaos-61 |
| a board game (Warhammer 40,000) | look | the Chaos Space Marine: the Imperium's power-armoured knight turned, with trophies, the god's mark and colours, and mutation | eye: massive power armour of the empire's knights, corrupted: spikes, horns, trophies, a patron's colours | a fallen knight of the game's own design; the trope's free cues are a loyal knight's own gear turned and a mark of the patron | the faction's look: spikes on power armour, trophies, mutation [read R29, R35, R37] | chaos-62 |
| a board game (Warhammer 40,000) | look | the greater daemons: the Bloodthirster (human body, cloven hooves, bat wings, horned head, axe and whip), the Great Unclean One (bloated, rotting, rusted sword), the Lord of Change (bird-headed winged sorcerer), the Keeper of Secrets (bovine face, horns) | eye: four great daemons, one a god, in the gods' colours | horns, hooves, tail and bat wings are the Christian art trope; these four designs are Games Workshop's | the greater daemons [read R39, R69] | chaos-63 |
| a board game (Warhammer 40,000) | look | the lesser daemons: plaguebearers in clouds of flies counting plagues, pink horrors in warpfire, daemonettes, nurglings as tiny copies of their god | eye: small daemons in the four gods' colours | minor fiends of the game's own design | the lesser daemons [read R39] | chaos-64 |
| a board game (Warhammer 40,000) | look | The armoured knight as Games Workshop draws him | eye: a giant in ceramite plate: rounded shoulder guards with a chapter badge, a two-headed eagle across the chest, wax purity seals with parchment strips, a backpack, a bolter | powered armour, a helmet that hides the face and a squad that moves as one are the trope's, seen in Heinlein, Halo, Fallout and Doom (section 4); badges on rounded shoulder guards, an eagle across the chest and wax seals with parchment strips are not | the pauldrons carry the chapter's identification; the Mark VII "Aquila" armour bears a two-headed eagle on the chest [read R38]; purity seals are blessings fixed to the armour [read R82] | grimdark-11 |
| a board game (Warhammer 40,000) | look | The conscript as Games Workshop draws him | eye: Cadian helmet with flak breastplate and shoulder plates and a lasgun; Krieg's gas mask and dark greatcoat | steel helmets, greatcoats and gas masks are the trench armies' and are history (section 4); the regiments' own patterns are not | Cadian flak armour of breastplate and shoulder plates, short-peak officers' caps [read R83]; Krieg's dark greatcoats and trademark gas masks [read R78], a regiment based on World War I Germany [read R2] | grimdark-14 |
| a board game (Warhammer 40,000) | look | The commissar's look | eye: a high-peaked cap with a death's-head badge, a black leather long coat, gloves and jackboots | a political officer's peaked cap and long coat are history's; the death's-head badge on that cap is not | "leather long coat, gloves, jack boots, and high-peaked caps" and the death's-head emblem [read R42] | grimdark-16 |
| a board game (Warhammer 40,000) | look | The machine priest's look | eye: rust-red robes over a body of machine parts, mechadendrites, the Cog Mechanicum sigil | robes and cybernetics are the trope's; the cog-and-skull sigil and the rust-red robes with tendrils are not | robes of rust-red or black, bionics and mechadendrites, the Cog Mechanicum sigil, a binary cant [read R43] | grimdark-18 |
| a board game (Warhammer 40,000) | look | The warrior nun as Games Workshop draws her | eye: power armour with the Sisterhood's fleur-de-lis on the helm | armour over a habit is the trope's; the fleur-de-lis helm crest is the Sisterhood's honour in this setting | a Sabbat-pattern helm with the Sisterhood's fleur-de-lis on the front [read R38] | grimdark-20 |
| a board game (Warhammer 40,000) | look | The skull as the empire's ornament | eye: skulls set into armour, banners, buildings and machines; floating skulls with lenses | Gothic architecture and ossuaries are public domain; an empire that hangs skulls on everything for its god's sacrifice is this setting's | the skull is prevalent in Imperial iconography and architecture as a sign of the Emperor's sacrifice [read R57]; the art moved to Gothic architecture and art after the first edition [read R2] | grimdark-37 |
| a board game (Warhammer 40,000) | look | The golden guard's look | eye: gleaming gold power armour, a long bladed spear | an emperor's guard in rich armour is history's; gleaming gold power armour with a long spear is this setting's | gleaming auramite and the Guardian Spear [read R51] | grimdark-38 |
| a board game (Warhammer 40,000) | look | The Titan's look | eye: a crewed walker as tall as a building, hung with banners and huge wax seals | a building that walks is Wells' and the mecha's; banners hung from a walker's waist and giant purity seals are this setting's | banners hung from its waist, kill banners, giant purity seals [read R54] | grimdark-39 |
| a board game (Warhammer 40,000) | look | Games Workshop's 1980s look, the Rogue Trader era | eye: dark, gothic, bizarre and punkish illustration in line and wash, from Games Workshop's art department after 1986 | its roots (punk haircuts, studded leather, 2000 AD, Blade Runner, Aliens, Bosch, Durer) are anyone's at first hand; no Games Workshop picture, figure or design is copied (LN272) | [read: style R26; read: style R27; read: style R28] Blanche's style and sources; Priestley's influences; first edition 1987 | style-35 |
| a board game (Warhammer 40,000) | look | The Ork as Games Workshop draws it | eye: a hunched green-skinned brute with a huge fanged jaw, small red eyes, long arms, ramshackle scrap weapons and armour, clan colours and crude glyphs; WWI German helmets and stick grenades in the first models; Cockney speech | a brute that wants to eat the skater (LN260), drawn from the trope's cues: fangs and tusks, long arms, a heavy jaw, a brutish frame (Tolkien, D&D, Warcraft); never the green fungal Ork with clan glyphs and Cockney | [read R1, R73, R22] | xenos-13 |
| a board game (Warhammer 40,000) | look | Trazyn as Games Workshop draws him | eye: a richly adorned skeletal metal overlord of the Necrons, carrying a staff (the Empathic Obliterator) | the collector's design of the game's own (LN270), with no adorned Necron overlord and no such staff | [read R4] | xenos-22 |
| a board game (Warhammer 40,000) | look | The Necrons as Games Workshop draws them | eye: skeleton-like androids with Egyptian-styled heads, glyphs and the ankh-like Ankh of the Triarch, in pyramidal tomb complexes with Monoliths and viridian gauss beams | the metal skeleton (The Terminator) and the tomb of sleeping metal men (The Tomb of the Cybermen, after Egyptian archaeology) are older works' cues, and the tomb is history's; the combination of these with the triarch ankh, the dynastic glyphs and green-lit pyramid machines is the setting's | [read R3, R73, R33] | xenos-29 |
| a board game (Warhammer 40,000) | look | Hellions as Games Workshop draws them | eye: feral young Drukhari gangs on bladed anti-gravity skyboards hung with trophies, glyphs and the severed heads of earlier owners, hooked chains to keep them on, filed teeth, combat drugs | a skater on a board of the game's own design; a board that rides above the ground is an image other works hold too, but a dark-elf gang on bladed trophy boards with hooked chains is the setting's | [read R11, R10] | xenos-40 |
| a board game (Warhammer 40,000) | look | Harlequins as Games Workshop draws them | eye: masked warrior acrobats whose holo-suits break their outline into a fractal polychromatic blur, leaping clean over obstacles on flip-belts, in performing companies (masques) | the harlequin's motley and the troupe of masked players are commedia dell'arte's, public domain; the holo-suit blur and the anti-grav flip-belt leap are the setting's | [read R12, R37] | xenos-44 |
| a board game (Warhammer 40,000) | look | The T'au as Games Workshop draws them | eye: blue-skinned humanoids in samurai-like armour, with mecha-like battlesuits and skimmer vehicles | samurai armour is history's and mecha are a Japanese genre's (Gundam and others); the blue T'au faces and their battlesuit and skimmer shapes are the setting's | [read R73, R16] | xenos-51 |
| a board game (Warhammer 40,000) | look | The Squats, Games Workshop's space dwarves of 1987 (the name is a dictionary word, checked by eye) | eye: stocky bearded space dwarves on heavy bikes and trikes, with golden ancestor sigils, axes and hammers, 'Viking warriors and leather-clad biker gangs' | dwarfs as smiths and miners are Norse myth's and Tolkien's; the bearded space-dwarf biker gang called Squats is the setting's | [read R19, R45] | xenos-55 |
| a board game (Warhammer 40,000) | phrase | the war cries "Blood for the Blood God! Skulls for the Skull Throne!" and "Death to the False Emperor" | `blood for the blood god`, `skulls for the skull throne`, `death to the false emperor` | the dark gods' followers speak the game's own words | the war cries [read R30, R37] | chaos-57 |
| a board game (Warhammer 40,000) | phrase | the Black Crusade, Abaddon's war on the Imperium | `black crusade` | nothing | the setting's name for the war [read R29, R37] | chaos-58 |
| a board game (Warhammer 40,000) | phrase | The tagline: "In the grim darkness of the far future, there is only war" | `there is only war` | the mood of the kind in the game's own sentences; the owner's own sentence, "In the grim darkness of the far future, there is only skating", stands once, as the game's description (LN535), and the plain words "grim dark far future" are the owner's (own.txt) | the series' tagline, which named the grimdark genre [read R2, R3]; LN274 lists the theme's opening line, which is this tagline with one word changed, among Warhammer 40,000's [read: yard/harness/ledger/rows.json, row LN274]; on 2026-12-19 the owner made that line, word for word, the game's description (LN535), so its first seven words are his own (own.txt) and the row matches the tagline's ending alone [read: yard/runs/only-skating/late-notes.md, row LN535] | grimdark-3 |
| a board game (Warhammer 40,000) | phrase | The setting's mottoes and war cries | `the emperor protects`, `suffer not the alien to live`, `only in death does duty end`, `they shall know no fear`, `knowledge is power guard it well`, `imperial thought for the day` | lines the game's own people would say (docs/yard/harness/WORDS.md) | the Sisters' faith that the Emperor protects [read R46]; the Deathwatch war cry [read R90]; the Custodes' first maxim [read R51]; the Emperor's words on the Space Marines [read R14]; the Inquisition's saying [read R49]; the Imperial Thought for the Day [read R35] | grimdark-35 |
| a board game (Warhammer 40,000) | phrase | WAAAGH!, the Orks' war cry and the name of their psychic field | `waaagh` | a war cry of the game's own | [read R1, R73] | xenos-2 |
| a board game (Warhammer 40,000) | phrase | Ork vehicles and walkers: Deffkopta, Dakkajet, Gorkanaut, Morkanaut, Stompa, Trukk, Warbuggy | `deffkopta`, `dakkajet`, `gorkanaut`, `morkanaut`, `stompa`, `trukk`, `warbuggy` | the brutes' machines by names of the game's own | [read R1] | xenos-5 |
| a board game (Warhammer 40,000) | phrase | Ork words: dakka, teef (teeth as money), stikbomz | `dakka`, `teef`, `stikbomz` | the brutes' talk in words of the game's own | [read R1, R2] | xenos-6 |
| a board game (Warhammer 40,000) | phrase | The Kult of Speed's sayings: 'red ones go fasta', 'red 'uns go faster' | `kult of speed`, `red ones go fasta`, `red 'uns go faster` | nothing | [read R2, R1] | xenos-11 |
| a board game (Warhammer 40,000) | phrase | Trazyn's title: Archaeovist of the Solemnace Galleries | `archaeovist` | a title of the game's own, or none | [read R4] | xenos-16 |
| a board game (Warhammer 40,000) | phrase | Trazyn's wargear: the Empathic Obliterator and Mindshackle Scarabs | `empathic obliterator`, `mindshackle scarab`, `mindshackle scarabs` | nothing | [read R4] | xenos-18 |
| a board game (Warhammer 40,000) | phrase | Necron terms: tomb world, necrodermis, biotransference, the Ankh of the Triarch, tesseract labyrinth, tesseract vault | `tomb world`, `tomb worlds`, `necrodermis`, `biotransference`, `ankh of the triarch`, `tesseract labyrinth`, `tesseract vault` | the collector's ground and his servants' metal by words of the game's own | [read R3, R4, R5] | xenos-27 |
| a board game (Warhammer 40,000) | phrase | Wraithbone, the Aeldari's psychic building material | `wraithbone` | nothing | [read R7, R4] | xenos-35 |
| a board game (Warhammer 40,000) | phrase | Skyboards, the bladed anti-gravity boards of the Drukhari Hellions | `skyboard`, `skyboards` | the skater's board, and any board of the far future, by a word of the game's own | [read R11, R10] | xenos-39 |
| a board game (Warhammer 40,000) | phrase | Harlequin gear: the flip-belt; Skyweaver, Starweaver and Voidweaver craft | `flip-belt`, `flip-belts`, `skyweaver`, `skyweavers`, `starweaver`, `starweavers`, `voidweaver`, `voidweavers` | a skater's gear and leaps by words of the game's own | [read R12] | xenos-43 |
| a board game (Warhammer 40,000) | phrase | Hive fleets (Behemoth, Kraken, Leviathan) and the Shadow in the Warp | `hive fleet`, `hive fleets`, `shadow in the warp` | nothing | [read R14, R13] | xenos-46 |
| a board game (Warhammer 40,000) | phrase | Crisis battlesuits | `crisis battlesuit`, `crisis battlesuits` | nothing | [read R16] | xenos-50 |
| a board game (Warhammer 40,000) | mechanic | Four rival gods, each with a domain (war; plague and decay; change and sorcery; pleasure and excess), a sacred number (8, 7, 9, 6) and colours (blood red, black and brass; green and brown; blue and gold; purples, pinks and black) | a copy check | public-domain structures are free: four riders with four colours and domains (Revelation), seven sins each with a prince (Binsfeld); these four domains with these numbers and colours are Games Workshop's | the gods' domains, numbers and colours [read R29, R30, R31, R32, R33] | chaos-44 |
| a board game (Warhammer 40,000) | mechanic | The road to glory: a mortal draws a god's eye by a deed, takes its mark and its gifts of mutation, and ends as a daemon prince or a mindless spawn | a copy check | power that costs later and a feat that escapes the cost, as the owner's rows give them (LN262, LN263); no mark, gifts table, daemonhood or spawn | the champion's road [read R35, R36, R45] | chaos-45 |
| a board game (Warhammer 40,000) | mechanic | Chaos attributes: a table of over 120 mutations, good, bad, cosmetic and comic (a silly walk, uncontrollable flatulence), given to the followers of Chaos | a copy check | marks of the dark gods' price drawn the game's own way; a random mutation table is Realm of Chaos's | Slaves to Darkness, 1988 [read R45] | chaos-65 |
| a board game (Warhammer 40,000) | mechanic | Ork belief makes scrap work: the WAAAGH! field, and red vehicles go faster because Orks believe they do (the Kult of Speed) | a copy check | brutes who love speed are a trope's; that their belief makes paint faster is the setting's own joke and stays out | [read R2, R73] | xenos-10 |
| a board game (Warhammer 40,000) | mechanic | Teeth as money: Orks pay in teef, which rot, so none can hoard them, and knock out a rival's teeth to get richer | a copy check | the conscripts' loot (LN259) is the game's own thing to take; a currency of teeth is the setting's | [read R1] | xenos-12 |
| a board game (Warhammer 40,000) | mechanic | Living beings turned into hard-light statues in a gallery, frozen at the moment of their triumph or defeat | a copy check | a collector who keeps the living is a trope (Marvel's Collector, Fowles, Toy Story 2); hard-light statues of the living are Trazyn's | [read R4] | xenos-19 |
| a board game (Warhammer 40,000) | mechanic | Surrogate hosts: slain, the collector pours his mind into a nearby servant's body, so the one killed was never him | a copy check | nothing | [read R4] | xenos-20 |
| a board game (Warhammer 40,000) | mechanic | The Empathic Obliterator: a kill sends a shockwave that can kill nearby creatures of a similar mind and purpose | a copy check | nothing | [read R4] | xenos-21 |
| a board game (Warhammer 40,000) | mechanic | The Necrons' want: wake from their tombs to reclaim lands from the younger races who 'squat amongst the ruins' | a copy check | the owner's want (LN261) is built as he gave it, on the collector's own ground; the tomb-sleepers of a galaxy-old empire waking to reclaim it is the setting's frame and stays out | [read R3] | xenos-30 |
| a board game (Warhammer 40,000) | mechanic | Hellion gangs' aerial turf wars, and sky-battles staged in the Wych Cults' arenas for spectators | a copy check | rival crews and a crowd are skating's own (a session, a contest); feral sky-gangs fighting turf wars and arena bouts on boards are the setting's | [read R11, R10] | xenos-41 |
| a board game (Warhammer 40,000) | mechanic | The Kroot evolve by eating defeated foes and taking their traits | a copy check | the brutes want to eat the skater (LN260) for the meal; eating a foe to take its traits is the Kroot's | [read R17] | xenos-53 |
| a board game (Warhammer Age of Sigmar) | name | Warhammer Age of Sigmar | `age of sigmar` | nothing | the fantasy setting's successor [read R17] | grimdark-51 |
| a board game (Warhammer Fantasy Battle) | name | Warhammer Fantasy Battle and Warhammer: The Old World | `warhammer fantasy`, `warhammer fantasy battle` | nothing | Games Workshop's fantasy wargame, 1983 [read R2, R17] | grimdark-50 |
| a board game (Warhammer Quest) | name | Warhammer Quest | `warhammer quest` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-61 |
| a board game (Warhammer Underworlds) | name | Warhammer Underworlds | `warhammer underworlds` | nothing | a game Games Workshop made, or made with others under licence [read R17] | grimdark-60 |
| a book (2000 AD, Rebellion) | name | 2000 AD, the British weekly science-fiction comic, and its host Tharg the Mighty | `2000 ad`, `2000ad`, `tharg the mighty`, `tharg` | black-and-white British science-fiction ink of the 1980s as a way of drawing; never the title or its host | [read: style R17] weekly from 1977; Tharg its fictional editor | style-13 |
| a book (2000 AD, Rebellion) | character | The street judges and Mega-City One, Judge Dredd's city | `mega-city one`, `street judge`, `street judges`, `lawmaster` | police with summary power are history's; the judge-cop who convicts and sentences on the street, his city and his kit are 2000 AD's | a street judge empowered to arrest, convict, sentence and execute [read R23]; his city [read R24] | grimdark-85 |
| a book (2000 AD, Rebellion) | character | Termight, the Terran Empire's Earth in Nemesis the Warlock | `termight` | the historical Grand Inquisitor is public domain, but a far-future Torquemada who exterminates aliens is 2000 AD's; style's rows hold his name, the strip's and Dredd's | Pat Mills and Kevin O'Neill's strip, 1980 [read R25]; the historical Torquemada [read R47] | grimdark-86 |
| a book (2000 AD, Rebellion) | character | Chopper, Marlon Shakespeare, 2000 AD's sky-surfer, the Midnight Surfer, his Powerboard and the Supersurf contest | `marlon shakespeare`, `midnight surfer`, `supersurf`, `powerboard` | a skater of the game's own; 2000 AD itself is style's row | [read: skate R47; read: skate R48] the character, his names and his race | skate-36 |
| a book (2000 AD, Rebellion) | character | Judge Dredd, Judge Death and Judge Anderson of Mega-City One, and Dredd's Lawgiver pistol | `judge dredd`, `dredd`, `judge death`, `judge anderson`, `lawgiver` | a faceless lawman of a police state is a trope; not these judges or this pistol | [read: style R17; read: style R21] the strip's characters and Dredd's pistol; Mega-City One's place row is grimdark's | style-14 |
| a book (2000 AD, Rebellion) | character | Nemesis the Warlock, his ship the Blitzspear, and Torquemada, Grand Master of Termight | `nemesis the warlock`, `torquemada`, `blitzspear`, `be pure be vigilant behave` | a fanatical human empire that exterminates aliens is a trope; not these characters, their ship or the motto. Torquemada is also a historical inquisitor, whose name the game leaves alone for the strip's sake | [read: style R18] the strip's hero, villain, ship and motto; Termight's place row is grimdark's | style-16 |
| a book (2000 AD, Rebellion) | character | 2000 AD's other characters of the 1980s: Strontium Dog's Johnny Alpha, Rogue Trooper, Slaine, the ABC Warriors, Halo Jones | `strontium dog`, `johnny alpha`, `rogue trooper`, `slaine`, `abc warriors`, `halo jones` | nothing | [read: style R17] series named in the comic's history; Games Workshop renamed its own game so as not to clash with Rogue Trooper | style-18 |
| a book (2000 AD, Rebellion) | look | Judge Dredd's design as Carlos Ezquerra drew it | eye: a helmet that hides all but the mouth and jaw, black leather with body armour, zips and chains | an armoured, faceless enforcer is free; this helmet and costume are not | [read: style R21] Ezquerra added body-armour, zips and chains to a black-leather costume; the helmet obscures all but mouth and jaw | style-15 |
| a book (2000 AD, Rebellion) | look | Kevin O'Neill's designs for Nemesis the Warlock | eye: a horned, dragon-headed, fire-breathing alien hero and a far-future Terran Empire drawn grotesque and intricate | grotesque, intricate ink is a way of drawing; these designs are not | [read: style R18; read: style R19] the horned head from the Blitzspear's nose; O'Neill's grotesque style | style-17 |
| a book (2000 AD, Rebellion) | mechanic | Chopper's story: an illegal board race in a fanatic future city, its rider hunted and threatened with death by its Judges | a copy check | pursuers who want loot, a meal, their ground and a price (LN259 to LN262), not an arrest | [read: skate R47] the Supersurf stories; copy check in skate.md section 8 | skate-37 |
| a book (Blame!, Tsutomu Nihei) | look | Blame!'s City | eye: the City: an endless megastructure of concrete and machinery | a city that never ends is the kind's; Nihei's megastructure is his | the City, a megastructure the size of the Solar System [read R32] | grimdark-94 |
| a book (Dune, Frank Herbert) | character | Dune's names: Arrakis, the Atreides, the Harkonnen, the Sardaukar, the Padishah Emperor, the Butlerian Jihad, Mentats, God Emperor of Dune | `arrakis`, `atreides`, `harkonnen`, `sardaukar`, `padishah emperor`, `butlerian jihad`, `mentat`, `mentats`, `god emperor of dune` | a feudal star empire and an emperor's fanatic troops are the kind's; these names are Herbert's | the novel's houses, planet, emperor and troops [read R21]; Leto II [read R22] | grimdark-81 |
| a book (Dune, Frank Herbert) | mechanic | The ban on thinking machines after a war against them | a copy check | an empire that fears machines may come from its own history; the jihad that destroyed all computers is Herbert's, and Warhammer 40,000 took it | the Butlerian Jihad [read R21]; the setting's ban came from the Dune novels [read R2] | grimdark-82 |
| a book (Fantastic Four, Stan Lee and Jack Kirby) | character | Galactus, Devourer of Worlds | `galactus`, `devourer of worlds` | nothing | [read R48] | xenos-92 |
| a book (Fighting Fantasy, Steve Jackson and Ian Livingstone) | name | Fighting Fantasy, the gamebook series | `fighting fantasy`, `in which you are the hero` | small spot illustrations beside text are a common book form; not the series' name or its line | [read: style R24] Puffin, 1982 to 1995; the covers' caption | style-36 |
| a book (Ghost Rider, Marvel Comics) | name | Ghost Rider | `ghost rider` | a rider of the game's own, never with this name | the comic's title [read R64] | chaos-28 |
| a book (Ghost Rider, Marvel Comics) | character | Johnny Blaze, the stunt motorcyclist who becomes Ghost Rider | `johnny blaze` | nothing | the first supernatural Ghost Rider [read R64] | chaos-29 |
| a book (Ghost Rider, Marvel Comics) | look | a rider whose head is a flaming skull, on a motorcycle of hellfire | eye: a flaming skull for a head on a burning vehicle | a skater marked by the dark gods the game's own way, with no flaming skull | the character's look and powers [read R64; read: docs/yard/last-train/research/underworld.md R51] | chaos-31 |
| a book (Ghost Rider, Marvel Comics) | mechanic | A stunt rider gives his soul to a devil to save his foster father, and is bound to it as a hellfire-headed rider | a copy check | a skater who takes the dark gods' power by choice and pays later (LN262), with no soul sold to save another and no hellfire rider | the character's origin [read R64] | chaos-30 |
| a book (R.A.D., Tim Leighton-Boyce) | name | R.A.D., Read and Destroy, the British skate magazine | `read and destroy` | nothing | [read: style R42; read: style R44] 1987 to 1993 | style-53 |
| a book (Ratspike, John Blanche and Ian Miller) | name | Ratspike, a book of John Blanche's and Ian Miller's art | `ratspike` | nothing | [read: style R25; read: style R26] published by Games Workshop's book arm | style-34 |
| a book (Skate Muties from the 5th Dimension, its Bristol makers) | name | Skate Muties from the 5th Dimension, a Bristol skate zine | `skate muties` | a hand-made skate zine of clippings and cartoons is a common form; not this title | [read: style R42; read: style R43] 1987 issue 4; offset A4, no photos | style-52 |
| a book (Sniffin' Glue, Mark Perry) | name | Sniffin' Glue, the first UK punk zine | `sniffin' glue` | photocopied pages are a common method; not this title | [read: style R37; read: style R38] | style-51 |
| a book (Snow Crash, Neal Stephenson) | name | Snow Crash, its Kouriers, burbclaves and Hiro Protagonist | `snow crash`, `kourier`, `burbclave`, `hiro protagonist` | a courier on a board is a trope and free | [read: skate R46] the novel and its words | skate-35 |
| a book (Starship Troopers, Robert A. Heinlein) | name | Starship Troopers | `starship troopers`, `mobile infantry`, `juan rico`, `johnny rico`, `terran federation` | soldiers in powered armour are the trope Heinlein popularised; his names, his Federation and its citizenship by service are his | the novel, 1959 [read R4] | grimdark-83 |
| a book (The Avengers, Stan Lee and Don Heck) | character | Taneleer Tivan, Marvel's Collector, one of the Elders of the Universe | `taneleer tivan`, `tivan`, `elders of the universe` | the collector, by a name and a design of the game's own (LN270) | [read R29] | xenos-72 |
| a book (The Avengers, Stan Lee and Don Heck) | look | 'The Collector' as a proper title for an ancient keeper of a museum of living beings | eye: an ancient cosmic being called the Collector who keeps captured living beings as exhibits | the collector of LN261 keeps 'the collector' as a trope word only, and takes a name of the game's own (LN270) | [read R29] | xenos-73 |
| a book (The Collector, John Fowles) | name | The Collector (Fowles, 1963) | eye: the title 'The Collector' on a captor who adds a living person to his collection | nothing | [read R30] | xenos-74 |
| a book (the Eternal Champion books, Michael Moorcock) | name | Elric of Melniboné | `elric of melnibone`, `melnibone` | nothing | the series' hero and his empire [read R48] | chaos-22 |
| a book (the Eternal Champion books, Michael Moorcock) | name | the Eternal Champion | `eternal champion` | nothing | the cycle's title and its hero's role [read R47] | chaos-23 |
| a book (the Eternal Champion books, Michael Moorcock) | character | Arioch, a Lord of Chaos and Duke of Hell, patron of Melniboné's emperors | `arioch` | a patron of the dark gods named and drawn the game's own way | Elric's patron [read R48] | chaos-24 |
| a book (the Eternal Champion books, Michael Moorcock) | character | Stormbringer, the black sword that gives Elric strength and health and must be fed souls, and in the end takes everyone close to him and his own soul | `stormbringer` | gear that is the price of power, drawn the game's own way | the sword [read R48] | chaos-25 |
| a book (the Eternal Champion books, Michael Moorcock) | look | the Symbol of Chaos: eight arrows in a radial pattern, drawn by Moorcock in the 1960s and later used by chaos magic, role-playing games and Warhammer | eye: eight arrows from one centre | a sign of the game's own for its dark gods, not eight arrows from a centre | the symbol's origin and uses [read R46] | chaos-27 |
| a book (the Eternal Champion books, Michael Moorcock) | mechanic | Law and Chaos as two opposed cosmic forces kept in check by a Balance, each acting through gods who empower mortal champions | a copy check | dark gods who sell power as the owner's rows give them (LN262), with no Law, no Balance and no champion bound across worlds | the Eternal Champion's cosmology [read R47] | chaos-26 |
| a book (The Lord of the Rings, J. R. R. Tolkien) | name | The Lord of the Rings, and Middle-earth | `lord of the rings`, `middle-earth` | nothing | [read R22, R46] | xenos-58 |
| a book (The Lord of the Rings, J. R. R. Tolkien) | character | Tolkien's orcs and their places: the Uruk-hai, Grishnákh, Mordor, Isengard, the Black Speech | `uruk-hai`, `grishnakh`, `mordor`, `isengard`, `black speech` | brutes by names of the game's own; the orc as a type is older than Tolkien (Beowulf's orcneas) | [read R22] | xenos-59 |
| a book (Thrasher, Eric Swenson and Fausto Vitello) | name | Thrasher, the American skateboarding magazine | `thrasher magazine` | nothing | [read: style R48] founded January 1981; the single word is a dictionary word and is not a match string | style-63 |
| a book (Warrior Nun Areala, Ben Dunn) | character | Warrior Nun Areala | `warrior nun areala`, `areala` | an armed nun is older than this comic; the name is Ben Dunn's | the comic character, 1993 [read R45] | grimdark-96 |
| a company (Activision) | brand | Activision, the series' publisher, and its studios Neversoft and Vicarious Visions, which made the first games and the release read | `activision`, `neversoft`, `vicarious visions` | no maker's name in the game but the yard's own credits | The publisher and the makers [read: founder R11, R12, R14]. | founder-9 |
| a company (Benihana) | brand | Benihana, the restaurant chain a grab trick is named for | `benihana` | a grab named by its parts | [read: skate R2] Lester Kasai's trick, named for the restaurants | skate-42 |
| a company (Digital Bones Animation) | brand | Digital Bones Animation, Syama Pedersen's studio | `digital bones` | nothing | [read: style R3] the studio named with the film | style-4 |
| a company (Games Workshop) | brand | Warhammer, Games Workshop's name for its settings and its stores' brand | `warhammer`, `warhammer community`, `warhammer world` | nothing | the company's best-known products carry the name; Warhammer World is its visitor centre [read R17]; Warhammer Community is its news site [read R11] | grimdark-2 |
| a company (Games Workshop) | brand | Games Workshop | `games workshop` | nothing | the company that makes the game [read R17] | grimdark-40 |
| a company (Games Workshop) | brand | Citadel Miniatures, Black Library, Forge World, White Dwarf | `citadel miniatures`, `black library`, `forge world` | "White Dwarf", the magazine, carries no match string: it is also a kind of star | the company's miniatures brand, publishing arm, resin division and magazine [read R17] | grimdark-41 |
| a company (Games Workshop) | logo | Games Workshop's logos and trade dress | eye: the Games Workshop, Warhammer, Warhammer 40,000 and Citadel logos and their boxes' and books' layout | a logo and layout of the game's own | Citadel's name is a trademarked brand [read R17]; the Warhammer 40,000 logo was redesigned with the ninth edition in 2020 [read R2] | grimdark-42 |
| a company (Independent Truck Company) | brand | The Independent Truck Company, for which the Indy grab is named | `independent truck company` | the grab itself, a backside air with the back hand on the toe edge | [read: skate R2] Duane Peters rode for the company | skate-43 |
| a company (Intellicept) | brand | Skatestopper, Intellicept's anti-skate device | `skatestopper`, `skatestoppers` | an anti-skate bracket, the generic idea, under a name of the game's own | [read: skate R68] a registered trademark used generically | skate-39 |
| a company (Iron Galaxy Studios) | brand | Iron Galaxy, the maker of Tony Hawk's Pro Skater 3 + 4 | `iron galaxy` | no maker's name in the game but the yard's own credits | The 2025 remake's maker [read: founder R11, R38]. | founder-10 |
| a company (NHS, Inc.) | brand | Santa Cruz Skateboards | `santa cruz skateboards` | nothing | [read: style R45] the brand NHS, Inc. distributes | style-55 |
| a company (NHS, Inc.) | logo | Santa Cruz's dot logo | eye: a red dot with 'Santa Cruz' in angular capitals across it diagonally, a triangle for the A | nothing | [read: style R45] designed by Jim Phillips in 1978 | style-56 |
| a company (NHS, Inc.) | logo | Santa Cruz's Screaming Hand | `screaming hand` | a grotesque or a skull on a deck is a trope; not this hand | [read: style R45] designed by Jim Phillips Sr. in 1985 | style-57 |
| a company (NHS, Inc.) | phrase | Skateboarding is not a crime, a skateboard company's slogan | `skateboarding is not a crime` | nothing | [read: skate R67] begun by Powell Peralta in 1987, a brand line of NHS, Inc. from 1997 | skate-40 |
| a company (Powell Peralta) | brand | Powell Peralta and its Bones Brigade team | `powell peralta`, `bones brigade` | nothing | [read: style R47] the company and its 1980s team | style-59 |
| a company (Rollerblade, Inc.) | brand | Rollerblade, the inline skate brand | `rollerblade`, `rollerblades`, `rollerblading` | inline skates | [read: skate R64] the brand that names the kind | skate-41 |
| a company (Zorlac) | brand | Zorlac, the skateboard company | `zorlac` | nothing | [read: style R46] printed Pushead's art on its decks | style-62 |
| a film (Alien, 1979) | name | Alien (1979): its one-word title, which no match string can hold | eye: a party, card or place titled 'Alien' alone, or 'the Alien' as a creature's name | nothing | [read R38] | xenos-67 |
| a film (Alien, 1979) | creature | The xenomorph and its life cycle: facehugger, chestburster; the Nostromo; Weyland-Yutani | `xenomorph`, `xenomorphs`, `facehugger`, `chestburster`, `nostromo`, `weyland-yutani` | nothing | [read R38] | xenos-68 |
| a film (Alien, 1979) | look | Giger's xenomorph | eye: an eyeless, elongated biomechanical head with a second inner jaw on a tongue-like proboscis, 'a human in full armor', after Giger's Necronom IV | a devouring alien is a trope; Giger's eyeless head and inner jaw are the film's | [read R38] | xenos-69 |
| a film (Aliens, 1986) | look | Aliens' colonial marines, colony and hive | eye: a squad of colonial marines with flamethrowers in a dark creature hive and artificially aged colony sets filled with smoke | darkness with one fire source and aged surfaces are free; the marines, their kit, the creature, the ship and the colony are not | [read: style R12] the hive kept dark; aged sets; fire and heavy smoke; the film's name row is xenos's | style-8 |
| a film (Astartes, 2018) | name | Astartes, a fan film of Warhammer 40,000 by Syama Pedersen | `astartes` | the finish (weight, grit, light) on the game's own designs; never the film's title | [read: style R2; read: style R3; read: style R27] five parts, 2018 to 2020; the title also names Warhammer 40,000's Space Marines, whose rows are grimdark's | style-1 |
| a film (Astartes, 2018) | look | Astartes' armoured squad boarding a ship, its shots and choreography | eye: five silent armoured super-soldiers in computer animation storming a ship's corridors and cutting down cultists | weight, a cold observing eye and haze-lit light on the game's own figures; the armour, squad, ship, chapter, shots and story are never drawn | [read: style R2; read: style R5; read: style R8] wordless, weighty, a boarding action on a Chaos ship | style-2 |
| a film (Back to the Future Part II, 1989) | name | Back to the Future Part II and its Hill Valley | `back to the future`, `hill valley` | nothing | [read: skate R42] the film and its town | skate-31 |
| a film (Back to the Future Part II, 1989) | look | Back to the Future Part II's hoverboard and its chase | eye: a skateboard-like board floating above the street, ridden in a chase by a bully's gang | the hoverboard as an idea, first in a 1967 novel, is free; a far-future board of the game's own design | [read: skate R42; read: skate R43] the film made the hoverboard famous | skate-32 |
| a film (Blade Runner, 1982) | name | Blade Runner | `blade runner` | nothing | [read: style R11] the film's title; a source of the finish's light | style-5 |
| a film (Blade Runner, 1982) | look | Blade Runner's city and its light | eye: a rain-soaked, neon-lit future city in smoke, searchlight beams sweeping from airships, warm uplight on faces and hard backlight behind | backlight, smoke, shafts of light and a coloured practical source are cinema's common tools and free; the city, its airships and its neon streets are not | [read: style R10] Cronenweth on backlight, smoke, shafts of light and neon | style-6 |
| a film (Brink!, 1998) | name | Brink!, its Soul-Skaters and Team X-Bladz | `x bladz`, `soul skaters` | nothing | [read: skate R73] the film's crews | skate-38 |
| a film (Dogtown and Z-Boys, 2001) | name | Dogtown and Z-Boys | `dogtown and z boys` | nothing | [read: skate R40] the documentary | skate-28 |
| a film (Event Horizon, 1997) | name | Event Horizon | eye | "event horizon" is a physics term and carries no match string; a ship that went to Hell, built Gothic, is the film's | Paul W. S. Anderson's film and its dark, Gothic design [read R27] | grimdark-93 |
| a film (Gleaming the Cube, 1989) | name | Gleaming the Cube | `gleaming the cube` | nothing | [read: skate R38] the film's title, from a 1983 magazine interview | skate-27 |
| a film (Lords of Dogtown, 2005) | name | Lords of Dogtown | `lords of dogtown` | nothing | [read: skate R41] the feature film | skate-29 |
| a film (Mad Max 2, 1981) | name | Mad Max 2, released in the United States as The Road Warrior | `the road warrior` | nothing | [read R25] | xenos-79 |
| a film (Mad Max 2, 1981) | character | Mad Max 2's marauders: Lord Humungus, Wez, the Gyro Captain | `humungus`, `gyro captain` | nothing | [read R25] | xenos-80 |
| a film (Mad Max 2, 1981) | look | Mad Max 2's marauders | eye: a mohawked, leather-clad motorcycle gang of post-holocaust vandals who loot the last settlers | brutes who chase by machine are open; the mohawked leather biker marauder is the film's | [read R25] | xenos-81 |
| a film (Mad Max, 1979) | name | Mad Max | `mad max` | nothing | [read R25] | xenos-78 |
| a film (Mad Max: Fury Road, 2015) | name | Mad Max: Fury Road | `fury road` | nothing | [read R26] | xenos-82 |
| a film (Mad Max: Fury Road, 2015) | character | Fury Road: Immortan Joe, the War Boys, the Doof Warrior, the War Rig | `immortan joe`, `war boys`, `war boy`, `doof warrior`, `war rig` | nothing | [read R26] | xenos-83 |
| a film (Mad Max: Fury Road, 2015) | look | Fury Road's vehicles | eye: fully working hot rods and war rigs built from fused wrecks to show their drivers recycling the remains of civilisation | a chase by machines is open; Colin Gibson's fused-wreck war rigs and hot rods are the film's | [read R26] | xenos-84 |
| a film (Prayer of the Rollerboys, 1991) | name | Prayer of the Rollerboys and its Heaven Mist | `prayer of the rollerboys`, `rollerboys`, `heaven mist` | nothing | [read: skate R44] the film, its gang and its drug | skate-33 |
| a film (Predator, 1987) | creature | The Predators (Yautja) | `yautja` | nothing | [read R49] | xenos-88 |
| a film (Predator, 1987) | look | The Predator as Stan Winston designed it | eye: a hunter from another world who takes skulls as trophies and hangs skinned prey | a hunter that collects trophies of its prey is open; Winston's Predator and its skull trophies are the film's | [read R49] | xenos-89 |
| a film (Rollerball, 1975) | name | Rollerball and its star Jonathan E. | `rollerball`, `jonathan e` | nothing | [read: skate R36] the film and its hero | skate-24 |
| a film (Rollerball, 1975) | mechanic | Rollerball's corporate sport whose rules are changed to kill its star | a copy check | nothing | [read: skate R36] its plot | skate-25 |
| a film (Saving Private Ryan, 1998) | name | Saving Private Ryan | `saving private ryan` | nothing | [read: style R13] the film's title; a source of the finish's grade | style-9 |
| a film (Saving Private Ryan, 1998) | look | Saving Private Ryan's landing as Kaminski shot it | eye: a beach landing in a desaturated, blue-cast image with deep blacks, streaked shutter and a low camera among smoke | desaturation and silver retention are lab techniques anyone may use; the landing's staging is not | [read: style R13; read: style R14] ENR, deeper blacks, blue hue, shutter, low camera | style-10 |
| a film (Solarbabies, 1986) | name | Solarbabies and its Eco Protectorate | `solarbabies`, `eco protectorate` | nothing | [read: skate R45] the film and its regime | skate-34 |
| a film (Stargate, 1994) | name | Stargate | `stargate` | nothing | [read R34] | xenos-85 |
| a film (Stargate, 1994) | look | Stargate's alien posing as an Egyptian god | eye: Ra's funerary-mask headdress, his guards' Anubis- and Horus-headed armour, a temple at the base of a pyramid | Egypt's gods, masks and pyramids are history's; the retracting Anubis-headed armour on alien guards is the film's | [read R34] | xenos-86 |
| a film (Starship Troopers, 1997) | phrase | Starship Troopers (1997): its propaganda newsreels and their lines | `would you like to know more`, `i'm doing my part` | a state that speaks through propaganda is the kind's; these lines and the newsreel format between scenes are the film's | the film's slogans "have become part of the cultural lexicon" [read R9] | grimdark-84 |
| a film (The Terminator, 1984) | name | The Terminator | `the terminator` | nothing | [read R27] | xenos-63 |
| a film (The Terminator, 1984) | character | Skynet, Cyberdyne Systems, the T-800, Sarah Connor, Kyle Reese | `skynet`, `cyberdyne`, `t-800`, `sarah connor`, `kyle reese` | nothing | [read R27, R28] | xenos-64 |
| a film (The Terminator, 1984) | look | The T-800 endoskeleton | eye: a chrome-plated metal skeleton under human skin, drawn by Cameron and built by Stan Winston's team | metal dead are an older image (the Cybermen asleep in their tomb, 1967); the chrome T-800 skull and frame are the film's | [read R27, R28] | xenos-66 |
| a film (The Terminator, 1984) | phrase | 'I'll be back' | `i'll be back` | nothing | [read R27] | xenos-65 |
| a film (Thrashin', 1986) | name | Thrashin', its Daggers and Ramp Locals | `thrashin`, `ramp locals` | nothing | [read: skate R37] the film and its rival crews | skate-26 |
| a film (Toy Story 2, 1999) | place | Toy Story 2: Al's Toy Barn and Woody's Roundup | `al's toy barn`, `woody's roundup` | nothing | [read R63] | xenos-94 |
| a film (Toy Story 2, 1999) | mechanic | A collector keeps the hero in his flat to sell the whole set to a toy museum, and the hero's friends break him out | a copy check | nothing | [read R63] | xenos-95 |
| a person (Alan Gelfand) | person | Alan Gelfand, whose nickname named the ollie | `alan gelfand` | the ollie, the sport's common word for the popped jump, is free | [read: skate R56] the ollie named for him | skate-55 |
| a person (Arisa Trew) | person | Arisa Trew, the first woman to land a 720 in competition | `arisa trew` | nothing | [read: skate R60] the 720 in 2023 | skate-63 |
| a person (Barney Bubbles) | person | Barney Bubbles, record-sleeve designer | `barney bubbles` | nothing | [read: style R41] no prompt names him | style-49 |
| a person (Brian Bolland) | person | Brian Bolland, a 2000 AD Judge Dredd artist | `brian bolland` | nothing | [read: style R23] no prompt names him | style-21 |
| a person (Brian Schroeder) | person | Pushead (Brian Schroeder), deck and album artist | `pushead`, `brian schroeder` | skeletons and corpses on a deck are a trope; not his drawings | [read: style R46] Zorlac decks from about 1981 | style-61 |
| a person (Bryan Talbot) | person | Bryan Talbot, an artist of Nemesis the Warlock | `bryan talbot` | nothing | [read: style R18] no prompt names him | style-28 |
| a person (Carlos Ezquerra) | person | Carlos Ezquerra, designer of Judge Dredd | `carlos ezquerra`, `ezquerra` | nothing | [read: style R20] no prompt names him | style-23 |
| a person (Chris Weddle) | person | Chris Weddle, the deaf skater whose grab was called the mute | `chris weddle`, `mute air` | a backside grab named by where the hand goes; no name that mocks | [read: skate R2] the grab's naming and its 2020 renaming | skate-51 |
| a person (Christian Hosoi) | person | Christian Hosoi and the Christ Air | `christian hosoi`, `christ air` | nothing | [read: skate R2] his trick | skate-49 |
| a person (Danny Way) | person | Danny Way, first to land an Indy 720 | `danny way` | nothing | [read: skate R2; read: skate R57] his 720 and his near 900 | skate-64 |
| a person (Darrell Miller) | person | Darrell Miller and the Miller flip | `miller flip` | nothing | [read: skate R53] his lip trick | skate-57 |
| a person (Dave Gibbons) | person | Dave Gibbons, a 2000 AD artist | `dave gibbons` | nothing | [read: style R17] no prompt names him | style-27 |
| a person (Duane Peters) | person | Duane Peters, the Master of Disaster | `duane peters`, `master of disaster` | nothing | [read: skate R53; read: skate R2] the disaster and the Indy | skate-59 |
| a person (Gee Vaucher) | person | Gee Vaucher, Crass's visual artist | `gee vaucher` | nothing | [read: style R34] no prompt names her | style-47 |
| a person (Gui Khury) | person | Gui Khury, first to land a 1080 on a vert ramp | `gui khury` | nothing | [read: skate R58] the 1080 in 2020 | skate-62 |
| a person (Iain McCaig) | person | Iain McCaig, a Fighting Fantasy illustrator | `iain mccaig` | nothing | [read: style R24] no prompt names him | style-42 |
| a person (Ian Gibson) | person | Ian Gibson, a 2000 AD artist | `ian gibson` | nothing | [read: style R17] no prompt names him | style-25 |
| a person (Ian Miller) | person | Ian Miller, an illustrator for Games Workshop and Fighting Fantasy | `ian miller` | nothing | [read: style R25] etched gothic line and wash; no prompt names him (LN272) | style-33 |
| a person (Jamie Reid) | person | Jamie Reid, designer of the Sex Pistols' sleeves | `jamie reid` | nothing | [read: style R29] no prompt names him | style-43 |
| a person (Jay Adams) | person | Jay Adams of the Z-Boys | `jay adams` | nothing | [read: skate R41] a Z-Boy | skate-68 |
| a person (Jeff Grosso) | person | Jeff Grosso and the Grossman air | `jeff grosso`, `grossman air` | nothing | [read: skate R2] his grab | skate-52 |
| a person (Jesus Redondo) | person | Jesus Redondo, an artist of Nemesis the Warlock | `jesus redondo` | nothing | [read: style R18] no prompt names him | style-31 |
| a person (Jim Phillips) | person | Jim Phillips, Santa Cruz's graphic artist | `jim phillips` | nothing | [read: style R45] no prompt names him | style-58 |
| a person (John Blanche) | person | John Blanche, Games Workshop's art director | `john blanche` | nothing | [read: style R26] Games Workshop's 1980s artist and art director; no prompt names him (LN272) | style-32 |
| a person (John Hicklenton) | person | John Hicklenton, an artist of Nemesis the Warlock | `john hicklenton`, `hicklenton` | nothing | [read: style R18] no prompt names him | style-30 |
| a person (John Wagner) | person | John Wagner, co-creator of Judge Dredd | `john wagner` | nothing | [read: style R21] | style-20 |
| a person (Jordan Cronenweth) | person | Jordan Cronenweth, cinematographer of Blade Runner | `jordan cronenweth` | nothing | [read: style R10] no prompt names him | style-7 |
| a person (Kevin O'Neill) | person | Kevin O'Neill, artist of Nemesis the Warlock | `kevin o'neill` | nothing | [read: style R19] no prompt names him | style-22 |
| a person (Lance Mountain) | person | Lance Mountain, and the fakie mute 360 he and Neil Blender named with a slur | `lance mountain`, `gay twist` | a fakie 360 with a mute grab, described by its parts | [read: skate R2] he suggested Hawk's 720; the trick's name and its reason | skate-45 |
| a person (Larry Bertlemann) | person | Larry Bertlemann and the Bertslide | `bertslide`, `bert slide` | nothing | [read: skate R54] named for the surfer | skate-58 |
| a person (Leo Hartas) | person | Leo Hartas, a Fighting Fantasy illustrator | `leo hartas` | nothing | [read: style R24] no prompt names him | style-40 |
| a person (Les Edwards) | person | Les Edwards, a Fighting Fantasy illustrator | `les edwards` | nothing | [read: style R24] no prompt names him | style-37 |
| a person (Linder Sterling) | person | Linder Sterling, punk photomontage artist | `linder sterling` | nothing | [read: style R36] no prompt names her | style-48 |
| a person (Madonna) | person | The Madonna, Hawk's trick named for the singer | eye: a trick or card called the Madonna, after Hawk's one-footed lien to tail | a one-footed grab to the tail, described by its parts | [read: skate R2] named because Hawk and his friends were her fans | skate-53 |
| a person (Martin McKenna) | person | Martin McKenna, a Fighting Fantasy illustrator | `martin mckenna` | nothing | [read: style R24] no prompt names him | style-41 |
| a person (Massimo Belardinelli) | person | Massimo Belardinelli, a 2000 AD artist | `massimo belardinelli`, `belardinelli` | nothing | [read: style R17] no prompt names him | style-29 |
| a person (Mike McGill) | person | Mike McGill and his McTwist and McEgg | `mike mcgill`, `mctwist`, `mcegg` | an inverted 540, described by its spin | [read: skate R2; read: skate R53] his 540s | skate-47 |
| a person (Mike McMahon) | person | Mike McMahon, a 2000 AD artist | `mike mcmahon` | nothing | [read: style R17] no prompt names him | style-24 |
| a person (Mike Smith) | person | Mike Smith and the Smith grind | `smith grind` | a back-truck grind with the nose dipped | [read: skate R56; read: skate R53] the frontside Smith by Mike Smith | skate-50 |
| a person (Mitchie Brusco) | person | Mitchie Brusco, first to land a 1260 | `mitchie brusco` | nothing | [read: skate R2] the 1260 in 2019 | skate-61 |
| a person (Neil Blender) | person | Neil Blender and his Lien Air | `neil blender`, `lien air` | a frontside air with a nose grab, described by its parts | [read: skate R2; read: skate R53] "Lien" is Neil spelled backwards | skate-46 |
| a person (Neville Brody) | person | Neville Brody, art director of The Face | `neville brody` | nothing | [read: style R40] no prompt names him | style-50 |
| a person (Pat Mills) | person | Pat Mills, 2000 AD's founding editor and writer | `pat mills` | nothing | [read: style R17] | style-19 |
| a person (Rodney Mullen) | person | Rodney Mullen, who made the flat-ground ollie, the kickflip, the heelflip and the impossible | `rodney mullen` | the kickflip, heelflip and impossible are the sport's common names and free | [read: skate R55; read: skate R56] his flips | skate-56 |
| a person (Russ Nicholson) | person | Russ Nicholson, a Fighting Fantasy illustrator | `russ nicholson` | nothing | [read: style R24] no prompt names him | style-39 |
| a person (Sean Penn) | person | The Sean Penn, a trick named for the actor | `sean penn` | nothing | [read: skate R2] named as the opposite of the Madonna | skate-54 |
| a person (Shaun White) | person | Shaun White, skateboarder and snowboarder | `shaun white` | nothing | [read: skate R59] his missed 1080s | skate-65 |
| a person (Simon Bisley) | person | Simon Bisley, a 2000 AD painter | `simon bisley` | nothing | [read: style R22] no prompt names him | style-26 |
| a person (Stacy Peralta) | person | Stacy Peralta of the Z-Boys | `stacy peralta` | nothing | [read: skate R40; read: skate R41] the documentary's director, a Z-Boy | skate-67 |
| a person (Steve Caballero) | person | Steve Caballero and the Caballerial | `steve caballero`, `caballerial`, `half cab` | a fakie 360 or 180 ollie, described by its spin | [read: skate R56; read: skate R2] the trick named for him | skate-48 |
| a person (Syama Pedersen) | person | Syama Pedersen, maker of Astartes | `syama pedersen` | nothing | [read: style R1; read: style R3] the film's maker; no prompt names him | style-3 |
| a person (Terry Oakes) | person | Terry Oakes, a Fighting Fantasy illustrator | `terry oakes` | nothing | [read: style R24] no prompt names him | style-38 |
| a person (Tim Leighton-Boyce) | person | Tim Leighton-Boyce, editor and photographer of R.A.D. | `tim leighton-boyce` | nothing | [read: style R42; read: style R44] | style-54 |
| a person (Tom Schaar) | person | Tom Schaar, first to land a 1080 | `tom schaar` | nothing | [read: skate R58; read: skate R59] the 1080 in 2012 | skate-60 |
| a person (Tony Alva) | person | Tony Alva of the Z-Boys | `tony alva` | nothing | [read: skate R41; read: skate R2] the film's three leads; Alva made the frontside air popular | skate-66 |
| a person (Tony Hawk) | person | Tony Hawk, the skater who first landed the 720 and the 900 | `tony hawk` | a skater of the game's own; the 720 and the 900 are spins anyone may land | [read: skate R2; read: skate R3] his first landings | skate-44 |
| a person (Vernon Courtlandt Johnson) | person | Vernon Courtlandt Johnson (VCJ), Powell Peralta's artist | `vernon courtlandt johnson`, `vernon courtland johnson`, `vcj` | nothing | [read: style R47] no prompt names him | style-60 |
| a song (The Devil Went Down to Georgia, Charlie Daniels Band) | name | The Devil Went Down to Georgia | `devil went down to georgia` | nothing | the song's title [read R63] | chaos-20 |
| a song (The Devil Went Down to Georgia, Charlie Daniels Band) | mechanic | A fiddle contest with the Devil: a golden fiddle against a young man's soul; the Devil, beaten, lays the fiddle at his feet | a copy check | a contest the dark gods judge that is the game's own, not a fiddle duel | the song's story [read R63] | chaos-21 |
| a television series (Doctor Who) | creature | The Cybermen, and The Tomb of the Cybermen (1967) | `cybermen`, `cyberman` | metal men asleep in a tomb, by a design of the game's own | [read R33] | xenos-87 |
| a television series (Mobile Suit Gundam) | name | Mobile Suit Gundam | `gundam` | nothing | [read R42] | xenos-75 |
| a television series (Mobile Suit Gundam) | character | Gundam's RX-78, Zaku, Char Aznable, Amuro Ray | `rx-78`, `zaku`, `char aznable`, `amuro ray` | nothing | [read R42] | xenos-76 |
| a television series (Mobile Suit Gundam) | look | The RX-78-2 Gundam as Kunio Okawara designed it | eye: the RX-78-2 mobile suit's shapes as Okawara drew them | a piloted giant robot is a genre's, older than Gundam (1948 onward); Okawara's suit is Gundam's | [read R42, R43] | xenos-77 |
| a television series (Monty Python's Flying Circus) | phrase | "Nobody expects the Spanish Inquisition!" | `nobody expects the spanish inquisition` | inquisitors as a joke are fair; this line is Monty Python's | the sketch's inept inquisitors [read R6] | grimdark-97 |
| a television series (Star Trek) | character | The United Federation of Planets | `united federation of planets` | nothing | [read R44] | xenos-91 |
| a television series (Star Trek: The Next Generation) | character | The Borg Collective and its 'Resistance is futile' | `borg collective`, `resistance is futile` | nothing | [read R50] | xenos-90 |
| a video game (720°) | name | 720°, Atari Games' skateboarding arcade game of 1986 | eye: a skating game titled by a spin's degrees, with the number and a degree sign | the 720 is the owner's own number (LN264) and free; a title set like the arcade game's is not | [read: skate R1] the title; the number is a line of belongs/own.txt, so no match string holds it | skate-20 |
| a video game (720°) | mechanic | 720°'s clock and killer bees: when the timer runs out a swarm chases the skater under SKATE OR DIE!, and points buy tickets into parks | a copy check | nothing | [read: skate R1] its gameplay | skate-21 |
| a video game (APE OUT) | name | APE OUT | `ape out` | the game's own title | Its store page names it [read: docs/yard/only-skating/research/look.md R17]. | look-15 |
| a video game (APE OUT) | look | APE OUT's top-down cut-paper splatter | eye: seen from above, flat cut-paper shapes on muted teal, grey and dark grounds, huge red and orange splashes, a purple ape | a flat graphic view from above is a kind; its splatter, its ape and its rooms are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R17, words mine]. | look-16 |
| a video game (Balatro) | name | Balatro, the poker-hand roguelike's title | `balatro` | named in research only | Its store page's title [read: genre R34]. | genre-5 |
| a video game (Balatro) | name | Jimbo and the Planet cards, Balatro's joker mascot and its hand-levelling cards | `jimbo`, `planet card`, `planet cards` | the game's own items, named for what they do | [read: genre R4, R5]; Jimbo as the mascot [read: docs/yard/delve/research/deckbuilders.md, Belongs to one game] | genre-7 |
| a video game (Balatro) | look | Balatro's pixel playing cards on swirling felt | eye: pixel-art playing cards and jokers on a felt that swirls in a different colour each screen, a score panel of chips times mult at the left, under a screen filter | playing cards and a running score are anyone's; its swirling felt, its jokers and its chips-times-mult panel are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R47, words mine]. | look-25 |
| a video game (Balatro) | mechanic | Stickers at high stakes: Eternal (cannot be sold), Perishable (debuffed after five rounds), Rental ($3 a round, into debt) | a copy check | a rent or a decay that is the game's own | the stickers [read R23] | chaos-35 |
| a video game (Balatro) | mechanic | Ectoplasm: a negative edition for one more hand size lost each time it is used in the run (1, then 2, then 3) | a copy check | a price that grows with each use, drawn the game's own way | the spectral card [read R24] | chaos-36 |
| a video game (Balatro) | mechanic | Balatro's scoring: a hand of up to five cards scored as chips times mult against a blind's target, with no foe acting, raised by jokers held in five slots outside the deck | a copy check | a count multiplied at the cash-in is common to score games (the founder's combo is base times multiplier); a poker hand scored against a target, with a joker row outside the deck, is Balatro's | [read: genre R4, R5] | genre-6 |
| a video game (Bomb Rush Cyberfunk) | name | Bomb Rush Cyberfunk, the Bomb Rush Crew, its cyberheads, boostpacks and Project Algo | `bomb rush cyberfunk`, `bomb rush crew`, `cyberhead`, `boostpack`, `project algo` | crews and gear of the game's own | [read: skate R27; read: skate R28] the game's names | skate-12 |
| a video game (Bomb Rush Cyberfunk) | look | Bomb Rush Cyberfunk's cel-shaded graffiti crews and speed lines | eye: cel-shaded skaters and BMX riders in a saturated cyan, yellow and green city, white and yellow speed lines, a trick-combo count at the bottom | crews of riders and graffiti are anyone's; its characters, its city and its combo display are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R43, words mine]. | look-22 |
| a video game (Bomb Rush Cyberfunk) | mechanic | Bomb Rush Cyberfunk's REP from graffiti, police that scale up as the crew vandalizes, and boost from long combos | a copy check | nothing | [read: skate R27; read: skate R28] the store's facts; copy check in skate.md section 8 | skate-13 |
| a video game (Clutchtime™: Basketball Deckbuilder) | name | Clutchtime, the basketball deckbuilder's title | `clutchtime` | named in research only | [read: genre R30] | genre-31 |
| a video game (Cobalt Core) | name | Cobalt Core, the ship deckbuilder's title | `cobalt core` | named in research only | Its store page's title [read: genre R34]. | genre-13 |
| a video game (Cobalt Core) | look | Cobalt Core's ships in a lane and its animal crew | eye: two pixel-art ships facing each other across one lane on a saturated red, blue or violet starfield, animal crew portraits at the left, cards along the bottom | the kind's hand; its ships, its lane and its crew are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R50, words mine]. | look-28 |
| a video game (Cobalt Core) | mechanic | Cobalt Core's movement: a ship slides left and right in a row to align its parts, Evade spent to move, Heat that costs hull | a copy check | movement in a fight is common; a ship aligning parts along one row, with banked Evade, is Cobalt Core's | [read: genre R15; read: docs/yard/delve/research/deckbuilders.md R21, R22] | genre-14 |
| a video game (Darkest Dungeon®) | name | Darkest Dungeon | `darkest dungeon` | nothing | the game's title [read R17, R27] | chaos-17 |
| a video game (Darkest Dungeon®) | name | the Crimson Curse | `crimson curse` | nothing | the curse of the game's expansion [read R28] | chaos-19 |
| a video game (Darkest Dungeon®) | mechanic | Stress to 100 tests a hero's resolve: an affliction, or a virtue on a base 25% chance; 200 is a heart attack; lower torchlight gives more loot and more stress | a copy check | a mounting cost with a rare good outcome that is the game's own | the stress bar, virtue and the light meter [read R17, R18, R19, R20] | chaos-18 |
| a video game (Darkest Dungeon®) | mechanic | 'Into the Pot!': a boss puts a hero in her cauldron, which hurts the hero at every move until the party tips the pot over | a copy check | nothing | [read R69, R70] | xenos-98 |
| a video game (Dead Cells) | name | Dead Cells | `dead cells` | nothing | the game's title [read R10, R27] | chaos-10 |
| a video game (Dead Cells) | phrase | The cursed chest's lines as the player nears it ("I'm a naughty chest. I deserve to be punished.", "Hit me real HARD!") | `i'm a naughty chest` | a tempter's voice of the game's own | the chest's lines [read R11] | chaos-12 |
| a video game (Dead Cells) | mechanic | The curse of a cursed chest: the gods are angered and any hit kills until ten foes are killed; stacks of curse add up as points | a copy check | a cost lifted by a feat that is the game's own; one-hit death until a kill count is Dead Cells' | the curse and the cursed chest [read R10, R11] | chaos-11 |
| a video game (Dead Space) | character | Dead Space: Unitology, the Necromorphs, the Ishimura, Isaac Clarke | `unitology`, `necromorph`, `necromorphs`, `ishimura`, `isaac clarke`, `earthgov` | a church that worships a relic is the kind's; these names are Dead Space's. The title carries no match string: "dead space" is a plain phrase | the game's factions, ship and hero [read R26]; the store's heading [read R92] | grimdark-91 |
| a video game (Dead Space) | look | Dead Space's engineer in a segmented rig whose spine of lights is his health bar | eye: a man in ribbed, segmented work armour with a glowing blue strip of lights down his back and a visor of blue slits, in a ship's corridors of teal fog and sodium light | a hero's health drawn on the body is a kind anyone may use; the spine of lights, the slit visor and the segmented rig are Dead Space's | Seen on four of its first six store screenshots [read: docs/yard/only-skating/research/look.md R4, words mine]. | look-1 |
| a video game (Deep Rock Galactic) | mechanic | Space dwarves who mine a hostile cave planet for an interstellar mining company | a copy check | nothing | [read R47] | xenos-101 |
| a video game (Diablo) | name | Diablo | `diablo` | nothing | the series' title [read R21, R22] | chaos-13 |
| a video game (Diablo) | phrase | The cursed shrines' messages: "Intensity comes at the cost of wisdom", "Energy comes at the cost of wisdom", "Salvation comes at the cost of wisdom" | `intensity comes at the cost of wisdom`, `energy comes at the cost of wisdom`, `salvation comes at the cost of wisdom` | the game's own words for a price | the shrines' messages [read R21] | chaos-15 |
| a video game (Diablo) | mechanic | Shrines of the first Diablo: one use each, a message, and an effect that some cursed shrines make a permanent loss for a small gain | a copy check | a one-use offer whose price is the game's own | the shrine table [read R21] | chaos-14 |
| a video game (Diablo) | mechanic | Diablo III's cursed chests: the chest starts a timed fight, and killing the pack or boss in time turns it into a radiant chest; failing makes it vanish | a copy check | a timed feat for a prize that is the game's own | the cursed chest events [read R22] | chaos-16 |
| a video game (Dicey Dungeons) | name | Dicey Dungeons, the dice-into-equipment roguelike's title | `dicey dungeons` | named in research only | Its store page's title [read: genre R34]. | genre-38 |
| a video game (DOOM Eternal) | character | Doom: the Doom Slayer and the UAC | `doom slayer`, `doomguy`, `doom marine`, `union aerospace corporation` | a lone armoured soldier against Hell's demons is the trope's; these names are Doom's | the protagonist's names and his employer [read R28]; the store's heading [read R92] | grimdark-89 |
| a video game (DOOM Eternal) | look | DOOM Eternal's green-armoured slayer and its fire-lit hell | eye: a hulking figure in olive-green power armour with a gold-visored helmet, a shotgun and a wrist blade, among red-lit demons, flame and ruined gothic machinery | a lone armoured fighter against demons is a kind; the olive armour, the visor and the demons' designs are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R7, words mine]. | look-5 |
| a video game (Fallout: A Post Nuclear Role Playing Game) | character | Fallout's Brotherhood of Steel | `brotherhood of steel` | an order of knights in power armour hoarding old machines is the trope's; the name is Fallout's | the faction [read R30]; the store's heading [read R92] | grimdark-90 |
| a video game (Fights in Tight Spaces) | name | Fights in Tight Spaces, the grid-tactics deckbuilder's title | `fights in tight spaces` | named in research only | Its store page's title [read: genre R34]. | genre-8 |
| a video game (Fights in Tight Spaces) | look | Fights in Tight Spaces' red-and-black figures in white rooms | eye: faceless figures in black and in red fighting in pale grey and white rooms on a grid, with a combo count and cards along the bottom | a fight on a grid with cards is the kind's; its faceless red and black figures in white rooms are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R51, words mine]. | look-29 |
| a video game (Fights in Tight Spaces) | mechanic | Fights in Tight Spaces' combo and momentum: combo +1 for each attack that lands, lost by moving, capped, cashed by cards that End Combo; momentum points pay for cards | a copy check | a count built by a string of moves and cashed by a finisher is the kind's; combo lost by moving on a grid, with End Combo finishers and momentum as the currency, is this game's | [read: genre R10, R11] | genre-9 |
| a video game (Gears of War) | name | Gears of War | `gears of war` | nothing | [read: style R15] the game's title; a source of the finish's weight | style-11 |
| a video game (Gears of War) | phrase | Gears of War's art theme, Destroyed Beauty | `destroyed beauty` | a ruined, once-beautiful place is a common setting; not this phrase as a theme | [read: style R15] the theme that guided its visuals and music | style-12 |
| a video game (Golfie) | name | Golfie, the roguelike minigolf deckbuilder's title | `golfie` | named in research only | [read: genre R30] | genre-30 |
| a video game (Grab Your Deck) | name | Grab Your Deck, the skateboarding deckbuilder's title (2026) | `grab your deck` | named in research only; the nearest work to only-skating, checked at T2 and T3 | [read: genre R27, R28] | genre-22 |
| a video game (Grab Your Deck) | name | Scuzzy's, the Shuffle Flip and the Supergrab: Grab Your Deck's shop and its coined legendary tricks | `scuzzy s`, `shuffle flip`, `supergrab` | tricks under their skating names, and the game's own places | [read: genre R27, R28] | genre-24 |
| a video game (Grab Your Deck) | look | Grab Your Deck's look: slams printed in a zine, a centrefold for a landed legendary trick, sponsor stickers taped on the board, a punk soundtrack | eye: a skateboard covered in sponsor stickers beside a photocopied zine page of a slam | skate-zine ink and punk are a culture's and free; a zine of the player's slams with a centrefold, and stickers on the board as the score's modifiers, are Grab Your Deck's | [read: genre R27, R28] | genre-40 |
| a video game (Grab Your Deck) | mechanic | Grab Your Deck's trick line: trick primitives fused into named tricks, manual and grind links that add to a whole-number MULT (a slide doubles it), a balance meter of ten pips, a bail that keeps a quarter, four of one type as that type's flush, stickers that change every scoreline | a copy check | a trick as a card and a line at risk are skating's (Skate Summer, the founder's series); this fusion of primitives, link multipliers, ten-pip balance, quarter bail and board stickers are Grab Your Deck's | [read: genre R27, R28] | genre-23 |
| a video game (Hades) | name | Hades | eye | nothing | the game's title; it is a god's name of myth and is not matched, so a later stage reads the rows below for what is Supergiant's [read R6, R27] | chaos-1 |
| a video game (Hades) | look | Chaos as Supergiant draws it: a grey and black body of melted, red-eyed human heads, bat wings for ears, a third eye with eyes in it, a planet held between finger and thumb, speaking with many voices at once | eye: a being made of fused faces and eyes, holding a tiny planet, many voices in unison | a dark power drawn the game's own way; many eyes alone are a trope of cosmic horror | the figure's description on the wiki [read R6] | chaos-3 |
| a video game (Hades) | mechanic | Chaos boons: a primordial behind a gate the hero pays health to enter offers a boon that is a curse for the next three or four encounters and then a blessing for the rest of the run | a copy check | power that costs later, not first; a cost that comes due after the gift is the owner's (LN262) | Hades' Chaos boons and gates [read R6, R7, R8] | chaos-2 |
| a video game (Halo: The Master Chief Collection) | character | Halo: the Master Chief, the UNSC, Cortana, the Spartans | `master chief`, `unsc`, `cortana`, `spartan-ii` | supersoldiers in powered armour are the trope's; these names are Halo's | the franchise's people and powers [read R29]; the store's heading [read R92] | grimdark-88 |
| a video game (Hearthstone) | name | Hearthstone, Blizzard's card game's title | `hearthstone` | named in research only | [read: genre R21, R22]; a dictionary word, kept because in a card game about skating it names the card game [judged] | genre-17 |
| a video game (Hearthstone) | mechanic | Hearthstone's Combo keyword: a bonus if a card was already played this turn | a copy check | a bonus for a card played after another is a common idea; the keyword and its orange highlight are Hearthstone's | [read: genre R21] | genre-18 |
| a video game (HELLDIVERS™ 2) | character | Helldivers 2: Super Earth, managed democracy, the Helldivers, the Terminids | `helldivers`, `helldiver`, `super earth`, `managed democracy`, `terminids`, `democracy space station` | a satirical empire played straight is the kind's; these names and the jokes on democracy are the game's | the game's setting and enemies [read R10]; the store's heading [read R92] | grimdark-87 |
| a video game (HELLDIVERS™ 2) | look | HELLDIVERS 2's caped divers in visored helmets under coloured alien skies | eye: soldiers in armour with short capes and rounded visored helmets, firing into bugs and walkers under violet, blue and gold alien skies | squads of armoured troops under alien skies are a kind; the divers' helmet, cape and their stratagem beams are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R6, words mine]. | look-4 |
| a video game (HITMAN™) | mechanic | Disguises let the intruder into restricted areas, and enforcers see through them | a copy check | nothing | [read R58] | xenos-97 |
| a video game (Inscryption) | name | Inscryption, the lanes-and-sacrifice card game's title | `inscryption` | named in research only | Its store page's title [read: genre R34]. | genre-39 |
| a video game (Inscryption) | look | Inscryption's cabin table by candlelight | eye: cards laid on a wooden table in a black cabin lit by candles, a dealer's eyes in the dark, carved figurines and a cuckoo clock | a card game at a table is anyone's; its cabin, its dealer and its card designs are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R49, words mine]. | look-27 |
| a video game (Jet Set Radio) | name | Jet Set Radio, Jet Grind Radio, Tokyo-to, the Rokkaku Group, its gangs, DJ Professor K and Captain Onishima | `jet set radio`, `jet grind radio`, `tokyo to`, `rokkaku`, `love shockers`, `noise tanks`, `poison jam`, `professor k`, `onishima`, `devil's contract` | a city, gangs and pursuers of the game's own | [read: skate R26] the game's names, its city, its gangs and its pursuers | skate-10 |
| a video game (Jet Set Radio) | look | Jet Set Radio's cel-shaded graffiti skaters | eye: inline skaters drawn in flat cel shading with thick black outlines, spraying graffiti in a bright cartoon city while police chase them | skaters against an authority are a premise; the cel-shaded graffiti gang, its city and its tags are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R40, words mine]. | look-19 |
| a video game (Jet Set Radio) | mechanic | Jet Set Radio's graffiti tagging against a timer while riot police chase, deadlier the more is tagged | a copy check | pursuers who want something of the skater (LN259 to LN261), not to stop vandalism | [read: skate R26] its street levels; copy check in skate.md section 8 | skate-11 |
| a video game (Lorelei and the Laser Eyes) | name | Lorelei and the Laser Eyes | `lorelei and the laser eyes` | the game's own title and places | Its store page names it [read: docs/yard/only-skating/research/look.md R16]. | look-13 |
| a video game (Lorelei and the Laser Eyes) | look | Lorelei and the Laser Eyes' black-and-white manor with one magenta | eye: a grey and black baroque manor and its grounds in monochrome, with one hot magenta laid on doors, a maze and a coat | one spot colour on a grey picture is a kind; its manor, its figures and its magenta maze are its own | Seen on its six store screenshots [read: docs/yard/only-skating/research/look.md R16, words mine]. | look-14 |
| a video game (Luck be a Landlord) | name | Luck be a Landlord, the slot-machine roguelike Balatro's maker learned scoring from | `luck be a landlord` | named in research only | [read: genre R1, R2]; its store page's title [read: genre R34]. | genre-21 |
| a video game (Mark Out! The Wrestling Card Game) | name | Mark Out! The Wrestling Card Game's title | `mark out the wrestling card game` | named in research only | [read: genre R30] | genre-34 |
| a video game (Monster Train 2) | look | Monster Train 2's train of stacked floors | eye: a cutaway of a train's three stacked floors with demon and angel units on each, gold-framed cards along the bottom, fire-lit iron | the kind's hand along the bottom; its stacked floors and its units are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R48, words mine]. | look-26 |
| a video game (Monster Train) | name | Monster Train, the floor-defence deckbuilder's title | `monster train` | named in research only | Its store page's title [read: genre R34]; read for growth [read: docs/yard/beast/research/growth.md, section 8]. | genre-35 |
| a video game (Monster Train) | mechanic | Pact Shards: a currency that pays when gained, makes foes stronger for the rest of the run, and at 100 opens a last battle | a copy check | a debt that raises the world's danger, counted the game's own way | the shards and the makers' description [read R25, R26] | chaos-37 |
| a video game (MÖRK BORG Heresy Supreme) | look | MÖRK BORG's acid-yellow and black page design | eye: pages and fight scenes in black and an acid lemon yellow, scratched and hand-cut type set at angles, pink splashes, skulls and side-on figures | black and one loud spot colour is a printing kind (the punk flyers, section 4); its yellow pages, its type and its layouts are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R15, words mine]. | look-12 |
| a video game (Neon White) | name | Neon White, the card-and-parkour shooter's title | `neon white` | named in research only | Its store page's title [read: genre R34]. | genre-10 |
| a video game (Neon White) | name | Soul Cards, Neon White's name for its weapon cards | `soul card`, `soul cards` | a card named for what it does | [read: genre R13] | genre-12 |
| a video game (Neon White) | look | Neon White's heaven of white marble and its card in the hand | eye: a first-person run through white marble towers and violet halls with one coloured card held at the lower right, anime character portraits in its talk scenes | cards that are movement are its mechanic, not a look; its heaven and its characters are its own | Seen on its five store screenshots [read: docs/yard/only-skating/research/look.md R52, words mine]. | look-30 |
| a video game (Neon White) | mechanic | Neon White's cards: each card a gun with limited shots, or, discarded, a movement ability (Godspeed's dash) | a copy check | a card with a second use is common (docs/yard/research/dual-use-systems.md); a weapon card discarded for a movement ability is Neon White's | [read: genre R13, R14] | genre-11 |
| a video game (NUTMEG! A Nostalgic Deckbuilding Football Manager) | name | NUTMEG!, the deckbuilding football manager's title | `nostalgic deckbuilding football manager` | named in research only; its first word is a dictionary word, so it is matched by its subtitle | [read: genre R30] | genre-32 |
| a video game (OlliOlli World) | name | OlliOlli and OlliOlli World, with Radlandia, Gnarvana and Olliwood | `olliolli`, `radlandia`, `gnarvana`, `olliwood` | a world and a goal of the game's own | [read: skate R18; read: skate R21] the series, its world and its quest's goal | skate-3 |
| a video game (OlliOlli World) | character | OlliOlli World's mystical skate gods and its skate wizard | `skate gods`, `skate wizard` | the owner's dark gods, who sell power that costs later and shrug at a 720 (LN264) | [read: skate R21; read: skate R61] the store's skate gods and the interview's skate wizard; copy check in skate.md section 8 | skate-5 |
| a video game (OlliOlli World) | look | OlliOlli World's chunky pastel cartoon world | eye: round, chunky cartoon skaters on side-on runs through a coral, cream and sky-blue land of giant letters, cacti and bananas | a side-on run is the kind's; its rounded characters and its pastel land are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R38, words mine]. | look-18 |
| a video game (OlliOlli World) | mechanic | OlliOlli's press-to-land: a landing timed by a button, a sketchy landing cutting most of the points | a copy check | a chain that is cashed or lost, without a timed landing input | [read: skate R18; read: skate R20] the landing as the series' core | skate-4 |
| a video game (Pac-Man) | mechanic | Power pellets: eating one turns the chasing ghosts blue and edible for a while; each ghost chases in its own way | a copy check | nothing | [read R62] | xenos-100 |
| a video game (Return of the Obra Dinn) | name | Return of the Obra Dinn | `obra dinn` | the game's own title and places | Its store page names it [read: docs/yard/only-skating/research/look.md R13]. | look-8 |
| a video game (Return of the Obra Dinn) | look | Return of the Obra Dinn's one-bit dithered ship | eye: a ship's decks drawn in two tones only, a dark olive and a pale white, with dithered shading and hard outlines, and a frozen scene of figures | a picture in two inks is a printing kind; the one-bit dithered 3D ship is its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R13, words mine]. | look-9 |
| a video game (Risk of Rain 2) | name | Risk of Rain | `risk of rain` | nothing | the series' title [read R12, R27] | chaos-7 |
| a video game (Risk of Rain 2) | name | Lunar Coin, Shaped Glass, Cleansing Pool | `lunar coin`, `lunar coins`, `shaped glass`, `cleansing pool` | nothing | item and place names of the game [read R13, R14, R15] | chaos-9 |
| a video game (Risk of Rain 2) | mechanic | Lunar items: powerful items with considerable drawbacks, bought with a currency that carries over between runs, traded away at a pool for a pearl | a copy check | gifts with a drawback that are the game's own, bought with what the game's own run pays | the lunar tier, its coins and the pool [read R12, R13, R15, R16] | chaos-8 |
| a video game (Rollerdrome) | name | Rollerdrome, the Matterhorn Corporation, Kara Hassan and the House Players | `rollerdrome`, `matterhorn corporation`, `kara hassan`, `house players` | nothing | [read: skate R31] the game's names | skate-16 |
| a video game (Rollerdrome) | look | Rollerdrome's flat-coloured, inked skater with guns | eye: a roller skater in red drawn with fine ink outlines and flat colour, flipping and shooting in concrete arenas and malls under a pale sky | a blood sport on skates is a premise older than it (Rollerball); its inked arenas and its skater are its own | Seen on its six store screenshots [read: docs/yard/only-skating/research/look.md R42, words mine]. | look-21 |
| a video game (Rollerdrome) | mechanic | Rollerdrome's tricks and grinds that reload the guns, and kills that restore health | a copy check | nothing | [read: skate R31; read: skate R32] its dual-purpose design; copy check in skate.md section 8 | skate-17 |
| a video game (Sable) | look | Sable's thin-lined, flat-pastel desert and its masked rider | eye: thin black outlines over flat pastel fills with no shading, a small masked rider on a hovering bike crossing pale green and peach desert, huge ruined forms | line and flat colour are a kind anyone may draw in; the mask, the hoverbike and its world's shapes are Sable's | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R12, words mine]. | look-7 |
| a video game (Scorn) | look | Scorn's architecture of bone and flesh | eye: halls and towers grown from ribbed bone, sinew and wet flesh in green-grey fog, a first-person hand reaching into an organic machine | a place built of bones is an old idea (ossuaries, section 4); its grown flesh-machine halls are Scorn's | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R8, words mine]. | look-6 |
| a video game (Session: Skate Sim) | name | Session: Skate Sim | `session skate sim` | nothing | [read: skate R22; read: skate R23] the title | skate-6 |
| a video game (Session: Skate Sim) | mechanic | Session's dual-stick feet: each stick one foot, no scoring system | a copy check | nothing | [read: skate R23] the store's account of its controls | skate-7 |
| a video game (Shogun Showdown) | name | Shogun Showdown, the tile-queue roguelike's title | `shogun showdown` | named in research only | Its store page's title [read: genre R34]. | genre-15 |
| a video game (Shogun Showdown) | mechanic | Shogun Showdown's attack queue: up to three tiles queued, one a turn, unleashed in order on a one-row track; combo kills | a copy check | moves played in order are the kind's; a queue of three tiles on a one-row track, with cooldowns, is this game's | [read: genre R16, R17] | genre-16 |
| a video game (Skate or Die!) | name | Skate or Die!, EA's 1987 game, and its skaters | `skate or die`, `rodney recloose`, `bionic lester`, `poseur pete`, `aggro eddie` | nothing | [read: skate R35; read: skate R1; read: skate R38] the title, also 720°'s caption (1986) and an alternative title of Gleaming the Cube; its characters | skate-22 |
| a video game (Skate Story) | name | Skate Story and its Emptylands | `skate story`, `emptylands` | nothing | [read: skate R29; read: skate R30] the title and its place | skate-14 |
| a video game (Skate Story) | character | Skate Story's demon of glass skating an underworld | eye: a skater whose body is cracked glass and shards, riding a board over black water and red crystal under a huge red moon | a skater in an underworld is a premise; the glass demon and its red-moon underworld are Skate Story's | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R37, words mine]. | look-17 |
| a video game (Skate Story) | mechanic | Skate Story's deal: the Devil gives a demon of glass a skateboard to skate to the Moon and swallow it, and gear is bought by selling the soul | a copy check | the dark gods' power taken by choice and paid later, skipped by a big enough trick (LN262 to LN264) | [read: skate R29; read: skate R30] the store's premise; copy check in skate.md section 8 | skate-15 |
| a video game (skate.) | name | skate., EA's skateboarding series, its cities San Vanelona and San Vansterdam and its Hall of Meat | `san vanelona`, `san vansterdam`, `hall of meat` | a city and an injury count of the game's own | [read: skate R14; read: skate R15; read: skate R17] the series' cities and its injury tracker | skate-1 |
| a video game (skate.) | mechanic | skate.'s Flick-It: tricks put in as stick gestures, rated for accuracy and speed | a copy check | a trick chosen as a card, not drawn as a gesture | [read: skate R13; read: skate R16] the prototype and its ratings | skate-2 |
| a video game (SkateBIRD) | look | SkateBIRD's birds skating in a house of giant objects | eye: small birds on fingerboards skating ramps built from books, boxes and stationery in a bedroom or office seen at their scale | a small creature skating a human-scale room is a premise; the birds and their rooms are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R41, words mine]. | look-20 |
| a video game (Skater XL) | name | Skater XL | `skater xl` | nothing | [read: skate R24; read: skate R25] the title | skate-8 |
| a video game (Skater XL) | mechanic | Skater XL's Independent Foot Control: each thumbstick the matching foot, no tricks programmed in | a copy check | nothing | [read: skate R25] the store's account of its controls | skate-9 |
| a video game (Slay the Spire 2) | look | Slay the Spire 2's painted characters and fight screen | eye: painted 2D heroes and monsters with thick soft outlines in green forests, magenta halls and blue caves, cards fanned along the bottom | the kind's hand and intents; its characters and its painted places are its own | Seen on its six store screenshots [read: docs/yard/only-skating/research/look.md R46, words mine]. | look-24 |
| a video game (Slay the Spire) | name | Slay the Spire, the reference game's title | `slay the spire` | the reference game, named in research and never in the game | Its store page's title [read: genre R34]. | genre-1 |
| a video game (Slay the Spire) | name | Time Eater and Velvet Choker, a boss and a boss relic that cap the cards played in a turn | `time eater`, `velvet choker` | a foe or a price that limits a long turn, named for what it is in the game | [read: genre R24] | genre-4 |
| a video game (Slay the Spire) | interface | Slay the Spire's fight screen | eye: one painted hero at the left facing monsters at the right on a dungeon backdrop, intent icons over each monster, a hand of cards fanned along the bottom, energy in an orb at the lower left | the shell's own plates and hand; a hand along the bottom and foes' intents are the kind's | Seen on its store screenshots [read: docs/yard/only-skating/research/look.md R45, words mine]. | look-23 |
| a video game (Slay the Spire) | mechanic | Boss relics that give a third energy each turn at a stated cost (no gold, no rests, no smithing, no potions, unseen intents, six cards a turn, wounds, stronger foes, curses from chests, fewer card choices) | a copy check | a gift and its price the game's own; a flat energy for a flat drawback is Slay the Spire's | the boss relic table [read R1, R2] | chaos-33 |
| a video game (Slay the Spire) | mechanic | Curses: unplayable cards added to the deck by events and relics, some impossible to remove, held off by a charm that negates the next two | a copy check | a debt that sits in the deck drawn the game's own way | the curse cards, Omamori and the Golden Idol [read R3, R4, R5] | chaos-34 |
| a video game (Slay the Spire) | mechanic | The Silent's Shivs: 0-cost Attack tokens that feed counters of cards played and Attacks played in a turn (A Thousand Cuts, After Image, Finisher, Kunai, Shuriken, Ornamental Fan) | a copy check | a turn of many plays read by payoffs is the kind's; blade tokens that feed cards-played counters are the Silent's | [read: docs/yard/research/reference-mechanic-share.md, section 6] | genre-2 |
| a video game (Slay the Spire) | mechanic | The Watcher's stances: Calm (2 energy on leaving), Wrath (double damage dealt and taken), Divinity (triple damage at 10 Mantra) | a copy check | a state that raises gain and risk until it is left is a common idea; these three stances and Mantra are the Watcher's | [read: genre R23] | genre-3 |
| a video game (SLUDGE LIFE) | name | SLUDGE LIFE | `sludge life` | the game's own title and places | Its store page names it [read: docs/yard/only-skating/research/look.md R14]. | look-10 |
| a video game (SLUDGE LIFE) | look | SLUDGE LIFE's fish-eyed graffiti town | eye: a low-poly town seen through a fish-eye first-person lens, walls tagged with graffiti, pink, red and teal flat colour, characters with huge cartoon eyes | graffiti and a tagger's town are anyone's; its fish-eye view, its tags and its characters are its own | Seen on its first six store screenshots [read: docs/yard/only-skating/research/look.md R14, words mine]. | look-11 |
| a video game (Squiggle Football) | name | Squiggle Football, the Australian rules deckbuilder's title | `squiggle football` | named in research only | [read: genre R30] | genre-33 |
| a video game (SSX) | name | SSX and SSX Tricky, with Tokyo Megaplex, Merqury City and Uber tricks | `ssx`, `tokyo megaplex`, `merqury city`, `uber trick`, `uber tricks` | nothing | [read: skate R33; read: skate R34] the series' names | skate-18 |
| a video game (SSX) | mechanic | SSX Tricky's boost bar: tricks fill it, a full bar opens Uber tricks, six spell TRICKY for unlimited boost | a copy check | nothing | [read: skate R34] the Uber system | skate-19 |
| a video game (StarCraft) | name | StarCraft | `starcraft` | nothing | [read R39] | xenos-70 |
| a video game (StarCraft) | creature | StarCraft's Zerg and Protoss: the Overmind, zerglings, hydralisks, mutalisks | `zerg`, `zergling`, `zerglings`, `hydralisk`, `hydralisks`, `mutalisk`, `mutalisks`, `protoss`, `overmind` | the devouring swarm by names of the game's own | [read R39] | xenos-71 |
| a video game (The Binding of Isaac: Rebirth) | name | The Binding of Isaac (Rebirth) | `binding of isaac` | the biblical story is public domain, but as a title in a game of bargains the phrase points at this game | the game's title [read R9, R27] | chaos-4 |
| a video game (The Binding of Isaac: Rebirth) | place | the Devil Room and the Angel Room | `devil room`, `devil rooms`, `angel room`, `angel rooms` | the dark gods' place of trade named the game's own way | the rooms' names [read R9] | chaos-6 |
| a video game (The Binding of Isaac: Rebirth) | mechanic | Deals with the Devil: items bought with heart containers in a room that opens after a boss; taking one closes the angel rooms for the rest of the run; a fight without damage raises the chance the room opens | a copy check | a price in the hero's own life that is the game's own, and a closed road that is not Isaac's angel room | the devil room's deals and chance table [read R9] | chaos-5 |
| a video game (The Callisto Protocol™) | name | The Callisto Protocol | `callisto protocol` | the game's own title and places | Its store page sells it as the horrors of Callisto, Jupiter's dead moon [read: docs/yard/only-skating/research/look.md R5]. | look-2 |
| a video game (The Callisto Protocol™) | look | The Callisto Protocol's man in an orange jumpsuit with a lit ring in his neck | eye: a shaven man in an orange jumpsuit with a glowing implant in his neck, in black steel and wet rock lit by one cold lamp, flayed mutants close to the camera | horror on a dead moon and a dark lit by one lamp are anyone's; the jumpsuit, the lit implant in the neck and its mutants' designs are its own | Seen on its store screenshots 1 to 4, 6 and 7 [read: docs/yard/only-skating/research/look.md R5, words mine]. | look-3 |
| a video game (The Legend of Zelda) | mechanic | A foe swallows the hero and spits him out without his shield; kill it fast and the shield comes back | a copy check | nothing | [read R66] | xenos-99 |
| a video game (Thrasher Presents Skate and Destroy) | name | Thrasher Presents Skate and Destroy | `skate and destroy` | nothing | [read: skate R71] the 1999 game sponsored by the magazine | skate-23 |
| a video game (Tony Hawk's American Wasteland) | name | Tony Hawk's American Wasteland | `american wasteland` | the game's own place names | The series' 2005 title, set in Los Angeles [read: founder R14]. | founder-4 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | name | Tony Hawk's Pro Skater 1 + 2, the release read for the founder's screens | `pro skater 1 + 2`, `thps1+2` | the founder, named in research and never in the game | The release and its short form [read: founder R1, R11]. | founder-2 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | name | High Score, Pro Score and Sick Score, a park's three score goals | `sick score`, `pro score` | tiers of a score goal are free; these three names are the series' | The score goals of a park [read: founder R18, R24]. | founder-16 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | name | Create-A-Skater and Create-A-Park, the series' editors' names | `create-a-skater`, `create-a-park` | the game's own names for any editor | The release's editors [read: founder R4, R5, R7]. | founder-19 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | place | Skate Heaven, Chopper Drop, Downhill Jam and School II, the series' own park names | `skate heaven`, `chopper drop`, `downhill jam`, `school ii` | the game's own place names | Parks of the release, two of them secret [read: founder R1, R3, R17]. | founder-12 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | look | The first two games' parks as a set, in their tours' order: Warehouse, School, Mall, Skate Park, Downtown, Downhill Jam, Burnside, Streets and Roswell; Hangar, School II, Marseille, NYC, Venice, Skate Street, Philadelphia, Bullring and a secret park | eye: a tour of real-feeling skate spots, one park a stop, each with lines built for chains | places where skaters ride are free; this set and its order as a tour are the series' | The tours' park lists [read: founder R3, R1]; each place alone is common, so a reader checks the set by eye [judged]. | founder-11 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | look | The bail's tape-rewind effect | eye: a fall played back with a videotape rewinding over it | the game's own way to show a fall | It replaced blood in the release [read: founder R1, R29]. | founder-22 |
| a video game (Tony Hawk's Pro Skater 1 + 2) | sound | Music that gains reverb while the special meter is full and muffles on a bail | eye: the playing song changes as the meter fills and when the skater falls | the game's own sound for a full meter and a fall | The release's music effects [read: founder R9, R15]. | founder-23 |
| a video game (Tony Hawk's Pro Skater 2) | character | Private Carrera, the second game's secret skater | `private carrera` | the game's own characters | A secret skater left out of 1 + 2 [read: founder R1]. | founder-26 |
| a video game (Tony Hawk's Pro Skater) | name | Tony Hawk's Pro Skater, the skating kind's founder (1999), and the numbered titles and remakes under its name (2, 3, 4, HD, 5, 1 + 2, 3 + 4) | `tony hawk's pro skater`, `tony hawks pro skater`, `thps` | the skating kind, named in research and never in the game | The series' titles [read: founder R1, R12, R14]. | founder-1 |
| a video game (Tony Hawk's Pro Skater) | name | The secret tape: a videotape hidden in a hard place in each park, a goal | `secret tape` | a hidden find is free; the videotape as the thing found is the series' | The first game's tapes, after Super Mario 64's stars [read: founder R12, R18]. | founder-15 |
| a video game (Tony Hawk's Pro Skater) | character | Officer Dick, the first game's secret skater, a police officer | `officer dick` | the game's own characters | A secret skater, back in 1 + 2 [read: founder R1]. | founder-13 |
| a video game (Tony Hawk's Pro Skater) | interface | The S-K-A-T-E letters: five floating letters spelling the sport's name, collected in one session as a park's goal | `s-k-a-t-e letters` | a set of things to gather in one go is free; letters spelling the sport's name are the series' | A goal in every park since the first game [read: founder R12, R18, R24]. | founder-14 |
| a video game (Tony Hawk's Pro Skater) | interface | A gap's name in blue in the chain, first called Blue Text Transfer | `blue text transfer` | a bonus for a line through a place is free; the named gap in blue is the series' | The series' gaps [read: founder R28]. | founder-17 |
| a video game (Tony Hawk's Pro Skater) | sound | The camera-shutter sound when a gap is landed | eye: a camera's shutter click on a gap | the game's own sounds | The gap's sound, after skaters' photo spots [read: founder R28]. | founder-18 |
| a video game (Tony Hawk's Pro Skater) | sound | The series' licensed punk and hip-hop soundtrack as its sound | eye: real bands' punk, ska and hip-hop songs playing through every session | the game's own music; no song of the series' soundtrack | Chosen to set the series apart and to be part of its personality [read: founder R14, R37]. | founder-25 |
| a video game (Tony Hawk's Pro Skater) | phrase | The series' out-of-bounds bail lines, such as 'Out of bounds!', 'Stay off my lawn!' and 'Stick to the skate park.' | `stay off my lawn` | the collector's ground said in the game's own words (LN261 reads it as not literal) | The series' bail lines [read: founder R29]; most are common phrases, so a reader checks them by eye, but 'Stay off my lawn!' is matched: LN261's collector makes it the line a later stage is likeliest to echo [judged]. | founder-24 |
| a video game (Tony Hawk's Pro Skater) | mechanic | The special meter: landed tricks fill it, a bail empties it, and while it is full the skater's own named special tricks can be done for far more points | a copy check | a meter a chain fills and a fall empties is the kind's; a full meter opening a skater's own named tricks is the series' | The special meter since the first game [read: founder R11, R12, R25]. | founder-20 |
| a video game (Tony Hawk's Pro Skater) | mechanic | The two-minute session with a goal list kept between sessions, retried at once | a copy check | a short timed try is the kind's; the goal list carried across two-minute tries in one park is the series' | The first game's career [read: founder R12, R36]. | founder-21 |
| a video game (Tony Hawk's Project 8) | name | Tony Hawk's Project 8 | `tony hawk's project 8`, `tony hawks project 8` | the game's own names | The series' 2006 title [read: founder R14]. | founder-5 |
| a video game (Tony Hawk's Proving Ground) | name | Tony Hawk's Proving Ground | `tony hawk's proving ground`, `tony hawks proving ground` | the game's own names | The series' 2007 title [read: founder R14]. | founder-6 |
| a video game (Tony Hawk's Underground) | name | Tony Hawk's Underground and Underground 2, the series' story-mode titles | `tony hawk's underground`, `tony hawks underground` | a skater's rise as a story is the kind's; these titles are the series' | The series' fifth and sixth titles [read: founder R14]. | founder-3 |
| a video game (Tony Hawk: Ride) | name | Tony Hawk: Ride, the series' title played on a board-shaped controller | `tony hawk: ride` | the game's own names | Robomodo's 2009 title with a skateboard peripheral [read: founder R14]. | founder-7 |
| a video game (Tony Hawk: Shred) | name | Tony Hawk: Shred, Ride's sequel | `tony hawk: shred` | the game's own names | Ride's successor, with snowboarding [read: founder R14]. | founder-8 |
| a video game (Total War: WARHAMMER 40,000) | name | Total War: WARHAMMER 40,000 | eye | its title's words are held by the setting's rows above | as the Steam store heads it [read R73] | grimdark-77 |
| a video game (Untitled Goose Game) | mechanic | Villagers tidy up after the intruder moves things, and chase it off when they see it | a copy check | nothing | [read R57] | xenos-96 |
| a video game (Warcraft) | name | Warcraft and World of Warcraft | `warcraft`, `world of warcraft` | nothing | [read R23, R24] | xenos-60 |
| a video game (Warcraft) | character | Warcraft's orcs and their world: Durotan, Orgrim Doomhammer, Gul'dan, Grom and Garrosh Hellscream, Varok Saurfang, Draenor, Azeroth, Orgrimmar, the Burning Legion | `durotan`, `doomhammer`, `gul'dan`, `hellscream`, `saurfang`, `draenor`, `azeroth`, `orgrimmar`, `burning legion` | nothing | [read R23] | xenos-61 |
| a video game (Warcraft) | look | Warcraft's orc as Blizzard draws it | eye: a large muscular humanoid with tusks, a heavy jaw and green, brown or grey skin; the 2016 film's clans told apart by armour of bark, bone and metal, piercings, scars and tattoos | tusks and a heavy jaw are the trope's (D&D's boar tusks, Tolkien's fangs); Blizzard's orc with its clan armour is Blizzard's | [read R23, R22] | xenos-62 |
| a video game (Warhammer 40,000: Battlesector) | name | Warhammer 40,000: Battlesector | `battlesector` | nothing | as the Steam store heads it [read R73] | grimdark-69 |
| a video game (Warhammer 40,000: Boltgun) | name | Warhammer 40,000: Boltgun | eye | its title's words are held by the setting's rows above | as the Steam store heads it [read R73] | grimdark-72 |
| a video game (Warhammer 40,000: Chaos Gate - Daemonhunters) | name | Warhammer 40,000: Chaos Gate - Daemonhunters | `chaos gate` | nothing | as the Steam store heads it [read R73] | grimdark-67 |
| a video game (Warhammer 40,000: Dakka Squadron - Flyboyz Edition (Classic)) | name | Warhammer 40,000: Dakka Squadron - Flyboyz Edition (Classic) | `dakka squadron` | nothing | as the Steam store heads it [read R73] | grimdark-76 |
| a video game (Warhammer 40,000: Darktide) | name | Warhammer 40,000: Darktide | `darktide` | nothing | as the Steam store heads it [read R73] | grimdark-66 |
| a video game (Warhammer 40,000: Dawn of War - Definitive Edition) | name | Warhammer 40,000: Dawn of War, the series (I to IV) | `dawn of war` | nothing | the series as the Steam store lists it [read R73] | grimdark-64 |
| a video game (Warhammer 40,000: Gladius - Relics of War) | name | Warhammer 40,000: Gladius - Relics of War | `gladius relics of war` | nothing | as the Steam store heads it [read R73] | grimdark-68 |
| a video game (Warhammer 40,000: Inquisitor - Martyr) | name | Warhammer 40,000: Inquisitor - Martyr | `inquisitor martyr` | nothing | as the Steam store heads it [read R73] | grimdark-70 |
| a video game (Warhammer 40,000: Mechanicus) | name | Warhammer 40,000: Mechanicus | eye | its title's words are held by the setting's rows above | as the Steam store heads it [read R73] | grimdark-71 |
| a video game (Warhammer 40,000: Rogue Trader) | name | Warhammer 40,000: Rogue Trader | eye | its title's words are held by the setting's rows above | as the Steam store heads it [read R73] | grimdark-73 |
| a video game (Warhammer 40,000: Shootas, Blood & Teef) | name | Warhammer 40,000: Shootas, Blood & Teef | `shootas blood teef` | nothing | as the Steam store heads it [read R73] | grimdark-75 |
| a video game (Warhammer 40,000: Space Marine 2) | name | Warhammer 40,000: Space Marine 2 | `space marine 2` | nothing | an Ultramarines lieutenant's game, 2024 [read R91, R73] | grimdark-65 |
| a video game (Warhammer 40,000: Speed Freeks) | name | Warhammer 40,000: Speed Freeks | `speed freeks` | nothing | as the Steam store heads it [read R73] | grimdark-74 |
| a video game (Warhammer Combat Cards) | name | Warhammer Combat Cards | `warhammer combat cards` | nothing | a card game among the store's results for the setting [read R73] | grimdark-78 |
| a video game (Wildfrost) | name | Wildfrost, the counter deckbuilder's title | `wildfrost` | named in research only | Its store page's title [read: genre R34]. | genre-36 |
| an organisation (Crass) | logo | The Crass logo, designed by Dave King | eye: a circular emblem amalgamating a Christian cross, a swastika, a Union Jack and a two-headed ouroboros | stencilled slogans and black clothing are punk's common methods; the emblem is not | [read: style R33] the band's logo and backdrop | style-46 |
| an organisation (Sex Pistols) | name | The Sex Pistols and their album Never Mind the Bollocks | `sex pistols`, `never mind the bollocks` | nothing | [read: style R30] the band and the album's title | style-44 |
| an organisation (Sex Pistols) | look | Jamie Reid's Sex Pistols sleeves | eye: sleeves in dayglo red and yellow (in the US, pink with green) with letters cut from newspapers and a crude screen-print finish; a defaced portrait of the Queen | cut-out ransom-note letters are Dada's and punk's common device and free; these sleeves' layouts are not | [read: style R29; read: style R30; read: style R31] | style-45 |
| an organisation (Zephyr Competition Team) | name | The Z-Boys, the Zephyr Competition Team of Dogtown | `z boys`, `zephyr competition team`, `dogtown` | a crew of the game's own; skating drained pools is history and free | [read: skate R39] the team and its home's nickname | skate-30 |
| this yard's game (Everybody Back In) | name | Everybody Back In, the third game's title (id beast) and one of its cards | `everybody back in` | only-skating's own title and lines. A reuse is a choice, said in the stage that makes it, never by default. | The third game's title and card [read: docs/yard/only-skating/research/what-binds.md R10]. | house-22 |
| this yard's game (Everybody Back In) | name | Head Count, the third game's card, and the head count its cells pay by | `head count` | only-skating's own names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's card and pay [read: docs/yard/only-skating/research/what-binds.md R10]. | house-27 |
| this yard's game (Everybody Back In) | name | A Hundred Days, the third game's card that shuts a thing in a cell of its own with a hundred days on its door | `a hundred days` | only-skating's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The third game's card [read: docs/yard/only-skating/research/what-binds.md R10]. | house-28 |
| this yard's game (Everybody Back In) | name | Prize money, the third game's word for its run's money | `prize money` | only-skating's own word for loot (LN259). A reuse is a choice, said in the stage that makes it, never by default. | The third game's money [read: docs/yard/only-skating/research/engine-costs.md R12]. | house-30 |
| this yard's game (Everybody Back In) | name | The Crowd Goes Wild and Hype Man, the third game's cards | `the crowd goes wild`, `hype man` | only-skating's own card names for a crowd's cheer. A reuse is a choice, said in the stage that makes it, never by default. | The third game's cards [read: docs/yard/only-skating/research/what-binds.md R10]. | house-43 |
| this yard's game (Everybody Back In) | name | Crowd Pleaser and Stunt Mat, the third game's trophies | `crowd pleaser`, `stunt mat` | only-skating's own relic names for stunts. A reuse is a choice, said in the stage that makes it, never by default. | The third game's trophies [read: docs/yard/only-skating/research/what-binds.md R10]. | house-44 |
| this yard's game (Everybody Back In) | name | Double Dare, the third game's dare card | `double dare` | only-skating's own card names for a trick on a dare. A reuse is a choice, said in the stage that makes it, never by default. | The third game's card [read: docs/yard/only-skating/research/what-binds.md R10]. | house-45 |
| this yard's game (Everybody Back In) | character | The Beast, the third game's hero, a monster who loves cages | eye: a huge shaggy monster hero who keeps a camera on himself | only-skating's own skater. 'Beast' is a common word, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The third game's hero [read: docs/yard/only-skating/research/what-binds.md R10]. | house-23 |
| this yard's game (Everybody Back In) | character | The Porter, the third game's villain, who holds every door open ('After you') | eye: a villain who holds every door open and says 'After you' | only-skating's own villain. 'Porter' is a common job, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The third game's villain [read: docs/yard/last-train/research/what-binds.md R10]. | house-24 |
| this yard's game (Everybody Back In) | character | The Counting Man, the Director and SCP-3125, the third game's bosses | `counting man`, `scp-3125` | only-skating's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The third game's bosses [read: docs/yard/last-train/research/what-binds.md R10]. | house-25 |
| this yard's game (Everybody Back In) | character | Nan, Gus, Ruth and the Thing from the Bottom, the third game's recurring cast | `thing from the bottom` | only-skating's own cast. Nan, Gus and Ruth are common names, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The third game's cast [read: docs/yard/last-train/research/what-binds.md R10]. | house-26 |
| this yard's game (Everybody Back In) | place | The Deep Cells, the Offices and the Yard, the third game's acts | `deep cells` | only-skating's own places. A reuse is a choice, said in the stage that makes it, never by default. | The third game's acts [read: docs/yard/last-train/research/what-binds.md R10]. | house-31 |
| this yard's game (Everybody Back In) | interface | The Beast's video: the run told to his own camera, the screen his video as it is watched, with Hype and a crowd | eye: a game screen framed as a video being watched, its host talking to the camera before a crowd | only-skating's own frame; a skate video, a crowd's cheer or a score of hype meets this one. A reuse is a choice, said in the stage that makes it, never by default. | The third game's frame [read: docs/yard/only-skating/research/what-binds.md R10]. | house-39 |
| this yard's game (Everybody Back In) | mechanic | The cage: Fright to a thing's nerve runs it into the cage; bars cover its push; the turn's end shuts the door on it | a copy check | only-skating's foes are fought or outrun, not caged. A reuse is a choice, said in the stage that makes it, never by default. | The third game's defining module [read: docs/yard/only-skating/research/what-binds.md R10; read: docs/yard/only-skating/research/engine-costs.md R13]. | house-29 |
| this yard's game (Everybody Back In) | mechanic | The dare: a bet named on the card, judged at the next door that shuts; met it pays prize money, missed its forfeit lands next turn or at the next fight's first turn | a copy check | only-skating's dark power is given first and paid later, and a trick landed waives it (LN262 to LN264). A reuse is a choice, said in the stage that makes it, never by default. | The third game's risk module [read: docs/yard/only-skating/research/what-binds.md R10; read: docs/yard/only-skating/research/engine-costs.md R12]. | house-40 |
| this yard's game (Her Mark) | name | Her Mark, the first game's title (id four-dollars) | `her mark` | only-skating's own title. A reuse is a choice, said in the stage that makes it, never by default. | The first game's title [read: docs/yard/only-skating/research/what-binds.md R8]. | house-1 |
| this yard's game (Her Mark) | name | Double Shift, the first game's rare skill card (raises the spend limit by 2 for the turn, exhausts), and an owner's card name of the Last Train | `double shift` | only-skating's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The first game's card [read: docs/yard/last-train/research/what-binds.md R8]; the fourth game's owner named a card so too [read: docs/yard/last-train/research/what-binds.md R2]. | house-7 |
| this yard's game (Her Mark) | name | Crowd Control, the first game's uncommon skill card | `crowd control` | only-skating's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The first game's card [read: docs/yard/only-skating/research/what-binds.md R8]. | house-42 |
| this yard's game (Her Mark) | character | Augie Sloane, the ex-cop detective | `augie sloane` | only-skating's own skater. A reuse is a choice, said in the stage that makes it, never by default. | The first game's hero [read: docs/yard/last-train/research/what-binds.md R8]. | house-2 |
| this yard's game (Her Mark) | character | Dot Pruitt and Ida Pruitt, the girl sold on account and her mother | `dot pruitt`, `ida pruitt` | only-skating's own cast. A reuse is a choice, said in the stage that makes it, never by default. | The first game's hook and recurring cast [read: docs/yard/last-train/research/what-binds.md R8]. | house-3 |
| this yard's game (Her Mark) | character | Alderman Corwin Ashworth, the villain in gray gloves | `corwin ashworth`, `alderman ashworth` | only-skating's own villain, if it has one. A reuse is a choice, said in the stage that makes it, never by default. | The first game's villain behind its three bosses [read: docs/yard/last-train/research/what-binds.md R8]. | house-4 |
| this yard's game (Her Mark) | character | Silas Fenn, the Ragman, and Mayor Ambrose Hale, the first two bosses | `silas fenn`, `ambrose hale`, `mayor hale` | only-skating's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | Act 1's and Act 2's bosses [read: docs/yard/last-train/research/what-binds.md R8]. | house-5 |
| this yard's game (Her Mark) | character | Dead Man, the first game's Act 3 foe | eye: a foe of the game named Dead Man | only-skating's own foes. 'Dead man' is a common phrase, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The first game's Act 3 foe [read: docs/yard/last-train/research/what-binds.md R8]. | house-8 |
| this yard's game (Her Mark) | place | Harrow, the city, 1931 | eye: the place name Harrow given to a city or district of the game | only-skating's own places. 'Harrow' is a common word and a farm tool, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The first game's city [read: docs/yard/only-skating/research/what-binds.md R8]. | house-6 |
| this yard's game (Her Mark) | mechanic | The first game's turn: a card played for energy, or kept in hand and spent at the turn's end for symbols that fill a case's steps | a copy check | only-skating's own turn, a chain of tricks. A reuse is a choice, said in the stage that makes it, never by default. | The first game's turn [read: docs/yard/last-train/research/what-binds.md R6]. | house-9 |
| this yard's game (Her Mark) | mechanic | Drunk, the first game's risk: a drink now, its cost on later turns | a copy check | only-skating's dark power, given first and waived by a trick. A reuse is a choice, said in the stage that makes it, never by default. | The first game's risk module [read: docs/yard/only-skating/research/what-binds.md R6; read: docs/yard/only-skating/research/engine-costs.md R1]. | house-10 |
| this yard's game (Her Mark) | mechanic | The rival meter: a named foe's Advance fills it, a card drains it, and full it does its result once (the runner who gets away to warn the Ragman) | a copy check | only-skating's own pursuit. A reuse is a choice, said in the stage that makes it, never by default. | The first game's rival meter [read: docs/yard/only-skating/research/what-binds.md R8; read: docs/yard/only-skating/research/engine-costs.md R16]. | house-41 |
| this yard's game (Mothlight) | name | Mothlight, the Moth game's title | `mothlight` | only-skating's own title. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's title [read: docs/yard/only-skating/research/what-binds.md R11]. | house-32 |
| this yard's game (Mothlight) | name | The night ferry guided home by three beacons | `night ferry` | only-skating's own run and journey. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hook [read: docs/yard/only-skating/research/what-binds.md R11]. | house-36 |
| this yard's game (Mothlight) | character | Pip, the Moth game's hero | eye: a small moth hero named Pip | only-skating's own skater. 'Pip' is a common word, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hero in its words [read: docs/yard/only-skating/research/what-binds.md R11]. | house-33 |
| this yard's game (Mothlight) | character | The Buoy King, Mother of Bells and the Last Eclipse, the Moth game's bosses | `buoy king`, `mother of bells`, `last eclipse` | only-skating's own bosses. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's bosses [read: docs/yard/only-skating/research/what-binds.md R11]. | house-35 |
| this yard's game (Mothlight) | place | Glass Harbour, the Drowned Choir and Midnight Sound, the Moth game's three coasts | `glass harbour`, `drowned choir` | only-skating's own places. 'Midnight sound' is a common phrase, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's acts [read: docs/yard/only-skating/research/what-binds.md R11]. | house-34 |
| this yard's game (Mothlight) | mechanic | The wick: end the turn with exactly one energy to gain Grit | a copy check | only-skating's own turn. A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's defining module [read: docs/yard/only-skating/research/engine-costs.md R15]. | house-37 |
| this yard's game (Mothlight) | mechanic | The Moth game's chain: 'chain your cards in the right order'; cards and a relic that grow with the cards played this turn, a starter card among them | a copy check | only-skating's chain counts tricks the player orders and lands, not cards played (Q-house-1). A reuse is a choice, said in the stage that makes it, never by default. | The Moth game's hook and cards [read: docs/yard/only-skating/research/what-binds.md R11; read: docs/yard/only-skating/research/engine-costs.md R15]. | house-38 |
| this yard's game (The King Below) | name | The King Below, the second game's title (id delve) | `the king below` | only-skating's own title. A reuse is a choice, said in the stage that makes it, never by default. | The second game's title [read: docs/yard/only-skating/research/what-binds.md R9]. | house-11 |
| this yard's game (The King Below) | name | Drive Home, the second game's starter card | `drive home` | only-skating's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The second game's starter card [read: docs/yard/last-train/research/what-binds.md R9]. | house-16 |
| this yard's game (The King Below) | name | Raise the Fold, the second game's card | `raise the fold` | only-skating's own card names. A reuse is a choice, said in the stage that makes it, never by default. | The second game's card [read: docs/yard/last-train/research/what-binds.md R9]. | house-17 |
| this yard's game (The King Below) | character | Wren, Keld, Tansy and Marl, the second game's hero and recurring cast | eye: a character of the game named Wren, Keld, Tansy or Marl | only-skating's own cast. Each is a common word or name, so the row is read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The second game's cast [read: docs/yard/only-skating/research/what-binds.md R9]. | house-12 |
| this yard's game (The King Below) | character | The King, the ruler under the ground who wants his sky back with nothing built on it ('You're building on my roof') | eye: an old ruler who wants an intruder off ground he counts as his, told as 'my roof' or 'my sky' | only-skating's collector (LN261, LN270), whose ground, want and design are his own. A reuse is a choice, said in the stage that makes it, never by default. | The second game's villain and his lines [read: docs/yard/only-skating/research/what-binds.md R9]. | house-13 |
| this yard's game (The King Below) | character | The Great Tor and the Mason, the second game's first two bosses | `great tor` | only-skating's own bosses. 'The Mason' is a common trade, read by eye. A reuse is a choice, said in the stage that makes it, never by default. | The second game's bosses [read: docs/yard/only-skating/research/what-binds.md R9]. | house-14 |
| this yard's game (The King Below) | place | The Long Meadow and the King's Stair, the second game's first two acts | `long meadow`, `king's stair` | only-skating's own places. A reuse is a choice, said in the stage that makes it, never by default. | The second game's acts [read: docs/yard/last-train/research/what-binds.md R9]. | house-15 |
| this yard's game (The King Below) | mechanic | The course: a row of blocks fired left to right by one Work; built things keep their block and fire at every Work; a card's width is its only cost | a copy check | only-skating's turn fires nothing in a row. A reuse is a choice, said in the stage that makes it, never by default. | The second game's defining module [read: docs/yard/last-train/research/what-binds.md R9; read: docs/yard/only-skating/research/engine-costs.md R1]. | house-18 |
| this yard's game (The King Below) | mechanic | Swing Through: fire the next card on the row twice | a copy check | only-skating's own tricks. A reuse is a choice, said in the stage that makes it, never by default. | The second game's act-again card [read: docs/yard/only-skating/research/engine-costs.md R1]. | house-19 |
| this yard's game (The King Below) | mechanic | The noise: an arrival told now, brought in a turn later | a copy check | only-skating's own pursuers and their arrivals. A reuse is a choice, said in the stage that makes it, never by default. | The second game's risk module [read: docs/yard/only-skating/research/what-binds.md R6]. | house-20 |
| this yard's game (The King Below) | mechanic | The forge: ore dug in a fight raises a card's tier between fights | a copy check | only-skating's own act between fights. A reuse is a choice, said in the stage that makes it, never by default. | The second game's act between fights [read: docs/yard/only-skating/research/engine-costs.md R26]. | house-21 |
| this yard's game (The Last Train Out of Hell) | name | The Last Train Out of Hell, the fourth game's title (id last-train) | `last train out of hell` | only-skating's own title. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's title [read: docs/yard/only-skating/research/what-binds.md R12]. | house-46 |
| this yard's game (The Last Train Out of Hell) | name | The owner's card and boss names for the fourth game: Dead Man's Switch, Runaway Boiler, Coal Shovel, Steam Hammer, Salvage Crew, Dining Car, Coupling Rod, The Hangman Express, The Company Town | `dead man's switch`, `runaway boiler`, `coal shovel`, `steam hammer`, `salvage crew`, `dining car`, `coupling rod`, `hangman express`, `the company town` | only-skating's own names. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's owner's names [read: docs/yard/last-train/research/what-binds.md R2]. | house-50 |
| this yard's game (The Last Train Out of Hell) | character | The Devil Himself, the fourth game's third boss, robbed of his train and riding beside it | `the devil himself` | only-skating's dark gods, who sell power and do not hunt. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's boss [read: docs/yard/last-train/research/what-binds.md R2]. | house-48 |
| this yard's game (The Last Train Out of Hell) | place | Cow Hell, the fourth game's underworld | `cow hell` | only-skating's own places. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's setting [read: docs/yard/only-skating/research/what-binds.md R3]. | house-47 |
| this yard's game (The Last Train Out of Hell) | mechanic | The fourth game's turn: a card played, or installed in a carriage for the fight; installed cards fire by themselves each turn, front to back | a copy check | only-skating's turn: nothing fires by itself. A reuse is a choice, said in the stage that makes it, never by default. | The fourth game's turn [read: docs/yard/last-train/research/what-binds.md R2]. | house-49 |
