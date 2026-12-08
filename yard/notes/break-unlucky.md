# Breaking Act 1 from a poor start: the comeback and the greedy run

Player: one model player, by its own choices, through the text game (`pnpm play:session`), on Hard. Branch `yard-core2`
at 96032629 (extra loose v5 built). No code changed; nothing committed. Every number below is measured on the run named
unless it says inferred or guess.

## How the runs are recorded

Each run is a session folder: `log.jsonl` (every action, checked by state hash), and a replay of it into one table per
fight. The replay tool is `turnlog.ts` (kept beside the runs in the scratchpad named at the end; it replays a
session through the engine's own `replay` and `observe`, so it shows what the screen showed). It writes one row per
turn, in this shape:

```
T<turn> HP <you> E<energy> B<block> D<drunk> <your statuses> || <enemy> <hp>+<block>b [statuses] → <intent>; ... || Scene/Tell || steps: ✓done •open ·locked with placed/size
    hand: <card>(<cost> <symbols>) ...         the options that turn
    did:  <plays, with damage dealt>; spend A + B
    then: <what the spend placed, Hunch/Floor, waves, the enemy turn's hits>
```

Symbols: bo boot, le lens, li lips, k key, bk book, W wild. Between fights a row is the day, the HP, the board, and the
choice (`card: [offers] → take X`, `eliteRelic`, `bossRelic`, `fence: [stock] → buy`). The full tables are in the
scratchpad (`run*/turns.txt`); the turns quoted below are copied from them.

## Run A: loose, Hard, seed 1001291, the comeback (won)

**Why this seed.** It is the poorest start in the harness's own luck split: ranked by the first three rewards' value
(`sim:damage luck`'s measure, the card-arms values in `packages/sim/out/tdc/card-arms.json`), seed 1001291 scores 0.0 in
both the loose (`tc/expert-hard-fin.json`) and the extra-loose (`xl/expert-hard-x2.json`) expert runs, and the refit
expert **lost it on loose** (89 HP of act damage). Offers are keyed by case (rule 129), so I followed the expert's first
three cases (Night Court, Smoke Over Tar Street, Chalk on the Water Tower) to be dealt the same three offers; after that
every choice is mine.

**The run, day by day** (HP after the day):

| day | options | chose | HP |
|---|---|---|---|
| 1 | Night Court (cold open) | cracked in 4 turns | 70 |
|  | card: Method, Brass Tacks, Flurry | Flurry | |
| 2 | Chalk, The Fire Bell, A Truck Off Pier Nine | The Fire Bell (Smoke Over Tar Street, 3 turns, 8 HP: the fire grows to 8 when the door fills) | 65 |
|  | card: Bourbon, Dig Up Dirt, Stakeout | Bourbon | |
| 3 | Chalk, A Wedding Band, rest/study/fence | Study: Case File+, Rough Up+ | 65 |
| 4 | Chalk, Wedding Band, Jungle | Chalk (4 turns, 0 HP) | 68 |
|  | card: Twist the Knife, Stakeout, Squeeze | Twist the Knife | |
| 5 | Wedding Band, Jungle, Gray Homburg, Big Sal (elite) | A Wedding Band (Sorkin Writes Everything Down, 5 turns, **29 HP**) | 42 |
|  | card: Spit on Your Hands, Long Way Round, Rub Salt In | Spit on Your Hands | |
| 6 | Jungle, Homburg, Big Sal, School (elite), off duty | Fence: **Airtight Case** (rare, 150 of 159 gold) | 42 |
| 7 | + The Cook Won't Go Down | The School on Cable Street (the Professor, 7 turns, **42 to 9**) | 12 |
|  | relic: Forged Warrant, Breath Mints; card: Dead to Rights, Closing In, Haymaker | Forged Warrant; Haymaker | |
| 8 | Jungle, Big Sal, Cook, Twelve Dollars (elite) | Rest (+21) | 33 |
| 9 | Jungle, Big Sal, Twelve Dollars, Ninth Street | Big Sal's Back Office (6 turns, 11 HP) | 25 |
|  | relic: Skeleton Key, Switchblade; card: The Fix Is In, Bluff, Rotgut | Skeleton Key; Bluff | |
| 10 | Jungle, Twelve Dollars, Ninth Street, Shell Game | Rest (+21) | 46 |
| 11 | Jungle (must) | Jungle (4 turns, 0 HP, optional step filled for a second card) | 49 |
|  | card: Mutual Friend, Long Way Round, Canvass; then Telegraphed, Walk It Off, Inside Job | Long Way Round; Walk It Off | |
| 12 | Sorkin's Vault (the Ragman, 198 HP) | **9 turns, 3 HP** | 67 after the heal |
|  | boss relic: Desk Sergeant's Ledger, Smoked Glasses, Late Hours; rares: Dutch Courage, Case Board, Back Alley Rules | Late Hours; Dutch Courage | |

Result: **won**, 67/70. Act damage 85 HP (1, 8, 0, 29, 33, 11, 0, 3), two Rests, one Study, one Fence, two elites
taken of three offered. Leaves Act 1 with 21 cards (2 upgraded) and Forged Warrant, Skeleton Key, Late Hours.

**Where it nearly died, and why.** Two fights cost 62 of the 85 HP, and neither was the boss.

- *Sorkin Writes Everything Down* (day 5, 29 HP): "3 of book" then "3 of lens or book" with one book card in the deck
  (Case File). Only the Floor fed the book step, one wild a turn, while the room grew from 3 to 5 people (a pickpocket
  on turn 1, then two ragpickers and a goon). Turn 3 showed "Incoming: 25". The lead had said "Hints: book"; a player
  who reads the hint against his deck skips this lead. My mistake, and the game showed it fairly.
- *The Professor* (day 7, 42 to 9): three pickpockets Jostling 5 each on turn 1, the Professor arriving on turn 2,
  pickpockets topping back up to 3. I took it at 42 HP with a starter deck plus Flurry, Bourbon, Twist the Knife and
  Spit on Your Hands. At HP 9 on turn 6 the only line that lived was to put every hit into him before his Hold Forth
  block, then on turn 7 break the 12 Block with Rough Up+ and finish with Flurry, the draw known (the draw pile was
  exactly five cards):

```
T6 HP 9 E3 gri2 sha2 || Pickpocket 18 → Duck Away; Pickpocket 18 → Duck Away; The Professor 38 [gri2 exp2 sha1 ble1] → Hold Forth: gains 12 Block and 2 Grit
    did: play Jab -> The Professor [8 dmg]; play Jab -> The Professor [8 dmg]; play Gumshoe -> The Professor [6 dmg]; end turn
T7 HP 9 E3 gri2 sha1 || Pickpocket 18+6b → Jostle 5; Pickpocket 18+6b → Jostle 5; The Professor 15+12b [gri4 exp1] → Class Is in Session
    did: play Shot of Rye; play Duck; play Rough Up+ -> The Professor [13 dmg]; play Flurry -> The Professor [15 dmg]   (dead; case closed)
```

**The boss was the easiest elite-or-boss fight of the run** (3 HP for 198 HP of Ragman), for reasons a skilled player
finds on the first try:

1. *Read the debts* turns his Foreclose into Hooked Pole and Call in a Debt into Count It Twice when it fills. Its
   symbols are only needed to reach the last beat, so I held it at 3 of 4 until the Ragman fell. Kept unfilled, his
   pattern is Hooked Pole 10, **Foreclose (4 per Debtor: 0 when Airtight Case has killed them)**, Call in a Debt.
   The screen said it: `The Ragman 120 → Foreclose: 4 damage once for each Debtor on the board ... does nothing now`.
2. He arrives at the end of turn 3; Forged Warrant made turn 1 free; Bluff turned his first Open the Ledger into
   Hesitate; Sweet Talk cut his first Hooked Pole to 6 and Walk It Off ate it.
3. Two spent Spit on Your Hands and a spent Haymaker gave 3 Grit by turn 7, and Rough Up+ kept him Exposed.

The turn the deck felt broken (boss, turn 7, then 8):

```
T7 HP 46 E3 gri3 || The Ragman 100 [exp2] → Call in a Debt: 1 Debtor arrives and gains 1 Grit
    hand: Case File+(0 le/bk), Jab(1 bo), Shot of Rye(0 li), Jab(1 bo), Flurry(1 bo/k)
    did: play Shot of Rye; play Case File+; play Flurry [27 dmg]; play Jab [13 dmg]; play Jab [13 dmg]   = 53 in one turn
T8 HP 46 E3 gri3 || The Ragman 41 [gri1 exp1] → Hooked Pole 11; a yard man 2 → Shove 3
    did: play Case File+; play Haymaker [36 dmg]; play Flurry [9 dmg]   (dead); spend Rough Up+ + Shot of Rye (Read the debts fills only now)
```

Turns to kill: the Professor 7 (he arrives end of turn 1, dies turn 7), Big Sal 4 (arrives turn 1, dies to Bleeding in
enemy turn 4), the Ragman 5 (arrives end of turn 3, dies turn 8).

## Run B: extra loose, Hard, seed 1001382, the comeback (won)

**Why this seed.** Also scored 0.0 on the first three rewards in the extra-loose expert run (`xl/expert-hard-x2.json`;
the expert won it with 56 HP of act damage and took 17 HP in the Paddy Wagon). I followed its first three cases
(Night Court, The Paddy Wagon, Down in the Wine Cellar) for the same offers.

**The three "poor" offers were a build.** The value table scores them below zero (Mean Drunk -2.5, Rotgut -2.8, Needle
Beer -2.4), but under extra loose they are one engine: Mean Drunk is "+2 Grit a drink" with no cap, Rotgut and Needle
Beer are drinks, and Needle Beer hits once more for each Drunk. Taking all three is the comeback. So the luck split
that picked this seed as unlucky is reading a card's worth alone, from loose's older census (`tdc`, 2026-12-06), and
misses a synergy the extra-loose numbers created (inferred from this run; one run).

| day | options | chose | HP |
|---|---|---|---|
| 1 | Night Court | cracked in 3 turns, 1 HP | 70 |
|  | card: Twist the Knife, Mean Drunk, Bourbon | Mean Drunk | |
| 2 | Cook, Wedding Band, The Paddy Wagon | The Paddy Wagon (4 turns, 8 HP; the expert lost 17 here) | 65 |
|  | card: Rotgut, Clear Your Head, Beat Him to It | Rotgut | |
| 3 | + Big Sal | Study: Case File+ (draw 3, cost 0), Rough Up+ (14, 3 Exposed) | 65 |
| 4 | Cook, Wedding Band, Big Sal, Jungle | The Cook Won't Go Down (wine cellar, 4 turns, 5 HP) | 63 |
|  | card: Clear Your Head, Needle Beer, Shoe Leather | Needle Beer | |
| 5 | Big Sal, Jungle, Her Employer's Letter (split), School (elite) | the Letter by the Anchor (4 turns, **26 HP**: five in the room, 23 incoming on turn 3) | 40 |
|  | card: Walk It Off, Index Cards, Peephole | Index Cards | |
| 6 | | Fence: **Bar Brawl** and Knuckle Up (150 of 159 gold) | 40 |
| 7 | Big Sal, Jungle, Brakeman's Tab, Sorkin | The Brakeman's Tab (Chalk on the Water Tower, 3 turns, 0 HP, **passed by fighting**) | 43 |
|  | card: Needle Beer, Bourbon, Follow the Trail | Needle Beer | |
| 8 | + Gray Homburg, Twelve Dollars (elite) | Rest (+21) | 64 |
| 9 | | Big Sal's Back Office (3 turns, 0 HP) | 67 |
|  | relic: Forged Warrant, Fountain Pen; card: Under the Table, Mutual Friend, The Long Con | Forged Warrant; The Long Con | |
| 10 | Jungle, Homburg, Twelve Dollars, Cigar Box | Twelve Dollars and a Watch (the Peacoat, 4 turns, 10 HP) | 60 |
|  | relic: Little Black Book, Reading Glasses; card: Telegraphed, Bourbon, Brass Tacks | Little Black Book; Bourbon | |
| 11 | Jungle (must) | Jungle (5 turns, 0 HP, optional step for a second card) | 63 |
|  | card: Back Alley Rules, On the Payroll, Jimmy; then The Long Con, Haymaker, Double Cross | Jimmy; Haymaker | |
| 12 | The Ledger Cage (the Ragman, **242 HP**) | **9 turns, 14 HP**, the Ragman dead on turn 6 | 68 after the heal |
|  | boss relic: Retainer, Four Dollars, Lamp Pin; rares (two, Retainer's): Con Artist, Crime Scene | Retainer; Con Artist | |

Result: **won**, 68/70. Act damage 64 HP (1, 8, 5, 26, 0, 0, 10, 0, 14). Two elites of the three offered (the
Professor was pushed off the board on day 7). Leaves with 23 cards (2 upgraded), Forged Warrant, Little Black Book,
Retainer.

**The moment it broke: day 7, Chalk on the Water Tower, turn 3.** Mean Drunk was in play, Knuckle Up and a Rotgut had
put Grit at 7, and the wave had brought the room to five. One Shot of Rye (Grit 9), then Bar Brawl:

```
T3 HP 40 E3 D2 gri7 || Ragpicker 18 → Hook 6; Pickpocket 18+6b → Jostle 5; Yard Bull 24 → Lantern Up; the yard boss 32 → Swing 3 +2 Grit; Pickpocket 18 → Jostle 5
    hand: Bar Brawl(2 bo/li), Shot of Rye(0 li), Hangover, Jab(1 bo), Index Cards(1 bo/li/bk)
    did: play Shot of Rye (Grit 9); play Bar Brawl  → 13 to all, three times: all five dead, "Case passed by fighting on turn 3"
```

The turn before, Needle Beer had taken the gate bull (24 HP and 8 Block) in one card: 4 hits of 9 at Drunk 2.

**Elites and boss, turns to kill.** Big Sal (80 HP) arrived just in on turn 1 and **never acted**: Bar Brawl and a
Jab on turn 1, then Rough Up+ and a Needle Beer at Drunk 1 (3 hits of 12) on turn 2. The Peacoat (77 HP) arrived end of
turn 1 and died on turn 3: Rotgut, Knuckle Up, then Needle Beer at Drunk 2 with Grit 7 (4 hits of 11 = 44) and a Jab.
The Ragman (242 HP) died on turn 6 (here he is in the room from turn 1, a different boss case from run A's):

```
T3 HP 58 E3 || The Ragman 202 [ble4] → Foreclose (does nothing: no Debtors)
    did: Case File+; Bourbon; Rotgut (Drunk 3); Rough Up+ [14, 3 Exposed]; Needle Beer [5 hits of 6]; Haymaker [22]; Jab [9]; Index Cards   = 75
T4 HP 58 E3 D3 || The Ragman 123 [exp3 ble7] → Call in a Debt
    did: Mean Drunk; Knuckle Up (Grit 3); Needle Beer [5 hits of 10 = 50]; Gumshoe [13]
T6 HP 49 || The Ragman 12 [exp5 ble13] → (will not live to act)   did: Jab [19] → dead
```

The same boss trick as run A: in the Ledger Cage *Read the debts* is the first beat, so I held it at 2 of 3 for five
turns, which also held every later step; his Foreclose did nothing all fight because The Long Con killed each Debtor.
After he fell, the last nine symbols took three turns against Ragpickers that "come back" each time the room clears
(rule 182), which Bar Brawl and The Long Con ate.

**Drunk was the only brake, and it bit.** Two drinks a turn put Drunk at 4: on boss turn 5 Jab drew "Miss", on turn 6
Jimmy drew "Miss" and dead symbols. That is the cost the rules print, and it made me stop drinking before the cracking
turns, which was a real decision.

## Run C: loose, Hard, seed 1000171, the early lucky pick and every greedy choice (won)

**Why this seed.** In the loose expert run (`tc/expert-hard-fin.json`) the second reward of seed 1000171 offers **The
Long Con**, a rare in loose (3 Bleeding to every enemy at the start of each turn). I followed the expert's first two
cases (Somebody's Been in Her Room, Chalk on the Water Tower) to be offered it on day 2.

**What "greedy" meant, fixed before the run:** take every elite lead offered (three on Hard); at each reward take the
card that feeds the lucky pick's plan, not the safe one; spend gold on power; never Rest unless the next fight could
kill; fill every optional step for its reward. The one exception I allowed: I did not take Sorkin's book-heavy crowd
case for a card on day 10 at 42 HP, because runs A and B had shown it costs 26 to 29 HP; that is not greed, it is a
known bad trade.

| day | options | chose | HP |
|---|---|---|---|
| 1 | Somebody's Been in Her Room | cracked in 3 turns, 0 HP | 70 |
|  | card: Mark, Flurry, Stakeout | Mark (Bleeding, for the plan) | |
| 2 | Cigar Box, Chalk, Wedding Band | Chalk (3 turns, 3 HP) | 70 |
|  | card: Sucker Punch, **The Long Con (rare)**, Canvass | **The Long Con** | |
| 3 | Cigar Box, Wedding Band, Gray Homburg, Wine Cellar | Wine Cellar (3 turns, 6 HP) | 67 |
|  | card: Deduce, Index Cards, Rainy Day Fund | Index Cards | |
| 4 | + the Letter, Jungle | Study: The Long Con+ (cost 0), Rough Up+ | 67 |
| 5 | Gray Homburg, Jungle, **Big Sal** | Big Sal (6 turns, 12 HP) | 58 |
|  | relic: Ashtray, Index Box; card: Bar Brawl, Shoe Leather, Walk It Off | Index Box; Bar Brawl | |
| 6 | Jungle, **Twelve Dollars** (elite) | Fence: Rotgut, Cross-Reference, Absinthe (150 of 174) | 58 |
| 7 | + Smoke Over Tar Street | Twelve Dollars and a Watch (the Peacoat, 4 turns, 8 HP) | 53 |
|  | relic: Marked Deck, Reading Glasses; card: Squeeze, Rotgut, Deduce | Marked Deck; Squeeze | |
| 8 | Jungle, Sorkin | Study: Mark+, Case File+ | 53 |
| 9 | + **The School on Cable Street** (third elite) | the Professor (6 turns, 14 HP) | 42 |
|  | relic: Forged Warrant, Sleeve Holdout; card: Cross-Reference, Throw Him Out, Process of Elimination | Forged Warrant; Process of Elimination | |
| 10 | Jungle, Sorkin, Ninth Street | Study: Bar Brawl+, Squeeze+ (no Rest at 42) | 42 |
| 11 | Jungle (must) | Jungle (**2 turns**, 0 HP, optional for a second card) | 45 |
|  | card: Twist the Knife, Get Under His Skin, Make the Connection; then Index Cards, Filing System, Ace in the Hole | Twist the Knife; Filing System | |
| 12 | The Ledger Cage (the Ragman, 198) | **7 turns, 3 HP**, the Ragman dead in enemy turn 5 | 67 after the heal |
|  | boss relic: Desk Sergeant's Ledger, Lamp Pin, Four Dollars; rares: Smoking Gun, Case Board, The Fix Is In | Lamp Pin; Smoking Gun | |

Result: **won**, 67/70, act damage **46 HP** (0, 3, 6, 12, 8, 14, 0, 3), all three elites, **no Rest**, three Studies,
one Fence. Leaves with 23 cards (6 upgraded) and four relics. Greed was not punished; it was the easiest of the four
runs.

**Bleeding is a plan in loose.** The Long Con plus Mark killed every elite with little help. The Professor (69 HP) lost
59 of his 69 to Bleeding (9, 11, 13, 21, then 5 on the turn he died; `The Professor 4 has 21 Bleeding` after Mark+ on
turn 5). Big Sal died to Bleeding at the start of his own turn 6 (`Big Sal 2 has 17 Bleeding` against his 16 HP; a Jab made sure). On the boss,
Twist the Knife read the stacks:

```
T4 HP 44 E3 || The Ragman 111 [exp4 sha1 ble9] → Call in a Debt
    hand: Absinthe(0 li/bk), Shot of Rye(0 li), Bar Brawl+(2 bo/li), Twist the Knife(1 bo), Index Cards(1 bo/li/bk), Snoop(1 le)
    did: Shot of Rye; Twist the Knife [39 dmg: 2 more Bleeding, then 4 + 2 per stack, Exposed]; Bar Brawl+ [18]; Absinthe; Squeeze+
T5 HP 44 || The Ragman 43 [exp7 sha3 ble13] → Hooked Pole 7
    did: Rotgut; Process of Elimination; Rough Up+ [16]; Jab [9]; Gumshoe [6]   → 12 left under 13 Bleeding: he dies as his turn starts
```

**Two-wild Hunches through Index Box.** Index Box ("if your hand shows all 5 symbols, the next card you play this turn
has Both") fired on many turns once the deck held Cross-Reference, Index Cards and Absinthe. With a Both card and two
spends, five kinds were easy, so Hunch gave 2 wilds. In the Jungle that filled two steps and the optional and put 3 of 5 on the last step on
turn 1, and closed the case on turn 2; on the Professor's turn 2 it filled *Past the lookouts* and *Talk Stanley out* in one
spend (`Spent Bar Brawl + Cross-Reference + Mark+ ... Hunch: 2 wild ... Talk Stanley out is filled`). The relic did
exactly what it says; it is the strongest common-looking relic I met. It also has a trap the text makes visible: the
Both card's symbols land whether you want them or not, so in the boss I had to play a boot card first to keep *Read
the debts* from filling early.

## Run D: extra loose, Hard, seed 1000619, Bad Temper first and every greedy choice (won)

**Why this seed.** The extra-loose expert run offers **Bad Temper** (here uncommon, "+3 Grit at the start of your
turn", the Demon Form) as the very first reward of seed 1000619 (`xl/expert-hard-x2.json`). Same greedy rules as run
C, made harder on purpose: **Big Sal on day 2** with a starter deck plus Bad Temper, no Rest at any point, every elite.

| day | options | chose | HP |
|---|---|---|---|
| 1 | Night Court | cracked in 5 turns, 1 HP | 70 |
|  | card: **Bad Temper**, Absinthe, Brass Tacks | **Bad Temper** | |
| 2 | **Big Sal**, Chalk, Cook | **Big Sal** (7 turns, **27 HP**) | 46 |
|  | relic: Rap Sheet, Matchbook; card: Inside Job, Knuckle Up, Jimmy | Matchbook; Jimmy | |
| 3 | Chalk, Cook, Fire Bell | Study: Bad Temper+ (+4 a turn), Rough Up+ | 46 |
| 4 | Chalk, Cook, Jungle | Chalk (3 turns, 2 HP, optional healed 3) | 50 |
|  | card: Shoe Leather, Off the Books, Black Coffee | skip | |
| 5 | Jungle, Gray Homburg, Sorkin | Fence: **Iron Jaw** ("4 Block plus 3 per Grit"), Needle Beer | 50 |
| 6 | + Cigar Box | the Cigar Box (Ninth Street Shakedown, 4 turns, 1 HP) | 52 |
|  | card: Burned Bridges, Pick the Lock, Shoe Leather | Pick the Lock | |
| 7 | (no elite on the board days 3 to 8) | Study: Jimmy+, Iron Jaw+ | 52 |
| 8 | Jungle, Wine Cellar | Wine Cellar (3 turns, 5 HP) | 50 |
|  | card: Make the Connection, Bourbon, **Dutch Courage** (rare) | Dutch Courage | |
| 9 | Jungle, the Letter, **Twelve Dollars** | the Peacoat (5 turns, 15 HP) | 38 |
|  | relic: Mouthguard, **Sleeve Holdout**; card: Rotgut, Needle Beer, Mutual Friend | Sleeve Holdout; Needle Beer | |
| 10 | Jungle, **the School** | the Professor at 38 HP (4 turns, 6 HP) | 35 |
|  | relic: Iron Liver, **Lead Pipe**; card: Spit on Your Hands, Cross-Reference, Under the Table | Lead Pipe; Cross-Reference | |
| 11 | Jungle (must) | Jungle (4 turns, 0 HP, passed the last wave by fighting) | 38 |
|  | card: Deduce, The Long Con, Make the Connection | The Long Con | |
| 12 | The Ledger Cage (the Ragman, 242) at 38 HP | **8 turns, 2 HP**, the Ragman dead on turn 5 | 66 after the heal |
|  | boss relic: Desk Sergeant's Ledger, Late Hours, Smoked Glasses; rares: Con Artist, Master Plan, Mind Palace | Late Hours; Master Plan | |

Result: **won**, 66/70, act damage **59 HP** (1, 27, 2, 1, 5, 15, 6, 0, 2), all three elites, no Rest, two Studies,
one Fence.

**Greed was punished once, early, and then never.** Big Sal on day 2 cost 27 of the 59: Bad Temper is 2 energy, so
turn 1 was Bad Temper and a Gumshoe; Big Sal (80 HP on extra-loose Hard) arrived, called a Goon, then the last wave
(a Goon and a Mugger) came in when *Talk terms* filled; on turn 6 I was Exposed 4, and the case closed on turn 7 at 43 HP. Grit went 3, 6, 9, 12,
15, 18 and paid for itself only from turn 4. That is the risk the brief asks for: real, readable, survivable.

**The moments it broke** (each quoted from the log):

```
Peacoat, T3:  play Dutch Courage  → "You have 10 Grit." "You have 20 Grit."
              play Needle Beer    → "The Peacoat 3 takes 36." "The Peacoat 3 is defeated."   (one hit, 33 HP left)
Professor, T2: Dutch Courage (Grit 6), then Jimmy+ → "takes 11" six times = 66   (99 HP Professor dead on turn 4)
Professor, T3: play Iron Jaw+     → "You gain 46 Block (48)."
Boss, T5:     Grit 20, Drunk 1, the Ragman 94 HP and Exposed 4
              play Needle Beer    → "The Ragman 2 takes 36." ×3 "The Ragman 2 is defeated."  (108 from a 0-cost card)
Boss, T6:     play Iron Jaw+      → "You gain 118 Block (120)."
```

Sleeve Holdout ("the leftmost card left in your hand that is not Junk stays") let me hold Dutch Courage across turns
until Grit was worth doubling; I kept it as the leftmost card by playing around it. Lead Pipe ("Whenever an enemy is
defeated on your turn, gain 2 Grit") counts enemies that flee (rule 58), so *Not a bull* in the Jungle, which makes
three people flee at once, gave 6 Grit.

## What the four runs say

### The numbers against the targets (my four runs; n is small, so these are measured but not rates)

| | target (expert, Hard) | my 4 runs |
|---|---|---|
| ordinary fights | 30-40% clean, median ~2 HP, mean ~4, 1 in 10 at 11+, median 3 turns, mean 3.3-3.7 | 20 fights: 11 clean (55%), median 1 HP, mean 4.8, 2 at 11+ (Sorkin 29, the Anchor 26), turns median 4, mean 3.65, none in 1 turn |
| elites | 5-6 turns, 10-18 HP | 10 elites: mean 5.2 turns, 13.6 HP (range 0 to 33) |
| boss | 8-10 turns, 15-22 HP, the act's main killer | 4 bosses: 7-9 turns, **2, 3, 3 and 14 HP** |
| survival | 90-95% | 4 of 4, ending 66-68 HP after the 90% heal |

The ordinary fights and the elites sit in their bands. **The boss is the outlier: it cost far less than an elite in
three of four runs.** The cost of the act lived in two crowd cases and in whichever elite I took too early.

### Biggest single turn

| run | turn | damage (attack hits, overkill included) |
|---|---|---|
| A loose | boss T7 | 53: Flurry 3×9, Jab 13, Jab 13 at Grit 3, Exposed 2 |
| B extra loose | Chalk T3 | 143: Bar Brawl at Grit 9, 13 to each of five, three times |
| C loose | boss T4 | 57: Twist the Knife 39 (11 Bleeding) and Bar Brawl+ 18 |
| D extra loose | boss T5 | 108: one Needle Beer, three hits of 36 at Grit 20 |

Bleeding is not in the table (it lands in the enemy turn); in run C it did more than any turn did.

### Turns to kill each elite and the boss (from its arrival to its death)

| run | Big Sal | the Peacoat | the Professor | the Ragman |
|---|---|---|---|---|
| A loose | ~4 (T1 to T4, Bleeding) | not taken | 6 (end T1 to T7) | 5 (end T3 to T8) |
| B extra loose | 2 (just in T1, dead T2; never acted) | 2 (end T1 to T3) | pushed off | 6 (T1 to T6) |
| C loose | 5 (T1 to enemy T6, Bleeding) | 3 (end T1 to enemy T4, Bleeding) | 5 (end T1 to enemy T6, Bleeding) | 5 (T1 to enemy T5, Bleeding) |
| D extra loose | 4 (end T1 to T5) | 2 (end T1 to T3) | 3 (end T1 to T4) | 5 (T1 to T5) |

### Breaking it or solving it

- **Extra loose felt like breaking the game, which is the owner's aim.** Two cards that multiply (Mean Drunk with
  Needle Beer; Bad Temper with Dutch Courage; Bar Brawl or Jimmy with either) turned ordinary rooms into one card and
  elites into two turns. Iron Jaw+ at 118 Block is absurd in the good way. Every one of these did exactly what its text
  says.
- **Loose felt like solving it.** The comeback (A) needed real play: the Professor at 9 HP, a draw known card by card.
  But the bosses in both loose runs were solved, not broken: the boss trick below, plus Bleeding ticking. Nothing
  popped; the deck got there.
- **The boss's teeth are opt-in, in both tunings.** *Read the debts* is what turns his Foreclose into Hooked Pole and
  Call in a Debt into Count It Twice. Unfilled, his pattern is Hooked Pole 10, **Foreclose 4 per Debtor (0 once
  Airtight Case, The Long Con or Bar Brawl has killed the 8-HP Debtors)** and Call in a Debt. In *Sorkin's Vault* (run A)
  the step sits in the same beat as *Defeat the Ragman*, so holding it at 3 of 4 costs nothing; in *the Ledger Cage*
  (B, C, D) it is the first beat, so holding it at 2 of 3 freezes every other step until he dies, a real trade that a
  damage deck takes every time. I held it in all four runs; the hardened Ragman never acted once. The screen tells
  you all of this (`Foreclose ... does nothing now`), so a strong human finds it on the first boss.
- **Does extra loose still ask anything on Hard?** Early, yes: Big Sal on day 2 (27 HP), the Anchor's five-person room
  (26 HP), the Peacoat at 50 HP (15). Drunk is a real brake (`Jab misses this turn`, `Jimmy has dead symbols`), and
  holding a card with Sleeve Holdout, or holding a step, are real decisions. From about day 10 it asks almost nothing in
  a fight: no Act 1 enemy hits through 86 to 118 Block, and nothing survives a 108-damage card. (This is the late
  notes' point 3 from the other side: a Block card that scales with Grit outlasts every Act 1 fight.)
- **Which is more fun:** extra loose, clearly, as a player: the turns where the build pops are the best moments in the
  four runs, and they arrive on day 7 to 9, not only at the boss. Its cost is the last third of the act, where the
  decisions go away. Loose is tighter and the comeback in it was the most tense run, but its engines (Grit by spending,
  Bleeding) build slowly enough that the act ends before they pop.

### A deck that never built, in the same fights (measured; `pnpm sim:damage fight --starter`)

The starter deck (with Hangover), piloted by the expert's turn search, 40 shuffles a case, at 70 HP on day 11 with the
late flags, cracking allowed (`starter-loose.txt`, `starter-xl.txt` in the scratchpad):

| case | loose: won / HP lost / turns | extra loose: won / HP lost / turns |
|---|---|---|
| Big Sal | 19 of 40 / 60.1 / 9.6 | 3 of 40 / 69.6 / 9.9 |
| the Professor | 18 of 40 / 64.0 / 19.8 | 0 of 40 / 70 / 15.9 |
| the Peacoat | 20 of 40 / 63.7 / 11.1 | 0 of 40 / 70 / 8.3 |
| the Ledger Cage (boss) | 12 of 40 / 68.5 / 17.6 | 0 of 40 / 70 / 14.8 |
| Sorkin's Vault (boss) | 5 of 40 / 69.6 / 16.6 | not run |
| the Anchor (ordinary) | 37 of 40 / 47.6 / 5.5 | 37 of 40 / 47.6 / 5.5 |

A deck that never built dies to every extra-loose elite and boss and to most loose ones. My builds, piloted by the
same bot from 70 HP (`mybuilds-*.json`): loose elites 180 of 180 won for 7.1 HP in 4.9 turns, bosses 119 of 120 for
16.1 HP in 7.3 turns; extra loose elites 180 of 180 for 6.2 HP in 4.0 turns, the Ledger Cage 54 of 60 won for 11.8 HP
(the other 6 are the bot defect below). So the builds, not my shuffles, did the work. The bot pays about 13 HP more
than I did on the loose boss; that it fills *Read the debts* early is my guess, not measured.

### Defects and surprises (nothing here is a true infinite; no turn of mine failed to end)

1. **Bot defect, measured: the expert's turn search stalls in the Ledger Cage once the Ragman is dead.** With run D's
   pre-boss build on extra loose, 6 of 60 samples hit the 31-turn cap. Replaying sample 3 (`repro.ts` in the
   scratchpad): from turn 8 the case needs one boot or key for *Out the rag chute* (1 of 2), the hand holds Needle Beer,
   Needle Beer, Gumshoe, Jab and Duck, and the bot plays its attacks into the Ragpickers that "come back" (rule 182) and
   ends every turn with **no spend** (`endTurn:`), to turn 31, with Lead Pipe farming Grit to 226-252. That is where the
   fight tool's "best turn 1001" comes from. Under the brief this is the bot's to fix with a behaviour test, not the
   game's; it also means the extra-loose boss numbers for Lead Pipe builds are polluted by stalls.
2. **Log text, measured once:** after Stanley Kowalczyk fled (the Professor's case, run C line 107), the next enemy's
   Bleeding line reads `Stanley Kowalczyk: Pickpocket 2 has 2 Bleeding.` The prefix names a person who has left; every
   other line in the four runs is labelled by the acting enemy. Cosmetic, in the event text only.
3. **The luck split is reading stale values for extra loose (inferred).** It ranks seeds by `tdc/card-arms.json`, card
   values measured on loose on 2026-12-06. Run B's "poorest" offers were the extra-loose drink engine. A luck table for
   extra loose needs extra-loose card values, and probably a pair term, before "luck is not the gate" can be read from
   it.
4. **Crowd cases are where Hard bites, not summons.** The two costliest ordinary fights (Sorkin 29, the Anchor 26) were
   five-person rooms from waves (`Incoming: 25`), not from one enemy calling another. No call brought more than one.
5. **Works as worded, worth knowing:** Lead Pipe counts fleeing enemies (rule 58), including ones that flee on your
   spend; Index Box's Both lands the card's symbols whether you want them or not (it filled steps I was holding back
   unless I played a boot card first); Rotgut reads Drunk before its own Drink 2.

## Files

- This report: `yard/notes/break-unlucky.md` (the only file this run leaves in the repository).
- Session folders, full turn tables and tools, in the scratchpad
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/`:
  `runA` to `runD` (each `log.jsonl`, `summary.json`, `turns.txt`; `pnpm play:session replay --dir <run>` checks every
  hash), `turnlog.ts` (the table writer), `bigturn.py`, `builds.ts` (pre-boss builds), `repro.ts` (the stall),
  `starter-*.txt` and `mybuilds-*.json` (the fight-tool runs), `luckseeds.cjs` (the seed ranking).
