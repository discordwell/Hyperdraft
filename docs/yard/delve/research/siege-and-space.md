# Siege and space: fights with a place in them, and fights with a clock

Stage T1 (research) for the second YARD game, working id `delve`, 2026-12-07.
Subject: fights where position matters and threat arrives on a schedule.
Prepare by day and hold by night, lanes, floors, walls, things that stay on
the board. Twenty games are read in section 1. Sections 2 to 4 answer the
three questions of the stage brief. Section 5 says what the findings mean for
the later stages, section 6 lists the forks. This page informs. It does not
pick delve's mechanic.

Tags. **read**: a source says it; the reference number follows (R1 to R97
are outside sources, I1 to I3 are this repository's). **counted**: counted
here, with the method stated. **inferred**: follows from the named claims.
**judged**: my opinion.

## 0. What binds this subject

- The owner wants no timer on the fight screen and no clock rule. Pressure
  comes from who arrives, harder enemies show up around the fifth turn, and a
  fight ends with a last, hard wave that the player can pass by fighting
  [read, I1 5.4]. "No timer" is an instruction with a reason, not an example
  [read, I1 5.5].
- Combat is read by eye: an intent is a symbol and a number, statuses sit
  under the figure, sentences on the fight screen are the exception [read, I1
  5.4]. The fight screen's word budget at rest is 30 words [read, I2 7.4].
- The smallest frame the client must fit is 1024x768 [read, I2 7.4].
- Build bold: no cap kept only for safety, a power spike in every deck,
  scaling from several systems that multiply, enemies that grow by act [read,
  I1 5.10]. Tune on Hard against optimal play; snowballing is the genre, but
  luck must not gate [read, I1 5.11]. Optional objectives always pay; every
  monster has its own picture [read, I1 5.14].
- An Act 1 hallway fight in Slay the Spire lasts a median 3 turns, 4 to 5 in
  later acts, and an ordinary fight is judged by the spread of what it costs
  [read, I1 5.2].

## 1. The games

### 1.0 Summary table

| Game | Kind | Board | Stays between turns | Stays between fights | Threat read by | A turn |
|---|---|---|---|---|---|---|
| Monster Train | train with floors | 3 floors of 5 capacity each, at most 7 units a floor, + the Pyre room | units on floors | Pyre damage | battle preview, enemies climbing, combat preview | 5 cards, 3 ember, then auto-combat |
| Into the Breach | grid, no cards | 8x8 | buildings, terrain, units | grid power | every attack's direction and target, turn order, spawn marks | 3 units, move and act; 5 turns a mission |
| Fights in Tight Spaces | grid with cards | small grid | positions | deck, money | each enemy's next attack | cards for momentum |
| Duelyst II | grid with cards | 9x5 | units | (PvP) | the board | several actions, 90 s |
| Plants vs. Zombies | lane defence, seed cards | 5x9, 5 lanes | plants, mowers | (level) | zombie types before; lanes not shown | real time |
| Kingdom Two Crowns | kingdom, night attack | a line, two sides | walls, towers | walls decay | night, blood moon schedule | real time |
| Thronefall | kingdom, night attack | fixed slots | (respawn free each morning) | (map) | enemy preview before a level | real time |
| The Last Spell | kingdom, turn-based night | grid map with walls | buildings, defences | (map) | directions told by day, "!" on enemies inside | move and action points |
| Cataclismo | walls of blocks, night horde | free build | walls | (map) | the night | real time |
| Dome Keeper | wave-defence miner | dome over a mine | the dug mine, upgrades (inferred) | (run) | a bought timer bar and warning | real time |
| 7 Days to Die | voxel horde nights | open world | the base (inferred) | the base (inferred) | red day, thunder, scream | real time |
| Inscryption | lane fighter | 4 lanes, back row | cards in lanes | deck | the opponent's back lane, played from a written turn plan | draw 1, place, ring bell |
| TES: Legends | lane fighter | 2 lanes of 4 | creatures | (PvP) | lane rule icons | turns |
| Marvel Snap | lane fighter | 3 locations, 4 slots a side each | cards at locations | (PvP) | location powers, last reveal | 6 rounds, 35-40 s |
| Wildfrost | rows with counters | 2 rows of 3 a side | companions | companions as cards (inferred) | a counter on every unit, a bell counting to the next wave | hand of 6, one card a turn |
| Loop Hero | placed tiles | a loop and its sides | every tile | (expedition) | tiles you placed | auto-battle, place cards |
| Isle of Arrows | card-driven TD | growing island | every tile | (run) | the path you built | one tile, then a wave |
| Cobalt Core | rows with movement | 3 one-row tracks | ship positions | ship, deck (inferred) | enemy parts lined up | cards, evade |
| Spirit Island | board-game defence | island lands | invaders on lands | (game) | the next two turns by land | cards |
| Block-world reference | the theme's genre | voxel world | the built world (inferred) | (no fights as such) | darkness, raid horn | real time |

[inferred: each row is filled from sections 1.1 to 1.20, where every claim
carries its tag; a cell marked (inferred) has no line of its own below. A value
in brackets means the game has no such layer.]

### 1.1 Monster Train (the train with floors)

- **Board.** Units are summoned on three floors; the Pyre sits on the fourth.
  Enemies enter on floor 1 at the start of each turn. After the player ends
  the turn, enemies on each floor attack, then the player's units do, and
  surviving enemies climb a floor [read, R1].
- **Room on a floor.** Each floor starts a run with 5 capacity, and each unit
  takes the capacity its card shows [read, R74]. A floor holds at most 7 units
  whatever its capacity [read, R4]. The reason for capacity: room is a cost
  paid per unit, so a big unit competes with several small ones for the same
  floor, and the floor's units fight together [inferred, from R4, R74].
- **How the room grows.** Only artifacts and upgrades change it: +1 on every
  floor (two artifacts, one of them a reward after a major boss), +2 on the
  middle floor (one clan's artifact), +3 on a random floor (an event), and one
  event artifact takes 1 from every floor [read, R75]. Unit upgrades change a
  unit's size by +1, +2, -1 or -3 [read, R76]. Covenant 20 takes 1 from the
  middle floor [read, R5]. So capacity is a reward of the run, as the bench's
  slots are meant to be (LN10) [inferred, from R75].
- **Between turns.** Units stay on their floor until they die, and a floor
  can be stacked past capacity by moving units in [read, R4].
- **A designer's critique.** The floors work as three axes, across, up and
  time: a unit hits a foe only where all three meet, so a common loss is
  enough damage in the wrong place and turn, and one floor up plays nothing
  like one place along [read, R95]. The sums do not: boss health passes
  1,000, stacked multipliers cannot be added in the head, and the preview
  gives the current move's result, not its parts or a foe's path up the
  train [read, R95]. Strong units alone fall short; a win needs a
  multiplying exploit, the "runaway victory", which forces a plan [read,
  R95]. A run takes about half an hour [read, R95].
- **Between fights.** Only Pyre damage carries over. The Pyre starts at 80,
  gains 30 per major boss up to 140, and heals only through some cards,
  artifacts and events [read, R2]. The whole deck is shuffled at the start of
  each battle [read, R1], so units come back as cards each battle [inferred,
  R1].
- **Run shape.** Eight battles; major bosses on the third, sixth and eighth
  [read, R1]. A battle grows longer through the run: 4 waves in a Ring 1 and a
  Ring 2 battle, 6 in a Ring 4 battle, 10 in the final DLC battle [counted:
  rows of the wave table on R7, R8, R9, R10]. A wave enters at the start of
  each turn [read, R1]; in The First Defense the third wave is the empty
  turn and the fourth brings the boss [read, R7]. So a battle lasts at least
  as many turns as it has waves [inferred, from R1, R7].
- **Reading the threat.** A preview before every battle shows the foes,
  boss included. Enemies stand on the floor they will fight on. The turn
  before a minor boss arrives, "A Brief Respite", brings no enemies [read,
  R1]. The game draws combat previews: a unit that will die of Burnout carries
  an icon on its preview [read, R3].
- **A turn.** Draw 5, ember refills to 3 each turn, hand cap 10 [read, R1,
  R6]. Then combat resolves by itself [read, R1].
- **Degenerate line and answer.** Overstacking one floor so that floor-wide
  buffs and triggers multiply is a "key" late-game strategy [read, R4]. The
  answers sit in the boss: every boss is Relentless, so combat on its floor
  goes on until the player's units there are dead; a climbing boss freezes the
  floor below; major bosses fly between floors, use abilities and summon an
  enemy each turn on a lower floor [read, R1, R3]. Haste enemies jump from
  floor 1 to floor 3 [read, R3]. Covenant rank 20 removes 1 capacity from the
  middle floor [read, R5].
- **Growth.** Covenant ranks 1 to 25 add boss and enemy health, more
  enemies, dead cards in the deck and Pyre damage at the start [read, R5].
- **Optional objectives.** Minor-boss battles offer an optional Trial for
  more reward, and a Collector worth a small gold bounty crosses on turn 2
  [read, R1].
- **Computer play.** The game "is deterministic" in its maker's words [read,
  R11], and it already simulates combat ahead to draw its previews [inferred,
  R3]. No published bot that plays it was found: GitHub's repository search
  for "monster train ai" returned five repositories named as advisors, none
  with a description [counted: the search's results, 2026-12-08].
- **The sequel.** Room cards improve one room for the battle, one per room
  [read, R12].

### 1.2 Into the Breach (the grid with telegraphs)

- **Board.** 8x8 squares, three mechs, a fixed number of turns per map [read,
  R18]. A mission lasts 5 turns; the train mission and any mission with tidal
  waves or a cataclysm lasts 4 [read, R16]. That fixed count is a clock rule
  of the kind the owner removed from Four Dollars [inferred, R18, I1 5.4].
- **Run shape.** An island has eight regions: the player fights four
  missions, then the corporate headquarters [read, R16, R77]. After two
  islands the final island opens, and its last mission has two phases [read,
  R78]. So a run is 11 to 21 missions [counted: 2 to 4 islands of 5 missions,
  plus the final].
- **Why it is so lean.** The makers first planned it "more like XCOM", with
  missions "popping up with times and alerts", city-building, research trees
  and unit damage that carried between missions; the turning point was cutting
  about 60% and keeping "just a bunch of missions in a row" (Davis and Ma, PC
  Gamer, 2019-03-23) [read, R79]. Their 2019 talk set constraints early, kept
  numbers small so that the step from 1 to 2 matters, kept randomness to a
  minimum and had enemies forecast their attacks (notes on the talk,
  2019-04-11) [read, R80]. The talk is free to watch (59 minutes); its
  chapter titles were read, not its words [read, R81].
- **Between turns.** Buildings, terrain and units stay. A damaged civilian
  building cuts grid power [read, R15].
- **Between fights.** Grid power carries over between islands; it starts at
  5 and caps at 7 [read, R15]. Mech damage is repaired between maps [read,
  R18].
- **Reading the threat.** The direction of each Vek attack is shown [read,
  R18]. The turn order is on screen: environment, fire and electric damage,
  Vek attacks, NPCs, new spawns, and the order of each Vek's attack [read,
  R17]. Spawn points are marked and a mech can block one [read, R16, R17].
- **A turn.** Three units, each moves and acts: "3 actions" [read, R14]. A
  Reset Turn button undoes a turn [read, R15].
- **Degenerate line and answer.** Players "fish for resists" with the reset
  button, because the building-resist roll is seeded [read, R15]. Blocking
  spawns hard early can make six Vek emerge at once later [read, R17]. The
  designers' levers: spawns adapt, so killing many enemies brings more; spawn
  count is the main balance lever, and one more unit can make a map
  unsolvable; maps avoid closed corners rather than teach the AI about them
  [read, R14].
- **Optional objectives.** Bonus objectives pay reputation, power or reactor
  cores. Three-objective missions add an alpha enemy and more spawns [read,
  R16].
- **Words.** Justin Ma: "we would sacrifice cool ideas for the sake of
  clarity every time"; weapons that were hard to explain were cut; animated
  tooltips beat text, "a thousand times more effective" [read, R13].
- **Computer play.** The enemy AI scores each reachable tile and target
  (buildings and mechs score positive, other Vek negative), then picks among
  the top; easier difficulties pick the second best more often. It plans one
  turn, ignores the player's weapons and never checks that a board is
  solvable [read, R14]. A published solver (2026) rebuilt the rules from the
  game and searches every order of moves and attacks, with a transposition
  table and chance taken at its worst [read, R82]. On boards sampled from 469
  recorded turns it proved its plan optimal within 2 minutes on 76.7% of
  them, median 13 s on 8 threads [read, R82]. Playing whole runs on the
  hardest difficulty with the expansion, it won 22 of 54 runs, measured
  2026-10-20; 83% of 86 losing turns were already the best play over two
  turns [read, R82]. A second, smaller solver also exists [read, R83].

### 1.3 Fights in Tight Spaces (grid fighter with cards)

- **Board.** Small. "Even a classic 8x8 grid ended up too large for the
  sorts of fights that we wanted to choreograph" (James Parker) [read, R19].
- **A turn.** Cards spend action points; most cards build a combo meter for
  the turn; each enemy shows its next attack, and the player can push one into
  another's gunfire [read, R21]. Deck, momentum and health are the three
  resources; positioning is "a constant consideration" [read, R20].
- **Between fights.** A card pick, money, upgrades and removals [read, R21].
- **Why cards.** The deck came late in development: the hero reads the space
  and the foes, and "the random factor comes from the cards you're given",
  the hero's improvisation (James Parker, creative director) [read, R97].
  Pushes and grapples, the cards that control the space, decide more over a
  run than a big kick (Parker) [read, R97].
- **A designer's critique.** Arenas as small as 5x2, cluttered with props;
  intents fixed at the start of the turn; foes face one way and hit only the
  square in front, so "it's rare for any two spots in the arena to have the
  same outcome" [read, R96]. Health stays under 100 and statuses are few, so
  the sums stay in the head; combo damage is linear and upgrades modest, so
  the best move is rarely in doubt and no build multiplies [read, R96]. A run
  is five short campaigns, a couple of hours [read, R96].
- **Degenerate line and answer.** The designers name the risk: "too much
  control in the fight space" makes it too easy, so each new move is checked
  for "knock-on effects" [read, R19].
- **Computer play.** No published bot found: GitHub's repository search for
  "fights in tight spaces bot" returned nothing [counted: the search's
  results, 2026-12-08].

### 1.4 Duelyst II (grid fighter with cards)

- **Board.** 9x5. Units move and fight; several actions a turn inside 90
  seconds; branching "often around 100" and over 100 at times [read, R22].
- **Computer play.** The built-in starter AI follows hand-written rules plus
  per-card "intents" and a proficient human beats it easily [read, R22]. A
  one-ply Monte Carlo search that stops rollouts at the end of the turn,
  scores with a static evaluator and factors actions into type, then source,
  then target, beats it 60 to 65% of the time at about 13 s per action. Seven
  random rollouts per action win 68% at 5 s per action. Copying state by JSON
  serialization was the bottleneck [read, R22].

### 1.5 Plants vs. Zombies (card-driven lane defence)

- **Board.** 5x9, five lanes; zombies walk toward the house [read, R24].
- **Between turns.** Plants stay until eaten [read, R24]. Each lane has one
  lawn mower that kills every zombie in the lane once, and each unused mower
  pays $50 at the end of the level [read, R25].
- **Waves.** Each zombie spends wave points: 1 for a basic zombie, 2 for a
  conehead or pole vaulter, 4 for a buckethead, 7 for a football zombie or a
  Zomboni [read, R27]. In endless survival the point budget grows every two
  flags and the player picks plants again every two flags [read, R26].
- **Reading the threat.** The seed screen shows which zombie types will come
  (the wiki notes the case where it shows none) [inferred, R26]. Which lane a
  zombie enters is not known until it appears [read, R24].
- **Degenerate line and answer.** Endless survival is solved: the wiki shows
  builds at 1,000 and 5,000 flags [read, R26]. The campaign answers single
  defences with zombies made to beat them: the pole vaulter jumps the first
  plant, the digger tunnels and attacks from behind, the bungee zombie steals a
  plant from above [read, R28, R29, R30].
- **Computer play.** Reinforcement learning joined to a scripted heuristic
  wins 57.12% of 40 levels against 47.95% for the heuristic alone; the
  authors report "the difficulty of training a general agent for this type of
  puzzle-like game" [read, R23]. A course report estimates about 14^45 states
  on the full lawn; on a simplified lawn, Monte Carlo tree search wins 39% (3x3)
  and 95% (10x10) against 11% and 2% for random play, and chooses worse when
  its rollouts stop short of the end [read, R24].

### 1.6 Kingdom Two Crowns (kingdom with a night attack)

- **Board.** Walls on dirt mounds mark the border and block waves [read,
  R33]. Waves come from portals and go for the Crown; nightly waves come from
  both sides, a Blood Moon from one [read, R34].
- **Clock.** In the campaign, a Blood Moon falls once a season for the first
  two years, 15 days apart, then twice a season, 7 days apart; a recovery day
  usually follows [read, R32].
- **Between islands.** Walls decay from the outermost in while the monarch
  is away; an iron wall lasts 30 days [read, R35].
- **Degenerate line and answer.** Thronefall's makers name Kingdom's weak
  spot: players sit "idle for the whole night while your little kingdom was
  under attack" [read, R36]. Kingdom answers the sit-still wall with decay and
  with Blood Moons that come twice as often later [read, R32, R35].
- **Computer play.** No published bot found: GitHub's repository search for
  "kingdom two crowns bot" returned nothing [counted: the search's results,
  2026-12-08].

### 1.7 Thronefall (build by day, defend by night)

- **Rhythm.** Build by day, fight actively by night. All buildings respawn
  free every morning; an economic building yields nothing right after it
  respawns [read, R36].
- **Placement.** Only "predefined buildings on predefined built slots". The
  makers give three reasons: levels can hold designed risky spots, building
  counts stay capped without a supply rule, and nobody can wall in an enemy
  spawn [read, R36].
- **An act-sized map.** Nordfels has 13 nights; ogres arrive from night 9,
  catapults first on night 13, the largest wave; five spawn directions, three
  of them flying-only [read, R37]. It has 28 build slots in three rings
  [counted: 7 outer, 8 front, 13 inner, from the slot list on R37].
- **Reading the threat.** An enemy preview before a level lets players
  "plan a whole round in advance"; players photograph it to keep it in view
  during play, and the developer said they would raise it [read, R38].
  Silhouettes and outlines carry the most information; the palette is small
  for legibility [read, R36].
- **Degenerate line and answer.** Not found. Map quests ask for wins under
  harder mutators [read, R37].
- **Computer play.** No published bot found: GitHub's repository search for
  "thronefall ai" returned nothing [counted: the search's results,
  2026-12-08].

### 1.8 The Last Spell (turn-based nights)

- **Rhythm.** Day is production: build, buy, assign workers, position heroes,
  and the player is told the directions the hordes will come from. Dusk is
  deployment. Night is turn-based: the enemy turn, then the heroes' turn; a
  new wave spawns each enemy turn until the night bar fills [read, R39].
- **Holding the line.** An enemy inside the walls is flagged "!" and raises
  the Panic meter; the night's rewards depend on panic [read, R39]. The run
  ends if all heroes die or the Magic Circle falls [read, R39].
- **Act-sized maps.** Gildenberg has 7 nights, Lakeburg 12, Glenwald 10
  [read, R41]. Gildenberg's fronts by night are 1, 1, 2, 1, 2, 2, then 3 on
  the boss night [read, R41]. Glenwald's monsters are one night stronger than
  their night [read, R41].
- **Difficulty.** Apocalypse modifiers add enemy health (+20/35/50%), bigger
  waves (+15/30/45%), tougher bosses and more [read, R40].
- **A turn.** Move points and action and mana points; movement can be undone
  until a skill is cast [read, R39].
- **Degenerate line and answer.** Not found. Panic makes letting enemies in
  cost the reward [inferred, R39].
- **Computer play.** No published bot found: GitHub's repository search for
  "the last spell ai" returned nothing [counted: the search's results,
  2026-12-08].

### 1.9 Cataclismo (walls of blocks)

- Days explore and grow the fortress; at night the monsters "pour forth in
  full force". Walls go up one piece at a time; load-bearing pieces matter,
  and "falling pieces will kill friend and foe alike" [read, R65].
- Walls must be tall to be sturdy, and each level of height needs stairs and
  platforms under them [read, R93]. Once the first night's horde comes, the
  reviewer could only "sit back" and watch it find the one wall left weak
  (PC Gamer, 2025-03-18) [read, R93]. That is Kingdom's idle night again
  [inferred, from R36, R93].
- No degenerate line or answer was found in the sources read [read: R65,
  R93]. No published bot found: GitHub's repository search for "cataclismo
  bot" returned nothing [counted: the search's results, 2026-12-08].

### 1.10 Dome Keeper (the wave-defence miner)

- **Rhythm.** A cycle is the time to mine, then the battle after it [read,
  R42].
- **Reading the threat.** The bar of time left before monsters, the warning
  beep, the dotted way home and the dome's health bar are all bought
  upgrades [read, R43].
- **Threat scales with what you dug.** In Relic Hunt the run weight starts
  at 10, adds 0.6 per iron, 1.2 per water, 2.2 per cobalt and 8 per gadget,
  plus a cycle term c(0.15c + 9 + d) [read, R42]. A gadget weighs as much as
  13 iron [counted: 8 / 0.6]. The Prestige mode's weight is 10c +
  10c x 2^(0.08(c - d - 1)), which turns exponential late [read, R42;
  inferred for the shape].
- **The goal is depth.** The relic sits in the deepest layer behind 12 hard
  tiles and 2 to 5 nodes; bringing it to the dome starts the final wave, and
  the run is won whatever that wave does [read, R44].
- **Degenerate line and answer.** Hoarding before defending is answered by
  the weight rule: what you dig raises the waves [inferred, R42].
- **Computer play.** No published bot found: GitHub's repository search for
  "dome keeper bot" returned nothing [counted: the search's results,
  2026-12-08].

### 1.11 7 Days to Die (voxel horde nights)

- **Clock.** A horde every 7 days by default. The day number turns red at
  08:00, thunder at 18:00, the horde runs 22:00 to 04:00 in timed waves
  [read, R45].
- **The horde.** Horde zombies know where every player is and climb or dig
  to them [read, R45]. Size follows game stage: (level + days alive + biome
  terms) x 1.2; each death takes 2 days off days alive, which is capped at
  the player's level [read, R46].
- **Degenerate line and answer.** Bases built against the pathing: barbed
  wire is "the only impediment that zombies do not attempt to break down"; a
  plank over a spike pit lets the horde pile up below [read, R47]. A staff
  member lowered block damage against low-tier materials; a moderator argued
  "Zombies should not be the thinking threat" [read, R48]. The developer
  answers such bases one exploit at a time in its patch notes: player-made
  doors stopped counting as supports "to prevent AI exploitable building"
  (Alpha 19.3, 2020-12-21), and an "Arrow slit AI exploit ("Zombie
  Forcefield")" was fixed (Alpha 20.1, 2022-02-01) [read, R92]. No statement
  of a general change to the pathing against horde bases was found in the
  latest 400 announcements, 2014-07-23 to 2026-12-02 [counted: R92, searched
  for "pathing", "exploit" and "block damage"].
- **Computer play.** Here the computer player is the enemy, and players beat
  it by shaping its path [inferred, R45, R47].

### 1.12 Inscryption (lane fighter)

- **Board.** Four lanes [read, R52]. The opponent plays into its back lanes;
  front-lane cards attack, leftmost first; a battle ends when the scales tip
  5 points either way [read, R49]. A turn draws one card [read, R49].
- **Reading the threat.** The opponent's back lane shows what steps forward
  next [inferred, R49]. A battle opens with 1 to 3 opponent cards already
  down, usually in the back lanes [read, R49].
- **How the opponent is scripted.** It does not choose its cards. Each
  encounter carries a turn plan: a list of turns, each naming the cards played
  that turn, with empty turns allowed; the game picks the lanes [read, R84].
  A card in the plan can be replaced by a stronger one at or above a set
  difficulty, or at random from a list, and each encounter has a window of
  difficulties it is used in [read, R84]. The reason a script suits this
  game: every encounter can be read, tuned and taught by hand, and the
  difficulty dial swaps cards instead of changing how the opponent thinks
  [inferred, from R84].
- **Space is a cost.** A card with Many Lives cannot be sacrificed away, so
  it blocks later placements [read, R50]. An ant deck wants most of the four
  lanes [read, R52].
- **Difficulty.** Kaycee's Mod adds challenge points, and quitting early
  swaps a starting pelt for a weaker card to stop reset-scumming [read, R51].
- **Computer play.** The game's own opponent is a script, not a search
  [inferred, from R84]. No published bot that plays the player's side was
  searched for or found.

### 1.13 The Elder Scrolls: Legends (lane fighter)

- Two lanes, four cards wide; a creature attacks only in its lane; the right
  lane is usually a Shadow lane, where a creature gains Cover and cannot be
  attacked for a turn [read, R70]. More than twenty lane types exist, each
  one rule with an icon [read, R70].

### 1.14 Marvel Snap (lane fighter with a fixed end)

- Three locations, win two; location powers; both players choose at once;
  six rounds of 35 to 40 s, 3 to 4 minutes a match; "every game has a fixed
  maximum length" [read, R53]. Ben Brode on the aim: "maximizing the depth of
  the complexity we chose to add" [read, R54].
- **Board.** Each side of a location has 4 card slots, so a side has 12 in
  all, and the three locations are revealed on turns 1, 2 and 3 [read, R85].
  The board does not grow; some location rules shrink it for a turn or for
  good ("Cards can't be played here") [read, R85]. The reason a fixed small
  board serves the game: a match has "a fixed maximum length" of 3 to 4
  minutes, so every slot is a decision with a known end [inferred, from R53,
  R85].
- **Computer play.** Outside this subject (PvP) as a degenerate line. Two
  published projects play it: a computer-vision bot that reads the cards on
  screen and plays through an Android emulator to farm missions [read, R86],
  and a simulator in Rust with some reinforcement learning [read, R87]. No
  developer statement on bots in matchmaking was found (section 7).

### 1.15 Wildfrost (rows with counters)

- **Board.** Each side has two rows of three places; counters tick enemies
  first, then each side top to bottom, front to back [read, R88]. A row holds 3
  cards, so a row-wide effect competes for room with the cards that use it
  [read, R89]. The player plays one card a turn from a hand of 6 [read, R88].
  No source read names anything that adds places; only the team limit grows
  (below) [inferred, from R57, R88].
- **Arrivals.** Enemies come in waves, and a bell beside the field counts the
  turns to the next one [read, R88]. A card that fills a free place on the
  enemy side halts their reinforcements [read, R90]. So the board's size also
  caps the arrivals, and filling the enemy's places delays them [inferred,
  from R88, R90].
- **Reading the threat.** Every unit carries a Counter: turns until it acts.
  All counters drop by 1 each turn, enemies first; at 0 the unit acts and the
  counter resets [read, R55].
- **Between turns and fights.** Companions stay on the field after being
  played, can be moved, and can be recalled to clear debuffs and heal 5
  [read, R56]. The team holds 3 companions (4 with a bell); a hand is 6 cards
  (7 with a bell); the redraw bell's counter is 4 [read, R57]. The run ends
  when the leader dies [read, R58]. A run is 9 fights, with bosses at 3, 6, 8
  and 9 [read, R91].
- **Degenerate line and answer.** Snow stops a counter, "hugely valuable for
  stalling" [read, R55]. The answer: not found.

### 1.16 Loop Hero (cards that build the threat)

- **Board.** The hero walks a loop and fights by himself; the player plays
  cards that place tiles on the road, beside it or on open land, and most
  tiles spawn enemies or give stats [read, R61, R62].
- **Clock.** Enemies scale with the loop count: base x L x (1 + s) x
  (1 + (L - 1) g) [read, R61], which grows with the square of L when g > 0
  [inferred]. The boss comes when the completion gauge fills, and placing
  tiles fills it [read, R59, R60].
- **Leaving.** A retreat from the campfire keeps everything; a retreat
  mid-loop loses 40% of resources [read, R59].
- **Degenerate line and answer.** Farming with tiles is answered by the rule
  that every tile brings the boss closer [inferred, R60]; in chapter 4 the
  tile requirement shrinks [read, R60].

### 1.17 Isle of Arrows (card-driven tower defence)

- Each round the player places a drawn tile: towers, roads that lengthen the
  path, flags that grow the island, gardens that pay; towers, paths and
  buildings are guaranteed every X tiles; the player starts the wave [read,
  R63]. The game "gives you all the time you need between waves" [read, R64].
- **Degenerate line.** The death spiral: a move can doom a run well before
  the game-over screen, and the game "comes nowhere close to solving" it
  [read, R64].

### 1.18 Cobalt Core (rows with movement)

- Three parallel one-row tracks: the player's, a middle row, the enemy's;
  where a ship's cannon sits decides what it hits; Evade is the resource that
  moves the ship; some enemies "square up" when the player moves out of line
  [read, R66].
- **Degenerate line.** Infinite loops are easy to build, and "infinite evade
  can also win you almost any fight"; some loops are "quite tedious to
  execute" [read, R67].

### 1.19 Spirit Island (a threat track two turns long)

- Invader cards sit in three slots, Ravage, Build, Explore, each naming a
  land type; each turn they slide "so that next turn they will Ravage where
  they Built this turn and Build where they Explored this turn" [read, R69].
  The rules name the step: "The Invaders indicate where they will act next
  turn" [read, R68].

### 1.20 The block-world reference genre

Read as a reference only (the theme's names stay out; see the last list).

- A day and night cycle of 20 minutes [read, R71]. Surface monsters spawn
  where sky light is 7 or less and block light is 0; on the surface that holds
  for 8 of the 20 minutes, in caves always [read, R72]. So the light a player
  places decides where threats can appear [inferred, R72].
- A village raid comes in waves, each larger; a horn sounds from the wave's
  direction; a bar shows the raid's remaining health [read, R73].

### 1.21 How many players reviewed them

English-language user reviews as each game's Steam store page showed them on
2026-12-08, in its "All Reviews" line; where the page did not mark the count
as English (Spirit Island, Duelyst II), it is the page's count "for this
game", all languages [read, R94]. The games of this file that are also read in
`deckbuilders.md` are counted there. The Block-world reference is not on the
store.

| Game | Reviews | Positive |
|---|---|---|
| 7 Days to Die | 125,478 | 85% |
| Plants vs. Zombies (GOTY edition) | 43,868 | 98% |
| Marvel Snap | 20,393 | 67% |
| Into the Breach | 12,784 | 93% |
| Thronefall | 11,280 | 95% |
| Kingdom Two Crowns | 10,768 | 89% |
| The Last Spell | 6,817 | 92% |
| The Elder Scrolls: Legends | 5,224 | 71% |
| Cataclismo | 2,354 | 88% |
| Duelyst II | 1,827 | 73% |
| Spirit Island | 1,602 | 91% |

- The three below 80% are the PvP games (Snap, Legends, Duelyst II); every
  single-player game read sits at 85% or above [counted: the table].

## 2. What keeps a prepare-and-hold rhythm tense for 12 to 15 fights an act

1. **An act-sized run of nights is a known length.** Thronefall's Nordfels
   has 13 nights, The Last Spell's maps 7 to 12, Monster Train's run 8
   battles [read, R37, R41, R1]. Into the Breach's run is 11 to 21 missions
   of 4 or 5 turns [counted, from R16, R77, R78], and Wildfrost's is 9
   fights [read, R91]. One fortified place held for 12 to 15 nights is in the
   range these games ship [inferred, from those counts].
2. **Escalate by fronts and kinds, not only numbers.** The Last Spell adds
   directions (1 to 3) [read, R41]; Thronefall adds ogres at night 9 and
   catapults at 13 [read, R37]; Monster Train's battles grow from 4 to 10
   waves [counted, R7 to R10]; Kingdom doubles its Blood Moons from year 3
   [read, R32]. A new direction forces a new placement, where more health only
   asks for more of the same [judged]. Fronts and kinds come on top of health
   growth by act, which the owner ruled (B 5.10), not instead of it [read, I1
   5.10].
3. **A hold ends on its last, hardest wave, not on a turn count.** Monster
   Train's boss comes in the final wave and the battle ends when it dies;
   Thronefall's last night is its largest; Dome Keeper ends on a final wave
   [read, R1, R37, R44]. That is the owner's shape for Four Dollars: no clock,
   a last hard wave, passing by fighting [read, I1 5.4]. Into the Breach's
   fixed turn count is the shape the owner removed [inferred, R18, I1 5.4].
4. **A quiet beat before the big wave.** Monster Train's "A Brief Respite"
   and Kingdom's recovery day [read, R1, R32]. The quiet turn is where the
   prepare decision lives inside a fight [judged].
5. **The turtle needs an answer the threat itself carries.** Seen answers:
   enemies made to pass one defence (PvZ's vaulter, digger, bungee) [read,
   R28 to R30]; forced contact (Monster Train's Relentless boss) and a lost
   floor [read, R1]; spawns that adapt to kills [read, R14]; threat scaled by
   what the player holds (Dome Keeper's weight, 7 Days to Die's game stage)
   [read, R42, R46]; walls that decay (Kingdom) [read, R35]; and a fixed slot
   set that forbids walling a spawn (Thronefall) [read, R36]. Where none is
   present the defence gets solved: PvZ endless at 5,000 flags, horde bases
   built against the pathing [read, R26, R47].
6. **Pay for leaving the walls.** Into the Breach's bonus objectives, Monster
   Train's Trials and Collector, The Last Spell's panic-scaled rewards and PvZ's
   paid-out mowers all reward the riskier line [read, R16, R1, R39, R25]. This
   is the owner's rule that optional objectives always pay [read, I1 5.14],
   used against the turtle [inferred].
7. **A board that persists carries the death spiral.** Isle of Arrows can
   doom a run long before it ends [read, R64]. The shipped mitigations carry
   one number across fights and rebuild the rest: Monster Train keeps Pyre
   damage only [read, R2]; Into the Breach keeps grid power and repairs mechs
   [read, R15, R18]; Thronefall respawns every building free each morning
   [read, R36]; PvZ's mower forgives one breach per lane [read, R25]. Kingdom
   carries walls and lets them decay [read, R35]. Into the Breach's makers
   began with unit damage that carried between missions and cut it with the
   rest of the strategy layer [read, R79]. A run that can be lost several
   fights before it ends breaks "luck must not gate" [inferred, I1 5.11].
8. **The spike in a place-based game is a stacked spot.** Monster Train's
   overstacked floor multiplies floor-wide buffs and triggers [read, R4]; that
   is the owner's "scaling from several systems that multiply" [read, I1
   5.10], placed on one spot [inferred]. Loops are the extreme, and they get
   tedious to execute [read, R67]; a spike needs a fast way to resolve
   [judged].
9. **Enemies grow by act on top of the nightly climb.** Monster Train's
   covenant and Last Spell's modifiers add health and wave size [read, R5,
   R40]; the owner wants growth by act sized for the bold build [read, I1
   5.10]. Glenwald's "one night stronger" monsters show the act step and the
   night step can be separate dials [read, R41; inferred].

## 3. What keeps placement readable with few words at 1024 pixels

1. **Few places.** Shipped boards: three floors (Monster Train), four lanes
   (Inscryption), two lanes of four (Legends), three locations (Snap) [read,
   R1, R52, R70, R53]. Counted in places for one side: Monster Train's floors
   start at 5 capacity each, 15 in all, with at most 7 units a floor [read,
   R74, R4]; Snap has 4 slots a location, 12 in all [read, R85]; Wildfrost
   has two rows of three, 6 [read, R88]; Legends 8 and Inscryption 4 [read,
   R70, R52]. A grid team found 8x8 too large [read, R19]; Into the Breach
   carries 8x8 by cutting whatever is hard to explain [read, R13].
   - **How the places grow.** Of these, only Monster Train's room grows in a
     run, through artifacts, one a reward after a major boss, and unit
     upgrades [read, R75, R76]. Wildfrost's team grows by one companion
     through a reward bell, not its board [read, R57, R88]. Snap's, Legends'
     and Inscryption's boards are fixed [inferred, from R85, R70, R52]. So
     LN10's bench, a row that starts at 3 and grows, has its nearest shipped
     model in Monster Train's capacity, which grows as a reward [inferred,
     from R75].
2. **One rule per place, as an icon.** Legends' lanes are one rule each with
   an icon, more than twenty of them [read, R70]; Snap's locations carry
   powers [read, R53]. A place rule replaces a paragraph of card text [judged].
3. **Show the order.** Into the Breach lists who acts in what order [read,
   R17]; Wildfrost puts a turns-until-act number on every unit [read, R55];
   Monster Train's order is the floor order [read, R1]. A number on a figure
   is the owner's "symbol and a number" [read, I1 5.4; inferred].
4. **Show what comes, and from where.** Spirit Island shows two turns ahead
   by land [read, R69]; The Last Spell names the directions by day [read,
   R39]; Thronefall previews the whole level, and players want it on screen in
   play [read, R38]; the reference genre's raid horn sounds from the wave's
   side [read, R73]. PvZ hides the lane [read, R24].
5. **Show the result before the commit.** Monster Train draws combat
   previews [read, R3], though only for the current move, not its parts
   [read, R95]; Into the Breach shows what every unit will do [read, R13].
   A preview says with marks what a rules sentence would say [judged].
6. **Silhouettes and few colours.** Thronefall's lever for legibility [read,
   R36]. Every monster has its own picture [read, I1 5.14], so the bypass
   kinds of section 2 need shapes that read at a glance [inferred].
7. **The pixel budget.** The frame is 1024x768 [read, I2 7.4]; with 16 px
   side gutters (an assumption) the board has 992 px of width [counted]. If the board takes about 420 px of height
   and the hand and status bars the rest (an assumption), three lanes get 140
   px each, four 105, five 84, eight 52 [counted: 420 / n]. A figure with an
   intent glyph, a number and a status row needs roughly 100 px [judged]. So
   up to four lanes, or a board of up to about twelve slots, fits the owner's
   symbol-and-number screen; an 8x8 grid does not without tooltips doing the
   work [inferred, from the counts and the judgement].

## 4. What such a mechanic costs

### 4.1 In the interface

- **The units of screen.** A board with slots; placing by drag or by click;
  on each slot the threat that will hit it (glyph and number); an arrival
  strip for what comes next and from where; a preview of the result; an undo
  inside the turn. Each appears in a shipped game: telegraphs and turn order
  [read, R17, R18], arrival preview [read, R38, R69], combat preview [read,
  R3], reset turn and movement undo [read, R15, R39] [inferred list].
- **What players complain about.** A preview that vanishes in play [read,
  R38]; an idle night [read, R36]; a run lost long before it ends [read, R64].

### 4.2 In a search bot

Branching for one turn [counted: an enumerator over a hand of 5 distinct
1-cost cards with 3 energy, 3 enemy targets, and either 2 or 4 cards that
place a unit in a free slot, one unit per slot; "sequences" counts every
ordered play list ending at any prefix, the work of a search with no merging;
"end states" counts results when order does not matter, the best case with a
perfect transposition table. It ignores movement after placing, stacking
inside a slot and card text]:

| Free slots | 2 of 5 cards place: sequences | end states | 4 of 5 place: sequences | end states |
|---|---|---|---|---|
| 0 (no board) | 1,816 | 376 | 1,816 | 376 |
| 3 (three floors) | 1,648 | 346 | 952 | 220 |
| 4 (four lanes, one card each) | 2,346 | 480 | 2,132 | 452 |
| 8 (two lanes of four) | 6,258 | 1,216 | 15,012 | 2,820 |
| 45 (5x9 or 9x5) | 127,396 | 23,194 | 2,282,224 | 388,804 |
| 64 (8x8) | 249,186 | 45,120 | 6,485,252 | 1,097,732 |

- Three or four slots cost no more than a turn with no board; eight cost 3
  to 8 times as many end states; 45 or more cost 60 to 2,900 times as many
  [counted, from the table, end states against the 376 of no board].
- At the 45 µs per step call measured for a Python turn search [read, I3],
  346 end states take about 16 ms and 45,120 about 2 s; at C++ simulator
  speeds of about 0.3 µs per action [read, I3] the large board is about 15 ms
  [inferred, one step per end state]. Duelyst II's search took 13 to 16 s
  per action in JavaScript with JSON state copies [read, R22].
- **A grid's exact turn is costly even in C++.** Into the Breach's published
  solver, with a transposition table, proved its turn optimal on 76.7% of
  sampled boards within 2 minutes on 8 threads, median 13 s, on 8x8 with
  three mechs; the population is boards from the bot's own 469 recorded
  turns, measured 2026-10-09 [read, R82]. That is about 800 times the 16 ms
  a three-slot turn takes at Python speed [counted: 13 s / 16 ms]. A board
  of a few slots keeps the search where the engine's beam already works; a
  grid does not [inferred, from R82 and the table above].
- **A day layout cannot be enumerated on a free grid.** Ten walls on 64 free
  cells have 151,473,214,816 layouts; twelve on 100 about 1.05 x 10^15
  [counted: C(64,10), C(100,12)]. Fixed-type slots turn the choice into which
  slots to fill with the gold at hand, as Thronefall does with 28 slots [read,
  R36; counted, R37].
- **The state key must include positions.** I3 found that a hash which sorts
  the hand merges states that differ once order matters [read, I3]; a board
  is order made physical, so the key must hold each slot's occupant
  [inferred].
- **Preparation pays later than the turn.** Into the Breach's enemy AI plans
  one turn and ignores the player's weapons [read, R14]; Duelyst's search
  stops rollouts at the end of the turn and scores with a static evaluator
  [read, R22]; PvZ's search chooses worse when rollouts stop short [read,
  R24]. A pilot that scores the end of the turn by health alone cannot see
  what a wall is worth until the night; its evaluator must score the board
  against the shown arrivals [inferred, as I3 found for scry order].
- **A deterministic night is cheap.** Monster Train is deterministic and
  previews its own combat [read, R11, R3]. If arrivals and auto-combat
  resolve without randomness, a layout is scored by simulating the night once,
  and the same code draws the preview [inferred].
- **Learning alone is weak here.** The PvZ hybrid gains 9 points over its
  heuristic, and its authors call a general agent hard to train [read, R23].
  A towers game was proposed as a research test bed back in 2011 [read, R31].

## 5. What the findings mean for the later stages

- **T2, story and world.** The block world gives three places that deepen by
  act (surface, caves, the deep) and a goal at the bottom, Dome Keeper's
  relic shape [read, R44; judged]. If an act is one held place, the villain
  is whoever sends the nights, and each act's boss is the last, hardest night
  of its place [judged].
- **T3, the mechanic.** A turn's decision can differ from Slay the Spire's
  (this turn's intents, on you) and Four Dollars' (symbols filling steps) by
  committing cards to places before a threat that shows where and when it
  will land [judged]. The candidate is checked against every earlier game's
  glossary at T3 [read, I2 failure mode 18]. Section 6 lists the forks it must
  settle.
- **T3, board size (K13) and the bench (LN10).** The shipped boards hold 4 to
  15 places a side, and the one that grows in a run, Monster Train's, grows
  as a reward after bosses and events [read, R74, R75, R85, R88]. A bench of
  3 slots that grows over a run sits at the small end of that range, where a
  turn's search costs about what Spire's does (section 4.2) [inferred, from
  section 3 and 4.2]. Wildfrost's full field halts arrivals [read, R90]: a
  bench's slots could also be what arrivals need, if T3 wants that coupling
  [judged].
- **T4 and A4, encounters.** Inscryption writes each encounter as a turn plan
  with difficulty swaps [read, R84]. An arrival schedule for delve can be the
  same kind of data: turns, what arrives, and what a harder rung swaps in
  [inferred, from R84].
- **A1, engine.** Positions in the state; arrivals as data with a place and
  a turn; a deterministic resolve that also draws the preview [inferred,
  section 4.2].
- **A2, pilot.** An evaluator that scores the board against the arrival
  strip; a bounded slot count so turn search stays near Spire's cost
  [inferred, section 4.2].
- **A3, pool.** Spikes from stacking one place; scaling that multiplies
  across place, card and status; no cap that exists only to keep a stack safe
  [inferred, R4, I1 5.10].
- **A4, acts.** Each fight gets an arrival schedule with a quiet beat and a
  last, hard wave; acts add fronts and new kinds; each turtle has an enemy
  kind that passes it, with its own picture [inferred, sections 2 and 3].
- **A5, get good.** The strategy-discovery player must try the known
  degenerate lines: the turtle, the one-spot stack, spawn blocking, the stall
  (Snow-like), the hoard (Dome-like) and the loop; the ablation shows which
  answer holds each [inferred, section 1].
- **A6, tuning on Hard.** Add a death-spiral reading: in lost runs, how many
  fights before the end the run was already lost (no line the expert finds
  wins from there) [judged, from R64 and I1 5.11].
- **G2 and G4, screens.** At most four lanes or about twelve slots at
  1024x768; a glyph and a number on every slot under threat; an arrival strip
  that stays on screen; no countdown number [inferred, section 3; read, I1
  5.4].
- **W1, wiki.** Every place rule and every arrival pattern in the wiki and on
  hover, as the owner asked for enemy patterns [read, I1 5.15].

## 6. Forks, each with what would settle it

1. **Where the clock lives.** (a) Inside a fight, as arrivals on a shown
   track with a last wave, no number counting down; (b) on the map, with day
   nodes to dig and build and night nodes to hold; (c) both. Settles it: the
   owner's no-timer rule read at the theme stop against each, then a paper
   Act 1 of each played by the pilot, comparing decisions per fight with
   Spire's 3-turn median [read, I1 5.2, 5.4].
2. **What stays between fights.** (a) One number (a hearth's health, like
   the Pyre or grid power) and a fresh board each fight; (b) one place held for
   the whole act, rebuilt free each morning (Thronefall); (c) the place
   carried and decaying (Kingdom). Settles it: a death-spiral probe on a rough
   act, greedy and expert bots, 12 to 15 fights: the share of lost runs already
   lost 3 or more fights before the end, and the cost spread per fight [judged
   method; read, R64].
3. **Board shape.** Lanes (3 or 4), a small slot field (up to about 12), a
   row that starts small and grows over the run (LN10's bench; Monster
   Train's capacity is the nearest shipped model [read, R75]), or a grid (45
   or more). Settles it: the enumerator of section 4.2 run on the real draft
   cards, and a fixture screen at 1024x768 with the most figures per slot
   counted against the 30-word budget [read, I2 7.4]. A grid's exact turn
   costs seconds even in C++ [read, R82].
4. **Who acts at night.** The player keeps playing cards during the hold
   (Into the Breach, The Last Spell), or the night resolves from the layout
   (Monster Train's combat, Loop Hero, Isle of Arrows). Settles it: decisions
   per fight against Spire's measured length, and the expert-versus-greedy gap
   in each; a night with no decisions risks Kingdom's idle night [read, R36].
5. **How much of the threat shows.** Two turns ahead by place (Spirit
   Island), this turn's arrivals only, or kinds without places (PvZ). Settles
   it: the expert-versus-greedy gap and the share of losses the expert could
   not have seen coming, per variant [judged method].
6. **The answer to the turtle.** Bypass kinds, forced contact, threat scaled
   by holdings, decay, pay for sallies, or fixed slots. Settles it: A5's
   discovery player finds the turtle line; the ablation removes each answer
   in turn and reads whether the turtle then wins on Hard [read, I2 A5 gate].
7. **What the player places.** Walls and blocks that stop a path, or light
   that decides where threats can appear (the genre's own spatial rule), or
   both. Settles it: two or three T3 prototypes compared on decisions per
   fight and words per screen, and a check that the rule names nothing on the
   last list [read, R72; judged].
8. **How acts grow.** More health, more fronts, or new kinds that pass old
   defences. Settles it: A6's "enemies grow by act" band, with turns to kill
   and cost per fight not falling from act to act for the built deck [read, I2
   the band on growth by act]. Corrected after the independent check: health
   is not one option of three. The owner ruled that enemies gain health each
   act on Spire's shape (B 5.10, L123), so health growth is the base and
   fronts and kinds are what an act adds on top [read, I1 5.10; `check.md`
   §3.3].

## 7. Not reached

Each line says what is still missing and what was tried, in order: the page,
the site's API or the Wayback Machine, then the browser [read: each site's
reply on 2026-12-07 and 2026-12-08].

- The words of Into the Breach's 2019 design talk. It is free to watch (R81),
  but only its chapter titles and a listener's notes (R80) were read: its
  caption track came back empty through YouTube's own endpoint, and in the
  browser the transcript panel did not load.
- The Thronefall podcast with Jonas Tyroller: audio, with no transcript
  found; not heard.
- A designer statement on Monster Train's infinite combos: a web search and
  the sequel's maker interview (R12) gave none.
- A bot that plays Monster Train, The Last Spell or any kingdom or miner game:
  GitHub's repository search found none (section 1).
- A developer statement on bots in Marvel Snap's matchmaking: press reports
  conflict and none was found.
- Wildfrost's turns between waves: its wiki's API has no wave-bell page, and
  its wiki.gg wiki answered 401 to the API and to the browser.

## References

Outside sources. "Wiki" pages were read through each wiki's api.php
(action=parse, prop=wikitext).

| # | Title | Where | Used for |
|---|---|---|---|
| R1 | Monster Train Wiki: Battle | monster-train.fandom.com/wiki/Battle | floors, turn order, Pyre, Relentless, freezing, respite, previews, trials, collector, 8 battles |
| R2 | Monster Train Wiki: Pyre | monster-train.fandom.com/wiki/Pyre | Pyre health and what carries over |
| R3 | Monster Train Wiki: Status Effects (via Relentless) | monster-train.fandom.com/wiki/Relentless | Haste, combat previews |
| R4 | Monster Train Wiki: Floor Overstacking | monster-train.fandom.com/wiki/Floor_Overstacking | the stacked-floor line |
| R5 | Monster Train Wiki: Covenant Ranks | monster-train.fandom.com/wiki/Covenant_Ranks | difficulty growth, capacity cut |
| R6 | Monster Train Wiki: Ember | monster-train.fandom.com/wiki/Ember | energy per turn |
| R7 | Monster Train Wiki: The First Defense | monster-train.fandom.com/wiki/The_First_Defense | waves counted, Ring 1 |
| R8 | Monster Train Wiki: Penitent Prayers | monster-train.fandom.com/wiki/Penitent_Prayers | waves counted, Ring 2 |
| R9 | Monster Train Wiki: Clipped Guard | monster-train.fandom.com/wiki/Clipped_Guard | waves counted, Ring 4 |
| R10 | Monster Train Wiki: The Last Divinity: Divine Intervention | monster-train.fandom.com/wiki/The_Last_Divinity:_Divine_Intervention | waves counted, final battle |
| R11 | Developer Q&A: Monster Train (Mark Cooke), Digitally Downloaded, 2020-02 | digitallydownloaded.net/2020/02/developer-q-a-monster-train-a-deckbuilding-roguelike-with-a-hellish-theme.html | "deterministic"; floors from the prototype |
| R12 | Monster Train 2 Interview (Mark Cooke), GamingBolt, 2025-04-09 | gamingbolt.com/monster-train-2-interview-improvements-new-card-types-random-encounters-and-more | room cards |
| R13 | Into the Breach dev on UI design, Game Developer (Justin Ma via Rock Paper Shotgun), 2018-03-05 | gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time- | clarity over cool, animated tooltips |
| R14 | Into the Breach AI (the game's programmer) | docs.google.com/document/d/1OPRNzAVQNgPtP35HzhV2ZzEqE1eCdXbWA7lEZXDdMHQ | enemy AI scoring, adaptive spawns, 3 actions |
| R15 | Into the Breach Wiki: Power Grid | intothebreach.fandom.com/wiki/Power_Grid | grid power carry-over, reset fishing |
| R16 | Into the Breach Wiki: Missions | intothebreach.fandom.com/wiki/Missions | bonus objectives, spawn blocking |
| R17 | Into the Breach Wiki: Tips and tricks | intothebreach.fandom.com/wiki/Tips_and_tricks | turn order display, over-blocking |
| R18 | Into the Breach, Wikipedia | en.wikipedia.org/wiki/Into_the_Breach | 8x8, fixed turns, telegraphs, repairs |
| R19 | Fights in Tight Spaces preview (James Parker), Film Stories, 2020-08-14 | filmstories.co.uk/gaming/fights-in-tight-spaces-fights-in-spaces-which-are-tight/ | 8x8 too large, too much control |
| R20 | How Fights in Tight Spaces survived Early Access, Game Developer, 2022-01-14 | gamedeveloper.com/game-platforms/familiarity-novelty-and-communication-how-fights-in-tight-spaces-survived-early-access | resources, positioning |
| R21 | Fights in Tight Spaces, Wikipedia | en.wikipedia.org/wiki/Fights_in_Tight_Spaces | turn, intents, between fights |
| R22 | McKenney and Ruml, General-Purpose Planning Algorithms in the Card Game Duelyst II, IEEE CoG 2023 | cs.unh.edu/~ruml/papers/duelyst-cog-23.pdf | grid branching, search cost, starter AI |
| R23 | Bergdahl, Sestini and Gisslén, RL for High-Level Strategic Control in Tower Defense Games, CoG 2024 | arxiv.org/abs/2406.07980 | PvZ agent results |
| R24 | Zhang, Monte Carlo Tree Search Applied to Plants vs. Zombies, Stanford AA228, 2020 | web.stanford.edu/class/aa228/reports/2020/final66.pdf | 5x9 board, hidden lanes, MCTS results |
| R25 | Plants vs. Zombies Wiki: Lawn Mower | plantsvszombies.fandom.com/wiki/Lawn_Mower | last line per lane, payout |
| R26 | Plants vs. Zombies Wiki: Survival: Endless | plantsvszombies.fandom.com/wiki/Survival:_Endless | solved endless, growing budgets, seed screen |
| R27 | Plants vs. Zombies Wiki: Wave Points | plantsvszombies.fandom.com/wiki/Wave_Points_(Plants_vs_Zombies) | point cost per enemy |
| R28 | Plants vs. Zombies Wiki: Pole Vaulting Zombie | plantsvszombies.fandom.com/wiki/Pole_Vaulting_Zombie | bypass by jump |
| R29 | Plants vs. Zombies Wiki: Digger Zombie | plantsvszombies.fandom.com/wiki/Digger_Zombie | bypass from behind |
| R30 | Plants vs. Zombies Wiki: Bungee Zombie | plantsvszombies.fandom.com/wiki/Bungee_Zombie | removal from above |
| R31 | Avery, Togelius, Alistar and van Leeuwen, Computational intelligence and tower defence games, IEEE CEC 2011 (abstract) | api.openalex.org/works/doi:10.1109/CEC.2011.5949738 | towers games as a test bed |
| R32 | Kingdom Wiki: Blood Moon | kingdomthegame.fandom.com/wiki/Blood_Moon | night schedule, recovery day |
| R33 | Kingdom Wiki: Walls | kingdomthegame.fandom.com/wiki/Walls | walls as border and block |
| R34 | Kingdom Wiki: Waves | kingdomthegame.fandom.com/wiki/Waves | wave kinds and directions |
| R35 | Kingdom Wiki: Decay | kingdomthegame.fandom.com/wiki/Decay | walls decay between visits |
| R36 | Mastering minimalism and layering complexity with Thronefall, Game Developer, 2023-07-13 | gamedeveloper.com/design/mastering-minimalism-and-layering-complexity-with-strategy-game-thronefall | free morning respawn, fixed slots, Kingdom's idle night, silhouettes |
| R37 | Thronefall community wiki: Nordfels | throne-fall.github.io/game-content/maps/nordfels | 13 nights, new kinds, 28 slots |
| R38 | Steam discussion on Thronefall's enemy preview, with developer reply | steamcommunity.com/app/2239150/discussions/0/4357869046588439698 | preview before a level, wanted in play |
| R39 | The Last Spell Wiki: Game Phases | thelastspell.fandom.com/wiki/Game_Phases | day, dusk, night, panic, undo |
| R40 | The Last Spell Wiki: Apocalypse | thelastspell.fandom.com/wiki/Apocalypse | difficulty modifiers |
| R41 | The Last Spell Wiki: Maps | thelastspell.fandom.com/wiki/Maps | nights per map, fronts per night |
| R42 | Dome Keeper Wiki: Cycle | domekeeper.wiki.gg/wiki/Cycle | cycle, run weight formulas |
| R43 | Dome Keeper Wiki: General Upgrades | domekeeper.wiki.gg/wiki/Adaptive_Wave_Warner | bought warning HUD |
| R44 | Dome Keeper Wiki: Relic Hunt | domekeeper.wiki.gg/wiki/Final_wave | relic at depth, final wave |
| R45 | 7 Days to Die Wiki: Blood Moon Horde | 7daystodie.fandom.com/wiki/Blood_Moon_Horde | horde clock, warnings, horde knows position |
| R46 | 7 Days to Die Wiki: Game Stage | 7daystodie.fandom.com/wiki/Game_Stage | horde size formula, death rubber band |
| R47 | 7 Days to Die Wiki: Defense Tactics | 7daystodie.fandom.com/wiki/Defense_Tactics | bases built against pathing |
| R48 | Zombie AI and base building, 7 Days to Die forums, page 2, 2018-12-10 | community.7daystodie.com/threads/zombie-ai-and-base-building.9421/page-2 | staff and moderator posts |
| R49 | Inscryption Wiki: Card Battle | inscryption.fandom.com/wiki/Card_Battle | lanes, attack order, scales |
| R50 | Inscryption Wiki: Many Lives | inscryption.fandom.com/wiki/Many_Lives | space as a cost |
| R51 | Inscryption Wiki: Kaycee's Mod | inscryption.fandom.com/wiki/Kaycee%27s_Mod | challenges, anti reset-scum |
| R52 | Inscryption Wiki: Kaycee's Mod tips | inscryption.fandom.com/wiki/Kaycee%27s_Mod_tips | four lanes |
| R53 | Designers don't sleep on Marvel Snap's simultaneous turns, Game Developer, 2022-10-20 | gamedeveloper.com/game-platforms/designers-don-t-sleep-on-marvel-snap-s-simultaneous-turns | three locations, six rounds, round length |
| R54 | Behind the Design: MARVEL SNAP, Apple Developer, 2023-06-05 | developer.apple.com/news/?id=sosm2p7q | depth of chosen complexity |
| R55 | Wildfrost Wiki: Counter | wildfrostwiki.com/Counter | per-unit countdown, Snow stall |
| R56 | Wildfrost Wiki: Companions | wildfrostwiki.com/Companions | units that stay, recall |
| R57 | Wildfrost Wiki: Bells | wildfrostwiki.com/Bells | team size, hand size, redraw |
| R58 | Wildfrost Wiki: Stats | wildfrostwiki.com/Stats | leader death ends the run |
| R59 | Loop Hero Wiki: Campfire (tile) | loophero.fandom.com/wiki/Campfire_(tile) | loop counter, boss gauge, retreat |
| R60 | Loop Hero Wiki: The Lich | loophero.fandom.com/wiki/The_Lich | tiles fill the gauge |
| R61 | Loop Hero Wiki: Enemies | loophero.fandom.com/wiki/Enemies | scaling formula, tile spawns |
| R62 | Loop Hero Wiki: Cards | loophero.fandom.com/wiki/Cards | cards place tiles |
| R63 | Isle of Arrows, Steam store page | store.steampowered.com/app/1946970/Isle_of_Arrows/ | tile draw, guarantees, waves on demand |
| R64 | Isle of Arrows review (Campbell Bird), 148Apps, 2022-11-04 | 148apps.com/reviews/isle-of-arrows-tower-defense-review/ | the death spiral |
| R65 | Cataclismo, Steam store page | store.steampowered.com/app/1422440/Cataclismo | walls of pieces, night horde |
| R66 | Cobalt Core Wiki: Mechanics | cobaltcore.wiki.gg/wiki/Mechanics | three rows, evade, squaring up |
| R67 | Cobalt Core Wiki: Guide to Infinite Loops | cobaltcore.wiki.gg/wiki/Guide_to_Infinite_Loops | loops, infinite evade, tedium |
| R68 | Spirit Island rules: Invader phase overview, Dized | rules.dized.com/game/zuxKPAGpQWaqnMZgld8YBg/22A8fIgdTVmtA8objoRHhA/invader-phase-overview | the invader steps |
| R69 | Spirit Island rules: Advance Invader Cards, Dized | rules.dized.com/game/zuxKPAGpQWaqnMZgld8YBg/M_Cp8hh-TTuekDtXVvpgxA/advance-invader-cards | two turns of threat shown |
| R70 | UESP: Legends:Lanes | en.uesp.net/wiki/Legends:Lanes | two lanes of four, lane rules |
| R71 | Minecraft Wiki: Daylight cycle | minecraft.wiki/w/Daylight_cycle | the genre's day length |
| R72 | Minecraft Wiki: Mob spawning | minecraft.wiki/w/Mob_spawning | light decides spawns |
| R73 | Minecraft Wiki: Raid | minecraft.wiki/w/Raid | waves, horn direction, raid bar |
| R74 | The Reactor Core: Monster Train, 2020-06-04 | the-reactor-core.netlify.app/posts/6-Monster-Train | 5 capacity a floor at the start, unit width |
| R75 | Monster Train Wiki: Artifacts | monster-train.fandom.com/wiki/Artifacts | capacity artifacts and where they come from |
| R76 | Monster Train Wiki: Upgrades | monster-train.fandom.com/wiki/Upgrades | upgrades that change a unit's size |
| R77 | Into the Breach Wiki: Islands | intothebreach.fandom.com/wiki/Islands | eight regions, four missions then the headquarters, the final island after two |
| R78 | Into the Breach Wiki: Volcanic Hive | intothebreach.fandom.com/wiki/Volcanic_Hive | the final mission in two phases |
| R79 | Into the Breach originally had city-building and tech trees (Samuel Horti), PC Gamer, 2019-03-23 | pcgamer.com/into-the-breach-originally-had-city-building-and-tech-trees-creators-reveal (Wayback snapshot 2026-06-14) | what was cut, and why |
| R80 | GDC 2019 Talks: Into the Breach and Dead Cells (notes on the talks), 2019-04-11 | stevelilleyschool.blogspot.com/2019/04/gdc-2019-talks-into-breach-and-dead.html | the postmortem's points |
| R81 | 'Into the Breach' Design Postmortem (Matthew Davis, GDC 2019), recording | youtube.com/watch?v=s_I07Iq_2XM (also gdcvault.com/play/1025772, marked free) | that it is free; chapter titles |
| R82 | Into the Breach solver, README, 2026-10-20 | github.com/ancientastronauttheorist/into-the-breach-solver | proven-optimal turns, their cost, Unfair runs |
| R83 | Into the Breach Solver (itbs) | github.com/WielkiZielonyMelon/itbs | a second solver |
| R84 | Inscryption Modding API wiki: Custom Maps and Encounters | github.com/InscryptionModding/InscryptionAPI/blob/main/docs/wiki/map.md | turn plans, replacements, difficulty windows |
| R85 | Marvel Snap Wiki: Locations | marvelsnap.fandom.com/wiki/Locations | 4 slots a side, reveal turns, location rules |
| R86 | marvel-snap-bot | github.com/AdriaGual/marvel-snap-bot | a computer-vision bot |
| R87 | marvel-snap (simulator) | github.com/utilForever/marvel-snap | a simulator with reinforcement learning |
| R88 | Wildfrost Wiki: Getting Started | wildfrostwiki.com/Getting_Started | two rows of three, act order, one card a turn, the wave bell |
| R89 | Wildfrost Wiki: Mobile Campfire | wildfrostwiki.com/Mobile_Campfire | a row holds 3 |
| R90 | Wildfrost Wiki: Leech | wildfrostwiki.com/Leech | a filled enemy place halts reinforcements |
| R91 | Wildfrost Wiki: Map | wildfrostwiki.com/Map | 9 fights, the bosses |
| R92 | 7 Days to Die announcements and patch notes, read through Steam's news API | store.steampowered.com/news/app/251570 | exploit fixes, 2020 and 2022 |
| R93 | Cataclismo review (Tom Sykes), PC Gamer, 2025-03-18 | pcgamer.com/games/strategy/cataclismo-review (Wayback snapshot 2026-07-14) | height and stairs, the idle first night |
| R94 | Steam store pages, review summaries | store.steampowered.com/app/ (one page a game, by app id) | review counts and shares |
| R95 | "Going Rogue: Monster Train" (Gwen C. Katz, Nightwell Games), Medium, 2023-11-27 | medium.com/p/de73fde50fea (refused, and its JSON too; read through the Wayback Machine's copy of 2024-12-12) | the floors as three axes; sums past mental arithmetic; the runaway victory; run length |
| R96 | "Going Rogue: Fights in Tight Spaces" (Gwen C. Katz, Nightwell Games), Medium, 2024-05-31 | medium.com/p/220fae60d477 (refused; read through the Wayback Machine's copy of 2025-01-19) | small cluttered arenas; facing and fixed intents; linear combos; run length |
| R97 | "How Fights in Tight Spaces blends turn-based tactics with the action of John Wick" (Shaan Joshi), Epic Games Store, 2024-02-28 | store.epicgames.com/news/how-fights-in-tight-spaces-blends-turn-based-tactics-with-the-action-of-john-wick (refused; read through the store's content API) | cards as the hero's improvisation; space control over damage |

This repository's documents.

| # | Title | Where | Used for |
|---|---|---|---|
| I1 | HYPERDRAFT YARD brief | docs/yard/BRIEF.md (5.2, 5.4, 5.5, 5.10, 5.11, 5.14, 5.15, 5.16) | what binds any YARD game |
| I2 | YARD harness design | docs/yard/harness/DESIGN.md on the yard-trunk worktree (7.4, the A5 gate, failure mode 18, the growth band) | frame sizes, word budget, gates |
| I3 | What a turn-search bot costs per decision | docs/yard/research/gap-search-bot-cost.md | step cost, hash merging, scry horizon |

## Belongs to one game

Names, creatures, characters, looks and terms that are one game's property
or signature. None appears in delve; the right column gives the generic word
to use.

| Term | Game | Use instead |
|---|---|---|
| Pyre, the Pyre room | Monster Train | hearth, the heart of the camp |
| Ember (as the energy name) | Monster Train | energy |
| Boneshaker; the train with floors as a frame | Monster Train | (no train; a camp, a shaft, a stair) |
| Covenant ranks | Monster Train | difficulty levels |
| Relentless (boss keyword), Haste (floor skip) | Monster Train | (describe the rule; name it in delve's own words) |
| A Brief Respite | Monster Train | a quiet turn |
| Light of Seraph, Railforger's Hammer, Mine Jacks (the capacity artifacts) | Monster Train | (own reward names) |
| The Volcanic Hive, The Last Stand | Into the Breach | the last place, the last fight |
| Wave Bell, Leech (as an enemy-side blocker) | Wildfrost | arrival marker, (own names) |
| Fatigue at nightfall | Backpack Battles | (no late-fight damage clock) |
| Collector | Monster Train | a runner, a thief |
| Vek, Psion, Time Pod | Into the Breach | (own enemy names) |
| Grid Power, Grid Defense | Into the Breach | the hold's health |
| Momentum (as the card resource), combo meter | Fights in Tight Spaces | energy, a chain |
| General, mana orbs on the board | Duelyst | leader, pickups |
| Sun (as currency), seed packets | Plants vs. Zombies | (own resource name) |
| Lawn mower as the last line per lane | Plants vs. Zombies | a one-use trap per lane |
| Huge wave, flags as wave counters | Plants vs. Zombies | the big wave |
| Wall-nut, Peashooter, Cob Cannon, Gargantuar, pole vaulter, digger, bungee | Plants vs. Zombies | (own kinds that pass a defence) |
| Greed, Monarch, the Crown, portals that spawn Greed | Kingdom | raiders, the leader |
| Blood Moon | Kingdom, 7 Days to Die | the long night |
| Magic Circle, Panic meter, Omens, Apocalypse levels | The Last Spell | the hearth, fear, run modifiers, difficulty levels |
| Horrors from the mist | Cataclismo | (own enemy names) |
| Dome, Keeper, Relic Hunt, Drillbert | Dome Keeper | shelter, digger, the deep prize |
| Blood Moon Horde, Game Stage, horde night every seventh day | 7 Days to Die | the long night, threat level |
| The scales, tipping 5 | Inscryption | (no tug-of-war life) |
| Leshy, candles as lives, the squirrel side deck, Many Lives | Inscryption | (own names) |
| Shadow lane, Cover | TES: Legends | a covered lane |
| Snap, cubes, Locations, "Escaped" | Marvel Snap | places, retreat |
| Counter as the name of each unit's turns-until-act number, Snow, Redraw Bell, Sun Bells | Wildfrost | turns-until-act, freeze, a redraw |
| Lich, Oblivion card, the loop, the campfire retreat | Loop Hero | (own names) |
| Evade as the ship-moving resource, midrow, squaring up | Cobalt Core | step, middle row |
| Ravage, Build, Explore track; Dahan; Blight; Fear | Spirit Island | the arrival track; locals; ruin; dread |
| Creeper, Enderman, zombie and skeleton as the genre's night mobs | Minecraft | (own creatures) |
| Steve, Alex | Minecraft | (own characters) |
| Overworld, Nether, the End, Ender Dragon, Wither | Minecraft | the surface, the deep, the far place, the last boss |
| Redstone | Minecraft | wiring, power line |
| Raid, Bad Omen, Raid Omen, illagers, pillagers, villagers, iron golem, the raid bell | Minecraft | a raid in delve's words, a warning, raiders, townsfolk, a guardian |
| Numbered light levels as the spawn rule | Minecraft | darkness, lit and unlit |
| The 20-minute day, the bed that skips the night | Minecraft | (own day rule) |
| Block textures, the blocky interface look and inventory grid | Minecraft | delve's own art and layout |
