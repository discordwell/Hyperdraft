# The founder's screens: Tony Hawk's Pro Skater 1 + 2

Stage T1 (research) of `only-skating`, 2026-12-13. The theme names a genre, skating, and B5.25-kind asks for a game
that is unmistakably of that kind in its verbs, its run and its look. The architect's D1 reads the kind's founder as a
second parity table, so that T2 and G2 mark each of its screens ours, changed or absent with a reason (DESIGN 6.6)
[read: docs/yard/delve/research/parity.md, section 1]. This file is that table's account; `parity.json` holds the rows.
It keeps delve's shape (affordances, words at rest, and `serves`, the need a screen meets, tagged) and reads each screen
for its makers' reasons (L80) [inferred: from the architect's shape J and docs/yard/delve/research/parity.md, section
1]. The verbs and tricks as play are `skate`'s, and marking the lines is T2's [judged].

**Population.** Tony Hawk's Pro Skater 1 + 2 (Vicarious Visions, 2020; on Steam since 2023), a remake of the series'
first two games on their own park layouts and Neversoft's handling code [read R1, R11]. It covers all platforms; a line
that says PC is PC only. The mode is Skate Tour, the career, at default settings: the Default moveset and no assists
[read R3, R9]. It was read on 2026-12-13 from the publisher's support pages, the series' fan wiki, English Wikipedia,
one review, one news item and four guide sites; no screen was seen in play [read R1 to R39]. It stands for the founder
because the first game "would take the genre successfully into the realm of 3D" and its "goal-based progress" was
"mimicked in similar games for years to come", and this release is that game's current form [read R36, R11].

## 1. Findings

- **The founder's run is a short session, played again and again.** The player gets two minutes to skate a park, the
  goals done stay done, and a retry starts the next session [read R3, R12, R24]. The series "was originally developed as
  a classic arcade game" [read R14]. The reviewer names the pull: "time to restart the two-minute timer and jump back in
  for one last go--which you already told yourself was three sessions prior" [read R15].
- **The timer has been tried both ways, and the makers have their reasons.** When the fourth game dropped it, players
  felt free to do goals "according to their own schedules" [read R36]. Fans then missed "the goal-oriented approach",
  and a Classic Mode brought the two minutes back [read R14]. The 2025 remake keeps them but lets a player stretch them
  to an hour: players wanted "a little bit more time", and it "doesn't impact progression" [read R38].
- **The score is a chain, and a bail loses all of it.** Each trick adds its points and a step of multiplier, gaps and
  spins add steps, a repeat scores less, and a bail loses the chain and empties the special meter [read R6, R11, R27].
  So every chain asks when to stop [inferred: from R6 and R11]. Manuals in the second game and reverts in the third
  were added to make chains longer [read R12, R13, R36].
- **The display shows the chain and the risk to it.** It holds the score and special meter, the trick string with its
  multiplier, the balance meters, the landing and stance indicators, the song and the timer, and every one can be
  hidden [read R9, R24]. No source read gives their layout or type, and the store's six screenshots show no display
  [read R2].
- **Growth comes in three kinds, priced apart.** Stat points are found in the parks, per skater, and can be re-spent at
  any time [read R3]. Trick slots are earned by a skater's challenges [read R5]. Cash and XP buy looks only, with "no
  effect on your points, combos, or anything else" [read R4, R15]. Power grows by skating a park well; looks grow by
  playing at all [inferred: from R3, R4 and R5].
- **Goals point the player at the park.** They are score tiers, five letters, five things to collect or break, a named
  trick on a named spot, and a hidden tape [read R18, R24]. The tapes came from Super Mario 64's stars, and the goals
  came from drawing a level and asking what could be done in it [read R12]. A goal done counted for every skater, which
  left a second skater nothing to finish until Solo Tour came [read R15, R16].
- **The remake added a layer for after the tours.** It added challenges, a level to 100, a shop, speed runs and shared
  parks [read R3, R4, R7, R16]. Challenges "encourage you to play in new ways", and speed runs were "inspired by the
  THPS community" [read R4, R3]. Its design lead's aim was "staying authentic" to the first games [read R39].
- **The founder's own forms are named and listed.** These are the letters, the secret tape, the score tiers, the gap's
  blue name and camera click, the meter that opens a skater's own trick, the rewind bail, the music that reacts, and
  the bail lines (section 6; `belongs/founder.json`) [judged].
- **One of the series' bail lines is "Stay off my lawn!"** [read R29]. The owner's collector wants the skater off ground
  he counts as his, "not a literal lawn" (LN261). The game says that in its own words and not as the series' bail joke
  [judged].

## 2. Method

- The routes, in order: the Tony Hawk's Games Wiki through its api.php, the store's appdetails, and the publisher's
  support pages by page [read R1, R2, R3 to R10, R24 to R35]. English Wikipedia was read through its api.php after waits
  for its rate limit [read R11 to R14].
- GameSpot's review refused the page and was read in the Wayback Machine's copy of its release day [read R15]. Red
  Bull's interview refused the page, its Wayback copy held no text, and it was read in a browser through the machine's
  browser slot [read R39].
- The fan wiki's page on this release is a stub on play [read R1]. The publisher's pages carry most rows, and the wiki,
  Wikipedia and the guides fill in the rest [inferred: from the sources each row of `parity.json` names].
- No screen was seen in play. Where a row's layout or words at rest are not stated, the row says so. One row, the end
  of a session, is inferred whole [inferred: from the rows of `parity.json`].
- The table holds 24 screens [counted: the rows of `parity.json`, 2026-12-13]. The release has 21 pro skaters, two
  tours of nine parks with secret parks after them, and 536 gaps [read R5, R3, R17].

## 3. The screens, grouped

The 24 rows of `parity.json` fall in three groups, each below with what its screens are for [read: the sources each
row names; R1 to R39].

### 3.1 Before skating

- **First launch** calibrates brightness and offers a tutorial of fifteen lessons, from moving to scoring, each
  started at its place in a park; it can be replayed from Extras [read R9, R21].
- **The hub** is the main menu, with tabs along the top (Skater, Skate Shop, Challenges and Profile among them). It
  holds the two tours with a row of mode icons, Create a Park, Extras, the options, the current skater with a prompt
  to change, and the featured challenges [read R4, R5, R7, R17].
- **Skater select** lists 21 pros, the secret skaters, and custom slots; a pro's style (vert, street or park) places
  their stat points [read R5, R20].
- **Create-A-Skater** sets the name, hometown, style and starting stats, stance, push style, tricks, stats and look
  [read R5, R22].
- **Skater: tricks** sets which direction gives which grab, flip and lip trick, and the inputs of each special. Trick
  slots for more specials come from that skater's challenges [read R9, R5].
- **Skater: stats** spends stat points found in the parks, three a park by style, on stats such as Air, Hangtime,
  Ollie and Speed; they can be re-spent, and each skater finds their own [read R3, R5, R18].

### 3.2 A tour and its sessions

- **Tour and park select** shows two tours of nine parks each, in a fixed unlock order. The player may switch tours,
  and a highlighted park shows what it needs. Goal parks are finished by goals and competition parks by medals [read
  R3].
- **The loading screen** gives a pro-tip. In the first game it listed the park's goals [read R6, R24].
- **A park's goal list** holds score tiers, five letters, five things, a named trick on a named spot and the secret
  tape. Goals are kept between sessions and counted for every skater [read R3, R15, R18].
- **The session's display** holds the two-minute timer, the score and special meter, the trick string, the balance,
  landing and stance indicators and the song; a gap's name shows in blue with a camera sound, and the music answers the
  meter and a bail [read R9, R15, R24, R28].
- **The chain** adds each trick's points and a step of multiplier, and is cashed on landing. A special trick, open
  while the meter is full, scores far more [read R6, R11, R27].
- **A bail** loses the chain and empties the meter, plays a tape-rewind effect, and in the series shows a joke line
  when out of bounds [read R1, R11, R29].
- **Competition parks** give three one-minute runs before five judges, with medals [read R32, R3].
- **The end of a session** lets a chain in progress finish, keeps the goals done, and pays XP and cash. Its words are
  not stated by any source read [inferred: from R4, R30].
- **The pause menu** holds Retry, the gaps list, the assists, trick inputs and the featured challenges [read R17, R30,
  R9, R6].
- **The gaps list** names every gap of the park in a fixed order, white once found with its count and grey before
  [read R17].

### 3.3 Around the tour

- **Challenges** come in five categories, a featured list, a browser and three collections. Each pays XP and cash,
  and some give gear or trick slots [read R4, R5].
- **The Skate Shop and level** sell looks for cash, with more items as XP raises the level to 100 [read R4, R16].
- **Profile** shows a badge, leaderboards and the player's stats [read R4].
- **Free Skate and Single Session** open every park from the start. Free Skate has no timer and no goals; Single
  Session gives two minutes for a leaderboard score [read R3, R30, R31].
- **Speed Runs** reset a finished park's goals against the clock [read R3].
- **Create-A-Park** builds, shares and remixes parks [read R7].
- **Multiplayer** offers split screen and online playlists, with eight modes in all, among them Graffiti, Trick Attack
  and H-O-R-S-E; Tag and H-O-R-S-E are local only [read R8].
- **Options and Game Mods** hold the sound, display and HUD toggles, the classic movesets and the assists [read R9,
  R19].

## 4. What the screens are for: the makers' reasons

Where a maker, the publisher or a reviewer gives a reason, it is quoted beside the screen; a later stage takes the
reason, not the number (L80) [read: the sources named in each row].

| Screen or rule | The reason given | Cite |
|---|---|---|
| The goal list and the secret tape | The tapes were "directly inspired by the collection of stars in Super Mario 64"; goals came from drawing a level and asking what could be done | [read R12] |
| The two-minute session | The series "was originally developed as a classic arcade game"; the reviewer's "one last go" | [read R14, R15] |
| Dropping the timer (fourth game) | Players were free to do goals "according to their own schedules" | [read R36] |
| Bringing the timer back (Classic Mode) | "some fans being displeased with the absence of the goal-oriented approach" | [read R14] |
| Stretching the timer (the 2025 remake) | Players "didn't always love the two-minute timer"; more time "doesn't impact progression" | [read R38] |
| Retry from pause | The originals let you "restart your run quickly if you weren't happy with how your session was going" | [read R15] |
| The pros on skater select | Tony Hawk chose them "based on their skills, personalities and diversity" | [read R12] |
| Manuals | Planned for the first game and cut for time; added in the second | [read R12, R13] |
| Reverts and the later tricks | Reverts allow "considerably longer combos"; the remake kept the layouts and brought later tricks in | [read R36, R39] |
| Stat points as pick-ups | Before them, cash hidden in the parks "encouraged you to explore every nook" | [read R15] |
| Challenges | "designed to help you learn how to play better, they encourage you to play in new ways" | [read R4] |
| Speed Runs | "a new game mode inspired by the THPS community" | [read R3] |
| Cash and the shop for looks only | "This feels fair": no effect on points or combos | [read R15] |
| The bail's rewind effect | It replaced blood "to save time" | [read R1] |
| The gap's camera sound | It refers to skaters picking spots for photo shoots and footage | [read R28] |
| Licensed songs | Chosen "to distance the franchise from other games"; "The soundtrack was going to be a part of the personality" | [read R14, R37] |
| The classic movesets | "a more authentic experience akin to the originals" | [read R15] |
| Free Skate | Its purpose "is training" | [read R31] |

## 5. What the series added over its titles, and why

Each title added or took away a screen or a rule; the reason is given where a source states it [read: the sources in
each row].

| Title (year) | Added or changed | The reason read | Cite |
|---|---|---|---|
| Tony Hawk's Pro Skater (1999) | The two-minute career session, five tapes a park, three competition parks, Single Session, Free Skate; Graffiti, Trick Attack and HORSE | Tapes after Super Mario 64's stars; fun put before realism; the linearity of an arcade skating game the team played was judged to lack fun | [read R12] |
| Tony Hawk's Pro Skater 2 (2000) | Ten goals a park, cash to buy stats, decks and skaters; manuals, with a balance meter for them; Create Skater and a park editor; a gaps checklist in a menu; Tag | Manuals had been cut from the first game for time | [read R13, R12, R26, R34] |
| Tony Hawk's Pro Skater 3 (2001) | Reverts; online play; stat points as pick-ups in place of cash | Reverts allow longer combos | [read R36, R14, R15] |
| Tony Hawk's Pro Skater 4 (2002) | The career timer removed; larger levels; goals given in the park | Goals done "according to their own schedules" | [read R36, R24] |
| Tony Hawk's Underground (2003) | A story mode in place of the career; four difficulty settings | To move away from the "plotless, task-based format"; the fourth game was criticised for its difficulty | [read R14] |
| Tony Hawk's Underground 2 (2004) | Classic Mode, with the two-minute timer | Fans missed the goal-oriented approach | [read R14] |
| Tony Hawk's Pro Skater 1 + 2 (2020) | Tours in place of the career; goals shared by every skater; challenges, XP, a level and a shop; Speed Runs; Smart Pieces and shared parks; classic movesets and assists; later tricks in the first games' parks; Solo Tour (November 2020) | Staying authentic ("how can we make them proud?"); speed runs from the players; challenges to learn and play in new ways | [read R3, R4, R16, R39] |
| Tony Hawk's Pro Skater 3 + 4 (2025) | The two-minute format kept, the fourth game's levels included; the timer can be stretched to an hour | Players wanted a little more time, and it does not change progression | [read R38] |

## 6. The series' own interface

- **Its layout and type are not read.** No source read describes where the display's parts sit or what type it uses,
  and the store's six screenshots show skating with no display [read R2, R9]. T6 draws the game's own [judged].
- **What it shows is the kind's; some of its forms are its own.** The founder's own forms are listed in
  `belongs/founder.json` [judged]:
  - the five floating letters that spell the sport's name, collected as a goal (`founder-14`) [read R3, R18];
  - the secret tape hidden in each park (`founder-15`) and the score tiers High, Pro and Sick (`founder-16`) [read
    R18, R24];
  - a gap's name in blue in the chain, once called "Blue Text Transfer", and its camera-shutter sound (`founder-17`,
    `founder-18`) [read R28];
  - the special meter that, full, opens a skater's own named special tricks (`founder-20`) [read R11, R25];
  - the bail's tape-rewind effect and the music's reverb and muffle (`founder-22`, `founder-23`) [read R1, R15];
  - the out-of-bounds bail lines (`founder-24`) [read R29];
  - the licensed punk and hip-hop soundtrack as the series' sound (`founder-25`) [read R14, R15, R37].
- **Its names are listed.** The titles, the companies, the parks as a set, the named parks, the secret characters and
  the editors' names are listed (`founder-1` to `founder-13`, `founder-19`, `founder-26`); the two-minute session with
  its kept goal list is a mechanic row (`founder-21`) [judged]. The real pros are
  persons and are `skate`'s, and the Ripper is a skateboard company's graphic and is `style`'s, under the architect's
  partition [read: the architect's shape B, as briefed].

## 7. Copy checks

One row, the founder's series; the line is judged and the rest read [read R3, R6, R12, R18].

| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
|---|---|---|---|---|
| Tony Hawk's Pro Skater 1 + 2 (the series) | A two-minute session in a park, scored by chains of named tricks, with a goal list kept between sessions | The kind's verbs: tricks that chain, a multiplier, a bail that loses the chain, a meter that tricks fill; a run of short tries (B5.25-kind) | The game takes the kind's verbs and none of the series' names, set of parks, named goal kinds (the letters, the tape, the score tiers), display, sounds or bail lines; its chain is played in cards, not skated through a park [judged] | founder-21, founder-14, founder-15 |

## 8. Questions for later stages

- **Q-founder-1** (B5.25-kind, D1; T2): Which of the founder's 24 screens does a deckbuilder keep, change or drop?
  Its hub, park select and goal list sit where the reference has its map, and its shop sells looks, not cards.
  [inferred: from section 3 and `parity.json`]
- **Q-founder-2** (LN76; T3, T4): What do the trick-slot editor and the stat points become? The founder grows a
  skater by points found in parks and by slots earned in challenges, never by buying. [inferred: from section 3.1 and
  R3, R5]
- **Q-founder-3** (B5.25-kind, LN263; T3): What does the trick string with its multiplier become in a card turn? Each
  trick adds points and a step, a repeat scores less, and a bail loses all of it. [inferred: from section 3.2 and R6]
- **Q-founder-4** (LN263, LN264; T2, T3): What does the two-minute session become: a turn, a fight or a run? Does the
  game keep the one-more-go retry? The founder's makers have tried the timer gone, back, and stretched. [inferred:
  from sections 1 and 4, and R14, R36, R38]
- **Q-founder-5** (B5.25-kind; T2, T4): Which of the founder's goal kinds become a fight's or an act's goals: a score
  tier, a set to collect, a named trick on a named spot, a hidden find? Its goals send the player into the park, and
  this game's must work without one. [inferred: from section 3.2 and R18]
- **Q-founder-6** (LN263; T3): What is the special meter in a card turn, filled by tricks and emptied by a bail? How
  does it sit beside the owner's big trick that skips Chaos's cost? [inferred: from section 3.2 and R11]
- **Q-founder-7** (LN261, LN274; T2): How is the collector's "off his ground" said so that it is the game's own and
  not the series' bail line "Stay off my lawn!"? [inferred: from section 1 and R29]
- **Q-founder-8** (B5.25-kind; T6, A3): Which parts of the display (the chain's string, the meter, the balance, the
  timer) does the game show so a skating player knows the kind at a glance? No source read gives the founder's layout
  to copy. [inferred: from section 6 and R9]

## Not reached

- The end-of-session screen's words and layout: tried the publisher's support pages, the fan wiki (its pages and
  api.php), Wikipedia, GameSpot's review, four guide sites and a search for speed-run guides; none describes it.
- The display's layout and type: no text source read describes them; the store's six screenshots show none; no video
  was watched.
- IGN's review: the page refused (403); its API was not tried, and the browser was not used, as GameSpot's review
  covered the same ground.

## References

| Id | Site | Title | Read | Used for |
|---|---|---|---|---|
| R1 | Tony Hawk's Games Wiki | Tony Hawk's Pro Skater 1 + 2 | 2026-12-13, api.php, revision 21988 | release dates and platforms; the bail's rewind effect "to save time"; changes from the originals |
| R2 | Steam store, app 2395210 | Tony Hawk's Pro Skater 1 + 2 | 2026-12-13, appdetails; screenshots in its list at places 0 to 5 (ss_de7db46ee5f6164dfdb467ad1659f7981e285824, ss_866a178397cc58e5578e39e19c2233b05528d720, ss_ccc432a7c5c36283b40dc2460de7f0c40ad29e02, ss_98797b019081480c5a788f9557355b87d4bfc8bf, ss_ec25ed04ad1213a8fc7a5d7555ee661db7876eea, ss_7433f500da1eb802c52bb71b02fdb72326246651), viewed in a cache outside the repository | the store's description; the screenshots show no display |
| R3 | Activision Support | The Tony Hawk's Pro Skater 1 + 2 Tours | 2026-12-13, page, dated 09/03/20 | tours and parks, unlock order, stat points, Free Skate, Single Session, Speed Runs |
| R4 | Activision Support | Tony Hawk's Pro Skater 1 + 2 Advancement and Customization | 2026-12-13, page | the Hub's top bar, XP, cash, Skate Shop, challenges, Skater, Profile |
| R5 | Activision Support | The Tony Hawk's Pro Skater 1 + 2 Lineup | 2026-12-13, page, dated 09/03/20 | skater select, Create-A-Skater, stats, trick slots |
| R6 | Activision Support | Tony Hawk's Pro Skater 1 + 2 Scoring and Combos | 2026-12-13, page, dated 09/03/20 | the chain's scoring; tutorials; loading-screen tips; the featured list |
| R7 | Activision Support | Tony Hawk's Pro Skater 1 + 2 Create a Park | 2026-12-13, page, dated 09/03/20 | Create-A-Park |
| R8 | Activision Support | Tony Hawk's Pro Skater 1 + 2 Multiplayer | 2026-12-13, page, dated 09/03/20 | multiplayer modes and playlists |
| R9 | Activision Support | Tony Hawk's Pro Skater 1+2 Accessibility | 2026-12-13, page, dated 10/28/20 | options, HUD Visibility, Game Mods, assists, the tutorial's lessons, trick remapping |
| R10 | Activision Support | Controls and Tricks in Tony Hawk's Pro Skater 1 + 2 | 2026-12-13, page, dated 06/23/21 | the session's aim; controls |
| R11 | English Wikipedia | Tony Hawk's Pro Skater 1 + 2 | 2026-12-13, api.php, revision 1348582445 | gameplay, development, reception |
| R12 | English Wikipedia | Tony Hawk's Pro Skater (video game) | 2026-12-13, api.php, revision 1390637432 | the first game's career, modes and makers' reasons |
| R13 | English Wikipedia | Tony Hawk's Pro Skater 2 | 2026-12-13, api.php, revision 1390637535 | the second game's modes, manuals, editors, gaps checklist, judges |
| R14 | English Wikipedia | Tony Hawk's | 2026-12-13, api.php, revision 1386322289 | the series' gameplay and history; arcade roots; licensed songs; Classic Mode |
| R15 | GameSpot | Tony Hawk's Pro Skater 1 + 2 Review – Lights Out! (Mat Paget, 2020-09-03) | 2026-12-13, the Wayback Machine's copy of 2020-09-03 (the page refused) | stat points, shared goals, challenges, the shop, restarts, the reacting music |
| R16 | GamesRadar+ | Tony Hawk's Pro Skater 1 + 2 adds more than 100 new challenges to help you level up (Connor Sheridan, 2020-11-05) | 2026-12-13, page | Solo Tour and Crew Tours; the level to 100 |
| R17 | PowerPyx | Tony Hawk's Pro Skater 1+2 Gap Locations (All Gaps) (2020-09-11) | 2026-12-13, page | the gaps list and its route; the hub's mode icons; 536 gaps |
| R18 | Push Square | Tony Hawk's Pro Skater 1 + 2: Mall - All Park Goals, Gaps, and Challenges | 2026-12-13, page | one park's goal list, stat points and unlock requirement |
| R19 | Push Square | Tony Hawk's Pro Skater 1 + 2 Guide: Tips, Tricks, and All Collectibles | 2026-12-13, page | the classic movesets and what they disallow |
| R20 | Push Square | Tony Hawk's Pro Skater 1 + 2: All Stat Points Locations | 2026-12-13, page | skater styles and where their stat points lie |
| R21 | Gamepressure | Tony Hawks Pro Skater 1+2: Starting tips | 2026-12-13, page | the tutorial's fifteen parts |
| R22 | Gamepressure | Tony Hawks Pro Skater 1+2: Character creation | 2026-12-13, page | Create-A-Skater's look options |
| R23 | Gamepressure | Tony Hawks Pro Skater 1+2: Park creation | 2026-12-13, page | Create-A-Park from the main menu |
| R24 | Tony Hawk's Games Wiki | Career Mode | 2026-12-13, api.php, revision 21841 | goals, the time limit across the series, the first game's loading screen |
| R25 | Tony Hawk's Games Wiki | Special Bar | 2026-12-13, api.php, revision 19145 | the special meter |
| R26 | Tony Hawk's Games Wiki | Balance Meter | 2026-12-13, api.php, revision 13738 | the balance meters across the series |
| R27 | Tony Hawk's Games Wiki | Combo | 2026-12-13, api.php, revision 13497 | the chain: base times multiplier |
| R28 | Tony Hawk's Games Wiki | Gap | 2026-12-13, api.php, revision 21026 | gaps, their blue text and camera sound, and why |
| R29 | Tony Hawk's Games Wiki | Bail | 2026-12-13, api.php, revision 25204 | bails and the series' bail lines |
| R30 | Tony Hawk's Games Wiki | Single Session | 2026-12-13, api.php, revision 21840 | two minutes, the chain past the timer, Retry, cash by score |
| R31 | Tony Hawk's Games Wiki | Free Skate | 2026-12-13, api.php, revision 21839 | Free Skate's purpose |
| R32 | Tony Hawk's Games Wiki | Competition | 2026-12-13, api.php, revision 21885 | competition rules and parks |
| R33 | Tony Hawk's Games Wiki | Create-A-Park | 2026-12-13, api.php, revision 21866 | the park editor's history |
| R34 | Tony Hawk's Games Wiki | Create-A-Skater | 2026-12-13, api.php, revision 25226 | the skater editor's history |
| R35 | Tony Hawk's Games Wiki | Horse | 2026-12-13, api.php, revision 22734 | H-O-R-S-E's rules and origin |
| R36 | Game Developer | The History of Tony Hawk's Pro Skater: Ollies, Grabs, and Grinds (Bill Loguidice and Matt Barton, 2009-03-10) | 2026-12-13, page | the first game's career and tapes; reverts; the fourth game's timer |
| R37 | The Ringer | Tricks, Kickflips, and Thumbsticks: An Oral History of the Making of 'Tony Hawk's Pro Skater' (Anthony John Agnello, 2019-08-30) | 2026-12-13, page | the soundtrack as the game's personality; level sketches |
| R38 | Press Start | We Got To Chat With Iron Galaxy About Bringing Tony Hawk's Pro Skater 3+4 To Life (2025-05-09) | 2026-12-13, page | the two-minute timer and its stretch |
| R39 | Red Bull | The Wrap Up: Tony Hawk's Pro Skater 1 & 2 interview - the old is new again (Stephen Farrelly; page dated 07/10/2024, written before the 2020 release) | 2026-12-13, browser (the page refused; the Wayback copy held no text) | the design lead's aims: authenticity and the later tricks |
