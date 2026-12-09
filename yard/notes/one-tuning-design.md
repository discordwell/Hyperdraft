# One tuning: extra loose, dialled slightly down

The design for the first game's one tuning (BRIEF 5.19, 2026-12-08). The owner played extra loose on Hard, liked it,
found it "a bit too OP", and asked for one tuning: extra loose dialled slightly down, with Regular and Hard as the only
choice. This stage measures and designs; it changes no game code. Lab scripts: `yard/notes/one-tuning-lab/` (each
says how to run it). Running notes, with every reading as it came: `yard/notes/one-tuning.notes.md`. Branch
yard-tune, cut from the trunk at 8fe59168.

Labels: **measured** (run here, size given), **inferred** (read from measurements), **guess**. Intervals are 95%.
"Extra loose" is the tuning as it stands; "the dial" is the change below; "v5" is the lab's name for it
(`games.ts`).

## The answer

Four changes, each from extra loose, each the least move that fixes the fault named beside it:

| # | What | Extra loose now | After the dial | The measurement that names it |
|---|---|---|---|---|
| 1 | The starters' upgrades stop doubling | Jab+ 12, Duck+ 10, Gumshoe+ 8 damage, Snoop+ draws 2, Sweet Talk+ 5, Rough Up+ 3 Exposed | Jab+ 11, Duck+ 9, Gumshoe+ 7 damage, Snoop+ draws 1, Sweet Talk+ 3, Rough Up+ 2 Exposed. Unchanged because they do not double: Rough Up+ 14, Gumshoe+ 7 Block, Snoop+ Scry 5, Case File+ (costs 0, draws 3) | The owner's ask. Every expert run spends its first Study upgrades on the starters (all 33 by Act 1's day 10); the doubled faces feed the long engine turn (Snoop+'s second card). Loose's plain step instead costs the expert's own Act 1 decks 8.1 HP a fight (mean of four; one deck 20.9), and with items 2 to 4 it cost the greedy line 6.0 points of wins: far more than slight. This least move costs those decks 2.0, and the greedy line 1.0 with items 2 to 4 (section 3.3, 4.2) |
| 2 | Dutch Courage, the card that doubles Grit | costs 0; gain 2 (3 upgraded) plus 1 a Drunk, then double your Grit | costs 1 on both faces (the upgrade's "gain 1 energy" pays it back); gain 1 plus 1 a Drunk, then double | The largest outlier of the card sweep in every act: Act 1 +17.6 / +19.5 HP a fight (base / upgraded; robust z +3.7 / +3.3 on HP, +11.0 / +12.7 on damage a turn), Act 2 +5.7 / +9.0 where rares sit at -2.5 (z +14 / +4.8), Act 3 +3.1 / +3.8 (top rare). Only both changes together bring both faces into the rares' spread (Act 2 -1.8 / -0.7, Act 3 -0.1 / +0.7). The doubling itself stays |
| 3 | Jimmy (common) | 4 a hit (5 upgraded) | 3 a hit (4 upgraded), loose's | The one common over its rarity's spread in Acts 1 and 2 (z +3.0 / +3.8 and +3.4 / +2.9 on HP / damage a turn); inside it in Act 3 |
| 4 | The elites' card rewards: one screen | two screens: the elite's own (3 at elite odds), then its take (a power first, 2 rares) | one screen of five, one taken: a power, a rare and 3 at elite odds | Replayed on the expert's 51 elites, the cards an elite gives are worth +2.6 HP a fight with two screens, +2.8 with the take alone, about +2.25 with five shown, +0.6 with its own reward and an upgrade, -0.2 with its own reward alone. Five shown is the one form that dials elites down (about a seventh overall, two fifths in Act 2) and keeps a power on offer at every elite (section 3.5) |

Not dialled: the enemies (the owner: a run short of Block was punished, and that is right; nothing here says a fight
is wrong), Dead to Rights' 2 Grit a scry, and the powers' numbers (section 4.3 gives why and the next lever for each).

What the dial does (section 4.2): the expert on Hard 54.5% to 52.6% (paired -4.5 [-24.8, +15.8] points; n 33 and
38), its biggest boss turn's P90 198 to 166 and its largest 385 to 319, its decks 42 cards to 36; the owner's own decks
lose 2.3 and 6.0 HP a fight and about a tenth of their biggest turn and still win; mid 16.7% to 13.3%, greedy 10.0% to
9.0%. Watch item: the expert's Act 1 deaths, 0 of 33 to 4 of 38 (section 4.4).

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
- Every elite (9 of 9). Days off: Study 8, the Fence 1, Rest 1. Study upgraded Case File and Shot of Rye (day 3),
  Filing System and Long Way Round, Dead to Rights and Snoop, The Long Con and Rough Up, Con Artist and Bourbon, Mind
  Palace and Bourbon, Everybody Freeze and Throw Him Out, Loose Thread and Dutch Courage.

### Fights (measured, `read-runs.ts`)

| act.day | case | tier | turns | HP lost | biggest turn (on turn) | Grit then | Block a turn |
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

- **Fights over in two turns**: 9 of 26, two of them elites (Benny's Envelope: 40 then 269; Pour Night: 63 then
  165). From Act 2 on, no ordinary fight went past turn 3.
- **The named turns**: Sluice Gate Nine, turn 3: 385 damage in one turn of 28 plays and 8 scries (rule 160 stops a
  turn at 30 plays), built on Case File+, Dead to Rights+, Shot of Rye+, Long Way Round+ (a card a scry), Snoop+,
  Bourbons and Coffee Royales (energy, a scry, a card), Black Coffee+, Shoe Leather (Scry 2), Smoking Gun (Both),
  Jimmy and Throw Him Out+: every scry 2 Grit, Grit 19 by the turn's end, 21 hits. Benny's Envelope, turn 2: 269 at
  Grit 14 over 14 hits. Under Crown Hill, turn 2: Dutch Courage+ doubled 31 Grit to 62, then Smoking Gun, Flurry+ and
  Throw Him Out+ dealt 315.
- **Where he was hurt, and why**: the School on Cable Street (day 6, before any Grit: 14 turns, 33 HP, 3.6 Block a
  turn); then single turns: the Civic Ball's 15 on turn 4 (Block 2.2 a turn), the Reading Room's 25 on turn 2, Every
  Death in Harrow's 18, the Athenaeum Choir's 16 (in at 21 HP, out at 5), Sluice Gate's 19 on turn 4. His deck held
  two Ducks, Gumshoe, Filing System+ (Block a spend) and, late, Fire Escape+: 0 to 11 Block a turn. These are the
  "not enough block" fights, and the enemies did what their intents said.
- **Grit, and what gave it** (each gain read from the event that caused it): Dead to Rights 230 (62%; 2 a scry),
  Dutch Courage's doublings 89 (24%; five Act 3 fights: 8 to 16 to 32 at the Civic Ball, 31 to 62 at the last boss),
  Method 33 (3 a Hunch), Mean Drunk 16 (2 a drink). Highest Grit: Act 1 14, Act 2 28, Act 3 79. Grit's share of his
  damage (the turn's highest Grit times its hits, an upper bound): Act 1 about 20% (49% at the boss), Act 2 about 50%,
  Act 3 50-67%.
- **Deck and relics at each act's end**:
  - Act 1 (44 HP after the boss; 23 cards): Bourbon, Case File+, Clear Your Head, Coffee Royale, Con Artist, Dead to
    Rights+, 2 Duck, Filing System+, Get Under His Skin, Gumshoe, Hangover, 2 Jab, Long Way Round+, Rough Up+, Shoe
    Leather, Shot of Rye+, Smoking Gun, Snoop+, Sweet Talk, The Long Con+, Throw Him Out. Relics: Bar Tab, Dime Novel,
    Thermos, Late Hours.
  - Act 2 (50 HP; 33): adds Airtight Case+, Black Coffee+, a second Bourbon (both upgraded), a second Coffee Royale,
    Con Artist+, Double Shift, Dutch Courage, Everybody Freeze+, Jimmy, Method+, Mind Palace+, Throw Him Out+.
    Relics add Ashtray, Union Card, Pawn Ticket, Blank Check.
  - Act 3 (53 HP; 43): adds Black Coffee, a second Con Artist, a second Dead to Rights, Dutch Courage+, Fire Escape+,
    Flurry+, Inside Job+, Loose Thread+, Mean Drunk+, Needle Beer+, Spit on Your Hands+, a second The Long Con+;
    Sweet Talk removed at the Fence. Relics add Swizzle Stick, Press Card, Flashlight, Reading Glasses, Bellboy's Tip.
- **Taken and passed** (every screen, offered and taken, is in `one-tuning-lab/out/owner-run.report.md`, "Offered and
  taken"): 35 card screens, 32 cards taken. Every take offered a power first (9 of 9); he took the power
  4 times (Dead to Rights, The Long Con twice, Airtight Case) and a rare 4 times (Smoking Gun, Mind Palace, Double
  Shift, Con Artist), and passed Bad Temper+ at 3.8. Skipped: Haymaker, Sleeve Card and Squeeze (2.6); Bluff, Coffee
  Royale and Walk It Off (2.8).

### His choices against the expert's on the same states (measured, `owner-picks.ts`)

Between fights, the expert's run policy agrees with him on 24 of 97 choices. Where they part:

- **Dead to Rights**: at 1.6 the policy would skip it (it scores -41 against a skip's 0). No expert run holds one (0
  of 33). It made 62% of his Grit.
- **Elites**: the policy scores every optional elite under an ordinary case (Big Sal -105, the School -129, the
  Deacon's Furnace -143) and takes them when the rules force it; he took all nine.
- **Days off**: the policy prefers the Fence to Study on most days (194-318 against 188-192); he studied 8 times.
- **Powers**: the policy takes every power but Dead to Rights (The Long Con 348-397, Bad Temper 388, Airtight Case
  218-225); he passed two Long Cons and a Bad Temper for rares.

In fights (measured, `owner-turns.ts`; sim:runlog's full compare of all 1,092 decisions did not finish in 80
minutes on this machine, so the first play of each turn stands for the plan): on 89 turns the expert, deciding on the
observation he saw, opens with the same card 34 times (38%). Where they part he opens with the engine (Long Way Round
9, Case File 9, Coffee Royale 4, Con Artist 4, Dead to Rights 3, The Long Con 3); it opens with an attack or a guard
(Rough Up 7, Sweet Talk 6, Duck 4, Gumshoe 4, Jab 4). Every turn, `one-tuning-lab/out/owner-turns.txt`.

## 2. How the harness plays extra loose

Whole three-act runs on dev seeds by the shipped players (`lab-runs.ts`: the same bots, run policy and seeds as
`pnpm sim:runs`). The machine was shared with four other runs and an expert run took 140 s of a thread (Act 3's long
fights), so sizes are 33 to 100 runs a line.

| player | Hard won | n | HP after the Act 1 / 2 / 3 boss (median) | every elite in Act 1 / 2 / 3 | builds at the end | biggest turn at the Act 1 / 2 / 3 boss (median) |
|---|---|---|---|---|---|---|
| greedy (one play at a time) | 10.0% [5.5, 17.4] | 100 | 21 / 27 / 45 | 3% / 20% / 70% | bruiser 29, grifter 26, scholar 18 | 70 / 107 / 176 |
| mid (the turn search at fallible 10) | 16.7% [9.3, 28.0] | 60 | 11 / 11 / 47 | 0% / 5% / 70% | bruiser 25, grifter 13, scholar 10 | 75 / 101 / 185 |
| expert (the turn search, the fitted run policy) | 54.5% [38.0, 70.2] | 33 | 43 / 28 / 48 | 0% / 21% / 78% | bruiser 13 (9 won), grifter 13 (4 won) | 79 / 110 / 183 (max 385) |
| expert, Regular | 44% (4 of 9) | 9 | 57 / 31 / 40 | 0% / 44% / 75% | bruiser, grifter | 72 / 93 / 146 |
| the owner's line (the expert, his four cards preferred, every elite from day 6) | 2 of 27 (three elite forms, 9 each) | 27 | 10 / 6 / 25 | 71% / 67% / 100% | grifter, bruiser | 88 / 131 / 105 |
| the owner | won, 53 HP | 1 | 44 / 50 / 53 (after each boss) | 100% | Dead to Rights, The Long Con, Con Artist | 199 / 385 / 315 |

- **The expert's builds**: every run holds a power by its end (Bad Temper 28 of 33, The Long Con 30, Airtight Case
  23, On the Payroll 15, Dead to Rights 0), by Act 3 three to eight copies of the five (three Bad Tempers and two Long
  Cons; three Long Cons and two Airtight Cases). Its Grit comes from stacked Bad Tempers and Dutch Courage (15 of 33
  runs play it): highest Grit at the Act 3 boss median 66, P90 173. Grit's share of its damage: Act 1 6-22%, Act 2
  19-29%, Act 3 46-80%. It ends with 42 cards.
- **Where it dies**: Act 3 (11 of 15 deaths), at low HP, in ordinary fights as often as elites and bosses (the
  Reading Room, Stop Press, the Man in the Rain). No line ever rests (0 a run), so Act 3's attrition takes it. Act 3's
  elites take it 17 turns and its boss 34 (the boss's arrivals) for 5-6 HP each: its deck blocks well and kills
  slowly. Regular is no easier for it so far (4 of 9; it dies in Act 3's ordinary fights there too).
- **Do the players find what he found?** No. The run policy never takes Dead to Rights and avoids optional elites, so
  no shipped player builds his deck. Forced into his line (his four cards preferred, every elite from day 6), the
  expert wins 2 of 27: its Act 1 elites cost 17.9 HP each (its own route 6.8; his 1 to 33), it reaches the Act 1 boss
  with 10 HP (median) and never rests. It has the engine (Grit at the Act 2 boss median 20; his 19-28) but not his
  routing or his rests.
- **What that means for their numbers**: on this tuning the players sit far below the owner. The expert's 54.5% on
  Hard is a floor for a strong player, not a reading of optimal play; it moves with how fast and how safely a deck
  builds, not with how high a built deck goes. It also cannot judge an upgrade it was not fitted on (section 3.3: under
  loose's starter faces it stops upgrading Case File, the best upgrade there is). So the dial is set on the pieces
  (section 3, the lab) and on the owner's own decks, and the players' whole runs check that the dial does not break the
  game for them (section 4.2).

## 3. Each piece alone

The strategy lab (`packages/discover`'s Lab and Pool, `lab-cards.ts`, `lab-dials.ts`): a build plays fixed fights on
fixed shuffles, every arm on the same ones, read as paired differences. Shells: the expert's own decks and relics as it
started each act's first elite, the three nearest the median size, one a build where it could (Act 1: 18 cards, two
grifters and a scholar; Act 2: 28 cards, two bruisers and a grifter; Act 3: 38-39 cards, two grifters and a bruiser).
Fights: that act's three elites and its boss at 55 HP. Measures: HP left (a loss counts -28), damage a turn, HP kept a
turn. The card sweep uses the greedy pilot (about 20 times faster than the turn search under this load; 48 fights an
arm); the turn search (T2) reads the starters, the powers' copies and Grit's worth.

### 3.1 Cards: what is over its rarity's spread

Every reward card in Acts 1 and 2, both faces (200 arms an act); 45 in Act 3 (the first twenty by name and every
candidate). A card added to a median deck mostly dilutes it, so its rarity's spread is the yardstick:

| base faces, HP left median (MAD) | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| common | -4.8 (5.6) | -1.2 (1.6) | -0.4 (1.1) |
| uncommon | -4.1 (7.6) | -1.1 (1.3) | -0.9 (0.9) |
| rare | -5.4 (6.3) | -2.5 (0.6) | -1.0 (2.7) |

Over it, by robust z (from the median and MAD of the card's rarity), HP left (z) / damage a turn (z):

| card | rarity | Act 1 | Act 2 | Act 3 | verdict |
|---|---|---|---|---|---|
| Dutch Courage | rare | +17.6 (+3.7) / +4.6 (+11.0) | +5.7 [0.9, 10.5] (+14) / +3.2 (+3.6) | +3.1 (+1.5) / +1.6 | over, every act: item 2 |
| Dutch Courage+ | rare | +19.5 (+3.3) / +6.9 (+12.7) | +9.0 [4.5, 13.5] (+4.8) / +4.9 (+6.1) | +3.8 (+1.9) / +1.7 (+2.8) | over, every act |
| Jimmy | common | +12.1 (+3.0) / +2.6 (+3.8) | +4.1 (+3.4) / +1.4 (+2.9) | -0.5 / -1.5 | over in Acts 1 and 2: item 3 |
| Jimmy+ | common | +11.8 (+2.1) / +3.3 (+4.3) | +3.9 / +1.8 (+3.1) | +0.1 / -0.7 | over on damage, Acts 1 and 2 |
| The Long Con+ | uncommon | +20.5 (+2.1) / +6.0 (+3.4) | +4.4 (+2.1) / +2.7 (+2.6) | -1.4 / +0.5 (+2.7) | a power: high, under +3 on HP |
| Airtight Case | uncommon | +12.6 (+2.2) / +5.4 (+4.5) | -0.8 / +2.2 (+2.5) | -3.8 (-3.2) / +2.5 (+6.7) | a power: damage high, HP not |
| Bad Temper | uncommon | +8.0 (+1.6) / +4.7 (+4.0) | +0.7 / +1.4 | -1.9 / +0.5 (+2.7) | a power: Act 1 damage only |
| On the Payroll | uncommon | +12.0 (+2.1) / +3.0 (+2.6) | -0.1 / +0.7 | -1.4 / -0.3 | inside |
| The Fix Is In | rare | +13.7 (+3.0) / +2.0 (+5.9) | -4.8 / -0.7 | -6.8 / -2.7 | Act 1 only (unchanged from loose): not dialled |
| Con Artist | rare | +5.3 / +1.5 (+4.8) | -3.0 / +0.8 | -5.7 / +1.9 | damage only: not dialled |
| Everybody Freeze | rare | +3.0 / -0.3 | +3.5 [-1.5, 8.5] (+10; a narrow spread) / -0.1 | +0.9 / -1.1 | interval across zero: not dialled |
| Dead to Rights | uncommon | -5.2 (-0.1) / 0.0 | -4.1 (-2.3) / -1.2 | -1.1 (-0.2) / -1.4 | at or under its rarity's median in a median deck (a build-around) |

### 3.2 The powers

- Alone (above): within about two robust deviations of the uncommons on HP in every act (they were rares on loose;
  extra loose made them uncommon and put one first in every take); above on damage a turn, Act 1 most.
- A second copy (T2, Act 2 shells, 36 fights an arm), one copy / two copies against the shell: Bad Temper -0.6 / -1.7
  HP; The Long Con -1.8 / -1.8; Dead to Rights -0.5 / -2.3; Airtight Case -2.6 / -5.0 (+2.2 / +3.8 a turn); On the
  Payroll -0.5 / +1.3. No second copy adds HP in Act 2's fights. Act 3 was not reached (T2 on Act 3 fights ran about 30
  s a fight under this load).
- How often they come: the expert ends with 3 to 8 copies of the five; elites alone hand it 3.4 a run (the take's
  power taken 39 of the 57 times it was shown on dev[150..161)).

### 3.3 The starters' upgrades, doubled against a plain step

- **Who studies them**: by Act 1's day 10 every one of 33 expert runs has upgraded the same five (Case File, both
  Ducks, Gumshoe, Rough Up); the run policy scores the starters' faces above every other upgrade (1080).
- **The step, on the expert's own Act 1 decks** (T2, four decks as they met Act 1's first elite, 16 fights each, the
  same cards and upgrades, only the faces changed), HP a fight against extra loose:

  | starters' faces | deck 1 | deck 2 | deck 3 | deck 4 (slow fixer) | mean |
  |---|---|---|---|---|---|
  | loose's plain step (Jab+ 9, Duck+ 8, Gumshoe+ 6 / 6, Rough Up+ 11 / 2, Snoop+ 4 / 1, Sweet Talk+ 3, Case File+ 0 / 2) | -4.8 [-9.3, -0.3] | -3.1 | -3.6 | -20.9 [-32.4, -9.4] | -8.1 |
  | a middle step (Jab+ 10, Duck+ 9, Gumshoe+ 7 / 6, Rough Up+ 13 / 2, Snoop+ 5 / 1, Sweet Talk+ 3, Case File+ 0 / 2) | -3.3 | -2.5 | -2.3 | -13.0 [-20.9, -5.1] | -5.3 |
  | **no doubling** (item 1) | -2.0 [-5.4, 1.4] | +2.2 | -1.4 | -6.6 [-14.0, 0.7] | **-2.0** |

- **In whole runs** (Hard, dev seeds, the same Study as the baseline's): the plain step with items 2 to 4 drops the
  greedy line from 10.0% to 4.0% (-6.0 [-11.4, -0.6]; Act 1 deaths 72 against 42). With the shipped expert's own
  Study it was 0 of 8 against the baseline's 3 of 8 on the same seeds, three dead in Act 1: under loose's faces the run
  policy stops upgrading Case File and Rough Up (it studies Shot of Rye, Haymaker, Index Cards instead), though the lab
  reads Case File+ as the best upgrade there is under either step (10.3 to 11.5 HP a fight).
- **One upgrade's worth** (T2, Act 1 shells, an upgraded copy taken back), extra loose / loose's step: Case File+ 10.3
  / 11.5 HP a fight, Gumshoe+ 4.2 / 7.1, Rough Up+ 4.7 / 5.6, Duck+ 1.1 / 1.6; a copy upgraded on extra loose: Jab+
  +4.0 [1.3, 6.7], Sweet Talk+ +1.2, Snoop+ +0.4. Case File+'s worth is its cost of 0, not its third card.
- **What doubled**: Jab 6 to 12, Duck 5 to 10, Gumshoe's damage 4 to 8, Snoop's draw 1 to 2, Sweet Talk 2 to 5, Rough
  Up's Exposed 1 to 3. **What did not**: Rough Up's 14 (from 9), Gumshoe's Block 7 (from 4: under double), Snoop's Scry 5
  (from 3), Case File+ (draws 3 from 2, and costs 0). Item 1 moves only the first list, each to the largest number under
  double (Rough Up's Exposed to loose's 2, the only whole number between).

### 3.4 Grit

- **A point's worth, by when it comes** (T2; a lab relic gives 3 Grit at the start of turn 1, 3 or 6; 36 fights an
  arm): Act 1: turn 1 +4.0 HP [0.7, 7.3] and +3.6 damage a turn; turn 3 +4.1 and +3.1; turn 6 +2.6 and +0.7. Act 2:
  turn 1 +3.5 [-0.4, 7.4] and +4.2; turn 3 +1.7 and +2.7; turn 6 +0.6 and +0.1. A point on turn 1 is worth about 1.2 HP
  a fight and 1.2-1.4 damage a turn; by turn 6 the fight is mostly over. (Brass Knuckles' 2 at the start: +3.8, +2.9.)
- **Read off whole runs, Act 3 included** (`grit.py`, the expert's first 21 runs): the attack hits a point of Grit
  meets when gained by turn 1, 3 or 6 (in the fights that last that long):

  | act | ordinary | elite | boss |
  |---|---|---|---|
  | 1 | 3.6 / 0.9 / 0.7 | 13.5 / 8.8 / 10.8 | 19.1 / 15.1 / 6.3 |
  | 2 | 7.9 / 3.8 / 0.1 | 15.2 / 8.6 / 4.2 | 17.6 / 13.3 / 5.5 |
  | 3 | 11.4 / 5.3 / 1.0 | 23.7 / 16.1 / 9.8 | 86 / 81 / 73 |

  Act 3 is where Grit pays (its boss fights run 34 turns for the expert), so Grit is 46-80% of the expert's Act 3
  damage and 50-67% of the owner's.
- **What scales it**: each Grit source is a step up on extra loose (Dead to Rights 2 a scry, Method 3 a Hunch, Mean
  Drunk 2 a drink, Bad Temper 3 a turn, Brass Knuckles 2) and the doubler multiplies whatever is there. In the owner's
  run Dead to Rights gave 62% and the doubler 24%; in the expert's, stacked Bad Tempers and the doubler.
- **The doubler** (Dutch Courage), its dials in the expert's decks (greedy, 48 fights an arm), base / upgraded HP left:

  | | Act 2 | Act 3 |
  |---|---|---|
  | extra loose | +5.7 / +9.0 | +3.1 / +3.8 |
  | gain back to 1 | +2.6 / +4.5 | +2.1 / +4.1 |
  | cost 1 on both faces | -0.5 / +4.9 | +0.8 / +1.9 |
  | **both** (item 2) | **-1.8 / -0.7** | **-0.1 / +0.7** |
  | the rares' median | -2.5 | -1.0 |

  On the expert's Act 2 deck that holds it (greedy, 32 fights): both together -1.8 HP a fight, its biggest turn -8.8
  of 62.
- **Dead to Rights** on the owner's deck leaving Act 1 (greedy, 32 fights): 1 Grit a scry costs it 2.8 HP a fight
  [-6.0, 0.5], 1.3 damage a turn, 3 of its biggest turn's 81; costing 2 (1 upgraded) instead: +0.4, -0.4 a turn, -6.

### 3.5 The elites' card rewards

Replayed on the same offers (`elite_forms.py`): the expert's 51 elites on dev[150..161) recorded both of each elite's
card screens with the run policy's score of every option, so each form's pick is the one the same player makes; each
card taken is valued by the card sweep (HP a fight in that act's elite and boss fights).

| form | HP a fight, the elite's picks summed: Act 1 / 2 / 3; all | powers taken a run |
|---|---|---|
| two (now): its own 3 at elite odds, then the take (a power, 2 rares) | +10.3 / +1.4 / -1.4; **+2.6** | 3.36 |
| one: its own reward alone | +0.1 / -0.5 / -0.2; -0.2 | 0.18 |
| one drawn rarer: the take alone | +10.2 / +1.8 / -1.3; +2.8 | 3.18 |
| **one from a wider choice: five shown (its own 3, the power, a rare), one taken** | +8.8 to +9.7 / -0.1 to +1.7 / -1.2; **+1.8 to +2.7, about +2.25** | 3.0 to 3.36 |
| a card and an upgrade: its own reward and one upgrade | +2.1 / +0.3 / +0.0; +0.6 | 0.18 |

The five-shown range is the take's lower- or higher-scored rare being the one shown; the screen shows one, so its
value is about the mean.

- **An elite's value is in its take.** Its own reward's pick adds about nothing on average (a card added to a
  28-card deck mostly dilutes it), so the take alone is no dial-down (+2.8 against +2.6), and its own reward alone
  takes away the elite's card value and nearly every power before a boss (0.18 a run).
- **Five shown is the form chosen**: about a seventh less card value overall and two fifths less in Act 2, a power on
  offer at every elite (so the teeth's ruling, a power before the boss, holds), one card and one screen, and a wider
  choice. A card and an upgrade comes next (+0.6), but it drops the power from every elite.
- **Route value and every elite**: the expert's route policy rarely takes an optional elite (every elite in Act 1: 0
  of 33 runs; Act 2: 21%; Act 3: 78%, where the act's leads leave fewer ordinary cases); its Act 1 and 2 elites cost it
  9.4 and 8.3 HP a fight. The owner took all nine. The policy cannot see a reward's form, so its share of every-elite
  runs does not move with the form; what moves is what an elite pays, above.
- **Tried in whole runs too**, on the owner's line (9 runs a form: two 1 won, the take alone 1, five shown 0): that
  line loses for its own reasons (section 2), so those runs say nothing between the forms.

## 4. The design

### 4.1 The dial, item by item, with the number before and after

1. **The starters' upgrades stop doubling** (2026-12-08, the owner: "Making the starting card upgrades double their
   effects is only adding fuel to that fire"). Upgraded faces: Jab+ 12 to 11, Duck+ 10 to 9, Gumshoe+ 8 / 7 to 7 / 7,
   Snoop+ "Scry 5. Draw 2 cards." to "Scry 5. Draw 1 card.", Sweet Talk+ 5 to 3 Shaken, Rough Up+ 14 and 3 Exposed to 14
   and 2 Exposed. Base faces unchanged. Named by: the owner; every expert run's Study goes to them; the lab's -2.0 HP a
   fight on the expert's Act 1 decks against loose's step's -8.1 (section 3.3). Content paths (extra loose's file):
   jab, duck, gumshoe `upgraded.effect.0.amount` 11, 9, 7; snoop `upgraded.effect.1.n` and sweet_talk
   `upgraded.effect.0.stacks` and rough_up `upgraded.effect.1.stacks` back to loose's (1, 3, 2).
2. **Dutch Courage costs 1, and gains 1 before it doubles** (the owner: "the double grit card"). "Costs 0. Gain 2 Grit,
   plus 1 for each Drunk you have. Double your Grit. Exhaust." to "Costs 1. Gain 1 Grit, plus 1 for each Drunk you
   have. Double your Grit. Exhaust."; upgraded: "Costs 0. Gain 3 Grit, ... Double your Grit. Gain 1 energy." to "Costs
   1. Gain 1 Grit, ... Double your Grit. Gain 1 energy." Rare, Exhaust, the doubling: unchanged. Named by: the sweep's
   largest outlier in every act; both changes are needed to bring both faces into the rares' spread (section 3.4).
3. **Jimmy 3 a hit (4 upgraded)**, loose's numbers, from 4 (5): the one common over its rarity's spread in two acts.
4. **An elite pays one card screen of five**: a power (one of the decks' powers, whatever its rarity, as the take
   offers it now), a rare, and three at elite odds; take one or skip. Its relic choice of two and its 30 gold are
   unchanged. Named by: the replay (section 3.5). This is a rule change, not a number: rule 100's take and rule 96's
   card reward for an elite become one reward; the reward op gets a five-card elite form (`grant: card, tier:
   "power"` with a size, or an elite tier that rolls five with a power and a rare first). No new system: the same
   reward screen with five cards.

In the code, each item carries a dated comment (2026-12-08) quoting the owner's words that asked for it (BRIEF 5.19),
never in player text.

### 4.2 What it does

Measured with the dial as `games.ts` builds it (v5: extra loose's file with items 1 to 3 applied, as a variant file is)
and the elites' five-shown screen played by the run loop (`lab-runs.ts --form wider`: the player's run policy ranks the
elite's own three, the take's power and one of its rares, and takes the best or skips).

**The owner's own decks** (greedy, the act's three elites and boss, 8 shuffles each, 32 fights a deck, paired):

| deck | HP left a fight | damage a turn | biggest turn | fights won |
|---|---|---|---|---|
| leaving Act 1 (23 cards; no Dutch Courage or Jimmy yet) | -2.3 [-4.7, 0.1] | -0.9 | 81 to 74 | 100% to 100% |
| leaving Act 2 (33 cards; Dutch Courage, Jimmy) | -6.0 [-11.8, -0.1] | -1.7 | 143 to 127 | 100% to 94% |

His decks stay winning decks and lose about a tenth of their biggest turn. (The greedy pilot plays his decks slower
than he did, 4.6 to 5.2 turns a fight against his 2 to 4, so these read the dial, not his pace.)

**Whole runs** (dev seeds; "paired" is the difference on the seeds both played):

| player | extra loose | the dial | paired |
|---|---|---|---|
| expert, Hard | 54.5% [38.0, 70.2] (n 33) | 52.6% [37.3, 67.5] (n 38) | -4.5 [-24.8, +15.8] points (22 seeds) |
| expert, Regular | 44% (4 of 9) | 65.0% [43.3, 81.9] (n 20) | +11.1 [-28.1, +50.4] (9) |
| mid, Hard | 16.7% [9.3, 28.0] (n 60) | 13.3% [6.9, 24.2] (n 60) | -3.3 [-11.4, +4.7] (60) |
| greedy, Hard | 10.0% [5.5, 17.4] (n 100) | 9.0% [4.8, 16.2] (n 100) | -1.0 [-6.9, +4.9] (100) |

The expert on Hard under the dial, against extra loose:

- **Biggest turns**: at the Act 1 / 2 / 3 boss (median) 79 / 110 / 183 to 64 / 106 / 144; over every boss fight P90 198
  to 166 and the largest 385 to 319; elites P90 124 to 120, largest 215 to 160; ordinary fights P90 93 to 99, largest
  206 to 174. The top of the range comes down by a sixth to a half; the middle barely moves.
- **Grit**: Dutch Courage played in 15 of 33 runs to 5 of 38 (it costs a card's energy now, and the run policy plays
  it less). Grit at the Act 3 boss is not lower (each fight's highest, median 52.5 to 84 over 20 and 23 fights; noisy):
  the expert's Grit is stacked Bad Tempers, which the dial leaves alone (section 4.3).
- **Decks**: 42 cards at the end to 36 (one card an elite, not two). Every run but four still holds a power at the end
  (34 of 38): Bad Temper 31, The Long Con 32, Airtight Case 25. Act 3's boss: 22 turns to kill against 34.
- **Where it is hurt**: 4 runs of 38 died in Act 1, 3 of them at its boss (extra loose: 0 of 33), the boss at 7.8 turns
  and 14.8 HP against 7.1 and 11.9. The lab on the expert's own Act 1 decks puts item 1 at -2.0 HP a fight, and the
  greedy line's Act 1 boss HP rose (+1.5 on 36 seeds) and mid's (+1.7 on 23), so it is read as a small sample until
  more seeds say otherwise (inferred); section 4.4 says what is checked before the dial ships, and what moves if it
  holds.
- **Regular's step under the dial**: Regular against Hard on the same 20 seeds, +20.0 [+2.0, +38.0] points (Act 1 boss
  HP +21): a larger step than the owner's "small step" (section 4.4). Regular is derived by the rules (its heals, two
  elites an act, Hard's later waves and larger steps), not by this dial; extra loose's own Regular step was not
  measured well enough here to compare (9 runs).

### 4.3 What is not dialled, and why

1. **The enemies.** The owner: a run short of Block was punished, and that is right. His hurt fights were single big
   turns into a deck with 0-11 Block a turn; the players' deaths are attrition with no rests, spread over Act 3's cases
   with no one fight standing out. No measurement here says a fight is wrong.
2. **Dead to Rights' 2 Grit a scry.** It made 62% of the owner's Grit, but alone it sits at or under the uncommons'
   median in every act (-5.2, -4.1, -1.1 HP a fight; robust z -0.1, -2.3, -0.2): a build-around whose cost is the
   build, and the strength the owner's own winning line was made of. The rules: trim the piece over its rarity's
   spread, never the best line for variety, and a strong thing keeps its strength where it carries a cost. What fed his
   engine is dialled instead: Snoop+'s second card (item 1) and the doubler (item 2). The next lever if he still finds
   Grit too strong: 1 Grit a scry (his deck leaving Act 1: -2.8 HP a fight, its biggest turn 81 to 78, greedy) or a
   cost of 2, 1 upgraded (+0.4, 81 to 75).
3. **The powers' numbers** (Bad Temper 3, The Long Con 4, Airtight Case 3 and 3, On the Payroll's cost 1, Dead to
   Rights 2). They are the decks' Demon Forms, built to spike (BRIEF 5.10); alone they sit within about two robust
   deviations of the uncommons on HP, and a second copy adds nothing measurable in Act 2. Fewer reach a deck under the
   dial (the elites' one screen), and the doubler that multiplied Bad Temper's Grit costs now. The next lever if he
   still finds them strong: The Long Con back to 3 Bleeding (the top uncommon on HP in Acts 1 and 2) and Airtight
   Case's damage back to 2 and 2 (the top on damage a turn in Acts 1 and 3).

### 4.4 Targets after the dial

The players are a floor, not optimal play (section 2), so the targets are set on them as checks the dial must pass,
and on the owner's decks as the reading of "slightly":

| target | number | measured under the dial |
|---|---|---|
| The expert on Hard, whole runs | 45-55% (extra loose 54.5% [38, 70]): a slight step down, not a cliff | 52.6% [37.3, 67.5] (n 38); paired -4.5 [-24.8, +15.8] |
| The expert's Act 1 | Act 1 deaths in at most 5% of runs (extra loose 0 of 33) | 4 of 38 (11%): read again on 100 seeds before the dial ships; if it holds, Duck+ goes back to 10 first (the Block face the slow decks lean on, deck 4 in section 3.3; it doubles, and the report says so) |
| The spread between rungs | expert − mid ≥ 25 points; mid and greedy at or above 5% | 52.6 − 13.3 = 39 points (extra loose 38); mid 13.3%, greedy 9.0% |
| Regular's step | Regular − Hard for the expert, paired: +5 to +15 points (BRIEF 5.11: a small step) | +20.0 [+2.0, +38.0] (20 seeds): above the band on a small sample; the rules' derived Regular is its own question (Open) |
| The owner's decks | lose 2-6 HP a fight and about a tenth of their biggest turn; still win | -2.3 / -6.0 HP, biggest turn -9% / -11%, 100% / 94% of fights won |
| Biggest turns | a built deck still breaks the game a little (BRIEF 5.10): over every boss fight, P90 ≥ 150 | 166 (extra loose 198) |

Before the dial ships, the implementing stage plays the expert on Hard and Regular on 100 dev seeds each with the dial
in the content (not the lab's run loop), and the confirm seeds once.

### 4.5 What moves in the wiki, and which records are re-recorded

How to build it (the next stage's choice; recommended): fold the dialled extra loose into the content as written
(content-noir's cards, relics, enemies and cases), so the game has one tuning and no choice of tuning: the variants
folder keeps one file, the default, which sets nothing, and `noirTunings` lists it alone; the new-run screen shows no
tuning choice when a game has one; extra-loose.ts and loose.ts as named choices go. A save or run log that names
extra loose stays readable on the build that wrote it (`yard owner-runs` reads a run on its own build).

- **The wiki** states the content as written, so every number extra loose changed now shows in it: about 50 card
  faces, six relics (Brass Knuckles 2, Lead Pipe 2, Calling Card 2, Switchblade 3, Field Glasses 3, Flashlight's 2),
  four enemies (Big Sal 72 HP and 4 Grit, the Peacoat 70 and 3, the Professor 90 and 4, the Ragman 220 and 2 and 2),
  the loft's interest 2, and the four items above. Rule 100 ("its take, a second card reward of 3 rares") and the
  reward op's text become the one screen of five. The worked examples that check loose's numbers are re-derived
  (under extra loose 10 of 58 failed, tune-extra-loose notes); `pnpm wiki:check` names them. The manual's numbers
  (`pnpm wiki:manual`) follow.
- **Records re-recorded**: the trace (`packages/sim/test/trace/digest.txt`; `digest.extra-loose.txt` goes with the
  variant), the text game's digest (`packages/sim/test/text/digest.txt`), the behaviour digest when one is kept for a
  refactor, `loops/frames.jsonl` (`frames.extra-loose.jsonl` goes), and the client's reference frames (they rebuild on
  the content's hash). The story run (yard-story) and the players run (yard-w5) re-record the trace too: record it
  once, after the last of the three merges.
- **Tests that name extra loose** move with it: content-noir `tunings`, `variants`, `board-data`; sim `pools`,
  `elite-take`, `runlog-read`, `runlog-human`, `won-outranks-open`; players `session`; protocol `runlog`; harness
  `owner-runs`; the client's `run/variants` test and the gfx specs `drawn/screens` and `input/variants`.
- **Not re-fitted here**: the run policy (fitted on loose). It misreads the starters' faces (section 3.3) and never
  takes Dead to Rights; a refit on the one tuning is Open.

## 5. Open

1. **The expert's Act 1 under the dial**: 4 deaths in 38 runs (3 at the boss) against 0 in 33. Read again on 100 dev
   seeds with the dial in the content; if it holds, Duck+ goes back to 10 first, and the report says that this one face
   doubles again.
2. **Regular's step**: +20.0 points on 20 seeds under the dial, above a small step. Regular is derived by the rules;
   measuring it on 100 seeds, and extra loose's own step beside it, comes first.
3. **The run policy** was fitted on loose: it never takes Dead to Rights, avoids optional elites, never rests, and
   misreads the starters' faces under loose's step. Its numbers here are a floor; a refit on the one tuning is the way
   to a stronger reference.
4. **Not reached under this machine's load**: the powers' second copies in Act 3 (T2 ran about 30 s a fight there),
   55 of the 100 reward cards in Act 3's sweep, and the expert's agreement with every one of the owner's in-fight
   decisions (only each turn's first play was compared).
5. **The five-shown screen in the engine**: the lab played it in its own run loop (the take's power and one of its
   rares beside the elite's own three, ranked by the run policy). The engine's version rolls the five in one offer;
   the implementing stage checks that its numbers match the loop's (elites' cards taken, powers a run).
