# Her Mark 5, the read: the certificate, the baseline on Hard, the causes, the plan

The goal of this wave: Her Mark right when the owner sits down to play it whole, by a short list of number and rule
changes, each with a cause tested before it is made. This is its first step, the read. Branch `yard-her-acts` at the
trunk (158c3b960, harness HT and the pay ruling merged), then this read's one player fix. Working notes:
`her-mark-5.read.notes.md`. Scratch tools and every arm's rows: `yard-hm-scratch/tune/` (outside the repository).

## First screen

- **The reference was not good at Acts 2 and 3, and is fixed in one place.** The sim's expert never rested: 0 Rests in
  every act of 97 Hard runs. It walked into Hard's forced Act 2 elite (Coyle's Furnace) and into Hale at 1 to 25 HP.
  Its run policy was fitted on Act 1 only, where a run is never short of health, and holds Rest at a scale ten times too
  small. With `restLow` set to 120 it rests when hurt and reaches Act 3 **15.3 points more often** [+7.6, +23.0]
  (paired, 85 seeds): Act 2 survival 52% to 70%, Coyle's Furnace's kills -9.1 points [-15.6, -2.6]. That is now
  the reference (`packages/sim/policy/run-policy.json`, with a behaviour test).
- **A second player defect stays open and makes every Act 3 length untrusted:** the expert will not fill the step that
  opens a harder beat. It holds the house's last rite step back so Ashworth never comes out, and passes the house by
  rule 182's 40 free returns of the Faceless Guests; with no returns it waits at the 100-turn cut (5 of 13 boards).
  At the Mirrors it will not fill a step because each fill sends the Guests off and brings two fresh ones (25 turns a
  fight as played on 14 boards, 7 with the Guest's flee taken out). Pricing a filled step at 40 in place of 14 ends
  the Mirrors' stall and half the houses' (section 5); it is not shipped, since it moves every fight.
- **Where Hard stands (the shipped expert, dev seeds, 97 runs):** won 46.4% [36.8, 56.3]; Act 1 97% survived, Act 2
  52%, Act 3 92%. 45 of 52 deaths are in Act 2: Hale 24, Coyle's Furnace 12, the rest 9. Act 3 asks nothing of a deck
  that leaves Act 2: its last boss killed nobody in 45 fights and cost a median of 0 HP.
- **Hale is an HP check, not a hard boss:** arriving under 20 HP he kills 17 of 19, at 50 or more 0 of 24. One Rest
  (+21 HP) on his own boards cuts his kills from 52% to 19%; his 210 HP and the Divers' 12 Block change nothing.
- **The run sits high in its band and will leave it:** 46% won on the shipped expert (the owner's "about 25%"; the
  band's proposed upper edge is 50%). With Rest, Act 2 survival goes from 52% to 70%, so the resting reference should
  win about 60% (inferred: 0.97 x 0.70 x 0.92). The wave as a whole hardens, and Act 3 is where: its fights cost a
  built deck the least health of the three acts (median 1 HP an ordinary fight, 2 an elite, 0 the last boss).
- **The plan, worst first:** Act 2: re-baseline on the resting reference; then the turn-2 burst at Sluice Gate Nine
  and Down Number Nine's Dig, each only if it stays out of band. Act 3: the player's stall first (a behaviour test),
  then the rule the owner named (what repeats costs more), then a last boss that threatens a built deck, then Act 3's
  enemies grown. The whole run: the three-act refit of the run policy, the trace gate's time, the exhibit on the
  fight's receipt, and Regular derived from Hard.

## 1. The branch on the trunk

`yard-her-acts` fast-forwarded to `origin/yard-trunk` 158c3b960 (118 commits: harness HT, the pay ruling ca1aafe38,
this branch's wave d). No conflict; the lockfile did not move. `pnpm game` at that head: every step green (144 s at
load 14 to 24); `fights.harder-pays`, wave d's one red step, passes under the ruling. Pushed.

## 2. The certificate: is the reference good at Acts 2 and 3?

The reference is the sim's expert (`--skill expert`: T2's turn search with `policy/run-policy.json`; the harness's
measuring player plays as it, seed for seed, HT-check item 1). Its run policy was fitted on 2026-12-07 from Act 1 alone
(`benchActs: 1`, 40 runs) with `rest` and `restLow` held at the prior. It had never been fitted on the acts the story
rebuilt. Read on its Hard runs (dev seeds), its logged fights and the fight probes below. Three defects, one fixed.

**1. It never rests (fixed).** 0.00 Rests an act in every act of 97 runs (Study 2.0 to 2.9, the Fence 1.1 to 1.7).
Scored by its own policy on 246 logged days off: Rest 33 to 54 at any health, Study 100 to 277, the Fence up to 311.
At 4 HP on Act 2's day 10, Hale two days off, it went to the Fence. The cause: the fit holds `rest` (63.3) and
`restLow` (0) at the prior, whose units are about a tenth of the fitted table's (dmg 8.3 against 0.875, block 16.0
against 0.79, draw 41 against 2.6), so 21 HP of rest scores like a weak card. What it cost, measured on Hard, paired by
seed with the shipped table, read to Act 3's start:

| Arm | Seeds | Reached Act 3 | HP at Hale | Hale won, given reached | Rests in Act 2 |
|---|---|---|---|---|---|
| `restLow` 60 | 37 | +18.9 points [+4.0, +33.8] | +4.5 [+1.2, +7.8] | +14.8 [-2.4, +32.0] | 0.30 |
| `restLow` 120 | 85 | +15.3 [+7.6, +23.0] | +4.7 [+2.6, +6.7] | +7.8 [+1.2, +14.4] | 0.31 |

Fixed: `restLow` 120 in the shipped table (`run-policy.json`, its `about.edited` says why), so the expert rests at a
third of its health or less, and up to about 40% where a day off buys little else. Test: `run-policy.test.ts`, "rests
on a day off when hurt, and not when whole" (red at `restLow` 0, green at 120). The prior (`PRIOR_WEIGHTS`, and
`prior.json`, which the other games' search rung plays by) is untouched, so no other game's player moves; a refit
holds `restLow` at the prior's 0 again, and the test then fails until it is set. The trace re-recorded on it: 6 of
101 items moved (the expert's Regular 1063003 from stalled to won, two mid and two greedy runs, the expert's bench
build), with the text digest's sample (greedy Regular 1063010's play moved, not its words); `pnpm game` green (164 s).
Commit cd993a0f0.

**2. It prices health at nothing on a relic (open, small).** The fitted `heal` weight is 0, and `policy.ts:253` books a
relic's `healAfterCase` only by its `delta`, so Head Start (Fill 2 a fight, no heal after a case) reads as having no
cost. It takes it in 24 of 94 runs. Omitted (`--omit float`, 37 seeds, paired): HP at Hale +4.3 [+0.7, +7.9], reaching
Act 3 +2.7 [-6.6, +12.0]. A cost in health, none yet measured in survival. Left for the three-act refit (plan, step 3),
with the feature read from `set` as well as `delta`.

**3. It will not fill a step that opens a harder beat (open; Act 3's lengths untrusted).** Its leaf prices a step at 14
and an enemy at 4 plus 0.6 a point of health, one turn ahead. So it holds back the step whose fill brings worse:

- *The house:* it fills the rite but for one step (Light the candle at 1 of 2 for 73 turns at Grit 546; Chalk a door
  at 1 of 2 for 40 turns with a key in the deck), because the last fill brings Ashworth (286 HP on Hard). Rule 182 then
  passes the case after 40 returns of two Faceless Guests: 24 of 45 houses were passed so, never meeting Ashworth. With
  the returns taken away (`waves=[]` on the ten forms, 13 boards) it waits at the 100-turn cut on 5 and cracks the
  rest: the stall is the player's; the free returns only end it.
- *Ashworth's Mirrors:* the Faceless Guests flee when any step fills; the room clears and rule 182 brings two fresh
  ones; so it holds a lens or book back (Look in the mirror at 3 of 4 for 26 turns). With the Guest's flee taken out (14
  boards): 25.1 turns to 7.4 (-17.8 [-30.0, -5.6]), all cracked. Two of 97 Hard runs stall there at the 100-turn cut.

A person fills the step: a strong deck kills Ashworth in a turn or two (where the expert does open the beat, it fells
him at Grit 50 to 130). Not fixed here: the fix touches the leaf every fight reads, needs its own whole-run check, and
the rule the owner asked for (what repeats costs more) changes what the leaf sees in the same fights. It is the Act 3
step's first item.

**Its fight play is trusted where it was read (`pnpm sim:cause`, measured).** On the fixed reference, Hard, dev 0 to 5
(two runs won), one turn in four read again by a search five times as wide: 0 of 59 turns beaten by more than 1 HP
(line 2%), runs won 0.333 both ways; verdict trusted (2,316 s on two workers). The losses there are the game's, not the
turn search's. Six runs is a reading, not a census; and a wider search shares the leaf, so it cannot see defect 3.

**What the expert does well, read in its fights:** at Sluice Gate Nine it fills the valve and the paymaster's book and
closes the gate early (the water ended at 0 of 3 in 52 of 73 fights, 1 in 17); it takes elites as chosen risk (1.4, 1.8
and 2.4 an act); it fills the optional steps it can (Down Number Nine's 93 of 94, the Last Rally's 72 of 76, the
Reading Room's 44 of 46); it uses the kit as the rules give it (no kit choice is the
player's: pieces come from the cases taken). In 1,106 ordinary fights entered above 60% health it died in none.

**Untrusted numbers this wave:** every Act 3 fight length and the house's and the Mirrors' turns (defect 3); the
house's cost and its boss reading (Ashworth rarely comes out); run-level pick rates of relics that change healing
(defect 2); the shipped expert's Act 2 and run survival (defect 1, now fixed; Acts 1 and 2 are re-read with the
resting reference in section 3, Act 3 and the whole run wait on defect 3).

## 3. The baseline on Hard

The shipped expert (before the fix), Hard, dev seeds 0 to 36, 50 to 74, 100 to 122 and nine more: 97 whole runs. The
machine ran at load 50 to 220 from 19:05 (other worktrees' browsers and a TypeScript build), which held the read to
about a hundred runs an arm; every interval below is that size. Measured.

**By act.**

| Act | Reached | Survived | HP as it starts (median) | HP at its boss (mean, median) | Boss kills |
|---|---|---|---|---|---|
| 1 | 97 | 94 (97%) | 70 | 50.9, 51 | 3 of 97 |
| 2 | 94 | 49 (52%, [42, 62]) | 67 | 37.3, 36 | 24 of 73 (33%) |
| 3 | 49 | 45 (92%) | 65 | 43.4, 50 | 0 of 45 |

Won 45 of 97: 46.4% [36.8, 56.3], over `hard.beatable` (25%) and inside the advisory `hard.band` (25 to 50%). Deaths:
Act 1 3 (the Ledger Cage), Act 2 45 (Hale 24, Coyle's Furnace 12, the Last Rally 3, Crates off the Molly B. 2, the Hill
Account 2, Pour Night 1, Rosa 1), Act 3 4 (two stalled at the Mirrors' cut, the Reading Room, Coffee in the Jungle).

**Fights by kind** (turns and HP lost are medians; the bible's newcomer bands from `01-mechanics.md` 3.3 in brackets):

| Act | Kind | Fights | Turns | HP lost | Clean | Deaths |
|---|---|---|---|---|---|---|
| 1 | ordinary | 542 | 3 (3) | 3 (2 to 6) | 30% | 0 (0.25%) |
| 1 | elite | 137 | 6 (5 to 6) | 8 (14 to 21) | 15% | 0 (3%) |
| 1 | boss | 97 | 7 (8 to 10) | 13 (24 to 31) | 4% | 3.1% (13%) |
| 2 | ordinary | 491 | 4 (4 to 5) | 3 (7 to 10) | 35% | 1.6% (2.4%) |
| 2 | elite | 155 | 5 (5 to 6) | 6 (14 to 21) | 13% | 8.4% (10%) |
| 2 | boss | 73 | 6 (9 to 10) | 18 (28 to 35) | 3% | 32.9% (19%) |
| 3 | ordinary | 232 | 4 (4 to 5) | 1 (7 to 10) | 43% | 0.9% (2.0%) |
| 3 | elite | 116 | 7 (5 to 6) | 2 (14 to 21) | 43% | 1.7% (9.5%) |
| 3 | boss | 45 | 36 (9 to 10) | 0 (28 to 35) | 51% | 0 (24%) |

The harness's bands on the same rows: `pace.median-turns` (3 in Act 1, then 4 to 5) holds; `fights.clean-share` (15
to 40%) holds in Acts 1 and 2 and is over in Act 3 (43%); `fights.p90-cost` (at least 8.4 HP) holds (11, 21, 16);
`fights.healthy-run-death` holds (0 of 1,106 ordinary fights entered above 60%); `enemies.grow-by-act` fails for the
built deck: in the 45 won runs an ordinary fight costs 4.3, 4.7 and 4.7 HP a fight by act (median 2, 1, 1) and takes
3.3, 4.1 and 4.3 turns: Act 3's ordinary fights cost a winning deck no more than Act 2's.

**Met how often** (of the runs reaching the act): Act 1: Big Sal's office 97 of 97 (Hard's first elite), Twelve
Dollars and a Watch 26, the School on Cable Street 14; the Ragman as the Ledger Cage 74, the Vault 18, the Roofs 5.
Act 2: Coyle's Furnace 89 of 94 (Hard's first elite, on its last day, 9, in 68), Pour Night 39, Benny's Envelope 27;
Sluice Gate Nine 73. Act 3: Ashworth's Mirrors 49 of 49, the Athenaeum Choir 43, Every Death in Harrow 24; the house
as bell, candle and chant 40 of 45, bell, chant and chalk 3, bell, candle and chalk 1, bell and candle 1.

**The build that leaves each act** (at the next act's first fight, medians): leaving Act 1, 21 cards, 6 upgraded, 2
relics, 194 gold (Lamp Pin 32 of 94, Head Start 23); leaving Act 2, 31 cards, 13 upgraded, 6 relics, 202 gold. The
winning decks end at 44 cards and 9 relics, nearly all holding a power (The Long Con, Airtight Case, Bad Temper, On the
Payroll), with Grit at the end of the house at a median 190 (P90 546).

**Each weaker rung after the reference** (the fixed reference's table, Hard, dev 0 to 36 and 50 to 74, read to Act
3's start; measured):

| Rung | Reached Act 2 | Reached Act 3 | Act 1 elites lost |
|---|---|---|---|
| the reference (expert, `restLow` 120) | 95% [87, 98] | 65% [52, 75] | 0 of 84 |
| mid (the expert's runs, its fights within 10 of the best) | 56% [44, 68] | 21% [13, 33] | 10 of 76 |
| greedy (one play at a time, the expert's run policy) | 42% [30, 54] | 6% [3, 15] | 19 of 73 |
| newcomer (the model players' fit) | 21% [13, 33] | 3% [1, 11] | 19 of 86 |

Each rung beats the one below on reaching Act 2; greedy and the newcomer overlap on Act 3. The gap from the reference to
the rung below is wide: 44 points of Act 3 reached.

## 4. Story v2's thirteen questions (BUILD.md section 5, kept whole by story v3)

Measured on Hard by the shipped expert over the 97 runs above unless said; the resting reference where it moves the
answer. Regular is not read but for Graves's board (the load; see Open). Each answer says what is missing where it is.

1. **The heal between acts (90% on Hard, where the question assumed 80%).** Act 2 starts at a median 67 HP (from 37.4
   after Act 1's boss), Act 3 at 65 (from 27.2). The first fights bite little: Section Four costs 2.6 HP (P90 7), Act
   2's second fight 5.2; the Ball 5.8 (P90 17). At 80% the acts would start about 3 HP lower. Not a cause of anything
   measured here; Regular not read.
2. **Head Start (the Float) against the heal between acts.** Not too strong: the heal between acts is untouched, and on
   Hard it costs the expert health it does not see (section 2, defect 2): omitted, HP at Hale +4.3 [+0.7, +7.9],
   reaching Act 3 +2.7 [-6.6, +12.0] (37 seeds). Taken in 24 of 94 runs.
3. **Act 2's cold open, Section Four, with no enemies.** 2.6 HP (median 1, P90 7), 4.9 turns (up to 10), no death, in
   94 of 94. It pays its card (a normal case's reward). It does not cost health that matters after the heal.
4. **The late case on day 11, then Hale.** The Last Rally costs 4.1 HP (median 0, P90 15; 3 deaths in 76) and the deck
   meets Hale at 37.3 HP (mean). The rally is no cliff; the act is: 29.5 HP lost from Act 2's first fight to Hale. The
   day lost to the late case costs no day off (3.8 an act taken, Study 2.3 and the Fence 1.5, of 4).
5. **The deadlines a day earlier.** Down Number Nine is forced on day 10 in 11 of 94 Act 2s (12%; day 4 in 62, day 6 in
   20). Hard's first elite, Coyle's Furnace, is met in 89 of 94, on its last day (9) in 68: entered under 25 HP it
   kills 11 of 18, at 25 or more 1 of 66. The deadline forces the fight; the deaths are the never-rest defect's (the
   resting arm: HP into the Furnace +4.4 [+2.3, +6.5], its deaths -9.1 points [-15.6, -2.6]).
6. **Down Number Nine against the midpoint's band.** Out of it: 17.1 HP a fight (median 17, P90 34) against Act 2's
   ordinary median of 7 to 10, and against 4.6 for Act 2's other ordinary fights; 4.4 turns; no death. The cost is the
   three Deep Shifts' Dig (section 5).
7. **The flood.** Hale kills 24 of 73 arrivals (33% [23, 44]; wave d's 7 of 13 was 15 runs), over the boss band's 19%.
   The fight lasts 6.4 turns (won ones 7.9) and costs 19 HP. The water ended at 0 of 3 in 52 of 73 fights: the expert
   closes the gate early, and in 18 of 49 won fights the catwalk's Torpedoes never came. Hale kills by the health the
   deck brings (section 5). The resting reference meets him at 39.2 HP and he kills 21 of 78 (27% [18, 38]): still
   over the band, 10 of 12 arrivals under 20 HP.
8. **Graves at the Mirrors (Act 3's early elite).** In 49 of 49 Act 3s; a median 2 HP and 8 turns (mean 20.8, P90 72), 2
   runs stalled at the 100-turn cut. Under the elite band's 14 to 21 HP; untrusted for length (defect 3): with the
   Guest's flee out it is 7.4 turns and 2.1 HP (14 boards). HT's Regular stall (seed 1000052) holds on the fixed
   reference: cut at 101 turns at Grit 798 after 34 returns; on that board the Guest's flee taken out cracks it in 7
   turns, `stepFilled` 40 in 8.
9. **The kit.** 44 of 45 runs reach the house holding the book and three pieces (the cap), one with two; none was
   topped up. 110 of 134 pieces came from elites; the kinds held: bell 45, chant 43, candle 42, chalk 4: Act 1's chalk
   is pushed out by the elites' pieces (rule 191), so "the chalk starts the way back out" is met by 4 runs in 45. With
   two Act 3 elites (25 runs) or three (20), the kit is the same three. Every route answers every weapon; the house
   killed none of them. Regular not read.
10. **The last boss.** Bell, candle and chant 40 of 45 (no death, 3.4 HP, 36 turns), the other forms 5 runs, no death.
    The worst kit (the book, the chalk and one top-up) was never met. Ashworth's cycle, beat 1's eight symbols and the
    forms at three pieces are unread: the expert holds the rite's last step back (defect 3), so in 24 of 45 houses
    Ashworth never came out. Missing: the player fix, then each form read in the lab (`pnpm discover:boss`).
11. **The Ball.** Serve the papers starts at 3 (11 runs) or 4 (38): the expert carries three exhibits into Act 3 in
    every run. 4.4 turns, 3.6 to 6.4 HP, no death; passed by fighting in 33 of 49 (the papers never served).
    With no exhibits (both starts taken away, its 21 logged boards): 4.9 turns against 4.6 (+0.3 [-0.1, +0.8]), no
    death, passed by fighting in 18 of 21 against 16. No wall: the deck fights through the ballroom either way.
12. **Optional pays.** Act 1: the Jungle's (a card and the chalk) filled in 84 of 97, the Water Tower's (a heal of 3
    and the mark) 31 of 55. Act 2: Down Number Nine's (heal 5) 93 of 94, the Last Rally's (10 gold and the pin) 72 of
    76, Rosa's tip 23 of 34. Act 3: the Reading Room's (a card, Joe named) 44 of 46, Stop Press's tip 6 of 6. The hot
    tip: Rosa's elite was followed the next day in 5 of 23 and lost in 2 of the 5; Stop Press's in 0 of 6. Act 1's
    built pays are 10 gold and a heal of 3 where C1p said 15 and 5.
13. **Act 1's words and Dot's staging move the trace in lines and people only.** Yes for the words and the staging (wave
    d's attribution: they moved the narration and the content hash only). Play moved too, by a rule: Big Sal's ledger
    page, a new exhibit flag, moved 62 items (the sampled setups draw every flag; ten runs that close Big Sal), the
    Diver's Block 13, both 3.

## 5. The cause table

Every number out of its band and every item the task listed, with its cause, the cheapest probe that could disprove
it, and what the probe showed. Fight probes replay each logged run to the board before the fight and play the fight
under each arm, paired by board (`fightprobe.ts`); whole-run arms are paired by seed with the baseline. The expert plays
both. 95% intervals.

| Number | Theory | Label | Probe | What it showed |
|---|---|---|---|---|
| The expert rests 0 times; Act 2 survival 52% | The run policy holds Rest at the prior's scale, a tenth of its own | measured | Whole runs, `--run restLow=60` and `=120`, to Act 3 | Reached Act 3 +18.9 [+4.0, +33.8] (37 seeds) and +15.3 [+7.6, +23.0] (85). A player defect: fixed (section 2) |
| Hale kills 33% (band 19%) | The deck brings too little health (mean 37; under 20 he kills 17 of 19) | measured | +21 HP on his 21 logged boards | Kills 52% to 19% (-33 [-54, -13]) |
| | His 231 HP on Hard | disproved | Hale 170 HP, same boards | Kills 52% to 52% |
| | The Divers' 12 Block on him | disproved | Stand Between 6 | Kills 52% to 52% |
| | His turn-2 burst: Gavel 17, two Shoves of 7, the Deep Shift's Dig 10 (its wave comes on turn 2 on Hard), Rising 5 | inferred, not excluded | The Deep Shift a turn later; Shove 4 | -14 [-30, +1]; -10 [-22, +3]: the direction, under the interval |
| Down Number Nine costs 17 HP (band 7 to 10) | The three Deep Shifts' Dig 10, with the Hum's Grit | measured | On its 28 logged boards: Dig 7; the Hum without Grit; without Shaken; the Crawler a turn later | -8.8 [-12.1, -5.5] (to 9.7); -4.6 [-7.5, -1.8]; -2.4 [-4.5, -0.4]; -2.8 [-6.6, +0.9] |
| Coyle's Furnace kills 12 of 89 (band 10%) | Hard's forced day-9 elite meets a deck that never rested | measured | The resting arm (85 seeds) | HP into it +4.4 [+2.3, +6.5], deaths -9.1 points [-15.6, -2.6]; as played, under 25 HP 11 of 18 die, at 25 or more 1 of 66 |
| Head Start in 24 of 94 runs, its holders reach Hale 12 HP lower | The policy reads its cost (no heal after a case) as nothing | measured (code) | Whole runs, `--omit float` | HP at Hale +4.3 [+0.7, +7.9]; reaching Act 3 +2.7 [-6.6, +12.0] |
| The house: 36 turns, 0 HP, no kill (band 24%); passed by fighting in 24 of 45 | The expert will not open Ashworth's beat; rule 182's 40 free returns pass the case | measured | Its 13 logged boards with the house's returns taken away | 5 of 13 cut at 100 turns waiting; the rest cracked at 0 to 7 HP |
| | Fought as written, the house is no threat to a deck that reaches it | measured | The same arm | Ashworth felled at Grit 50 to 130; 0 to 7 HP lost |
| Ashworth's Mirrors: 21 turns mean, 2 stalls at the cut | Each fill sends the Guests off, the room clears, rule 182 brings two fresh ones; the leaf holds the fill back | measured | The Guest's flee taken out, 14 Hard boards; and Graves's Regular board (seed 1000052) | 25.1 turns to 7.4 (-17.8 [-30.0, -5.6]), all cracked; the Regular board, cut at 101 turns as played, cracked in 7 |
| The stall in front of a harder beat | The leaf's one-turn price of a filled step (14) against the enemies the fill brings | measured | `--eval stepFilled=40`, `=80`, `stepProgress=30` on the house's and the Mirrors' logged boards | On 13 boards (6 houses, 7 Mirrors): stepFilled 40 takes the Mirrors from 30.9 turns to 7.0 (-23.9 [-44.0, -3.8]) and the houses from 40.0 to 32.2 (median 36 to 22; 3 of 6 still passed by returns: inferred, Ashworth's 286 HP outprices a fill even at 80, which leaves 2); stepProgress 30 lengthens both (+4, +6). No health cost |
| Act 3's ordinary fights cost a winning deck 1 HP (median), elites 2; `enemies.grow-by-act` fails | Act 3's enemies (about x2.2 HP and x1.6 hits on Act 1) never met a built deck's Grit (median 190 at the house) | inferred | Not run: it waits for the stall fix, which changes Act 3's lengths | The Act 3 step's probe: Act 3 enemies' health and hits up a quarter on Act 3's logged boards, paired |
| The trace gate's 1,725 to 1,831 s | The house's 30 to 80-turn fights and the Mirrors' stalls in the trace's expert and mid runs | inferred | This read's re-record on the fixed reference | 2,453 s on two workers at load 12 to 75; not separated from the load. Step 3 re-records after Act 3's changes |
| The heal between acts at 90% | A cause of the Act 2 deaths | disproved | HP as Acts 2 and 3 start, first fights' cost | 67 and 65 HP; 2.6 and 5.8 HP. Nothing to move |
| The Ball starts one higher after Big Sal | A wall with no exhibits | disproved | The Ball's 21 logged boards with its starts taken away | 4.6 to 4.9 turns (+0.3 [-0.1, +0.8]), no death; passed by fighting 16 and 18 of 21 |
| Act 1's optional pays 10 gold and a heal of 3 (C1p: 15 and 5) | No measurable effect on a run: 5 gold and 2 HP a fill, about one fill a run | guess | Not run | A design call: C1p's numbers can be set for the story's sake |
| An exhibit against an elite's pay | Whether an exhibit is worth more to a run than an elite's relic and cards | measured | An exhibit's one use is Serve the papers' start (one symbol each, capped at 3); the Ball's boards with every start taken away | The Ball costs +0.3 turns [-0.1, +0.8] with none: an exhibit is worth about a tenth of a turn to a run, far under an elite's relic and cards. The ruling's "one of a kind, never less" stands for the pay check; in a run, no elite is out-paid by one |

## 6. The plan for the three tuning steps

Each step reads its bands with the reference as fixed here (`restLow` 120), re-baselined on dev seeds before its first
change, and holds A6's gate: a change is proposed as its target, its overrides, its cause and what is expected, tried
with `pnpm sim:ab` on paired dev seeds, and kept only when the target moves toward its band with the interval clear of
zero; each kept change goes in `her-mark-5-changes.tsv` marked eases or hardens. The run sits high in its band already
(46% on the shipped expert, the band's proposed top 50%) and Rest lifts Act 2's survival by about 15 points: the wave as
a whole hardens. The shape to reach is the owner's: Act 1 easy once known (it is: 97%), Act 2 hard and fair, Act 3 the
act that asks the most of a built deck, its last boss a threat.

### Step 1: Act 2

First, the re-baseline on the resting reference, whole runs this time (expected about 60% won, inferred from the
acts' survival: 0.97 x 0.70 x 0.92). The resting arm (85 seeds, read to Act 3's
start) gives its direction: Act 2 survival 70% [59, 78] (from 52%); Hale kills 21 of 78 (27% [18, 38]), still 10 of
12 arrivals under 20 HP and none of 25 at 50 or more; the Furnace kills 3 of 77. Then, worst first, each only if the
re-read keeps it out of band:

1. **Sluice Gate Nine's turn-2 check.** Target: the Act 2 boss's kills (band 19%) and `content.boss-threatens`.
   Override: `--content cases.sluice_gate_nine.waves.0.turn=4` (the Deep Shift's wave on turn 3 on Hard, not 2).
   Cause: on Hard the room shows 46 on turn 2 (Gavel 17, Shove 7 twice, Dig 10, Rising 5), against the band's 16 to 24
   a turn, so Hale is an HP check: under 20 HP he kills 17 of 19, at 50 or more none. Expected: his kills on his own
   boards -14 points [-30, +1], the fight a turn longer and his threat spread over it. It eases; keep it only with Act
   3's hardening in the same wave, so the run's rate does not fall.
2. **Down Number Nine's Dig.** Target: Act 2's ordinary band (median 7 to 10 HP) and "no case is a fixed tax".
   Override: `--content enemies.deep_shift.pattern.actions.0.effect.0.amount=8`. Cause: three Deep Shifts' Dig 10 with
   the Hum's Grit: 17 HP a fight, four times Act 2's other ordinary fights. Expected: about -5 HP a fight (Dig 7 gave
   -8.8 [-12.1, -5.5]), still Act 2's costliest ordinary fight. Only if the resting reference still reaches Hale
   under 30 HP in a fifth of runs.
3. **Coyle's Furnace: no change.** Its deaths were the never-rest defect's.

Not to touch (a probe showed it is not the cause): Mayor Hale's 210 HP and Grit, the Divers' 12 Block (no change in
his kills either way); the heal between acts (Acts 2 and 3 start at 67 and 65; nothing bites there); Section Four
(2.6 HP); the Last Rally on day 11 (4.1 HP, no cliff); the deadlines (they force the Furnace, the defect killed there).

### Step 2: Act 3

1. **The player first: it must open the beat it can win.** Behaviour tests on boards from this read's logs: the house
   with the rite one step short and the symbol in hand (seed 1000374, Chalk a door) fills it; the Mirrors with Look in
   the mirror one short (seed 1000374) fills it; Graves's Regular board (seed 1000052) ends. Proposal: target those
   tests and `fights.every-fight-ends`; override `--eval stepFilled=40` (from 14); cause the leaf's one-turn price of a
   fill against the enemies it brings; expected the Mirrors in the elite band's turns (30.9 to 7.0 on 7 boards) and
   half the houses opened (median 36 to 22 turns; 3 of 6 still pass by returns, inferred because the leaf prices
   Ashworth at about 176, 0.6 a point of health and 4 a foe, whatever Grit the deck holds). Acts 1 and 2 do not move:
   measured to Act 3's start against the fixed reference (62 seeds, paired), reached Act 3 +0.0 [-11.0, +11.0], HP at
   Hale -1.1 [-4.6, +2.5]. It still needs the whole run with Act 3 and the trace before it ships. The houses left need
   the leaf to price a foe by the turns it takes to kill, not by its health alone: a sim change with its own
   fight-level A/B. Until both land, every Act 3 length, the house's cost and its boss reading stay untrusted.
2. **The rule the owner gave for fights nobody finishes: what repeats costs more.** Target: no boss or elite passed by
   free returns (24 of 45 houses today, Ashworth never met) and `fights.every-fight-ends` for any player, a person who
   grinds included. Item 1 ends the stalls the sim makes (Graves's Regular board: 8 turns); the rule ends the grind a
   person can choose. Change: each time rule 182 brings an elite's or boss's last wave back, it comes stronger than the
   time before (for example 2 more Grit for each of its enemies for every return before it), so a grind ends in a win
   or a loss and never at a cap. Rule 182 is the chassis's (`core/src/engine/waves.ts`, `LAST_WAVE_AGAIN`); the first
   game's form belongs in `packages/mechanics` or a field of the wave, so the other games' rule stays theirs. Probe: the
   house's and the Mirrors' logged boards under the rule, with item 1's player. Expected: no house passed by returns,
   no fight past the fence, the trace's long items shorter.
3. **A last boss that threatens a built deck.** Target: `content.boss-threatens` on the house, and the Act 3 boss band
   (40 to 50% of health, hazard 24%). Cause: fought as written (returns taken away) the house costs 0 to 7 HP and
   Ashworth falls to Grit 50 to 130; the decks that reach him carry Grit 190 (median) by the house's end. Candidates,
   each probed on the house's logged boards after item 1: Ashworth in the room from turn 1, acting behind the glass
   while the rite is worked (the boss acts on his own turns, BRIEF 5.29); his numbers grown for the built deck (power
   meets power: 260 HP, hits of 14 and 8 are an Act 2 boss's). Expected: the house costs a built deck 20 to 35 HP and
   kills some decks that reach it.
4. **Act 3's enemies grow for the built deck.** Target: `enemies.grow-by-act` (a winning deck's ordinary fight costs
   1 HP median in Act 3 against 2 in Act 1) and Act 3's survival (92%). Override to probe: Act 3 regulars' and elites'
   health and hits up a quarter, on Act 3's logged boards. Expected: Act 3 ordinary fights cost a built deck at least
   Act 2's.
5. **The Ball: no change.** With no exhibits it is no wall (+0.3 turns); the papers are rarely served because the
   ballroom is passed by fighting (33 of 49). If the story wants the papers served, that is a design call for the
   rewrite of Serve the papers, not a number.

Not to touch: Graves's numbers (the Mirrors' length is the stall's: with the Guest's flee out it is 7 turns); the kit's
rules (every route reaches the house with three pieces and answers every weapon; the chalk is rare because elites'
pieces push it out, a story call, not a number).

### Step 3: the whole run and the easier setting

1. **Refit the run policy over the three acts on Hard** (`pnpm sim:fit`, with `rest` and `restLow` fitted, not held),
   and read Head Start's cost from its `set` as well as a `delta` (`policy.ts:253`): the policy prices health at 0
   (defect 2). Then re-certify (F2: every rung beats the one below, nothing dead in any act) and keep the rest test.
2. **The run on Hard:** `hard.beatable`, `hard.band`, `bold.goes-off` (the ratchet), `skill.ladder`; harden through Act
   3 if the run is over 50% once Acts 2 and 3 are done.
3. **The trace gate's time:** re-record after Act 3's changes; expected under 600 s on two workers with no item dropped,
   the long fights being the house's and the Mirrors'.
4. **What a fight gave, on its receipt:** the exhibit a fight gives shown on the fight's receipt with the table's words
   (the owner: "does that give you any reward?"; `packages/client`, the reward screen).
5. **Act 1's optional pays:** 10 gold and a heal of 3, or C1p's 15 and 5: no measured effect either way; a story call.
6. **Regular, derived from Hard** by `regular.step`, never by hand; read the reference and the newcomer on it.

## 7. Open

For the tuning steps and the maintainer, worst first:

- **The stall in front of a harder beat** (section 2, defect 3): not fixed; every Act 3 length, the house's cost and
  its boss reading wait on it. HT's readings of the first game stand and are explained by it: the house's forms fail
  `content.boss-threatens` (38 to 63% of turns idle) because Ashworth rarely comes out, and Graves's Regular stall
  (seed 1000052, still cut at 101 turns on the fixed reference) fails `fights.every-fight-ends`; on that board either
  the Guest's flee taken out (7 turns) or `stepFilled` 40 (8) ends it. The gate reads it as the game's because a
  wider search stalls too; a wider search shares the leaf, so the gate cannot tell this stall from one nobody ends.
- **The run policy was fitted on Act 1 only.** `restLow` is now set by hand; Head Start's cost and the `heal` weight are
  not. The three-act refit is step 3's first item; until then run-level pick rates of relics that change healing are
  untrusted.
- **The read's size.** The machine sat at load 26 to 220 from 19:05 (other worktrees' browsers, a TypeScript build, a
  virtual machine): about a hundred dev seeds an arm (0 to 36, 50 to 74, 100 to 122, and nine more for the baseline),
  arms after the baseline read to Act 3's start. Not read here: dev[150..300), the confirm pool, Regular, the strongest
  line (the rollouts rung), the questions' Regular halves.
- **Not run here:** `pnpm game:soak` (its trace step reads the record this read re-recorded, at 2,453 s on two
  workers); the harness checks that make lab files (`content.boss-threatens`, `fights.every-fight-ends` and the lab
  measures), each hours on this game; their readings by HT stand, explained above.
- **The trace gate's tests** (`trace.soak.test.ts` 600 s, `behaviour-digest.soak.test.ts` 2,400 s) still do not fit:
  this read's re-record took 2,453 s on two workers at load 12 to 75. The long fights are the cause (inferred);
  step 3 re-records after Act 3's changes.
