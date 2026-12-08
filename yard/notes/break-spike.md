# Break the game: the spikes and the power relics (Act 1, Hard)

A player chasing the most broken Act 1 run: every Demon Form-shaped card and power relic taken, each deck's spike
tried, played by hand with the text game (`pnpm play:session`, Hard), two runs on loose and two on extra loose, then
the combinations no seed offered checked with the forced-build tools. No code changed. Progress is appended as it
happens; the summary at the top is written last.

## Summary (2026-12-07)

Four whole Act 1 runs on Hard, my own choices: L1 loose seed 101 (lost at the Ragman by 7 HP), L2 loose seed 1188
(won), X1 extra loose seed 1154 (won), X2 extra loose seed 527 (won). L2, X1 and X2 were seeded by a scan of the
Fence's first visit so the deck's spike was buyable (said in each run); L1 took what came and saw no spike all act.

| run | build | Big Sal | the Peacoat | the Professor | the Ragman | HP lost to the boss |
|---|---|---|---|---|---|---|
| L1 loose | Jimmy, Sucker Punch x2, Spit x2, no spike | 4 turns | 3 turns | 5 turns | lost on turn 8 (7 of 198 left) | 44 |
| L2 loose | Bad Temper+, Mean Drunk+, four drinks, Needle Beer+ | 5 | 5 | 4 | dead turn 4, case closed turn 8 | 15 |
| X1 extra loose | Dead to Rights x2, Bad Temper, Jimmy, Peephole | 3 (80 HP) | - | 8 (99 HP, day 4, 39 HP lost) | dead and closed turn 6 (242 HP) | 31 |
| X2 extra loose | The Long Con+, Mark, Twist the Knife, Jimmy x2 | 4 (80 HP) | 5 (77 HP, died to its own Bleeding) | skipped | bled out at the start of turn 5 | 18 |

- **Biggest single turn (by hand):** 141 on the extra-loose Ragman, X1 turn 5: Rough Up 30, then "Jimmy: The Ragman 2
  takes 37" three times at Grit 21, Exposed. Loose: 93 on the Ragman, L2 turn 3 (Needle Beer+ 12 x4, Jab 16 x2,
  Gumshoe 13), and 122 in hand on turn 4 with 8 energy, of which 80 killed him. Biggest single card: X2's "Twist the
  Knife: The Ragman 2 has 25 Bleeding. The Ragman 2 takes 79." The forced bruiser's best turn (T2 pilot): 287 loose,
  429 extra loose.
- **When it broke:** L2 on the Peacoat, day 7, turn 4, when a missed Needle Beer still fed Mean Drunk and Rotgut paid 4
  energy (Grit 11 by the end of that turn, 14 the next); X2 at Big Sal, day 6, The Long Con+ in play (every crowd bled down by itself); X1
  only at the boss, turn 4 (Grit 18 from two Dead to Rights). L1 never.
- **Breaking a little, not solving:** L2 and X2 felt like the owner's aim. Each still asked for decisions every turn:
  play or spend (the boss case wants 12 symbols, and Long Con and Mark are lips-key cards it wants), how drunk to get
  (Drunk 4+ kills symbols on the next draw, so L2's boss case ran four turns past the Ragman's death), when to take
  hits. The forced drink-engine bruiser with two Dutch Courage is the one line that comes close to solved: the Ragman
  dead in 3 turns for 5 HP, the boss barely acting.
- **The most degenerate combination** is the drink engine (Mean Drunk with four 0-cost drinks, Needle Beer and Bar
  Tab): commons and one uncommon, Ragman in 4 turns for 6 HP without any rare; Dutch Courage doubles on top. Bad Temper
  adds nothing measurable once it is there. Grit times multi-hits does multiply once Grit passes 10 (Jimmy+ 37 a hit,
  Needle Beer+ "27 damage 4 times"), which the late notes' Act 1 measure (+0.4 to +1.2) does not see because the
  shipped expert never builds that Grit.
- **Infinites, stuck turns, cards off their words:** none. Peephole with Long Way Round chains 2 to 4 plays and stops
  when no unseen card is left, because a scry that reveals nothing fires no "whenever you scry" (V24). That sentence is
  in bible part 4's vocabulary, not in rule 90 as the wiki prints it: a text gap a Dead to Rights player will hit.
- **A deck that never built** (the starter, expert T2, from 70 HP): loose elites won 23 of 48 for 60 HP, the boss 8
  of 48 for 69; extra loose elites 1 of 48, the boss 0 of 48. My built decks won every one of the same fights.
- **Loose against extra loose:** extra loose is more fun. Its spikes are uncommon, so a deck finds its engine in Act
  1 (the shipped expert drew Bad Temper 197 times in 200 extra-loose runs, 17 in loose; Dead to Rights came to me
  twice as ordinary rewards), and the numbers climb where you can watch them. Loose's spikes are rare, and most of
  their offers come from the boss's rare reward after Act 1 has ended, so a loose Act 1 is usually L1: Jimmy and
  Grit from Spit, a close boss. Extra loose still asks a lot on Hard: its elites are 77 to 99 HP and its Ragman 242,
  the day-4 Professor took 39 HP from a deck with no engine yet, two ordinary cases cost 19 and 10, X1 rested three
  times and X1 and X2 came to the boss heal at 24 and 29 HP. The shipped expert wins it 96.5% (loose 92.5%, +4.0
  points [-0.1, 8.1], paired, dev[0..200)), but that bot ignores the engines (below), so it is not the strongest line.
- **For the builder (bot defects, not fixed here):** the shipped expert takes Mean Drunk 0 of 32 offers (loose) and 2
  of 29 (extra loose), Dead to Rights 0 of 36 and 0 of 39, Method 0 of 27, Twist the Knife 4 of 49, Rub Salt In 1 of 29.

Scratch tools used (gitignored, `packages/sim/out/`): `break-dump.ts` (card and relic text by tuning),
`break-fence-scan.ts` (a seed's Fence stock by visit), `break-forced.ts` (a text game from a given deck and relics),
`break-loop.ts` (the Peephole chain). Session folders and fight JSON are in the scratchpad's `bk-spike/`.

## Progress log

### Run L1: loose, Hard, seed 101 (lost at the Ragman, turn 8, the Ragman at 7 of 198)

Session folder: scratchpad `bk-spike/L1` (178 log lines). My picks, my play.

- Offers seen (11 card rewards, 1 Fence): Spit on Your Hands x2, Long Way Round, Jimmy, Sucker Punch (+1 bought),
  Loose Thread (bought), Index Cards (bought), Night Shift (the only rare offered all act), Ace in the Hole, Cheap Shot,
  Get Under His Skin. No Demon Form-shaped card was offered: every loose spike (Bad Temper, The Long Con, Dead to
  Rights, On the Payroll, Airtight Case) is rare, and Act 1 offers rares at 3% (normal) or 10% (elite).
- Relics: Pawn Ticket (the Professor), Field Glasses (the Peacoat), Brass Knuckles (Big Sal). No rare relic.
- Fights (turns, HP lost): Night Court 5, 3; Smoke Over Tar Street 4, 11; wine cellar 2, 0; Ashworth Study 3, 4;
  the Professor 5 turns, 24 HP (64 to 40); the Peacoat 3 turns, 5 HP; Big Sal 4 turns, 19 HP; the Jungle 4, 5;
  the Ragman lost on turn 8 (44 to 0), the Ragman at 7 HP.
- Days: 6 Fence, 8 Study (Jimmy+, Case File+), 10 Rest (25 to 46: "when you must"). Every elite taken (3 of 3).
- Biggest turn: 62 on the Ragman, turn 3: "Jimmy+ takes 7" six times (Ace in the Hole drew two and paired them), then
  Jab 10 and Jab 10, the Ragman Exposed. Second: 52 on the Peacoat, turn 3 (Jimmy 6 x5, Sucker Punch 6 x2, Jab 10).
- The Peacoat (53 HP) fell in 3 turns to one hand: Jimmy with three Paired cards beside it is the strongest common in
  the pool by a distance (a 1-cost card that hit 30 to 42 with 1 Grit).
- It never felt broken. Grit peaked at 3 (two Spits spent, Brass Knuckles); without a Habit or a spike the deck
  could not stack anything, and from turn 6 of the boss each hand was either damage or Block, never both. The loss
  was close (7 HP short, the owner's own "lost close at the final boss"), and it came down to one hand (turn 8: no
  Block card drawn, 31 damage available against 40).
- Nothing did other than its words. Jimmy reads Paired cards in hand when it resolves, so playing its Paired
  neighbour first drops a hit (my mistake on the Professor, text-true).

### Run L2: loose, Hard, seed 1188 (won, 65/70 after the boss heal; 23 HP left before it)

Seed chosen by a scan of the Act 1 Fence's first visit (a scratch script calling `rollFenceStock`; the stock depends
only on the seed, the act and the visit, so it is the one offer a player can plan around): seed 1188 stocks Bad
Temper at 75 (half price) on the first visit. Said plainly: this run picked its seed so the bruiser's spike was
buyable. (A first try, seed 1049, read the wrong visit number, found no spike at the Fence and was abandoned on day 3;
its folder is `bk-spike/L2-abandoned-seed1049`.)

- Build: Bad Temper (Fence, day 3, 75 gold) and Needle Beer (50); Mean Drunk (Big Sal's card reward, day 6); drinks Rotgut, Bathtub Gin, Bourbon, Shot of Rye; Sucker Punch; Crowd Control; Pick the Lock.
  Study day 5 (Bad Temper+, Needle Beer+), day 10 (Mean Drunk+, Sucker Punch+); Rest day 8. Relics: Marked Deck,
  Calling Card, Bar Tab (each a choice of two common or uncommon; no rare relic offered by any elite).
- Fights (turns, HP lost in the fight): Fulton Street 3, 8; the Pier Nine truck 4, 4; the water tower 4, 8 (Grit 6 by
  turn 4 with Bad Temper unupgraded); Big Sal 5 turns, 11 HP; the Peacoat 5 turns, 19 HP; the Professor 4 turns, 18
  HP; the Jungle 4, 9; the Ragman: **dead on turn 4**, the case closed on turn 8 (35 to 20, 15 HP).
- Grit curve in the boss: 3 (turn 3), 9 (turn 4), 14, 17, 20, 23 (turn 8). Bad Temper+ gives 3 a turn and Mean
  Drunk+ 1 a drink, and a drink hand (Bourbon, Rotgut) both feeds Grit and pays for itself in energy.
- Biggest turn: 93 on the Ragman, turn 3: "Needle Beer+: The Ragman 2 takes 12" four times (Grit 4, two Drunk, the
  Ragman Exposed 3 from Calling Card and Sucker Punch+), then Jab 16, Jab 16, Gumshoe 13. Turn 4 had 122 in hand with
  8 energy (Bourbon then Rotgut at Drunk 4: "You gain 2 energy (7). You gain 2 energy (9)"): Rough Up 30, Jab 25,
  Jab 25 killed the Ragman at 75 and left Sucker Punch+ (21 x2) unplayed. By turn 8 the hand read "Needle Beer+:
  Deal 27 damage 4 times" (a 0-cost common: 108) and "Jab: Deal 29 damage".
- When it broke: Big Sal's office, day 6, the turn Mean Drunk joined, and for good on the Peacoat, day 7, turn 4:
  Needle Beer+ missed and still counted ("Needle Beer+ misses. Drunk 3. Mean Drunk (Habit) triggers. You have 10
  Grit."), Rotgut gave 4 energy, Grit 14 the next turn. From then on every fight that lasted four turns was won by
  the fourth.
- Felt like breaking it a little, not like solving it: two things still asked for decisions. Drinking feeds Grit and
  energy but rolls dead symbols on the next draw, and after the Ragman died the case still needed 5 lens or book and 2
  boot or key, which took four more turns at Drunk 4 to 6 ("Sucker Punch+, Case File, Rough Up and Sweet Talk have
  dead symbols this turn: they cannot be spent") while a lone Ragpicker hit for 6. Killing the second Ragpicker would
  have brought two more (rule 182), so I left him standing. The deck's weakness is the first two turns of a fight:
  Bad Temper costs 2 and is one card in 20, so a fight where it comes late is an ordinary deck's fight.
- Nothing did other than its words. Rotgut reads Drunk before its own Drink (Drunk 2: +2 only; Drunk 4: +4), as
  printed. A Needle Beer that misses still triggers Mean Drunk and Bar Tab (rule 167: the rest of the text happens;
  Mean Drunk watches the play).

### Run X1: extra loose, Hard, seed 1154 (won, 65/70 after the boss heal; 24 HP left before it)

Seed chosen by the same Fence scan, for legwork: the first visit stocks Dead to Rights 75 and Peephole 25 (bought on
day 3 for 100 of 129 gold; On the Payroll, Combination and Jimmy were on the same shelf). Bad Temper came as the
Professor's card reward (extra loose makes it uncommon), a second Dead to Rights as the Jungle's optional-step card.
Long Way Round was never offered, so the Peephole loop could not be tried here (see the forced builds below).

- Fights: Fulton Street 3, 5; the water tower 2, 0; **the Professor (99 HP in extra loose) on day 4: 8 turns, 39 HP
  (70 to 31)**; the wine cellar 3, 19 (a Goon and a rat stream at word_out); the Ashworth study 2, 10; Big Sal (80
  HP) 3 turns, 18 HP; the Jungle 4, 7; the Ragman (242 HP) **dead on turn 6**, case closed the same turn (55 to 24,
  31 HP). Rests on days 5, 8 and 10 (I had to), the Fence on day 3, no Study.
- Grit in the boss: 2 (turn 2), 7, 14, 21, 24, 28 (turn 6): Bad Temper 3 a turn plus 2 per Dead to Rights per scry
  (Peephole, Snoop: "Dead to Rights (Habit) triggers. You have 16 Grit. Dead to Rights (Habit) triggers. You have 18
  Grit.").
- Biggest turn: 141 on the Ragman, turn 5: Rough Up 30, then "Jimmy: The Ragman 2 takes 37" three times (Grit 21,
  Exposed). Turn 6: Peephole (+4 Grit to 28), then one Gumshoe, a 1-cost starter: "The Ragman 2 takes 48."
- Big Sal's office, day 9, turn 2: Get Under His Skin, then Jimmy for 5 hits of 12 = 60, Big Sal 80 to 20; dead on
  turn 3.
- When it broke: the boss, turn 4 (Everybody Freeze, a scry, Grit 18): from there each turn's Grit made the next
  turn's starter cards hit for 24 to 48. Before that the deck was a starter deck with two Habits that did nothing
  without a scry in hand.
- Felt like breaking it a little at the end, and like being punished before it: the extra-loose Professor on day 4
  (99 HP, Hold Forth gaining 4 Grit) took 39 HP over 8 turns from a deck with no damage card, and two ordinary cases
  cost 19 and 10. I rested three times, the most of any run, and never studied.
- Nothing did other than its words. Dead to Rights fires once per scry, not per card scried (a Snoop is one scry:
  +2), and two copies fire separately. Everybody Freeze, played, Exhausts; spent, it went to the discard pile and
  came back (rules 6 and 10, as printed).

### Run X2: extra loose, Hard, seed 527 (won, 66/70 after the boss heal; 29 HP left before it)

Seed chosen by the Fence scan for the grifter: the first visit stocks The Long Con 75 and Mark at half price (37),
bought on day 3 for 112 of 129 gold; the second visit (day 10) stocked Twist the Knife 75 (bought) and Theory 37.
On the Payroll (extra loose: uncommon) came as the Pier Nine truck's card on day 9; Prize Belt (rare) and Bootlegger's
Truck (rare) were Big Sal's two relics, Skeleton Key the Peacoat's.

- Fights: Fulton Street 4, 2; the wine cellar 4, 5; the Cigar Box 5, 9; Big Sal (80 HP) 4 turns, 15 HP; the Peacoat
  (77 HP) 5 turns, 20 HP (it died to its own Bleeding at the start of its turn 4: "The Peacoat 3 loses 7 to
  Bleeding. The Peacoat 3 is defeated."); the truck 3, 7; the Jungle 5, 6; the Ragman (242 HP) **dead on turn 5**,
  bled out before acting: "The Ragman 2 loses 21 to Bleeding. The Ragman 2 is defeated." (47 to 29, 18 HP). Fence
  days 3 and 10, Study day 5 (The Long Con+ at 0 energy, Jimmy+), Rest day 8. Skipped the Professor on day 10 (99 HP,
  the Jungle forced on day 11, HP 50): the one elite I declined, for HP at the boss.
- Bleeding on the Ragman by turn: 0, 8, 11, 14, 17, then 25 after Mark and Twist the Knife; The Long Con+ adds 4 to
  every enemy each turn and the stack loses only 1 a tick, so it climbs 3 a turn on its own.
- Biggest turn and biggest card: the Ragman, turn 5: Mark (22 Bleeding), then "Twist the Knife: The Ragman 2 has 25
  Bleeding. The Ragman 2 takes 79." from one 1-cost uncommon, Jab 6, and his own turn's tick of 21 killed him from
  106. Turn 1 of the boss was the other spike: Skeleton Key's four spends showed all five symbols ("Hunch: 2 wild")
  and filled two steps and two of Dot's page in one end of turn.
- When it broke: Big Sal, day 6, turn 2, The Long Con+ in play; from then every crowd shrank by itself ("Pickpocket 7
  loses 4 to Bleeding ... Yard Bull 8 loses 4 to Bleeding") and every elite lost a quarter of its HP to the tick.
- Felt like breaking it a little: Long Con is a Demon Form with no condition, and Twist the Knife turns it into a
  finisher. Still asked things of me: what to spend versus play each turn (the case still needs 12 symbols at the
  Ragman), when to take hits (I went from 50 to 30 on the Peacoat before the Bleeding caught up), and that The Long
  Con and Mark are lips-key cards the case also wants.
- Nothing did other than its words. On the Payroll drew 0 to 4 at turn start depending on the Paired cards already
  drawn, as printed. Closing In counted filled steps (two: 15; three: 20).

### Forced builds: the combinations no seed offered (measured, the expert's T2 pilot, Hard, from 70 HP on day 11)

Tool: `node packages/sim/bin/damage.ts fight --builds FILE --cases elite,boss --hard --samples 8 --skill expert`
(fight only: no step can be cracked, a fight stops at the main enemy's kill), with `--tuning extra-loose` for extra
loose. Each build is the Hard starter (Hangover included) plus the cards named, and three relics, the most Act 1's
three elites give. 24 fights a build per tier (the three elites, and the Ragman's three forms, 8 shuffles each).
The pilot is the shipped T2 search, not me: the late notes say it is weaker than a rollout pilot, so these are a
floor for what each build does.

| build (cards on top of the starter; relics) | loose: boss turns med/mean, HP lost, best turn med/max, Grit max med | extra loose: same |
|---|---|---|
| bruiser: Bad Temper+, Mean Drunk+, Dutch Courage x2, Needle Beer+, Rotgut, Bourbon, Bathtub Gin, Flurry+, Sucker Punch+; Brass Knuckles, Bar Tab, Lead Pipe | 3 / 3.1, 6.7, 172 / 287, 43.5 | 3 / 2.7, 6.3, 234 / 429, 57 |
| grifter: The Long Con+, Mark+, Twist the Knife+, Rub Salt In+, Rub Salt In, Con Artist, Cheap Shot; Switchblade, Rap Sheet, Calling Card | 5 / 5.2, 12.8, 99 / 199, 0 | 4 / 4.5, 11.4, 164 / 376, 0 |
| legwork: Dead to Rights x2, Long Way Round, Peephole x2, Paper Trail+, Eyes Open, Telegraphed; Field Glasses, Pocket Loupe, Flashlight | 7 / 7.3, 27.2, 76 / 136, 12.5 | 5 / 5.4, 23.6, 115 / 177, 22 |
| fixer: Master Plan, On the Payroll, The Fix Is In, Jimmy+ x2, Double Cross, Pick the Lock; Matchbook, Marked Deck, Sleeve Holdout | 6 / 8.6, 7.2, 86 / 111, 0 | 5 / 5.6, 7.8, 111 / 149, 0 |
| scholar: Mind Palace, Method, Eureka, Airtight Case, Lateral Thinking, Cross-Reference, Closing In; Reading Glasses, Press Card, Little Black Book | 14 / 14.5, 45.0, 41 / 61, 8 (died 6 of 24) | 12.5 / 13.1, 47.2, 52 / 95, 12 (died 5 of 24) |
| one of each spike: Bad Temper+, The Long Con+, Dead to Rights, Twist the Knife+, Dutch Courage, Jimmy+, Mark+, Needle Beer+, Rotgut, Peephole; Thermos, Brass Knuckles, Bar Tab | 5 / 4.6, 12.0, 106 / 218, 15 | 4 / 4.2, 11.1, 130 / 283, 22 |

Elites, same builds (turns median, HP lost mean): loose bruiser 2, 1.8; grifter 3, 9.1; legwork 5, 22.8; fixer 3,
3.7; scholar 11, 59.7 (died 7 of 24); everything 3, 7.8. Extra loose: bruiser 2, 2.0; grifter 3.5, 6.2; legwork 4,
18.8; fixer 3, 5.0; scholar 10, 61.2 (died 12 of 24); everything 3, 7.0. Fight only asks 99 of every step, so the
scholar's Airtight Case reads 2 or 3 a turn here; its number belongs to whole runs (tune-cards said the same).

The bruiser ablation, loose, the Ragman only (36 fights each; same relics):

| bruiser variant | boss turns med/mean | HP lost | best turn med/max | Grit max med |
|---|---|---|---|---|
| the drink engine, no Dutch Courage (two Walk It Off in its place) | 4 / 4.6 | 5.8 | 122 / 205 | 15 |
| one Dutch Courage | 4 / 3.9 | 6.0 | 149 / 274 | 25 |
| two Dutch Courage | 3 / 2.8 | 4.8 | 186 / 342 | 30 |
| two Dutch Courage, no Bad Temper | 3 / 3.1 | 3.5 | 156 / 310 | 33.5 |

**The most degenerate combination is the drink engine, not Bad Temper**: Mean Drunk plus four 0-cost drinks (Rotgut,
Bourbon, Bathtub Gin, Needle Beer) plus Bar Tab is energy-positive and draw-neutral, gives a Grit per drink, and
Needle Beer hits once more per Drunk, so a hand of drinks is a Grit stack and its own payoff. Without either rare it
kills the 198-HP Ragman in a median of 4 turns for 6 HP; Dutch Courage doubles on top of it (two copies: 3 turns,
best turn 342). Bad Temper adds little once the drinks are there (removing it costs nothing measurable). Every piece
but Dutch Courage is common or uncommon. Its brake is real and is not a cap: Drunk 4 and up kills symbols on the next
draw (rule 165), so the case's steps fall behind (L2's case took four turns after the Ragman died).

**Infinite:** none found. The candidate was Peephole (0, Scry 2) with Long Way Round (whenever you scry, draw 1):
with Dead to Rights, Field Glasses and Pocket Loupe in a thin deck (`out/break-loop.ts`, scratch), the chain ran 2 to 4
Peepholes a turn on five seeds and stopped each time the draw pile had no unseen card left: a scry that reveals
nothing fires no "whenever you scry" (bible part 4, V24: "it fires only when the scry revealed at least one card (rule
90)"), so the Long Way Round draw that would reshuffle never comes. That guard does a job (it is the only thing between
0-cost scry and a 30-play turn), and it is a cap with a reason, but its sentence is in the operation vocabulary, not in
rule 90 as the wiki prints it ("the scry reveals what is there and does not shuffle"): a player reading Dead to
Rights' text will expect the Grit. Rule 160 (30 plays) was never approached; no turn failed to end.

### What a deck that never built faced in the same fights (measured, expert T2, Hard, from 70 HP, cracking allowed)

`damage.ts fight --starter` (the Hard starter, nothing added) against my own four end-of-act decks, the same six
elite and boss forms, 8 to 16 shuffles each:

| deck | loose elites: won, turns, HP lost | loose boss: won, turns, HP lost | extra loose elites | extra loose boss |
|---|---|---|---|---|
| never built (starter) | 23 of 48, 13.4, 60.2 | 8 of 48, 17.2, 68.9 | 1 of 48, 11.3, 69.8 | 0 of 48, 15.0, 70.0 |
| L1 (no spike) | 24 of 24, 3.8, 11.5 | 24 of 24, 6.8, 25.2 | - | - |
| L2 (Bad Temper, Mean Drunk, drinks) | 24 of 24, 3.4, 3.6 | 24 of 24, 7.8, 7.0 (best turn med 146, Grit 24) | - | - |
| X1 (Dead to Rights x2, Bad Temper, Jimmy) | - | - | 36 of 36, 4.8, 17.4 | 36 of 36, 6.7, 30.5 |
| X2 (The Long Con, Mark, Twist the Knife) | - | - | 36 of 36, 4.1, 10.9 | 36 of 36, 5.8, 23.0 |

The never-built deck's best turn in loose is 28 and its median turn 10: it cannot beat the act's late fights, and in
extra loose it wins one elite in 48 and no boss. The gap the owner asked for ("a deck that never built falls behind")
is there, and in extra loose it is a wall.

### The shipped expert and the spikes (measured, `sim-runs.ts --skill expert --hard --runs 200`, dev[0..200), paired)

- Won: loose 185 of 200 (92.5%), extra loose 193 of 200 (96.5%); extra loose minus loose +4.0 points, 95% CI [-0.1,
  8.1].
- How often a spike is in an Act 1 fight at all (cards drawn in fights over 200 runs): loose Bad Temper 17, The Long
  Con 21, Airtight Case 9, On the Payroll 4, Dead to Rights 0, Dutch Courage 26; extra loose Bad Temper 197, The Long
  Con 145, Airtight Case 205, On the Payroll 62, Dead to Rights 0, Dutch Courage 33. Loose's spikes are rare cards and
  most of their offers are the boss's rare reward after the Ragman, so in loose a spike reaches an Act 1 fight in a
  handful of runs in 200; in extra loose it is routine.
- Bot defects for the builder (I changed nothing): the expert takes **Mean Drunk 0 of 32** offers (loose) and 2 of 29
  (extra loose), **Dead to Rights 0 of 36 / 0 of 39**, Method 0 of 27 (extra loose), Rub Salt In 1 of 29, Twist the
  Knife 4 of 49 (loose). Mean Drunk is the core of the strongest engine above, and Dead to Rights carried X1; a
  competent player takes both. The run policy cannot price a drink engine or a scry-Grit engine yet.
