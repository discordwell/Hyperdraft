# ATTACK: the `session` attempt, second design

2026-12-19 (local), by its adversary. The target is `hd-scratch/skating-attempts/session/` (DESIGN.md, rules.json,
measures.md, `sim/gs.py`). `v1/` was not judged and the other attempt's folder was not read.

## How every number here was made

- **The simulation is theirs.** `break-session/sim/gs_orig.py` is `session/sim/gs.py` byte for byte (sha1 `35a55028`,
  the second line of their `GS_SHA1`). `gs.py` and `gs2.py` beside it add players and counters and change no rule:
  `diff gs_orig.py gs.py`, `diff gs.py gs2.py`. No value in `P` and no rule function is touched.
- **The copy reproduces their arms exactly:** `r-act4-spin` 61/200 redeemed (their `f-act4-spin`), `r-spin-never` 57/200
  won, deaths by act 0/0/52/91 (their `a-spin-never`); with `gs2.py`, `t2-act4-groove` 194/200 and `s-spin-never` 57/200.
- **Seeds.** `pool=both n=100` is their 100 dev seeds (1000 to 1099) and 100 confirm seeds (50000 to 50099), so a
  difference from one of their arms is paired. `pool=dev n=100` is seeds 1000 to 1099.
- **To run an arm again:** `cd break-session/sim && nice -n 19 python3 -B gs.py <name> <keys>` (or `gs2.py`); it writes
  `break-session/data/<name>-<pool>.json`. The arms are in `sim/arms/b1.txt` to `b6.txt`, one line an arm; their output
  lines are `sim/out/b*.out`. `python3 cmp.py won|secret|a3 a.json b.json` prints a paired difference with its 95%
  interval. The session's own data is `session/data/`.
- **Line numbers** given as `gs.py:N` are lines of `gs_orig.py`, which is `session/sim/gs.py`.
- **Players added** (keys):
  - `gods=rule:<acts>:<pre>:<per>`: one debt at a time, in the named acts, at the Rest before a boss too when `pre=1`,
    up to `per` an act. `rule:12:0:1` is their careful line in Acts 1 and 2 only. `rule:12:1:2` and `rule:1234:1:2` take
    one at every Rest while she owes nothing.
  - `gods=first2`: both blessings at the first Rest, then never. `blind=<act>[p]`: one more blessing, the first shown,
    on top of any policy (`p`: at the Rest before the boss). `handback=off|blindoff`.
  - `noride=1`: lands every turn. `parts=`, `cards=`: a part or card held from the first fight.
  - `redeem=holdout`: at the last park she will not land short of the feat while over 35% health. `redeem=eager`: the
    same, and she may clear the two debts with two separate Grooves. `redeem=twostep`: the same with a smaller pull.
  - `bank=N`, `kitbless=`, `preboss3=1`, `finale=1`: said where used.

Findings are sorted by how badly they break what the owner asked for. "Theirs" means a number from `session/data`.

---

## 1. A blessing is not a trap. It is the run, and one rule solves it

His words: "Taking a blessing is *usually* a trap." His first message: "then it becomes like a mechanic that's just
solved." DESIGN.md says the first half itself (6.1). The attack shows how far it goes.

**One rule, no judgement, equals or beats their chooser on five decks of six.** The rule: never owe two; take one at a
Rest whenever you owe nothing. On the sixth (grind) their careful line does, and that is one rule as well.

| Deck | takes none (theirs) | their careful line | their chooser | one at a time, every Rest (`rule:1234:1:2`) | the same, Acts 1 and 2 only (`rule:12:1:2`) | careful, Acts 1 and 2 only (`rule:12:0:1`) |
|---|---|---|---|---|---|---|
| spin and a splash | 57/200 | 145 | 128 | 137 | 138 | 138 |
| all four kinds | 28/200 | 152 | 148 | **168 (84%)** | 165 | not run |
| an even mix | 42/200 | not run | 151 | 160 (80%) | | |
| flip and a splash | 16/200 | 68 | 85 | | 89 | |
| grind and a splash | 61/200 | 116 | 109 | | 87 (62 die in Act 2) | |
| hands and a splash | 38/200 | 85 | 116 | | 110 | |

- All-kinds deck, one at a time: +70 points over taking none (+63 to +77), +10 over their chooser (+2 to +18), +8 over
  their careful line (+0 to +16). Arms `p-groove-oaat`, `p-groove-oaat12`, `p-spin-oaat`, `p-spin-oaat12`,
  `p-spin-careful12` in `arms/b1.txt`; the rest in `arms/b5.txt`.
- Their careful line takes a blessing in Act 3 and one in Act 4 and gets nothing for them: careful in Acts 1 and 2 only
  wins 138 against 145 (inside the noise). So what the careful player is paid for is two cheap blessings, cleared 1.0
  and 0.8 times of 1.0.
- **The whole decision is "owe one at a time".** Which blessing, which Rest, whether the deck is ready: none of it
  moves the result past the noise for a spin deck (137, 138, 138, 145).
- **Where the rule fails it fails in Act 2.** A grind deck taking one at every Rest loses 62 runs of 200 in Act 2 and
  wins 87, against 116 for the careful line (-14.5 points, -23 to -6): it cannot make the 4x4 the second blessing
  asks for. So the judgement left to the player is one question a deck: can I make this act's feat.

**It is "clear your debts or wrecked".** Runs won by the number of debts cleared, their own data and mine:

| Player | 0 or 1 cleared | 2 | 3 | 4 | 5 or more |
|---|---|---|---|---|---|
| spin, their chooser | 29/84 | 30/42 | 34/38 | 18/19 | 17/17 |
| all four kinds, their chooser | 0/30 | 5/17 | 16/22 | 23/25 | 104/106 |
| all four kinds, one at a time (mine) | 0/9 | 0/3 | 2/18 | 8/12 | 158/158 |

A run that dies early clears fewer, so part of this is survival. Their own table (g) gives the cause: one blessing
held free is worth +12 to +39 points. DESIGN 2.3 says the game is no longer "the feat or wrecked". The feat was
replaced by the count of blessings.

**The foes are set so that no blessings loses.** "Takes none" wins 28% because the scale was chosen for that
(measures.md, "The foes' scale"). So a blessing is not a temptation beside a playable game. It is the only way to a
winning one, and the first two acts hand it over: Act 1's feat is cleared 1.0 times in 1.0.

**The careful streak player is still the best or level-best player.** He asked that safe play lose at the end. Their
table (e) measures "safe" as a road (no hard fight, rest often). The careful player of `play.md` is the one who won all
17 of his starts, and here the same line wins 72% with spin, 58% with grind, 76% with all four kinds: above their
chooser on all three. The only greed that pays past it is the same rule used at every Rest.

- **The safe road with the rule wins.** No hard fight, a rest at every Rest under 85% health, one blessing at a time
  (`p-groove-oaat-safe`, `p-spin-oaat12-safe`, `arms/b5.txt`): all four kinds 126/200 (63%), against 6/200 on the safe
  road with no blessings and 28/200 on the greedy road with none. Spin: 77/200, against 11 and 57. So the safe road
  loses at the end only when she also refuses the gods. With them it beats every greedy run that takes none.

**What would change it** (not tried: these are rules): a Bailiff who is in the very next fight, always; no Hat Trick in
Act 1; a foe scale at which taking none is a fair game, so that a blessing is a bet and not the entry fee.

---

## 2. The second blessing at one Rest ends runs by itself

His words (brief): a blessing taken carelessly should cost what it should "without one mistake ending a good run by
itself". The offer shows two side by side. He took 50 of 57 shown.

| Arm | won | died in Act 1 | died in Act 2 |
|---|---|---|---|
| spin, takes none (theirs) | 57/200 | 0 | 0 |
| spin, one blind blessing in Act 1 (theirs, `once:1`) | 103 | 2 | 0 |
| spin, **both at the first Rest, then never** (`gods=first2`) | 103 | **47** | 1 |
| all four kinds, both at the first Rest, then never | 89 | **32** | 0 |
| spin, careful in Acts 1 and 2 (`rule:12:0:1`) | 138 | 1 | 3 |
| the same, and the second one shown at Act 2's first Rest too (`blind=2 handback=blindoff`) | 104 | 1 | **45** |

- Taking the second blessing at the first Rest kills 16 to 24% of runs in Act 1. The same click in Act 2 on a run that
  was going well kills 21% in Act 2 and costs 17 points (-26 to -9).
- Why: the rules that make it are three multipliers the offer does not add up for her. Two debts make each Bailiff
  three quarters bigger (52 health, hits 7, 14, 28 in Act 1), a line clears only one debt unless it holds two feats,
  and the deck at the first Rest is fourteen cards, ten of them with no kind.
- The survivors of `first2` win 103 of 153. So the first offer is a coin: a quarter die, the rest are ahead. That is a
  gamble, which he may like. It is also one click ending a run, which he said he did not want.
- Arms: `p-spin-first2`, `p-groove-first2`, `c-spin-c12-blind2-nohb` (`arms/b1.txt`).

---

## 3. The best deck is all four kinds, not one kind and a splash

He holds that the strongest deck focuses one line and splashes a little. DESIGN 6.2 says the all-kinds deck is best
with blessings (74% against 64%). With the plain rule of section 1 the order is: all four kinds 84%, an even mix 80%,
spin 69%, hands 55%, flip 44%, grind 44% (58% careful). The two decks with no lead kind are the two best, by 11 to 15
points over the best focused deck.

- It is also the only deck that may use Acts 3 and 4 at all. A one-kind deck clears 0.1 of 0.9 blessings in Act 3
  (theirs). So a focused deck's blessings stop at four and the all-kinds deck's go on to six or eight.
- The redemption follows the same line: their choosers redeem Velvet in 0, 0, 0 and 1 of 200 runs with the four
  one-kind decks.
- So "focus one line and splash" is the weaker way to play this design at every stage after Act 2.

---

## 4. The last park: easier than they report, and the 8x4 is not what it takes

### 4.1 Their placed player gives up; one who waits lands it twice as often

Their player at the last park values a landing by its damage when the feat is not on the bar (`gs.py:1016-1019`,
`1039`), so it often lands short and fells a Bailiff, which closes the ending for that fight. `redeem=holdout` only
refuses to land short of the feat while she is over 35% health.

| Kit, placed at Act 4's Rest | redeemed (theirs) | holds out | holds out, and may clear with two Grooves (`eager`) | of those, with no 8x4 at all |
|---|---|---|---|---|
| spin and a splash | 61/200 | **134** | 139 | 21 |
| flip and a splash | 130 | **173** | 177 | 48 |
| all four kinds | 194 | 200 | 200 | 26 |
| grind and a splash | 4 | 9 | 12 | 4 |
| hands and a splash | 9 | 9 | 14 | 8 |

- Spin kit: +36.5 points (+29 to +44). Flip kit: +21.5 (+14 to +29). Arms `h-act4-*` in `arms/b4.txt`.
- DESIGN 6.3 already worries that the park is easy for a Groove deck. It is easy for any ready deck that holds Again:
  two in three with a spin kit, seven in eight with a flip kit.
- Whole runs, all-kinds deck taking every blessing: 31 redeemed (theirs), 38 holding out, 42 eager, of the same 66 runs
  that arrive with six clear (`h-groove-always-*`).

### 4.2 Two Grooves, one after the other, redeem her. No rule asks for the 8x4

The rule: "One feat clears one debt, the oldest whose Bailiff stands." The park puts two Bailiffs of 315 health in
front of Velvet. A landing aimed at a Bailiff is soaked by 630 health before it reaches her. So she lands a Groove on
one Bailiff, his debt clears, and she lands a second Groove a turn or two later. DESIGN 4 says "there is one landing,
and whatever is going to be cleared has to be in it." By its own rules that is not so.

- Seed 1028, spin kit: `python3 -B gs2.py x place=act4 kit=spin gods=always redeem=eager log=1028`. Turn 1: "LANDS 420
  on bailiff (spin 8 flip 4 grind 4 hands 4) FEAT x1, the gods let 1 debt go". Turn 3: "LANDS 2632 on velvet (spin 17
  flip 8 grind 4 hands 7) FEAT x1". Redeemed at 81 of 100 health. The bar never held eight grinds or eight hands.
- 21 of the spin kit's 139 redemptions, 48 of the flip kit's 177 and 26 of the Groove kit's 200 had no line that
  cleared two (`dbl` in the run records).
- Under the other reading, which is the brief's (eight clear at 1 health, then the 8x4 against fresh Bailiffs;
  `GS_SECOND=1`): spin kit 18/200 redeemed by their player, 89 by the patient one, and 51 of the 89 did it with fewer
  than two double landings (`z-act4-spin-second`, `z-act4-spin-second-two`).
- In this simulation it adds little to the rate (139 against 134), because a ready kit lands the 8x4 anyway. It
  matters as a rule: the secret ending he described as "you have to hit the 8x4" can be had without one, and a person
  will find it the first time a Groove's damage falls short of the Bailiffs' health.

### 4.3 One blessing gates it for every deck but one

| Kit | with Again among its six | without |
|---|---|---|
| spin | 61/200 | **7** (`w-spin-noagain`); 25 holding out |
| flip | 130 | **55** (`w-flip-noagain`) |
| hands | 27 (`w-hands-again`) | 9 |
| all four kinds | 194 | 192 (`w-groove-noagain`); 191 without Afterglow too |

- Their (f) says a spin kit reaches the 8x4 one time in three and a flip kit two in three. That is Again's doing. The
  kits that fail (grind 2%, hands 4%) are the two whose six blessings do not include it.
- In the simulation Again is stronger than its words. Its second copy of the card is counted as "the second trick of a
  kind this turn" by the last park's Ultimate bonus, and gives its Grip twice (`gs.py:542-548`, `573-576`): at the park
  one Stalefish (Hands 2) puts 5 hands on the bar and gives 5 Grip (log of seed 1001, first play).

### 4.4 Is the road real

- **Real for a deck of all four kinds.** Theirs: the all-kinds chooser redeems 24/200, the builder 27, taking
  everything 31.
- **It comes to the plain rule, with no deck drafted for it.** One at a time at every Rest, and both at the last Rest
  when six are clear (`finale=1`, `arms/b6.txt`): the all-kinds deck holds eight in 51 runs and redeems her in 26/200
  with their park player, 37 holding out, 39 eager, while winning 168/200. The even mix, which no one drafted toward
  the Groove: 43 hold eight, 31/200 redeemed, 164 won (theirs: 9/200). So the secret ending is not a second, harder
  road. It is where the best ordinary line arrives about one run in five.
- **Closed to a deck with a lead kind.** 0 to 1 of 200 for every one-kind deck, in their data and mine.
- **It is closed in Act 1 for anyone who took fewer than two there,** because the cap is two an act and eight needs
  all four pairs. Their chooser takes two in Act 1 in 139 of 200 runs. Nothing tells a player this before the run is
  already past it. That may be what "secret" means to him; it should be a choice, not a side effect of the cap.
- **Half of the last Act 3 blessings cannot be cleared before the park.** The Bailiff comes "your next fight, or the
  one after" (`grace` 1 to 2, `gs.py:1745`). At the Rest before Lord Alabaster "the one after" is the park itself, so
  she walks in owing three and needs a triple. With the plain rule 99 of 169 runs reach Act 4 one debt short (for
  this reason or because a Groove was missed; the two were not counted apart) and 51 with six clear.

---

## 5. One blind blessing: their measure hides its price

DESIGN 2.1: "One mistake does not end a run ... 25% against 28%." The same two arms of theirs, read at the end of Act
3:

| Spin deck | beat Act 3 | died in Act 3 | won the run |
|---|---|---|---|
| takes none (theirs) | 148/200 | 52 | 57 |
| one blind blessing in Act 3 (theirs, hands it back) | 113 | 87 | 50 |
| the same, never handed back (`c-spin-once3-nohb`) | 109 | 91 | 48 |

- Beating Act 3 falls 17.5 points (-23 to -12). Runs won falls 3.5 because the baseline loses 91 of its 148 Act 4s
  anyway: a floor. The measure "runs won" cannot see a cost that lands on runs that were going to lose later.
- On a run that is going well (careful in Acts 1 and 2, 138 won, 14 dead in Act 3): one more blind blessing at Act 3's
  first Rest gives 124 won and 28 dead in Act 3: -7 points (-13 to -1). So a good run survives it four times in five.
  That part of his ask holds. (`c-spin-c12-blind3`.)
- **Handing it back does nothing:** 124 with the hand-back, 132 without (`c-spin-c12-blind3-nohb`). The way out that
  DESIGN 5.1 calls "the priced way out of one mistake" costs a Rest and saves no runs.
- **At the Rest before Lord Alabaster a blind blessing is free:** 150 won against 138 (+6, +1 to +11;
  `c-spin-c12-blind3p`). Its Bailiff's visits are the boss and the park, where 120 to 270 health is one landing's
  change.

---

## 6. Spin is still the damage of every deck, and the kinds are not level

His third message asks for "gameplay that's more focused on tricks". His second says spin is the damage kind. Both are
kept in words. In numbers:

- **Spin's multiplier is 75 to 87% of every deck's damage** (theirs, (c)), 94 to 95% for the spin kit at the last
  park. A deck's own kind's cards are 4 to 12% of its damage. Every grind, hands and flip deck is drafted with nine
  spins.
- **The multiplier has no top.** +0.5 a spin past four (+0.67 at a spin spot), kept across rides. Seed 1001, spin kit,
  last park: 26 spins, "LANDS 5402 ... x19.50". The true last boss has 9,000.
- **The kinds are not level.** No blessings: spin 28%, grind 30%, hands 19%, flip 8% (theirs). One kind only, with
  their chooser: 28, 18, 14, 3. Flip is last everywhere. The flip rare The Impossible is worth at least as much to a
  spin deck as to the flip deck it was written for: held from the first fight and taking nothing, spin 50/100 against
  31/100, flip 15/100 against 3/100 (`k-card-impossible`, `k4-flip-never-impossible`, dev seeds), because it
  multiplies what spin has multiplied.
- **His ×4 was dropped on a reading that no longer holds.** The table gives "spin 78 to 83%, grind 35 to 61%, flip 0
  to 5%, hands 2 to 6%" from a tuning pass, before the nine-spin splash and the other lifts. At the final rules with
  their own switch (`GS_JUMP=2`, dev seeds, 100 runs an arm, `arms/b5.txt` `j-*`):

  | | spin | grind | hands | flip |
  |---|---|---|---|---|
  | takes none, the design's ×3 | 31 | 25 | 20 | 3 |
  | takes none, his ×4 | 35 | 46 | 29 | 9 |
  | one at a time in Acts 1 and 2, ×3 | 62 | 45 | 52 | 42 |
  | one at a time in Acts 1 and 2, his ×4 | 77 | 50 | 56 | 41 |

  With no blessings his ×4 puts grind first, because every deck carries the spins. With blessings spin's lead over the
  next kind is 21 points at ×4 and 10 at ×3 (±13). So the departure buys about ten points of parity. The table's
  "flip 0 to 5%, hands 2 to 6%" is not what his ×4 gives at the final rules (9 and 29 taking none, 41 and 56 with
  blessings), so he was not shown the real trade.

---

## 7. Staying on the board: the two new costs are small, and the wipe-out is dead

His design gives a ride three prices: the closing-in that doubles, decay, and the hit that wipes her out without Grip.

- **Rides are one turn long.** Longest ride in a fight, spin deck taking none (`s-spin-never`, `ridelen`): none 47%,
  one turn 40%, two 8%, three 3%, four or more 2%. The closing-in hit of 8 or more is met in one fight in twenty. The
  mean closing-in hit is 1.3 to 2.9 a ride for every deck but grind (7.0). What "stops a ride going on forever" is that
  fights last 2.6 to 3.0 turns.
- **The first step does cost.** A spin run's closing-in hits add up to 54 before Block, beside 188 health lost in all
  (theirs). Rocket Trucks (an energy every turn, closing in from 4) is worth +4 points (±13) where the blessing with
  the same first sentence, Frenzy, is worth +39. So the price is a flat 2 a ride, not a doubling.
- **Decay takes about a quarter of what it could:** 13.4 of 54.9 tricks a run for the spin deck, 41 of 129 for grind,
  5.1 of 46.6 for the all-kinds deck taking every blessing, 0.0 of 4.2 for the Groove kit at the park (`dec`,
  `decmax` in the run records of `gs2.py`). The Groove asks four flips and four flips save every kind, so the line he
  called the hard one to hold is the one decay cannot touch.
- **Wipe-outs: 0.01 to 0.18 a run** (theirs, every arm). The button says "you take 22 and wipe out", so nobody presses
  it. This is the built game's finding again ("a ride never risks a bail", `state.md` 5.3). What Grip does in this
  design is halve the hits, which is the designer's addition (5.1), not hold the line.

---

## 8. Blessings and parts are not level, and a god's blessing is not its deck's

**Each god's blessing held free on its own deck** (`pool=dev n=100`, `arms/b3.txt`, `g-*`; ±12 points):

| Deck (takes none) | its own god's blessings | Frenzy (Mince) | More (Encore) |
|---|---|---|---|
| hands, 20/100 | Foresight 24, Loophole 31, Up the Sleeve 45 | 46 | 50 |
| flip, 3/100 | Afterglow 22, Again 36, More 38 | 32 | 38 |
| grind, 25/100 | Overgrowth 71, Callus 60, Regrowth 44 | 71 | not run |

- **The one everybody takes:** Frenzy and More (an energy, two cards). They equal or beat every god's own blessing on
  that god's own deck but Overgrowth. Again is held most by their choosers on all five decks (61 to 124 of 200 runs).
- **The one nobody should take:** Foresight is +4 on the hands deck, which DESIGN 3.5 calls "the hands deck's". Edge is
  +12 on the spin deck (theirs). Afterglow is taken 0 times by their careful player on any deck, by its fixed order.
- "A blessing is that god's" is kept as a label. The strong ones are the ones that say nothing about a kind.

**Parts held from the first fight** by a spin deck that takes nothing (`arms/b2.txt`, dev seeds, baseline 31/100, ±13):

- Best: Slate Grip Tape 48, Brass Kicktail 48, Patchwork Deck 47, Bell-Metal Bearings 44, Shrine Nose 44, Warm-Up
  Wheels 44, Flywheel 42, Old Tape 42. The two best are commons. Blessings run +12 to +39; parts run 0 to +17.
- **Wrist Guards (rare): 18/100, thirteen under nothing.** By the code (`gs.py:698-724`) the guarded hit spends no
  Grip, so it is not halved, and the next hit spends the Grip anyway. The part removes the halving it was meant to
  sit beside.
- **The Dark Gods' Wheels (rare, his name for a part he called "really powerful"): 30/100.** On the all-kinds deck
  with the plain rule: 167/200 against 168 (`k4-groove-oaat-godwheels`). Worth nothing on either deck.
- **Cracked Deck** ("that one actually is strong"): held from the first fight by a spin deck taking one blessing at
  a time in Acts 1 and 2, 153/200 against 138 (+7.5, +0 to +15; `k3-spin-oaat12-cracked`). Rocket Trucks on the same
  deck: 150. So it is a good uncommon, about a rare's worth, for a deck that clears four.
- **One common part comes near to carrying a run: Brass Kicktail** ("Every trick you put on the bar gives 1 Block").
  Held from the first fight by the all-kinds deck taking nothing: **51/100 against 15/100** (+36, +24 to +48), and it
  beats Act 3 in 92 runs against 47 (`k2-groove-kicktail`, `arms/b4.txt`). On the same deck Patchwork Deck is 26,
  Rocket Trucks 22, Scorecard 20, Warm-Up Wheels 18, The Zine 17. It pays by the unit on the bar, so it grows with
  everything else in the design (two-trick cards, Again, the Ultimate bonus): at the last park it is twenty Block a
  turn (log of seed 1001).

---

## 9. Measures that do not measure what they say, and rules the files disagree on

1. **rules.json, the builder's file, contradicts DESIGN.md on the gods.** `gods.clear`: "landing the act's feat in any
   fight clears her oldest debt". DESIGN and `gs.py` (`stand=1`): only while that debt's Bailiff stands, the rule
   DESIGN 2.2 rests the whole stall answer on. `gods.bailiff.while_he_stands`: "his blessing sleeps"; DESIGN and
   `gs.py` (`sleep=2`): from his first visit until the debt is cleared. Handing a blessing back is not in rules.json.
2. **"Half again bigger" each visit is health only.** His hit grows a quarter a visit (`gs.py:387`).
3. **Regrowth never sleeps.** Its 15 health is given when taken and its heal reads the blessings held, not the ones
   awake (`gs.py:1748-1750`, `1824-1825`). Seed 1028 above: Regrowth taken at Act 4's Rest, its Bailiff in the park,
   and she starts the park at 95 of 100. It is third in the careful player's order, held in 86 of its 200 spin runs.
4. **Cracked Deck and Owe It count blessings that are asleep** (`gs.py:804`). A debt she cannot pay still adds 1 to
   every trick.
5. **The chooser is not the strong player it is described as.** A fixed rule beats it by 10 points on the all-kinds
   deck (section 1). So every "+N for the chooser" understates, and "careful edges the chooser" is the chooser's
   weakness (it passes a double too easily, as 2.1 says), not a fact about caution. The careful player also takes
   blessings in a different order (`BLESS_PREF["careful"]`), so "careful against chooser" changes two things at once.
6. **The placed player at the last park gives up** (section 4.1). Table (f) is a floor.
7. **"One blind blessing" is read on runs won against a baseline that loses 72%** (section 5).
8. **Table (g) is one deck.** Each blessing was levelled on the spin deck; on its own deck the order differs
   (section 8).
9. **(e) "safe" is a road.** The careful player on the safe road wins 30%, above the greedy road with no blessings
   (28%), in their own table.
10. **Departures measured only in tuning.** The ×3 at the 720, the Grip halving, the weak Bailiff and the standing
    rule are each backed by passes of 60 to 100 dev seeds on rules that were not the final ones. Only the standing rule
    was read again at the end. Read again here, the ×3's numbers do not hold (section 6).
11. **The hand-back the players use** needs the Bailiff to have come twice (`gs.py:1759`); DESIGN's rule says only "at
    a Rest you may hand a blessing back".

---

## 10. His words that were dropped, or changed outside the table

1. **"Maybe if you hover over the trick it'll explain. It of course should link to the wiki ... Spin is the best for
   dealing large damage."** (LN606.) Not in DESIGN.md: no hover, no wiki, no line for each kind. The kinds table says
   what each does; nothing says where the player meets it.
2. **"It needs to be a bit more sinister."** (First message.) The design goes the other way: the Bailiff takes
   nothing, a blessing may be handed back, he is "weak when he walks in". The word does not appear.
3. **"I want it to scale harder, with basically more powerful enemies at the end."** The scale used (health ×1, ×2,
   ×4; a last boss of 9,000) is called "a setting of the reading, not a proposal" (6.7, rules.json `foes.note`). So the
   design proposes no enemy scaling. It is in "least sure", not in the departures table.
4. **The foes and cards that open a debt** (the Owing's Pass It On, the Oathless's Sign Here, Borrowed Air). "No card
   opens a debt" is said; what those two foes do now is not. The first design gave Pass It On a price; this one is
   silent.
5. **"Make a lot more cards."** 74 cards and 26 parts exist. The other 68 cards and 14 parts are a row of counts
   (3.1). A run is shown about 33 parts (3 at the start, 2 at each stash and hard fight, 3 at each boss and shop):
   more than the 26 written and most of the 40 planned, so a run sees nearly the whole shelf.
6. **"The Dark God's Wheels actually is really powerful."** The table says no such part is built and gives the name to
   a new rare. Measured, that rare is worth nothing (section 8). The departure is listed; the result is that his
   strong part's name now sits on a weak one.
7. **"Grip works the same way that it does now."** Listed (5.1), with the halving. Not listed: with the halving the
   wipe-out never happens (section 7), so the thing he said Grip is for is not what it does.

Everything else of the spine is kept or is in the table with a reading: the four identities, decay, Hands and Grip,
the 2-4-8-16, the three feats and their names, doubles and triples, eight blessings at two an act, the spot bonuses,
Act 4, the ending. The four gods are the game's own (Mince, Mulch, Encore, Sleight), and no name of the other setting
is in DESIGN.md, rules.json, cards.md or the tables (searched).

---

## 11. Words and counts

- **"Trick" means two things.** A card ("Your first trick each turn adds 4 more", "Every trick adds 1 more for each
  blessing") and a unit on the bar ("You lose one trick of each kind", "a 540 is three spins", "3 more for each trick on
  the bar", "Every trick you put on the bar gives 1 Block"). A 540 is one trick and three tricks. "Each hands trick
  gives 1 Grip" pays by the unit (Stalefish gives 2); Chalk Bag's "Every hands trick gives 1 more Grip" pays by the
  card. The Ultimate bonus ("the second trick of a kind you play") and Again ("the first trick of a kind") are read by
  the card and paid by the unit.
- **Four spins has three names:** a 720, Four of a Kind (Act 1's feat), an Ultimate.
- **"Count"** is the line's number in the rules ("the line hits for its count") and is the brief's word for Grip.
- **Hands and Grip are kept apart** everywhere I looked: Hands is the kind and the mark, Grip is the number beside
  the bar. No blessing or part is called Grip.
- **A Bailiff's hit is four numbers multiplied:** the act's first hit, a quarter more a visit, three quarters more for
  each other debt, doubled each turn. The offer shows the first ("30, hits 4").
- **A debt's feat changes at the act's seam** without her doing anything. A blessing taken at the last Rest of Act 2
  with "the fight after next" asks for the Groove. The offer says when he comes, not what he will ask.
- **Decay's order** ("the kind you hold most of first, the flips last") is a rule of its own that the bar has to show
  every turn.
- **Length.** The six sentences at the top are a fair card. The rules under them are about 35 statements, eleven of
  them about the Bailiff.

---

## What held against a real attempt

- **Stalling to clear a debt.** The standing rule closes it. Their staller loses 14 to 17 points; I found no fight in
  which waiting beside a Bailiff pays.
- **Banking on Velvet.** She is weak and cannot fall, so I had a player pass 12 or 25 turns at the park stacking Block
  and Grip before the true boss (`bank=N`, real runs' own decks at Act 4, `arms/b3.txt` `v-*`). Spin: 71/200 won
  without, 10 with. With Rust Never Sleeps added: 63 against 17 (12 turns) and 10 (25). Grind: 88 against 90; with Rust
  110 against 107. It does not pay.
- **Riding is needed.** A player who lands every turn wins 0/200 (takes none), 1/200 (careful) and 7/200 (all kinds,
  careful) (`noride=1`). The streak player's "land every turn" is dead, as he wanted.
- **Taking everything is a trap for a one-kind deck:** 11/200 (theirs), 10/200 with my park player.
- **No one card carries a run.** Held from the first fight by a spin deck that takes nothing (31/100): a 540 26, The
  Works 30, The Impossible 50, McTwist 49, Ask Them 38. "Even if you have one 540" is gone. (One part is another
  matter: section 8.)
- **Ask Them is no longer fuel for a debt:** it opens none, and held from the start it is +7.
- **Scorecard** heals on any landed feat, owed or not, and in Act 1 any three-kind line is a feat. Held from the first
  fight by the all-kinds deck: 20/100 against 15 taking nothing, 174/200 against 168 with the plain rule. Not a carry.
- **The Rest before Lord Alabaster when the offer says "the fight after next"** (`preboss3=1`): 143 against 138.
- **The Groove kit does not lean on one blessing or one park bonus:** 192/200 without Again, 191 without Afterglow
  too; theirs: 99% without the Ultimate bonus.
- **Names.** The gods, the park, the boss and the knights are the game's own; his six names are kept as given.
- **The departures table** covers nearly every figure he gave, each with a reading or "not measured apart" said.

## What stayed open

- Levels. Every number is a difference inside their simulation: plain foes, one fixed road, a drafter that never
  changes plan. None is the game's.
- A sharper two-Groove player. Mine only stops refusing; it does not plan the first Groove's damage to stay under the
  Bailiffs' health. How often a person can do it in a real run is not measured.
- Whether a deck built for hands or grind can be made to reach the park's feat. Their kits for those kinds hold four
  of a second kind; I did not write better ones.
- The parts were read on one deck (spin, no blessings), 100 seeds each: ±13 points. Wrist Guards' sign is argued from
  the code as well; the rest are orderings, not sizes.
- Foresight, Edge and Afterglow were not read under a debt, only held free.
- The stall a person might find with the built foes' special moves, a map with a choice of roads (routing a Bailiff's
  first visit), and the 68 unwritten cards: none can be played here.
- Whether he reads the two-at-once death as a gamble he likes or a mistake that should not end a run.
