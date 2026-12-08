# One tuning: extra loose, dialled slightly down

The design for the first game's one tuning (BRIEF 5.19, 2026-12-08). The owner played extra loose on Hard, liked it,
found it "a bit too OP", and asked for one tuning: extra loose dialled slightly down, with Regular and Hard as the only
choice. This stage measures and designs; it changes no game code. Lab scripts: `yard/notes/one-tuning-lab/`. Running
notes: `yard/notes/one-tuning.notes.md`. Branch yard-tune, cut from the trunk at 8fe59168.

Labels: **measured** (run here, size given), **inferred** (read from measurements), **guess**. Intervals are 95%.
"Hard" and "Regular" are the difficulties; "extra loose" is the tuning as it stands.

## The answer

The dial, from extra loose, moving as little as fixes each named fault:

| # | What | Extra loose now | After | Why (the measurement that names it) |
|---|---|---|---|---|
| 1 | The starters' upgraded faces | Jab+ 12, Duck+ 10, Rough Up+ 14 and 3 Exposed, Snoop+ Scry 5 draw 2, Sweet Talk+ 5, Case File+ draw 3, Gumshoe+ 8 / 7 | Loose's plain step: Jab+ 9, Duck+ 8, Rough Up+ 11 and 2 Exposed, Snoop+ Scry 4 draw 1, Sweet Talk+ 3, Case File+ draw 2 (still costs 0), Gumshoe+ 6 / 6 | The owner's ask ("stop doubling"). Every expert run spends its first five Study upgrades on the starters (the run policy's top scores); the owner's two act-end decks lose 3.5 and 8.1 HP a fight and 5.3-5.4 damage a turn to the plain step (section 3.3) |
| 2 | Dutch Courage, the card that doubles Grit | costs 0; gain 2 (3 upgraded) plus Drunk, then double | costs 1 on both faces (the upgrade's 1 energy pays it back); gain 1 plus Drunk, then double | The largest outlier of the card sweep in every act: Act 2 +5.7 / +9.0 HP a fight (base / upgraded) where rares sit at -2.5 (robust z +14 / +4.8); only the two changes together bring both faces into the rares' spread (-1.8 / -0.7 in Act 2, -0.1 / +0.7 in Act 3). The doubling itself stays |
| 3 | Jimmy (common) | 4 a hit (5 upgraded) | 3 a hit (4 upgraded), loose's | The one common over its rarity's spread in both Acts 1 and 2 (z +3.0 / +3.8 and +3.4 / +2.9 on HP / damage a turn) |
| 4 | The elites' card rewards | two screens: the elite's own (3 at elite odds) and its take (a power first, then 2 rares) | one screen of five, one taken: 3 at elite odds, a power, a rare | Replayed on the expert's 51 elites, the cards an elite gives are worth +1.3 HP a fight with two screens, +1.5 with the take alone, about +0.85 with five shown, -0.2 with its own reward alone. Five shown is the form that dials elites down (by about a third) while keeping a power on offer at every elite (section 3.5) |

Not dialled: the enemies (owner: a run short of Block was punished, and that is right; nothing here says a fight is
wrong), Dead to Rights' 2 Grit a scry, and the powers' numbers (section 4.3 gives why, with numbers).

What it does (section 4.2): PENDING v3 runs.

## 1. The owner's run, read

Run r-5dd89281 (2026-12-08, Hard, extra loose, seed 555024231): won, 53 of 70 HP, 2 h 18 min, 1,092 actions. It
replays on this tree (its content hash 585e444188bcfbd9 is this tree's extra loose), so `pnpm sim:runlog` and the lab
scripts read it here, not on a scratch build (measured: 0 refused, 1,092 decisions).

### The route

- Act 1: the cold open (day 1), Smoke Over Tar Street, Study, the Water Tower, Study, **the School on Cable Street**
  (elite, day 6), Study, **Twelve Dollars and a Watch** (elite, 8), Study, **Big Sal's office** (elite, 10), the Jungle,
  the Ledger Cage (boss).
- Act 2: the Gilded Bell, **the Deacon's Furnace** (elite, day 2), the Steward, Study, Union Hall, **Benny's Envelope**
  (elite, 6), Study, the Molly B., **Pour Night** (elite, 9), Study, Rosa, Sluice Gate Nine (boss).
- Act 3: the Civic Ball, **Ashworth's Mirrors** (elite, day 2), the Fence, the Lamplighters, Study, the Reading Room,
  **Every Death in Harrow** (elite, 7), **the Athenaeum Choir** (elite, 8), Rest, the Paddy Wagon, Coffee in the
  Jungle, Under Crown Hill (boss).
- Every elite (9 of 9). Days off: Study 8, the Fence 1, Rest 1. Study went to Case File, Shot of Rye, Filing System,
  Long Way Round, Dead to Rights, Snoop, The Long Con, Rough Up, Con Artist, two Bourbons, Mind Palace, Everybody Freeze,
  Throw Him Out, Loose Thread and Dutch Courage.

### Fights (measured, `read-runs.ts`)

| act.day | case | tier | turns | HP lost | biggest turn (turn) | Grit then | Block a turn |
|---|---|---|---|---|---|---|---|
| 1.1 | Somebody's Been in Her Room | normal | 3 | 0 | 18 (2) | 0 | 1.7 |
| 1.2 | Smoke Over Tar Street | normal | 5 | 1 | 0 | 0 | 5.4 |
| 1.4 | Chalk on the Water Tower | normal | 4 | 3 | 10 (3) | 0 | 6.5 |
| 1.6 | **The School on Cable Street** | elite | 14 | **33** | 48 (5) | 0 | 3.6 |
| 1.8 | Twelve Dollars and a Watch | elite | 3 | 1 | 63 (3) | 8 | 8.3 |
| 1.10 | Big Sal's Back Office | elite | 3 | 7 | 63 (2) | 4 | 2.7 |
| 1.11 | The Jungle Under the Viaduct | normal | 4 | 0 | 57 (3) | 4 | 5.8 |
| 1.12 | The Ledger Cage | boss | 3 | 0 | 199 (3) | 14 | 8.7 |
| 2.1 | Last Call at the Gilded Bell | normal | 3 | 0 | 58 (1) | 4 | 4.0 |
| 2.2 | The Deacon's Furnace | elite | 3 | 14 | 118 (3) | 10 | 5.7 |
| 2.3 | The Steward in the Footing | normal | 3 | 0 | 52 (3) | 10 | 3.3 |
| 2.5 | Union Hall, Thursday Night | normal | **2** | 0 | 78 (1) | 9 | 5.0 |
| 2.6 | Benny's Envelope | elite | **2** | 0 | **269 (2)** | 14 | 6.5 |
| 2.8 | Crates Off the Molly B. | normal | **2** | 0 | 88 (2) | 10 | 3.0 |
| 2.9 | Pour Night | elite | **2** | 5 | 165 (2) | 13 | 2.0 |
| 2.11 | Rosa Hears Things | normal | **2** | 0 | 188 (2) | 8 | 2.5 |
| 2.12 | Sluice Gate Nine | boss | 4 | **20** | **385 (3)** | 19 | 3.0 |
| 3.1 | The Civic Improvement Ball | normal | 4 | **15** | 139 (4) | 32 | 2.2 |
| 3.2 | Ashworth's Mirrors | elite | 3 | 10 | 202 (3) | 17 | 3.0 |
| 3.4 | The Lamplighters' Round | normal | **2** | 0 | 106 (2) | 4 | 0.0 |
| 3.6 | The Reading Room | normal | **2** | **19** | 239 (2) | 16 | 4.5 |
| 3.7 | Every Death in Harrow | elite | 4 | **18** | 310 (3) | 18 | 6.8 |
| 3.8 | The Athenaeum Choir | elite | 5 | **16** | 245 (4) | 29 | 11.4 |
| 3.10 | The Paddy Wagon | normal | **2** | 0 | 212 (2) | 11 | 11.0 |
| 3.11 | Coffee in the Jungle | normal | **2** | 0 | 125 (1) | 10 | 0.0 |
| 3.12 | Under Crown Hill | boss | 3 | 0 | 315 (2) | **66** | 8.0 |

- **Where a fight ended in two turns**: 9 of 26, two of them elites (Benny's Envelope: 40 then 269; Pour Night: 63
  then 165) and every Act 3 ordinary fight after day 3. From Act 2 on, no ordinary fight lasted past turn 3.
- **The named turns**: Sluice Gate Nine, turn 3: 385 damage in one turn of 28 plays and 8 scries (rule 160 stops a turn
  at 30 plays), built on Case File+, Dead to Rights+, Shot of Rye+, Long Way Round+ (a card a
  scry), Snoop+, four Bourbons and Coffee Royales (energy, scry 3, draw), Black Coffee+, Shoe Leather (scry 2), Smoking
  Gun (Both) twice, Jimmy twice and Throw Him Out+ twice: each scry 2 Grit, Grit 19 by the turn's end, 21 hits. Benny's
  Envelope turn 2: 269 at Grit 14 over 14 hits. Under Crown Hill turn 2: Dutch Courage+ doubled 31 Grit to 62, then
  Smoking Gun, Flurry+ and Throw Him Out+ dealt 315.
- **Where he was hurt, and why**: the School on Cable Street (day 6, before any Grit: 14 turns, 33 HP, 3.6 Block a
  turn); then single turns: the Civic Ball's 15 on turn 4 (Block 2.2 a turn), the Reading Room's 25 on turn 2, Every
  Death in Harrow's 18, the Athenaeum Choir's 16 (entered at 21 HP, left at 5), Sluice Gate's 19 on turn 4. His deck
  held two Ducks, Gumshoe, Filing System+ (Block a spend) and, late, Fire Escape+: 0 to 11 Block a turn. These are the
  "not enough block" fights; the enemies did what they say.
- **Grit, and what gave it** (measured, each gain read from the event that caused it): Dead to Rights 230 (62%; a
  scry gives 2), Dutch Courage's doublings 89 (24%; five Act 3 fights: 8 to 16 to 32 at the Civic Ball, 31 to 62 at the
  last boss), Method 33 (a Hunch gives 3), Mean Drunk 16 (a drink gives 2). Highest Grit: Act 1 14, Act 2 28, Act 3 79.
  Grit's share of his damage (the turn's highest Grit times its hits, an upper bound): Act 1 about 20% (49% at the
  boss), Act 2 about 50%, Act 3 50-67% (past 100% at the last boss, overkill).
- **Deck and relics at each act's end**:
  - Act 1 (HP 44 after the boss; 23 cards): Bourbon, Case File+, Clear Your Head, Coffee Royale, Con Artist, Dead to
    Rights+, 2 Duck, Filing System+, Get Under His Skin, Gumshoe, Hangover, 2 Jab, Long Way Round+, Rough Up+, Shoe
    Leather, Shot of Rye+, Smoking Gun, Snoop+, Sweet Talk, The Long Con+, Throw Him Out. Relics: Bar Tab, Dime Novel,
    Thermos, Late Hours.
  - Act 2 (HP 50; 33): adds Airtight Case+, Black Coffee+, a second Bourbon (both upgraded), a second Coffee Royale, Con
    Artist+, Double Shift, Dutch Courage, Everybody Freeze+, Jimmy, Method+, Mind Palace+, Throw Him Out+. Relics add
    Ashtray, Union Card, Pawn Ticket, Blank Check.
  - Act 3 (HP 53; 43): adds Black Coffee, a second Con Artist, a second Dead to Rights, Dutch Courage+, Fire Escape+,
    Flurry+, Inside Job+, Loose Thread+, Mean Drunk+, Needle Beer+, Spit on Your Hands+, a second The Long Con+; Sweet
    Talk removed. Relics add Swizzle Stick, Press Card, Flashlight, Reading Glasses, Bellboy's Tip.
- **Taken and passed**: 35 card screens, 32 cards taken. Every take offered a power first (9 of 9); he took the power
  4 times (Dead to Rights, The Long Con twice, Airtight Case) and a rare 4 times (Smoking Gun, Mind Palace, Double
  Shift, Con Artist); he passed Bad Temper+ at 3.8. Skipped: Haymaker / Sleeve Card / Squeeze (2.6), Bluff / Coffee
  Royale / Walk It Off (2.8).

### His choices against the expert's on the same states (measured, `owner-picks.ts`)

Between fights the expert's run policy agrees with him on 24 of 97 choices. Where they part:

- **Dead to Rights**: at 1.6 the policy would skip it (it scores -41 against a skip's 0). It never takes it in any run
  (0 of 33 expert runs hold one). His Grit was 62% Dead to Rights.
- **Elites**: the policy scores every optional elite below an ordinary case (Big Sal -105, the School -129, the
  Deacon's Furnace -143) and takes them only when forced; he took all nine.
- **Days off**: the policy prefers the Fence to Study on most days (194-318 against 188-192); he studied 8 times.
- **Powers**: the policy takes every power but Dead to Rights (The Long Con 348-397, Bad Temper 388, Airtight Case
  218-225); he passed two Long Cons and a Bad Temper for rares.

In fights: PENDING (sim:runlog's compare against the expert, `compare.jsonl`; it rolls out each disagreement and had
not finished).

## 2. How the harness plays extra loose

Whole three-act runs, dev seeds, the shipped players (`lab-runs.ts`, the same bots and run policy as `pnpm sim:runs`).
The machine was shared with four other runs, so sizes are 33 to 100 runs a line.

| player | Hard won | n | Act 1 / 2 / 3 boss: HP left (median) | every elite in an act (Act 1 / 2 / 3) | builds at the end | biggest turn at the Act 1 / 2 / 3 boss (median) |
|---|---|---|---|---|---|---|
| greedy (one play at a time) | 10.0% [5.5, 17.4] | 100 | 21 / 27 / 45 | 3% / 20% / 70% | bruiser 29, grifter 26, scholar 18 | 70 / 107 / 176 |
| mid (the turn search at fallible 10) | 16.7% [9.3, 28.0] | 60 | 11 / 11 / 47 | 0% / 5% / 70% | bruiser 25, grifter 13, scholar 10 | 75 / 101 / 185 |
| expert (the turn search, the fitted run policy) | 54.5% [38.0, 70.2] | 33 | 43 / 28 / 48 | 0% / 21% / 78% | bruiser 13 (won 9), grifter 13 (won 4) | 79 / 110 / 183 (max 385) |
| expert, Regular | PENDING | | | | | |
| the owner's line (the expert, his four cards preferred, every elite from day 6) | 2 of 27 (three elite forms, 9 each) | 27 | 10 / 6 / 25 | 71% / 67% / 100% | grifter, bruiser | |
| the owner | won, 53 HP | 1 | 44 / 50 / 53 HP after each boss | 100% | legwork-grifter (Dead to Rights, The Long Con, Con Artist) | 199 / 385 / 315 |

- **The expert's builds**: every run holds a power by its end (Bad Temper 28 of 33, The Long Con 30, Airtight Case 23,
  On the Payroll 15, Dead to Rights 0), and by Act 3 three to eight copies of the five (three Bad Tempers and two Long
  Cons; three Long Cons and two Airtight Cases). Its Grit comes from stacked Bad Tempers and Dutch Courage (15 of 33
  runs play it): highest Grit at the Act 3 boss median 66, P90 173. Grit's share of its damage: Act 1 6-22%, Act 2
  19-29%, Act 3 46-80%. It ends with 42 cards.
- **Where it dies**: Act 3 (11 of 15 deaths), at low HP and in ordinary fights as often as at elites and bosses (the
  Reading Room, Stop Press, the Man in the Rain): it never rests (0 Rests a run, every line), so Act 3's attrition
  takes it. Act 3's elites take it 17 turns and its boss 34 (the boss's arrivals), at 5-6 HP each: its deck kills
  slowly and blocks well.
- **Do the players find what he found?** No. The run policy never takes Dead to Rights and avoids optional elites, so
  none of the shipped players builds his deck. Forced into his line (his four cards preferred, every elite from day 6)
  the expert wins 2 of 27: its Act 1 elites cost 17.9 HP each (the expert's own route: 6.8; his: 1 to 33), it reaches
  the Act 1 boss with 10 HP (median) and never rests. It has the engine (Grit at the Act 2 boss median 20, his 19-28)
  but not his routing and resting.
- **What that means for their numbers**: the players are far below the owner on this tuning. The expert's 54.5% on
  Hard is a floor for a strong player, not a measure of optimal play; its win rate moves with how fast and how safely
  a deck builds, not with how high a built deck goes. So the dial below is set on the pieces (sections 3 and 4.1, the
  lab) and on the owner's own decks (4.1), and the players' runs check that it does not break the game for them
  (4.2): the expert's Hard win rate falling far would say the dial took too much.

## 3. Each piece alone

The strategy lab (`packages/discover`'s Lab and Pool, `lab-cards.ts`, `lab-dials.ts`): a build plays fixed fights on
fixed shuffles, every arm on the same ones, read as paired differences. Shells: the expert's own decks (and relics) as
it started each act's first elite, the three nearest the median deck size, one a build where it could (Act 1: 18
cards, two grifters and a scholar; Act 2: 28 cards, two bruisers and a grifter). Fights: that act's three elites and
its boss at 55 HP. Measures: HP left (a loss counts -28), damage a turn, HP kept a turn. The sweep uses the greedy
pilot (20 times faster than the turn search under this load); the turn search confirms where named.

### 3.1 Cards: what is over its rarity's spread

PENDING the Act 3 rows. Acts 1 and 2 (greedy, 48 fights an arm, every reward card, both faces):

| | Act 1 base: median HP left (MAD) | Act 2 base |
|---|---|---|
| common | -4.8 (5.6) | -1.2 (1.6) |
| uncommon | -4.1 (7.6) | -1.1 (1.3) |
| rare | -5.4 (6.3) | -2.5 (0.6) |

A card added to a median deck mostly dilutes it; the spread is the yardstick. Over it, by robust z (median and MAD of
the card's rarity), on HP left and on damage a turn:

| card | rarity | Act 1 HP left (z) / damage a turn (z) | Act 2 | verdict |
|---|---|---|---|---|
| Dutch Courage | rare | +17.6 (+3.7) / +4.6 (+11.0) | +5.7 [0.9, 10.5] (+14) / +3.2 (+3.6) | over, both acts: dialled (item 2) |
| Dutch Courage+ | rare | +19.5 (+3.3) / +6.9 (+12.7) | +9.0 [4.5, 13.5] (+4.8) / +4.9 (+6.1) | over, both acts |
| Jimmy | common | +12.1 (+3.0) / +2.6 (+3.8) | +4.1 (+3.4) / +1.4 (+2.9) | over, both acts: dialled (item 3) |
| Jimmy+ | common | +11.8 (+2.1) / +3.3 (+4.3) | +3.9 / +1.8 (+3.1) | over on damage |
| The Long Con+ | uncommon | +20.5 (+2.1) / +6.0 (+3.4) | +4.4 (+2.1) / +2.7 (+2.6) | a power: high, not over on HP |
| Airtight Case | uncommon | +12.6 (+2.2) / +5.4 (+4.5) | -0.8 (+0.2) / +2.2 (+2.5) | a power: over on damage in Act 1 only |
| Bad Temper | uncommon | +8.0 (+1.6) / +4.7 (+4.0) | +0.7 (+1.3) / +1.4 (+1.7) | a power: over on damage in Act 1 only |
| On the Payroll | uncommon | +12.0 (+2.1) / +3.0 (+2.6) | -0.1 / +0.7 | in spread |
| The Fix Is In | rare | +13.7 (+3.0) / +2.0 (+5.9) | -4.8 / -0.7 | Act 1 only (unchanged from loose): not dialled |
| Con Artist | rare | +5.3 (+1.7) / +1.5 (+4.8) | -3.0 / +0.8 | Act 1 damage only: not dialled |
| Everybody Freeze | rare | +3.0 / -0.3 | +3.5 [-1.5, 8.5] (+10, a narrow spread) / -0.1 | interval across zero: not dialled |
| Dead to Rights | uncommon | -5.2 / 0.0 | -4.1 / -1.2 | under the spread in a median deck (a build-around) |

### 3.2 The powers

- Alone (above): The Long Con, Airtight Case, Bad Temper and On the Payroll sit at z +1.6 to +2.3 on HP among the
  uncommons and +2.6 to +4.5 on damage a turn in Act 1 (they were rares on loose; extra loose made them uncommon and
  put one first in every elite's take). In Act 2 they sit inside the spread on HP.
- A second copy (turn search, Act 2 shells, 36 fights an arm): Bad Temper -0.6 one copy, -1.7 two; The Long Con -1.8
  and -1.8; Dead to Rights -0.5 and -2.3; Airtight Case -2.6 and -5.0 HP (+2.2 and +3.8 a turn); On the Payroll -0.5 and
  +1.3. No second copy adds HP in Act 2's fights.
- How often they come: the expert ends a run with 3 to 8 copies of the five; elites alone hand it 3.4 a run (the
  take's power first, taken 161 of 173 times it was shown).

### 3.3 The starters' upgrades, doubled against a plain step

- The expert's Study: by Act 1's day 10 every one of 33 runs has upgraded the same five (Case File, both Ducks,
  Gumshoe, Rough Up): the run policy scores the starters' doubled faces highest of all upgrades (1080).
- One upgrade's worth in the expert's Act 1 decks (turn search, 48 fights an arm), extra loose / the plain step: Case
  File+ 10.3 / 11.5 HP a fight, Gumshoe+ 4.2 / 7.1, Rough Up+ 4.7 / 5.6, Duck+ 1.1 / 1.6, Jab+ 4.0 / PENDING. In Act 1's
  fights the two steps are within each other's intervals: Case File+'s worth is its cost of 0, not its third card.
- On whole decks (greedy, 32 fights a deck), the plain step against the doubled faces: the owner's deck leaving Act 1
  -3.5 HP a fight [-6.1, -0.8], -5.4 damage a turn, his biggest turn -5 of 87; the owner's deck leaving Act 2 -8.1
  [-13.5, -2.6], -5.3 a turn, -18 of 137; the expert's Act 2 deck -1.6 [-4.2, 1.1], -1.2 a turn. The doubled faces feed
  the long engine turn (Snoop+ draws 2 and scries 5, Case File+ draws 3): the owner's "this just plays in".

### 3.4 Grit

- **A point's worth, by when it comes** (turn search; a lab relic gives 3 Grit at the start of turn 1, 3 or 6; 36
  fights an arm): Act 1: turn 1 +4.0 HP [0.7, 7.3] and +3.6 damage a turn; turn 3 +4.1 and +3.1; turn 6 +2.6 and +0.7.
  Act 2: turn 1 +3.5 [-0.4, 7.4] and +4.2; turn 3 +1.7 and +2.7; turn 6 +0.6 and +0.1. A point on turn 1 is worth about
  1.2 HP a fight and 1.2-1.4 damage a turn; by turn 6 the fight is mostly over. Brass Knuckles' 2 at the start: +3.8
  (Act 1), +2.9 (Act 2).
- **Read off whole runs** (`grit.py`, the expert): a point gained by turn 1 meets 3.6 / 13.5 / 19.1 attack hits in Act
  1's ordinary / elite / boss fights, 7.9 / 15.2 / 17.6 in Act 2, 11.4 / 23.7 / 86 in Act 3; by turn 3, 0.9 / 8.8 /
  15.1, 3.8 / 8.6 / 13.3, 5.3 / 16.1 / 81. Act 3 is where Grit pays: long fights with many hits (the expert's Act 3
  boss fights run 34 turns), so Grit is 46-80% of the expert's Act 3 damage and 50-67% of the owner's.
- **What scales it**: each Grit source a step up on extra loose (Dead to Rights 2 a scry, Method 3 a Hunch, Mean Drunk
  2 a drink, Bad Temper 3 a turn, Brass Knuckles 2) and the doubler. In the owner's run, Dead to Rights gave 62% and
  the doubler 24%; in the expert's, stacked Bad Tempers and the doubler.
- **The doubler** (Dutch Courage), its dials in the expert's decks (greedy, 48 fights an arm), base / upgraded HP left:
  Act 2: extra loose +5.7 / +9.0; gain back to 1: +2.6 / +4.5; cost 1: -0.5 / +4.9; both: -1.8 / -0.7. Act 3: gain 1
  +2.1 / +4.1; cost 1 +0.8 / +1.9; both -0.1 / +0.7. On the expert's Act 2 deck that holds it: both together -1.8 HP a
  fight, its biggest turn -8.8 of 62.
- **Dead to Rights** in the owner's deck leaving Act 1 (greedy): 1 Grit a scry costs it 3.5 HP a fight [-8.0, 0.9],
  4.8 damage a turn and 15 of its biggest turn's 87; costing 2 (1 upgraded) instead: -1.9, -3.3 a turn, -7.

### 3.5 The elites' card rewards

Replayed on the same offers: the expert's 51 elites on dev[150..161) recorded both of each elite's card screens with
the run policy's score of every option; each form's pick is the one the same player makes, and each card is valued by
the card sweep (HP a fight in that act's elite and boss fights) (`elite_forms.py`).

| form | HP a fight, the elite's picks summed (Act 1 / 2 / 3; all) | powers taken a run |
|---|---|---|
| two (now): its own 3 at elite odds, then the take (a power, 2 rares) | +1.7 / +1.4 / +1.0; +1.3 | 3.36 |
| one: its own reward alone | -0.1 / -0.5 / -0.0; -0.2 | 0.18 |
| one drawn rarer: the take alone | +1.8 / +1.8 / +1.0; +1.5 | 3.18 |
| one from a wider choice: five shown (its own 3, the power, one rare), one taken | +0.5 to +1.4 / -0.1 to +1.7 / +0.9; +0.4 to +1.3, about +0.85 | 3.0 to 3.36 |
| a card and an upgrade: its own reward and one upgrade | +0.6 / +0.3 / +0.7; +0.5 | 0.18 |

(The five-shown range: the take's lower- or higher-scored rare shown; a screen shows one at random, so the value is
about the mean.) Tried in whole runs too, on the owner's line (9 runs a form: two 1 won, the take alone 1, five shown
0): that line loses for its own reasons (section 2), so these runs say nothing between the forms.

- **The second card is not where an elite's value is**: the take carries it. The own reward's pick adds about nothing
  on average (a card added to a 28-card deck mostly dilutes it), so "the take alone" is no dial-down at all (+1.5
  against +1.3); "its own reward alone" removes the elite's card value and nearly every power before the boss.
- **Route value and every elite**: the expert's route policy takes optional elites rarely (every elite in Act 1: 0
  of 33 runs; Act 2: 21%; Act 3: 78%, where the act's leads leave fewer ordinary cases), and its Act 1 and 2 elites
  cost it 9.4 and 8.3 HP a fight. The owner took all nine. The policy does not see a reward's form, so its share of
  every-elite runs cannot move with the form; what moves is what an elite pays, above.

## 4. The design

### 4.1 The dial, item by item

PENDING final numbers (the chosen dial on whole decks and in whole runs).

### 4.2 What it does

PENDING.

### 4.3 What is not dialled, and why

1. **The enemies.** The owner: a run short of Block was punished, and that is right. His hurt fights were single big
   turns into a deck with 0-11 Block a turn; the players' deaths are attrition with no rests, spread over many Act 3
   cases with no one fight standing out. No measurement here says a fight is wrong.
2. **Dead to Rights' 2 Grit a scry.** It made 62% of the owner's Grit, but by itself it sits under its rarity's spread
   in a median deck (Act 1 -5.2, Act 2 -4.1 HP a fight; z about -1 to -2): it is a build-around whose cost is the
   build (a scry engine), the strength the owner's own winning line was made of. The rules: trim the piece over its
   rarity's spread, never the best line for variety, and a strong thing keeps its strength where it carries a cost.
   What fed his engine is dialled instead: Snoop+ and Case File+ (the starters' doubled faces) and the doubler.
   Measured if the owner still finds it strong: 1 Grit a scry costs his Act 1 deck 3.5 HP a fight and 15 of its
   biggest turn's 87; costing 2 costs 1.9 and 7.
3. **The powers' numbers** (Bad Temper 3, The Long Con 4, Airtight Case 3 and 3, On the Payroll 1, Dead to Rights 2).
   They are the decks' Demon Forms, built to spike (BRIEF 5.10); alone they sit within about two robust deviations of
   the uncommons on HP, and a second copy adds nothing measurable in Act 2. Fewer of them arrive under the dial (the
   elites' one screen), and what fed them most (the starters, the doubler) is dialled. Next if the owner still finds
   them strong: The Long Con back to 3 Bleeding (the top uncommon in both acts) and Airtight Case's damage back to 2 and
   2 (the top on damage a turn in Act 1).

### 4.4 Targets after the dial

PENDING.

### 4.5 What moves in the wiki, and which records are re-recorded

PENDING.
