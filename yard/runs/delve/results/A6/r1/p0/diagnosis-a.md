# A6 r1 p0 diagnosis-a: why Act 1's bands sit where they do (delve, Hard)

Every reading is on Hard. "Won" means the whole run was won. Rates carry a 95% Wilson interval; a difference is paired
by seed and carries a 95% interval. The player is named on every line, the reference first. The reference is
`--bot t2 --policy games/delve/players/run-policy.json` (the A5 job's reference rung). Each claim is marked
**measured**, **inferred** or **guess**. I changed no file in the lane.

## Short version

1. **The certificate stands.** A5 r2 closed the reference level for one fault, `content.fire-census`. LN749 says to
   tune by A5 r2's report. No effect changed since: the lane has no diff in `yard/games/delve` or `yard/packages`
   between A5's checkpoint and its head.
2. **The reference's drafter never takes the two strongest first-morning cards.** Light the Room: 253 offers, 0 taken.
   Temper: 272 offers, 0 taken (A5 job, confirm 300). Taking Light the Room whenever offered wins **+16.0 points
   [+6.9, +25.1]**. Taking Temper whenever offered cuts Act 1 deaths by **17.0 points [9.1, 24.9]**. Both were measured
   on dev[0..100). Both cards changed at A4. The drafter still prices them as A3's cards. This is a player defect
   (LN575), so no game number should move on it.
3. **Half of the reference's Act 1 deaths are its own fight play.** With the same drafter and rollouts in fights (C3),
   Act 1 deaths fall by 12.3 points [8.2, 16.5] (A5 job, confirm 300).
4. **Act 1 deaths are single-fight events, not attrition.** 72 of the reference's 73 Act 1 deaths are at the two elites
   or the boss. 54 of the 73 began that fight at 60 HP or more, 52 at a full 70. Ordinary Act 1 fights cost nothing in
   65.6% of fights.
5. **The reference can still stall for 100 turns at no cost.** It stacks Blinded and Guard and never strikes while it
   holds its attacks. This happened in 1 of 100 dev runs, and in 3 of 100 with Temper taken. This is the leaf defect
   A5 r1 named. It is still open.
6. **Dead content (LN749): of the 19 cards, 13 print no number that rises with tier.** Across the reward pool, 20 of 62
   such cards are never played, against 4 of 43 cards whose numbers rise. Night Eyes does nothing in most fights: any
   light lit shows every move, and every deck starts with a Lampstone. `content.fire-census` still fails, unchanged.
7. **Two carried faults have a plain cause in the lane.** LN463's edit to `yard/games/delve/mechanics/noise/counts.ts`
   was never made, so `content.counts-explained` still fails on `noise.toward`. The Cairn count's `set` can only throw
   Cairns down, so `content.core-share` cannot see what pays Cairns.
8. **The bands.** `hard.beatable` passes. `fights.spread` and `elites.by-choice` hold as I read them by hand: risk buys
   the later acts, and the reference's own choice of elites beats both forced arms. Nothing reads
   `archetypes.worth-building` or `status.not-dead`, and `bold.goes-off` has no line. I filed two asks to the harness.
   The routes readings are A3's and stale.
9. **Hail of Stones does not win a run by itself (LN441).** Added alone to a starter that takes no card, it wins 5 of 40
   runs, against 4 of 40 without it.

## 1. The certificate

- **Measured.** `run/state.json` has `trust.closed` since A5 r2, for `content.fire-census` alone. The ladder passes:
  the reference won 153 of 300 confirm runs (51.0% [45.4, 56.6]). On reaching the final boss it is 58.0 points
  [52.3, 63.7] over the search rung.
- **Measured.** LN749 (the maintainer) says: read A5 r2's report as the certificate and tune by it. Late notes outrank
  the brief, so this seat did not stop.
- **Measured.** No effect changed after the certificate. `git diff 68ff60dbc c940b7fb8 -- yard/games/delve
  yard/packages` is empty. The run logs I made carry content hash `239f3722286ff68d`, the hash A5 read.
- In degraded mode (`yard/harness/run/state.ts` `degrade`), every number that waits on the reference keeps its draft value:
  no cut, no economy change and no enemy resize. Structure checks and buffs that the lab backs still apply. So this
  diagnosis ranks player defects, buffs and structure faults first.

## 2. The reference first: player findings

### 2.1 The drafter never takes Light the Room or Temper

**Measured** (A5 job, `run/results/A5/r2/p0.json` chunks, the reference rung, confirm[0..300)):

| first-morning scaler | offered | taken | drafter weight (`card.<id>`) |
|---|---|---|---|
| Raise the Fold | 256 | 256 | +67.7, the highest of 120 |
| Feather and Plug | 247 | 153 | +15.9 |
| Drive Home | 209 | 17 | +7.4 |
| Burst the Vein | 237 | 0 | -7.8 |
| Temper | 272 | 0 | -48.3, the second lowest |
| Light the Room | 253 | 0 | -48.8, the lowest |

**Probe: each scaler taken whenever offered** (`--prefer <card>`). The reference ran on dev[0..100), and each arm is
paired with the same seeds and no `--prefer` (the base: 54 won, 1 stalled, the same 54 A5 read on those seeds).

| arm | took it | won | won, paired | ended in Act 1, paired | ended in Act 2, paired | ended in Act 3, paired | stalled |
|---|---|---|---|---|---|---|---|
| base | | 54 | | 26 | 15 | 5 | 1 |
| Light the Room | 84 of 84 offers | 70 | **+16.0 [+6.9, +25.1]** | -8.0 [-14.6, -1.4] | -11.0 [-17.2, -4.8] | +3.0 [-2.9, +8.9] | 1 |
| Temper | 90 of 90 offers | 61 | +7.0 [-2.8, +16.8] | **-17.0 [-24.9, -9.1]** | +1.0 [-5.5, +7.5] | +9.0 [+2.1, +15.9] | 3 |
| Burst the Vein | 76 of 76 offers, and 16 bought | 47 | -7.0 [-13.4, -0.6] | +6.0 [-0.7, +12.7] | +2.0 [-4.2, +8.2] | -1.0 [-4.4, +2.4] | 0 |

- **Measured.** Burst the Vein's low weight is right. Taken at every offer, it was drawn 1,975 times and laid 56 times.
  It hits every foe for each ore dug beyond the seam's own this fight (`oreBeyond`, `yard/games/delve/mechanics/course/ops/dig.ts`).
  Only Shake Loose's loose ore, Hammer and Gad and diggers along Follow the Vein make that ore. Without them, Burst hits
  for nothing. **Inferred.** It is a payoff that needs its partners, and a drafter that prices each card alone never
  builds the pair.

- **Measured.** Light the Room is worth more than any choice the drafter makes over it. Temper is worth a large share
  of Act 1: Act 1 deaths fall from 26 to 9. The full-run gain is inside noise, because Temper decks die more in Act 3.
  Two of its three stalls are in Act 3 (2.3 below).
- **Measured (git history).** Why the drafter prices them so low:
  - Light the Room's weight is the A3 r2 fit's (-50.1 at `e7ed0a7ed`). That fit came from 612 decisions in 40 runs.
    At A4 r2 (LN442) the card became a light itself. With the starter's Lampstone it now starts at two lights, and
    every card after it gains a tier from the first Work.
  - Temper's weight is the A3 fit's -2.7 plus 8 times the A5 lab's seed-1 worth, -5.7. At A4 r2 (LN456) Temper began
    to count every edge (`temperBar: "every"`). That includes the starter's three Picks, Mattock and Chisel.
  - The A5 lab sits at the HP ceiling and reads most cards near nothing (A5 r1, Open 3). So every card it cannot read
    keeps the A3 fit's price, including the cards A4 rewrote.
- **Measured (a run log, dev seed 1000080, Temper taken).** Turn 2 of the first fight: the Mattock fires 4 tiers up and
  deals 74 to a Digger with 23 health. This is the shape the owner names in LN138, LN295 and LN297: Temper makes the
  starter's own attacks a win condition.
- **Inferred.** Every Act 1 measure read on the reference reads a game in which nobody takes its two strongest first
  picks. This is the trap LN575 names. Under the rule "a low win rate is a player finding first", the fix is the
  drafter, not the game. A drafter that takes them would raise `hard.beatable` further over its line. It is not a
  reason to ease anything.

### 2.2 Half of the reference's Act 1 deaths are its fight play

**Measured** (A5 job, confirm[0..300), paired by seed): the rollouts rung is the reference with rollouts in its fights.
It plays the same drafter.

| | reference | rollouts (C3) | C3 minus the reference, paired |
|---|---|---|---|
| ended in Act 1 | 73 (24.3%) | 36 (12.0%) | -12.3 [-16.5, -8.2] |
| ended in Act 2 | 41 | 28 | -4.3 [-7.9, -0.7] |
| ended in Act 3 | 33 | 30 | -1.0 [-4.5, +2.5] |
| won | 153 (51.0%) | 206 (68.7%) | +17.7 [+12.5, +22.8] |
| died at the Great Tor | 31 of 258 (12.0% [8.6, 16.6]) | 13 of 277 (4.7% [2.8, 7.9]) | |
| died at the Stone Ring | 26 of 174 (14.9% [10.4, 21.0]) | 17 of 177 (9.6% [6.1, 14.8]) | |
| died at the Ice Cave | 15 of 166 (9.0% [5.6, 14.4]) | 6 of 169 (3.6% [1.6, 7.5]) | |

- **Measured.** C3's gain is mostly Act 1's two elites and its boss. A deeper search survives half of the fights that
  kill the reference.
- **Measured (A4's lab reading, `run/lab/player-cause.json`, dev seeds 0 to 199).** A search five times as wide beats the
  census player's turn by more than 1 HP in 61 of 1,631 turns. That is 3.7%, over the 2.0% line, by 34 HP on average.
  So `balance.growth-pays`, `balance.no-cruise` and `content.dud-census` stay untrusted (LN427 to LN429).
- **Inferred.** An Act 1 death rate read on this reference overstates the act's danger for a player who plays its
  fights well. `B5.23-act1` already says an expert's easy Act 1 is no finding. Nothing here argues for easing Act 1.

### 2.3 The reference stalls behind Blinded and Guard

**Measured.** Three run logs, each replayed alone with `--runlog`:

- **Dev seed 1000367, base drafter:** a stall in Glow Moss (Act 2, crawlers). It lasts 101 turns at 0 HP lost. It
  lays 0 to 2 cards a turn, on blocks 3 and 4 only, while walls stand on the rest. The fight before it, Crawlers, took
  29 turns.
- **Dev seeds 1000080 (The Keystone) and 1000689 (The Menders' Yard), Temper taken:** both in Act 3, both 101 turns at
  70 HP. In the Menders' Yard the reference lays Pen Them In, Dazzle and Behind the Wall every turn. Blinded reaches 56
  stacks and Guard reaches 648. It holds Picks, a Mattock, Hail of Stones and a Hammer and never lays them. The deck
  had felled The Mason in 2 turns.
- **Inferred.** This is the class A5 r1 found and left open: the leaf prices the fight yet to come (Blinded stacks over
  the turns a foe has left, Guard) above a hit. It is a player defect. A wider player would strike and end the fight.
  `fights.every-fight-ends` replays a long fight with a player five times as wide, and under B5.29 a stall that only
  the narrower player has is the player's.
- **Inferred (game).** The state is also a free safe wait (LN180): Blinded has no top, and Behind the Wall's Guard
  grows past any hit. Foes gain Rise every turn (33 by turn 100) and it does not catch up. `fights.safe-wait` passed
  at A4 on its own reading. These runs show a wait that costs nothing.

## 3. Act 1's shape on Hard

### 3.1 Deaths happen in one fight, at the elites and the boss

**Measured** (A5 job, the reference rung, confirm[0..300)):

- Act 1 deaths number 73: the Great Tor 31, the Stone Ring 26, the Ice Cave 15, and one ordinary fight (Straight Down).
- Of the 73, 54 (74%) began the fight that killed them at 60 HP or more, and 52 at a full 70. The same holds later:
  76% of Act 2 deaths and 55% of Act 3 deaths began at 60 HP or more. The rollouts rung shows the same: 67%, 68%, 63%.
- **Inferred.** Health carried between fights decides few runs. A run enters most fights near full health: the map's
  rest row comes before every boss, the drafter's rest weight is the largest of its stop weights (63.3), and most
  ordinary fights cost nothing. A run dies when one elite or boss fight runs long. L7 holds: one ordinary fight does not
  end a healthy run (1 of 654).
- **Guess.** What makes a long fight lethal is noise. Arrivals stack at the fight's noise level, and foes gain Rise.
  With noise off the reference wins 21.3 points more (A5 r1's ablation, confirm 300).
- **Measured (the reference's fight log, `pnpm sim:fights`, dev[0..60)).** Cost goes with length. In Act 1's elite and
  boss fights, the 59 won in 7 turns or fewer cost 428 HP in all, a median of 0. The 25 won in 10 turns or more cost 826
  HP. The 15 lost lasted 5 to 12 turns, and 12 of them began at 69 HP or more. A won elite fight of 10 turns or more
  costs a median of 34 HP. The fight log does not record delve's arrivals (its `waveDmg` is 0 in every fight), so what
  makes the long fights cost stays a guess.

### 3.2 Ordinary fights

**Measured** (A5 job, the reference rung, confirm[0..300); max HP is 70):

| act | ordinary fights | clean (no HP lost) | median HP lost | 90th percentile | most | deaths | turns a fight (mean) |
|---|---|---|---|---|---|---|---|
| 1 | 654 | 65.6% [61.9, 69.1] | 0 | 10 (14%) | 70 | 1 | 5.16 |
| 2 | 504 | 76.4% [72.5, 79.9] | 0 | 11 (16%) | 68 | 2 | 4.10 |
| 3 | 414 | 77.1% [72.8, 80.8] | 0 | 18 (26%) | 69 | 1 | 3.41 |

- Act 1's ordinary fights are mostly the spine: 300 cold opens and 284 middles (An Old Tunnel). The reference chose only
  70 pool fights in 300 runs. It takes 1.13 elites a run in Act 1 and spends its other choices on rests, events and the
  trader.
- **Measured.** An Old Tunnel, which every run plays, is clean in 87% of fights, with a 90th percentile of 2 HP. The
  Keystone in Act 3 is clean in 90%, at 2 HP. The cold opens cost more: a mean of 3.5 to 4.9 HP and a 90th percentile of
  9 to 16.
- **Measured.** Turns per ordinary fight fall from Act 1 to Act 3 (5.16, 4.10, 3.41). The deck outgrows the foes as the
  run goes on. This is LN438's "very easy once you get a run rolling", seen in the reference's pace.

### 3.3 Elites by choice

The reference was run on Hard with copies of its run policy: `weights.elite` at +1000 (risky: it takes every elite
offered) and at -1000 (safe: it takes none). The sim has no flag that forces a route, so this is a hand-made reader
(ask `A6-band-readers`). Its own choice is the base arm, on the same seeds.

**Measured** (the reference, dev[0..60), paired by seed):

| arm | Act 1 elite fights | won | ended in Act 1 | ended in Act 2 | ended in Act 3 |
|---|---|---|---|---|---|
| safe | 0 | 17 | 11 | 19 | 13 |
| its own choice | 66 | 36 | 15 | 8 | 1 |
| risky | 87 | 27 | 19 | 11 | 3 |

| comparison, paired | won | ended in Act 1 | ended in Act 2 | ended in Act 3 | cleared Act 2, on seeds both reached |
|---|---|---|---|---|---|
| risky minus safe | +16.7 [+1.1, +32.2] | +13.3 [-1.7, +28.4] | -13.3 [-26.1, -0.6] | -16.7 [-29.1, -4.2] | +8.8 [-6.4, +24.0] (34 seeds) |
| own choice minus safe | +31.7 [+18.1, +45.2] | +6.7 [-6.4, +19.7] | -18.3 [-30.2, -6.5] | -20.0 [-30.2, -9.8] | +15.4 [+1.8, +28.9] (39 seeds) |
| own choice minus risky | +15.0 [+3.8, +26.2] | -6.7 [-15.8, +2.5] | | | +7.7 [-3.4, +18.8] (39 seeds) |

- **Measured.** The reference takes elites by its own choice: 1.11 Act 1 elite fights a run on dev[0..100), 0.83 in
  Act 2 and 0.75 in Act 3.
- **Measured.** Risk buys the later acts. Forced risky beats forced safe over the whole run, and the gain is in Acts 2
  and 3. Act 1 costs more under risk, inside noise at 60 seeds. On the seeds where both reached Act 2, the next act
  points the same way and is inside noise.
- **Measured.** The reference's own mix beats both rules. It takes an elite when its deck is ready, and that is worth
  more than always or never. This is the owner's "a more risky Act 1 intentionally", and it holds.
- **Guess.** Forced safe loses in Act 3 (13 of 60 against 1) because an elite's reward is what the deck needs for the
  King.

## 4. The bands

Each band's line is in `yard/harness/targets.ts`. I name the band and do not restate its number.

| band | reading on Hard | player and seeds | as read | label |
|---|---|---|---|---|
| `hard.beatable` | won 153 of 300, 51.0% [45.4, 56.6] | the reference, confirm[0..300) (A5 job) | over its line | measured |
| `skill.ladder` | passed at A5 r2's gate | A5 job | passes; not read again | measured (A5) |
| `fights.spread` | Act 1 ordinary fights: 65.6% cost nothing, the 90th percentile costs 10 HP, the worst 70 (one death); Acts 2 and 3 have the same shape | the reference, confirm[0..300) (A5 job); the dev[0..60) fight log agrees (65% clean, 90th percentile 11) | both ends exist, so it holds as read by hand; no reader | measured |
| `fights.clean-share` (advisory) | 65.6% in Act 1 | the reference, not the band's own player (the newcomer) | over its line on the reference; a strong player's clean fights are no finding | measured |
| `pace.median-turns` (advisory) | median turns an ordinary fight: Act 1 5, Act 2 4, Act 3 4 (130, 100 and 83 fights) | the reference, dev[0..60) fight log | not under its line, so it does not fire; runs that went off are not set apart, since nothing reads goes-off | measured |
| `elites.by-choice` | it takes elites; risky minus safe wins +16.7 [+1.1, +32.2] (3.3) | the reference, dev[0..60) and dev[0..100) | holds as read by hand; the next act alone is inside noise at 60 seeds | measured |
| `archetypes.worth-building` | no reader. Proxy, each scaler taken at every offer: Light the Room +16.0 [+6.9, +25.1], Temper +7.0 [-2.8, +16.8], Burst the Vein -7.0 [-13.4, -0.6] | the reference, dev[0..100) | unread | measured (proxy) |
| `status.not-dead` | not read: it needs each status's cards forced in against forced out, and no reader exists | none | unread | none |
| `bold.goes-off` | no line (`value: null`, waits on Z2) and no reader | none | unreadable | measured (targets.ts) |
| `bold.spike-proved` | A3's reading of content `d366372f` | A3 lab | stale; the gate reads it again (6) | inferred |
| `routes.count`, `routes.one-route` | A3's reading, stale. Raise the Fold is taken at 256 of 256 offers and sits in 64% of decks (A5 r1) | the reference, A5 job | the gate reads them again; one route is the risk to watch | inferred |
| `bold.systems-multiply` (advisory) | not read | none | unread | none |

**Inferred.** `hard.beatable` sits where it does because of three things the reference does: it never takes the two
strongest first picks (2.1), it plays Act 1's elite and boss fights worse than a deeper search (2.2), and it chooses its
elites well (3.3). The first two are player defects. Mending either raises the win rate. No band here asks Act 1 to be
eased.

## 5. LN749: the 20 that no player fires

**Measured.** No change was made, and the content hash is unchanged (`239f3722286ff68d`). So `pnpm sim:coverage` reads
what A5 read: `content.fire-census` **still fails** with 20 `content.never-fired` (19 cards and Lucky Coin). I did not
run it again. The builder runs it after a change, as LN749 asks.

**Measured, the shared cause.** The game grows by tier: the forge raises a card, and Chisel, Hone, the Cairn, Temper
and Light the Room lift the cards after them. 13 of the 19 print no number that rises with tier: their words at tier 0
and tier 3 are the same. Of the reward pool's 105 cards, 62 are like that, and the reference never plays 20 of them
(32%). Of the 43 whose numbers rise, it never plays 4 (9%). Pick rate: 21.4% against 37.1% (A5 job, confirm 300). A
flat card that also lifts nothing falls further behind every card beside it as the deck's tiers rise. It also wastes
any lift that lands on it. Its only cost is a block, one of 4 in Act 1.

**Measured, the hand.** The draw is the course's blocks plus two (`drawOver: 2`). So the hand always holds more cards
than the course can lay. A card that adds cards to the hand (Counting Stones, Clear the Rubble, Wheelbarrow) buys
choices the course has no block for. This also bears on LN721: here the course, not energy, caps play, so draw is worth
less than usual, not more.

"Lab" is A5's first copy in its shell, seeds 1 and 2 (`run/results/A5/r2/p1/solo.md` section 4). "Weight" is the
drafter's.

| card | lab s1 / s2 | weight | what it costs and gives | why it fails | label |
|---|---|---|---|---|---|
| Night Eyes | +0.0 / -6.4 | -10.2 | a block; shows every foe's next move | `intentHidden` (`yard/games/delve/mechanics/course/index.ts`) hides no move once any light is lit, and hides none in the caves. Every deck starts with a Lampstone that lights every foe for the whole fight. So it does nothing in Act 2 and nothing after the first Lampstone. | measured (code) |
| Counting Stones | +0.0 / -2.7 | -12.2 | a block; a card more next turn per Cairn | draw into a hand that already holds two cards more than the course has blocks; it also needs Cairns standing | inferred |
| Clear the Rubble | -0.0 / -2.6 | -13.2 | a block; Rubble in hand leaves, and a card more next turn for each | Rubble is in hand on few turns, and it costs only a place in a hand that already overflows | inferred |
| Wheelbarrow | +0.1 / -3.1 | -6.8 | a block; the next card comes back to hand | the hand already holds more than the course lays | inferred |
| Hush | -2.2 / -4.0 | -32.0 | a block; noise falls by 3, one mark (`mark: 3`) | it puts off one arrival, while a block of damage ends the fight sooner, and a won fight cancels what the noise had told (`wonFight: "cancels"`) | inferred |
| Muffle | -1.0 / -3.1 | -20.6 | a block; digs to its right make no noise this Work | it pays one Work's dig noise, and only with a dig to its right on the face; A5: it costs a block and pays less than the block | inferred |
| Shake Loose | -1.9 / -12.5 | -18.8 | a block and 1 noise; 2 ore beyond the seam's own | its loose ore is what Burst the Vein counts, and Burst alone costs 7 points (2.1), so the pair is never built; at the forge 2 ore is under one tier (3, 4 or 6 ore a tier) | inferred |
| Dowsing | +0.0 / -2.8 | -7.6 | a block; the seam gains 1 ore (3 at tier 2) | the ore goes to the seam's own, which Burst does not count, so it feeds only the forge, at a third of a tier or less | inferred |
| Take Down a Peg | +0.2 / -1.9 | -7.1 | a block; the front foe loses all its Rise | foes gain 1 to 3 Rise on one move in three or four; ordinary fights end in 3 to 5 turns, so there is little to take, and only from the front foe | inferred |
| Read the Stones | +0.0 / -2.7 | -8.4 | a block; the next card gains a tier per Cairn | with one Cairn it is a Chisel without the hit; it needs two Cairns standing to beat a Chisel | inferred |
| Split the Stone | +0.1 / -2.1 | -5.1 | a block; every foe takes its Cracks once more now | one extra tick of a status that ticks every foe turn anyway, with no tier growth | inferred |
| Fault Line | +0.1 / -12.1 | -7.3 | a block for the whole fight; a felled foe's Cracks move to the front foe | it pays only when a cracked foe falls with others behind it | inferred |
| Quarryman's Bar | -0.2 / -11.4 | -14.6 | a block for the whole fight; edges to its right add 6 Cracks (16 at tier 2) to a foe already cracked | it needs a foe already cracked and an edge to its right in the same Work; the lab says never play it at both seeds | inferred |
| Anvil | -1.1 / +3.0 | -17.8 | a block for the whole fight; every edge to its right fires two tiers higher | taken at every offer in whole runs: +0.0 [-3.9, +3.9] (A5); a block held all fight on a 4-block course | guess |
| Lamp Niche | +0.1 / +4.2 | -30.0 | a block; the walls beside it hold a light; the next card gains a tier | taken at every offer in whole runs: -2.0 [-5.9, +1.9] (A5); its light pays most to Light the Room, which the reference never takes, and the Lampstone already lights every foe | guess |
| Through-Stone, Claim Cairn, Cairn Hammer | +0.1 / -5.6, +0.1 / -5.2, -0.2 / -2.6 | +0.8, +0.8, -1.3 | sold only on the trader's second shelf, at twice the price | the reference seldom buys there; the lab is blind to them at seed 1 | inferred |
| Look for Flaws | +0.1 / -2.2 | +0.7 | a block; every lit foe gains 3 Cracks (8 at tier 2) | a Cracks starter (LN452 and LN465 ask for more of them), sold only on the second shelf | inferred |
| Lucky Coin (keepsake) | +0.0 a fight | buying a keepsake: -29.85 | gold | sold only on the second shelf; the drafter prices every bought keepsake at -29.85 plus its price, so it never buys one | measured (policy) |

**What a change would need, for the builder to probe.** These are buffs, which the degraded mode still allows when the
lab backs them:

- A flat utility card earns its block when its effect rises with tier, the way an edge's hit does. LN733 says an upgrade
  should change something that multiplies. This applies to Hush, Muffle, Shake Loose, Take Down a Peg, Split the Stone
  and Clear the Rubble.
- Night Eyes needs a job that the starter's Lampstone does not already do. As built, its effect is gone once any light
  is lit.
- The draw cards need a hand that does not already overflow, or an effect other than draw.
- The four trader-only cards and Lucky Coin are priced by where they are sold. Moving one to the reward pool, or to the
  first shelf, is a probe of its own.
- No cut is asked for here. `P19` holds: change the card itself, never its offers.

## 6. Carried rows placed at A6

- **LN419 (`balance.pool-seen`, the bench named Cairn, Drystone Wall and Lampstone in 68% of runs). Inferred.** The A3
  reading is of content `d366372f`. At A4 r3 (LN469, LN480), Keld's bench became one event drawn from the act's pool
  (`yard/games/delve/content/map.ts` `BENCH`), so it shows in fewer runs. The reading is stale, and the gate makes it
  again (`pnpm discover:pool-seen`). I did not run it, because the lock was full.
- **LN420 (`bold.spike-proved`, Drive Home pool-fed). Inferred.** The reading is A3's (`run/lab/routes.json`, content
  `d366372f`). It read Temper "dead" under the old worked-edge bar. Since A4, Temper counts the starter's five edges,
  and Light the Room counts the starter's Lampstone as its second light. From the code I expected each to read
  self-starting. **Measured, against that:** added alone to a starter that takes no card (`--draft none --card`), the
  reference on dev[0..40) does worse with each than with neither: Light the Room -5.0 [-11.8, +1.8] won, Temper
  -7.5 [-15.8, +0.8] won and +22.5 [+3.3, +41.7] ended in Act 1. So neither wins alone, and their worth in 2.1 comes
  with the drafted deck. I did not find why each loses runs alone. Drive Home counts Cairns, and six pool cards count as
  a Cairn (Waymark, Standing Stone, Guide Stone, Heaped Cairn, Through-Stone, Claim Cairn), so random hands often hold
  one. The routes measure must be made again before any change.
- **LN421 and LN679 (`content.core-share`, Cairn: 0 cards and 0 trophies make or pay it). Measured (code).** The count's
  `set` in `yard/games/delve/mechanics/course/counts.ts` is `throwDownTo(..., "cairn", n)`. It can lower the count and never raise it.
  So a probe that sets Cairns standing up builds none, and every payer reads "unread". The gate's text says the same.
  This is the gameplay lane's to mend: a `set` that builds Cairns. Separately, no keepsake acts on Cairns (A4's
  reading). That is content.
- **LN422 (`content.counts-explained`, nothing raised Cairns standing in 24 runs). Inferred.** That was the A3
  reference, which never built a Cairn. The A5 reference takes a Cairn at 89% of offers and lays it 459 times in 300
  runs. A4's failure on this check is `noise.toward` only.
- **LN463 and LN680 (`content.counts-explained` on `noise.toward`). Measured (code).** LN463 asks for
  `yard/games/delve/mechanics/noise/counts.ts` to state `lands: 4` and `claims.does: [{ move: "spurs", when: "foes" }]`. The file still
  claims `does: []` with no `lands`. It was last changed at A3 r2 (`e7ed0a7ed`). The check cannot show a move the count
  does not claim, so it fails. LN463's edit is the builder's, then the check is read again.
- **LN427, LN428, LN429 (`balance.growth-pays`, `balance.no-cruise`, `content.dud-census`, untrusted). Measured.** The
  census player is the cause: it is beaten in 3.7% of turns (2.2). The check names the mend: the narrowest beam that
  `pnpm sim:cause --beam N` reads as trusted goes in `yard/games/delve/players/search.json`. That file does not exist.
  Until it does, these three cannot be acted on.
- **LN430 (`page.look-alike`, advisory).** This is not a balance reading: 200 look-alike pairs. It stands for the page's
  stage. I did not examine it.
- **LN431 (`players.growth-use`, no reading). Measured.** There is no `run/lab/growth-use.json`, and A5 found 0 people's
  runs on disk. The check reads the player beside people's recorded runs, so it waits on runs that do not exist.
- **LN688 (`story.seams`, advisory) and LN689 (`words.cold-read-list`, advisory).** Neither is a balance band.
  `story.seams` waits on the owner's ask `A4-seam-scenes`. `words.cold-read-list` failed because the client build under
  the root was not the one its facts were made from. It needs `pnpm gfx` before the gate.
- **LN438 (later acts tuned against the build that leaves Act 1 strong).** See 3.2 and 2.1. The build that leaves Act 1
  strongest is a Light the Room or Temper build, and the reference builds neither. The later acts must be read on a
  drafter that takes them.
- **LN441 ("Rain of Stones").** No card has that name. Hail of Stones is the closest: the reference takes it at 92% of
  offers. **Measured** (the reference on dev[0..40), taking no card, `--draft none`): with Hail of Stones added to the
  starter it won 5 of 40, against 4 of 40 with nothing added, +2.5 [-2.4, +7.4]. It ended in Act 1 27.5 points less
  often [13.5, 41.5]. Hail of Stones is strong in Act 1 and does not win a run by itself, so by LN441 it stands as it
  is.

## 7. Claims, probes that failed, decisions

The result lists them. The headline claims are the probes in 2.1, 2.2, 2.3 and 3.3, each with its seeds.

## Asks filed

- `A6-goes-off-line` (to harness): `bold.goes-off` has no line, and nothing reads it.
- `A6-band-readers` (to harness): `fights.spread`, `elites.by-choice` and `archetypes.worth-building` have no reader at
  all, and `status.not-dead` and `bold.goes-off` are read only by the frozen scorecard. The sim has no flag that forces
  a route.

## Seeds and cost

- A5's job, confirm[0..300), read again (no new runs).
- Dev[0..100), Hard, the reference: base, `--prefer delve_lightroom`, `--prefer delve_temper`, `--prefer delve_burst`.
- Dev[0..60), Hard, the reference with its run policy's `weights.elite` at +1000 and at -1000, and the reference's
  fight log (`pnpm sim:fights`).
- Dev[0..40), Hard, the reference taking no card (`--draft none`): alone, and with Hail of Stones, Light the Room or
  Temper added to the starter (`--card`).
- Three single runs replayed in process with `--runlog` (dev seeds 1000367, 1000080, 1000689).
- Every pool took its threads from the machine's worker lock. The lock held 4 slots for up to 7 processes, so an arm
  took 1 to 60 minutes. I dropped the pool census, a Drive Home arm and second batches of the two headline arms.
- No confirm or frozen seed was played.
- A process listing showed the other diagnosis seat's command lines once. I read none of its files.

## Open, worst first

1. **The drafter never takes Light the Room or Temper** (player defect). Its weights for both are A3's, for cards A4
   rewrote. Every Act 1 reading on the reference is of a game nobody plays at its strongest. Refit the drafter on the
   current content, then read Act 1 again. Move no game number on this.
2. **The reference's fight play** (player defect). The rollouts rung halves its Act 1 deaths. The leaf also stalls for
   100 turns behind Blinded and Guard while it holds its attacks (1 of 100 dev runs, 3 of 100 with Temper taken).
3. **`content.fire-census` fails with 20 never fired.** Section 5 gives each card's cause and the buff to probe. The
   builder reruns `pnpm sim:coverage` after a change.
4. **`content.counts-explained` fails on `noise.toward`.** LN463's edit to
   `yard/games/delve/mechanics/noise/counts.ts` was never made.
5. **`content.core-share` fails on Cairn.** The count's `set` cannot build Cairns, and no keepsake acts on Cairns.
6. **`balance.growth-pays`, `balance.no-cruise` and `content.dud-census` are untrusted.** The census player is beaten in
   3.7% of turns, and `yard/games/delve/players/search.json` does not exist.
7. **`bold.goes-off` has no line and no reader.** Ask `A6-goes-off-line`.
8. **`archetypes.worth-building` has no reader.** Ask `A6-band-readers`.
9. **`status.not-dead` has no reader a stage can run.** Ask `A6-band-readers`.
10. **`fights.spread` and `elites.by-choice` hold only as read by hand.** The gate has no reader for either. Ask
    `A6-band-readers`.
11. **A free safe wait** (inferred, game). Blinded has no top and Guard grows past any hit, so a player can wait out a
    fight at no cost. Only the stalled leaf takes it, and nothing is gained by waiting.

## Left

- `status.not-dead`, `archetypes.worth-building` and `bold.systems-multiply` are not read.
- `bold.goes-off` is not read, and `pace.median-turns` does not set apart runs that went off.
- `bold.spike-proved`, `routes.count`, `routes.one-route` and `balance.pool-seen` are not read again. Their readings are
  A3's; the gate makes them.
- `content.fire-census` is not rerun, because no effect changed.
- Why Light the Room or Temper, added alone to a starter that takes no card, loses Act 1 runs is not found.
- The Drive Home arm, the pool census and a second batch of the headline arms were dropped because the lock was full.
- `enemies.grow-by-act` is a later stage's band. The reference's turns per ordinary fight fall from act to act (5.16,
  4.10, 3.41 on the A5 job). I did not read that band.

This diagnosis changed no code. It measured the reference, named the player's defects apart from the game's, and gave
each of LN749's 20 a cause. Eleven items stay open, above.
