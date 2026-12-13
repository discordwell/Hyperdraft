# Mothlight card pool: the tune (2026-12-13)

The tuner's seat in the card-breadth run. It measures the pool the builder built (`moth-pool-build.md`, 50 new cards
and 15 new relics on `moth-pool-plan.md`) with the map's tools and seeds, then on fresh seeds, and tunes it.
Progress notes: `moth-pool-tune.notes.md`. Scratch tools and every raw output:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/tune/`
(called `tune/` below; the final pool's outputs are in `tune/final/`).

All whole runs are on Hard unless marked. "c3" is `--bot c3`, the strongest unforced player the map found; "paired
X/Y" counts the seeds only the first side won and only the second side won.

## 1. In short

- **The pool's runs differ.** Winning decks are 0.32 alike against 0.52, the old relic trio sits in 7 of 99 winning
  runs against 108 of 108, the old core six in 11% of winning decks against 87%, and no deck kind holds more than about
  a third of the wins (one held 54% before). Section 7.
- **Difficulty is back where it was, with four cards a reward.** The pool alone made Hard harder for every player:
  c3 won 42.0% on the map's seeds against 54.0%, the expert 29.5% against 37.0%, and the map's strongest play 54 of
  100 against 100. The cause is the breadth itself: each card is offered a third as often in a pool three times as
  wide, so a deck's partners and the old engine are hard to find. Rewards now offer four cards (`content/index.ts`):
  c3 wins 49.5% (inside the map's interval, 47.1 to 60.8), 50.5% on fresh seeds against the old pool's 47.0% there
  (paired 46/53), and the expert 36.5% (74 of 200 before, 73 now). The strongest play found, the map's corrected picks,
  wins 68 of 100 against 100: Hard is no longer a walk for it. Sections 2 and 3.
- **c3 cannot see a third of the new cards.** It takes 28 of the 69 reward cards on fewer than 10% of offers. I built
  two drafter mends where the branch allows (`deck-policy.ts`, which only Mothlight uses) and both made c3 lose more
  (25% and 37% against 42%), so neither was kept, and no card was tuned to the drafter's blind spots. Section 3.
- **Changed:** the Wick cards (the Wick deck died 40 of 40 at the Act 3 boss and now dies 24 of 40 with the tide, 11 of
  30 without it), Shatter and Lantern Swing, Ship's Bell's cost, a rising tide on the Act 2 and 3 bosses that halves
  the old Block wall's safety, and four cards a reward. Measured and dropped: Brine buffs, an Oil Flask price, the
  drafter mends, a bigger heal. Section 4.
- **Synergies:** of the plan's 29 unstated pairs, 8 are real at two standard errors in a fixed deck, 5 borderline, 11
  refuted and 5 pull against each other; the Wick tuning made one more (Candle End + Moth Swarm). None reads in whole
  runs at 100 runs. Section 6.
- **Still open:** the new Trail deck dies 37 of 40 at the Act 3 boss; a deck stacking every defensive card still waits
  a little more safely than the old wall did; Brine and Fog never win with c3, which drafts their cards into other
  decks. Sections 5, 8 and 9.

## 2. Baseline against now

Wins on Hard. "As built" is the builder's pool before this seat; "three cards" is the tuned pool at `c512e806b`;
"now" is the final pool at `ebb19e211`, with four cards a reward. Old-pool runs on fresh seeds were played on the game
at b7823f0ca, copied into the scratch tree as game `mothold`. "Paired" counts the seeds only the old pool won and only
this pool won.

| Player | Seeds | Pool | Reached Act 3 | Won | 95% Wilson | Paired |
|---|---|---|---|---|---|---|
| c3 | dev[0..200) | old (the map) | 170 | **108 (54.0%)** | 47.1–60.8 | — |
| c3 | dev[0..200) | as built | 175 | 84 (42.0%) | 35.4–48.9 | 60/36 |
| c3 | dev[0..200) | three cards | 169 | 84 (42.0%) | 35.4–48.9 | 62/38 |
| c3 | dev[0..200) | **now** | 172 | **99 (49.5%)** | 42.6–56.4 | 53/44 (22/37 against three cards) |
| c3 | confirm[100..300), fresh | old | 171 | **94 (47.0%)** | 40.2–53.9 | — |
| c3 | confirm[100..300), fresh | three cards | 165 | 77 (38.5%) | 32.0–45.4 | 58/41 |
| c3 | confirm[100..300), fresh | **now** | 177 | **101 (50.5%)** | 43.6–57.4 | 46/53 |
| expert (`--skill expert`) | dev[0..200) | old (the map) | 163 | **74 (37.0%)** | 30.6–43.9 | — |
| expert | dev[0..200) | three cards | 140 | 59 (29.5%) | 23.6–36.2 | 52/37 |
| expert | dev[0..200) | **now** | 147 | **73 (36.5%)** | 30.1–43.4 | 42/41 |
| c3, Regular | dev[0..100) | old (the map) | 100 | 100 (100%) | 96.3–100 | — |
| c3, Regular | dev[0..100) | three cards and now | 100 | 100 (100%) | 96.3–100 | 0/0 |
| c3 + the map's corrected picks | dev[0..100) | old (the map) | 100 | 100 | 96.3–100 | — |
| c3 + the map's corrected picks | dev[0..100) | three cards | 89 | 54 | | |
| c3 + the map's corrected picks | dev[0..100) | now | 95 | **68** | | +19 [+8.3, +29.7] over c3 (49) |
| c3 + the seven blind-strong cards forced | dev[0..100) | now | 91 | 66 | | +17 [+5.8, +28.2] |

Where the runs end (c3, dev[0..200); now, three cards, the map): every run clears Act 1; the Act 2 boss kills 28, 31
and 29; the Act 3 boss 62, 64 and 61; the Act 3 elite 5, 10 and 1; the Act 3 Broken Pier (crab and jelly) 6, 10 and 1.
HP as the Act 3 boss starts: 42.8, 39.5 and 49.0. Boss fights cost less than before (Act 3: 27.0 HP over 3.0 turns now
against 34.6 over 4.0); normal fights cost more (Act 3: 3.6 HP over 1.5 turns against 1.1 over 1.25).

## 3. Difficulty, the strongest player, and the drafter

**The pool made Hard harder; four cards a reward put it back.**

1. **The breadth itself made it harder, not one card.** Each rarity holds about three times the kinds, so each old
   engine card is offered a third as often (the builder: Fan the Wick 58 offers in 100 runs against 207, Bell Buoy 70
   against 206). The map's strongest play, its corrected picks (always take Bell Buoy, Mist Veil, Cinder Coat, Sea Foam,
   Fresnel Lens; never Daybreak, Arc Lamp, Skim, Searchlight, Live Ember, Echo Chamber), won 100 of 100 with c3 on the
   old pool and 54 of 100 on this one with three cards a reward (dev[0..100), `tune/arms/strong-r3-c3-dev100.txt`).
2. **Where the runs were lost moved.** Boss fights cost less than before (Act 3: 25.9 HP against 34.6), but normal
   fights take 1.6 turns against 1.2 and cost 4.6 HP a fight in Act 3 against 1.1, so the Act 3 boss started at 39.5
   HP against 49.0 (`tune/hp.py`). The lantern the drafter takes, Slow Match, gives its energy on turn 2; Twin Flint
   gave it on turn 1. Forcing each lantern: Slow Match 38, Twin Flint 33, Oil Jar 29, Hot Coals 22 of 100, so the
   drafter's lantern is the best one and Twin Flint is inside the noise of it (a real fork).
3. **The levers measured.** Hard's heal after a case 3 → 4: 87 against 84 of 200 (paired 9/6), too small. Buffing the
   weak cards c3 drafts made it lose more (Brine, section 4.5), and so did making it draft better (below). **Four cards
   a reward:** 99 against 84 (paired 22/37), inside the map's interval, with the expert at 73 of 200 against the map's
   74. It answers the cause: a deck's partners can be found again. I took it (`ebb19e211`). The strongest play found
   still sits below the old one: the corrected picks win 68 of 100 (the old pool: 100), the seven blind-strong cards
   forced 66 (`tune/final4/strong-c3-dev100.txt`). The old Hard fell to the strongest play every time; this one does
   not, while the unforced players win as often as before.
4. **The owner's older target.** `docs/yard/mothlight/README.md` holds "the owner's roughly 20% Hard win target" for
   the expert and says the old pool's rate "remains above" it. With three cards a reward this pool sat at 29.5%; with
   four it sits where the old pool sat. Lowering Hard toward that target is the owner's call; the brief for this seat
   was to keep it where it was.

**The strongest player cannot see a third of the new cards.** Every unforced player drafts with one linear table
(`packages/sim/src/policy.ts`), raised to the deck's counts by `deck-policy.ts`, which on this branch only Mothlight
uses (Beast, Delve and the first game return false from `usesDeckEngine`). It reads a card's effect at mean counts, so it
cannot see: a card that pays at the end of the turn (Gutter, Tallow, Last Drop, Lamp Wick) or the start (Lamp Oil); a
card that adds or returns a card (Shatter, Hatch, Relight, Ebb Tide); a skipped move (Ship's Bell); Grit read per hit.
Measured on the pool as built (`tune/arms/prefer1-c3-dev100.txt`, base 38 of 100): forcing Ship's Bell +10 [+4.1,
+15.9] (10/0; taken on 0 of 60 offers unforced); Night Watch +4; Low Tide +4; Ghost Light +3; Tallow +1; Candle End 0;
Gutter −1; Oil Flask −2; Nightjar −3; Last Drop −4; all seven of the blind strong ones together +15 [+4.4, +25.6].

**The mend, where the branch allows.** `deck-policy.ts` is Mothlight's alone on this branch, so I built a deck
"sense" there (`tune/drafter/variants/`): timing of energy and played-count readers, Grit priced by the deck's hits,
hits priced by the deck's Grit, status reads from the deck's own makers, added and returned cards priced as cards. Its
tests passed and failed without it. Measured, it made c3 worse on both pools (new 25% against 42%, paired 41/7; old 48%
against 54%), and its timing part alone 37% against 42%. The linear drafter's picks beat my heuristics, so neither was
ported, and no card was tuned to the drafter's blind spots. What a mend needs: a measured drafter, built against
forced-pick arms, by the sim's owner.

## 4. What changed, and why

Three commits change the game: `91c53300a` (cards), `c512e806b` (the tide) and `ebb19e211` (four cards a reward). The
tests in `games/mothlight/test/pool.test.ts` read the new numbers; three new tests hold the tide (they fail without
it).

"Alone" is what two copies do to HP lost when added to the pairs designer's mid deck (c3, 60 fights a cell; negative
helps), on the Act 2 elite and then the Act 1 boss (`tune/syn/mid60-out.txt` before, `tune/final/syn60-out.txt`
after). "Route deck" is the plan's deck of that route at the Act 3 boss, deaths of 40 (30 where marked).

### 4.1 The Wick: the game's own mechanic had no deck that lived

The Wick deck died 40 of 40 at the Act 3 boss with Grit 9 by the end. A Grit-aware search leaf
(`--eval playerStatus.grit=5`) saved 5 of 40, so the fight player was not the cause: the cards were. Every many-hit
card cost HP alone, and Moth to the Flame cost more each time it was played, because its self-Bleeding stacked.

| Card | Was | Now | Alone before → after |
|---|---|---|---|
| Candle End | Gain 2 Grit (up 3) | Gain 3 Grit (up 4) | −6.6 → −9.3 |
| Lamp Wick | if 1 or less energy, 1 Grit | 2 Grit | — |
| Moth to the Flame | Gain 2 Grit, 2 Bleeding (up 3 Grit) | the same, 3 Grit (up 4), and it Exhausts | +5.1 → −2.9 (played 2.9 → 2.0 a fight) |
| Spark Shower | 3 damage 3 times (up 4) | 4 (up 5) | +3.7 → +1.9 |
| Moth Swarm | 1 damage 5 times (up 7 times) | 2 damage 5 times (up 7 times) | +1.9 → +0.2 |
| Fireflies | 2 to all 3 times (up 3) | 3 (up 4) | +7.9 → +5.6 (40 a cell) |
| Plumb Line | 6, plus 4 a Grit (up 6) | plus 5 (up 7) | — |
| Kindle | cost 1 (up 0): Grit equal to your energy | cost 0; up: 1 Grit, plus 1 for each energy | −1.0 → −8.1 |

Route decks at the Act 3 boss: Wick 40/40 → 11/30 before the tide and 24/40 with it; Lamp-and-Wick 12/40 → 8/40,
Ash-and-Wick 2/40 → 1/40 (final, with the tide). The payoffs stay a little below a plain card on their own (Spark
Shower +1.9, Fireflies +5.6 in a one-foe fight) and pay with Grit (section 6).

### 4.2 Trail

| Card | Was | Now | Measure |
|---|---|---|---|
| Shatter | cost 1 | cost 0 | alone +3.1 → −11.9 |
| Lantern Swing | 8 damage (up 11) | 9 (up 12) | with Shatter: the Trail deck 34/40 → 30/40 deaths |

The new Trail deck still dies 30 of 40 at the Act 3 boss before the tide and 37 of 40 with it (section 9).

### 4.3 The wall: Ship's Bell's price and the rising tide

- **Ship's Bell: cost 2 → 3 (up 1 → 2).** Two Bells and two Relights made the old Block wall safer and longer at the
  Act 3 boss: 10.4 HP over 9.4 turns, against 14.1 over 8.9. At cost 3 they add nothing to it (14.7). In whole runs a
  forced Bell was +10 wins in 100 at cost 2 [+4.1, +15.9] and is +4 [−2.2, +10.2] at 3. Alone it went −11.8 → −6.0.
- **The rising tide.** Low water, the Act 2 and 3 bosses' third move, now also gives the boss 2 and 4 Grit
  (`content/index.ts`; the intent shows it as "N Grit on itself"). The cause it fixes: no foe grew over a fight, so a
  deck that blocked one cycle of a boss's four moves blocked them all. Any added defensive card made the old wall safer
  and longer (Low Tide, Night Watch, Tallow, Driftwood and Fog Bank together: 9.7 HP over 9.4 turns). Measured at the
  Act 3 boss (`tune/decks/tide-r1-g4-out.txt`): the old wall 14.1 → 28.2 HP; every new defensive piece added to it
  8.5 → 13.9 HP over 10.3 turns; the 4-to-7-turn route decks 1 to 4 HP more. c3's whole runs: 84 against 86 of 200
  without it (paired 2/4). A +2 tide at Act 3 was too small (full stack 7.6 → 8.2).

### 4.4 Four cards a reward

`economy.offerSize` 3 → 4 (`content/index.ts`). With three, c3 won 84 of 200 on the map's seeds against the old pool's
108 and the expert 59 against 74; with four, c3 wins 99 (paired 22/37 against three) and the expert 73. Winning decks
are 0.32 alike (0.29 with three, 0.52 for the old pool); the top kind is Lamp at 35%. Section 3 says why.

### 4.5 Measured and not kept

| Tried | What it did | Why dropped |
|---|---|---|
| Brine: Broken Glass 4 Bleeding + 6, Fish Hook 3, Brine Squall 4, Shingle 3 + 1 a play, Salt Fog 3 | Brine deck at the Act 3 boss 6/40 → 1/40; the mid deck gained 3 HP a card | c3 drafted the larger Bleeding into decks whose fights end before it ticks (Shingle taken on 68% of offers, Squall 47%): whole runs 86 → 74 of 200, paired 16/4. The Brine deck as built already clears the route bar. |
| Oil Flask at cost 1, 3 energy next turn | the Lamp deck 14/40 → 29/30 deaths | whole runs did not move (7 seeds of 200 differed); the card is the Lamp route's engine |
| The deck drafter's "sense" (`packages/sim/src/deck-policy.ts`, Mothlight-only) | c3 25% against 42% (paired 41/7); on the old pool 48% against 54% | it drafted Grit and many-hit cards into decks without the makers |
| Its timing part alone | c3 37% against 42% (paired 19/9) | |
| Hard's heal after a case 3 → 4 | c3 87 against 84 of 200 (paired 9/6) | too small; four cards a reward answers the cause |

## 5. Every card: taken, played, worth

**The floor: a card is taken on at least 10% of the reward and Fence offers that hold it**, by c3 on Hard (400 runs:
dev[0..200) and confirm[100..300), the final pool with four cards a reward). Pure chance in a four-card offer is 25%;
10% is the line the map's never-taken cards sat under (Spark Shower 0%, Fog Horn 3%, Sea Foam 7%, Mist Veil 8%).
"Worth" is a card's excess over the median card when one copy joins the starter as dealt, over 81 fights on every case
at full health, played by the search pilot with no drafter (`pnpm discover:strength`, `tune/final/strength/
strength.md`); the fixed route decks (section 8, `tune/final/routes40-out.txt`) and the forced arms (section 3) give
the worth in a deck. Every card's offers, takes, plays and worth are in the appendix.

41 of the 69 reward cards clear the floor (45 with three cards a reward, where each offer had one rival fewer). **The
final strength measure finds no card that carries a deck** (the old pool's Fresnel Lens carried at 2.4 times the next).

**The 28 below the floor, and why.** The cause is c3's linear drafter in every group but the last; I did not tune a card
to it (section 3).

| Why | Cards (take %; worth alone) | What says the card is worth taking |
|---|---|---|
| Pays at a moment of the turn the drafter reads at the mean | Last Drop (0%; +2.0), Tallow (0%; +3.5), Gutter (4%; +6.6), Lamp Oil (2%; +1.2), Lamp Wick (1%; +0.4) | Gutter, Tallow and Last Drop are strong alone; forced into whole runs Tallow +1, Gutter −1, Last Drop −4 of 100 (as built) |
| Adds or returns a card (scored as one "misc" point) | Shatter (0%; +5.2), Hatch (0%; +0.2), Relight (0%; −2.1), Ebb Tide (2%; −1.4) | Shatter is the third-strongest new card alone; Relight + Bell Buoy is the plan's strongest real pair |
| A skipped move (one "intent" point against its cost) | Ship's Bell (0%; −2.0 at cost 3) | forced, +4 of 100 [−2, +10] at cost 3 (+10 at cost 2) |
| A payoff that reads a count the drafted deck does not raise | Spark Shower (9%), Moth Swarm (1%), Plumb Line (2%), Bellows (0%), Pyre (5%) on Grit; Ash Flurry (4%) on the burn pile; Brine Lash (0%), Salt the Wound (0%) on Bleeding; Corposant (1%), Sea Fire (0%) on statuses | each pays in its route deck (Wick 24/40, Ash 1/40, Brine 7/40, Fog 13/40 deaths at the Act 3 boss, against today's Energy deck at 27/40) and in its pairs (section 6); alone they are below the median, as payoffs are |
| Bleeding, Shaken and Exposed makers | Broken Glass (4%), Fish Hook (2%), Brine Squall (3%), Salt Fog (1%), Fog Horn (2%), Fog Bank (1%), Prism (9%) | the Brine and Fog decks clear the bar; when the Brine makers were raised, c3 took them into decks they lose in (section 4.5) |
| Block with Pocket | Driftwood (0%; −0.3) | weak alone and adds nothing to the wall (+5.6 HP with the tide); **the one card here I call weak**, left as data |

**Never played or never fired: none.** The fire census on the final pool (`node packages/sim/bin/coverage.ts 3000 300
500 --game mothlight --workers 2`, `tune/final/coverage.txt`): every card played, every relic fired, 0 stalemates, 0
problems; only the street lead The Shoal is never offered, as at the map's base. Plays a held copy makes in elite and
boss fights are lowest for the cards that Exhaust or wait for a partner: Ebb Tide 0.14, Corposant 0.14, Pyre 0.25,
Ash Flurry 0.29, Cinder Coat 0.31.

**Taken nearly always (85% or more):** Daybreak 91%, Fan the Wick 86%, Dawn Chorus 85% (Bell Buoy 82%, Arc Lamp 83%).
These are the drafter's draw and damage weights, not dominance: Daybreak and Arc Lamp were the map's traps (never
taking them won more), and Dawn Chorus is good, not dominant, in the fixed decks (−5.4 HP alone at the Act 2 elite,
against Low Tide's −14.3). The strongest new cards alone are Oil Flask (+7.0), Gutter (+6.6), Shatter (+5.2),
Moth Rain (+5.1), Ghost Light (+4.5) and Low Tide (+4.4); old Fresnel Lens is level with Oil Flask (+7.0). None carries
a deck, so none was cut. Oil Flask (taken 73%) had its price measured and dropped (section 4.5).

## 6. The unstated synergies

**Fixed deck.** The plan's 29 pairs, on the final pool (`tune/final/syn60-out.txt`): the pairs designer's mid deck
(the starter with Soot, Fan the Wick, Marsh Wisp, Salt Spray, Skim, Prism, Searchlight and Twin Flint), c3, 60 fights a
cell, against the Act 2 elite and the Act 1 boss. Each arm adds two copies (one of Kindle and Pyre); pair 22 adds two
Live Embers to all four decks. The interaction is (A+B − B) − (A − base) on HP lost: negative means the two do better
together than apart; the se is in brackets. "A / B / both" is HP lost against the base on the elite. A pair is real
when one case is below 0 by two se, borderline at one and a half, and pulls against when one case is above 0 by two se.
The rising tide does not touch these fights (Act 1 boss, Act 2 elite).

| Pair | Elite | Act 1 boss | Alone A / B / both (elite) | Verdict |
|---|---|---|---|---|
| 1 Relight + Bell Buoy | −6.8 (2.2) | −2.9 (1.2) | +2.1 / −20.6 / −25.2 | real |
| 2a Ebb Tide + Daybreak | −3.3 (1.9) | +0.0 (1.3) | −3.0 / −3.4 / −9.8 | borderline |
| 2b Ebb Tide + Salt Spray | +2.8 (1.9) | +1.0 (1.2) | −3.0 / −15.6 / −15.8 | refuted |
| 3 Candle End + Spark Shower | −6.2 (1.7) | +2.8 (1.1) | −9.3 / +1.9 / −13.6 | real on the elite; pulls against on the short boss |
| 4 Candle End + Tern | −4.9 (1.5) | +3.4 (1.1) | −9.3 / +0.5 / −13.8 | the same |
| 5 Pyre + Spark Shower | −1.1 (1.6) | +0.3 (1.3) | +0.0 / +1.9 / +0.8 | refuted |
| 6 Kindle + Moth Swarm | −3.4 (1.8) | +1.2 (1.2) | −8.1 / +0.2 / −11.3 | borderline |
| 7 Kindle + Hatch | −3.2 (1.8) | −0.7 (1.2) | −8.1 / −0.4 / −11.7 | borderline |
| 8 Last Drop + Spark Shower | +0.6 (2.0) | −1.1 (1.3) | −7.9 / +1.9 / −5.4 | refuted |
| 9 Last Drop + Candle Stub | +1.8 (1.8) | +0.8 (1.2) | −7.9 / −6.2 / −12.4 | refuted |
| 10 Candle Stub + Moth Swarm | −2.9 (1.7) | +1.5 (1.2) | −6.2 / +0.2 / −8.9 | borderline |
| 11 Oil Flask + Moon Jar | −3.0 (2.0) | −1.9 (1.2) | −12.5 / +2.5 / −13.0 | borderline |
| 12 Low Tide + Moon Jar | +1.1 (1.8) | −0.2 (1.2) | −14.3 / +2.5 / −10.7 | refuted |
| 13 Shatter + Live Ember | +2.8 (1.7) | +2.8 (1.2) | −11.9 / −5.1 / −14.1 | pulls against (Shatter at 0 is strong alone) |
| 14 Moon Glass + Echo Chamber | +1.5 (1.9) | +0.6 (1.3) | +3.6 / −5.3 / −0.2 | refuted |
| 15a Moth to the Flame + Tern | −3.6 (1.6) | +0.3 (1.1) | −2.9 / +0.5 / −5.9 | real |
| 15b Moth to the Flame + Spark Shower | −5.7 (1.6) | −2.5 (1.2) | −2.9 / +1.9 / −6.7 | real |
| 16 Lantern Swing + Flashbulb, Marsh Wisp | +1.0 (1.8) | +1.3 (1.5) | −2.5 / −1.6 / −3.1 | refuted |
| 17 Lamp Oil + Dawn Chorus | −9.3 (2.3) | +0.4 (1.3) | −5.8 / −5.4 / −20.5 | real |
| 18 Tide Clock + Lighthouse | +1.0 (1.7) | +3.3 (1.1) | −18.6 / −2.1 / −19.7 | pulls against |
| 19 Sounding Line + Spark Shower | −4.7 (1.8) | −1.2 (1.2) | −5.1 / +1.9 / −7.9 | real |
| 20 Gutter + Oil Flask | +11.2 (2.0) | +7.1 (1.2) | −13.8 / −12.5 / −15.1 | pulls against: next turn's energy shrinks Gutter |
| 21 Singe + Low Tide | +7.5 (2.0) | +2.7 (1.2) | −5.8 / −14.3 / −12.6 | pulls against |
| 22 Kindling + Soot (with Live Ember) | −4.5 (2.0) | −4.2 (1.2) | −12.8 / +6.2 / −11.1 | real |
| 23 A 2-cost card (Searchlight) + Tern | +0.0 (1.8) | +1.7 (1.2) | +7.3 / +0.5 / +7.8 | refuted |
| 24 Wind Chime + Shatter | +1.2 (1.8) | +4.0 (1.1) | −9.1 / −11.9 / −19.8 | pulls against (both strong alone) |
| 25 Slack Water + Lighthouse | −2.1 (1.9) | +1.7 (1.2) | −3.8 / −2.1 / −8.0 | refuted |
| 26 Ember Pot + Candle Stub | −4.7 (1.7) | −0.5 (1.3) | −0.3 / −6.2 / −11.2 | real |
| 27 Relight + Pyre | +0.1 (1.6) | +0.0 (1.3) | +2.1 / +0.0 / +2.2 | refuted |
| 28 Night Watch + Arc Lamp | +3.6 (1.9) | +2.1 (1.3) | −12.7 / +2.2 / −6.9 | refuted |
| 29 Tide Mark + Ship's Bell | +2.4 (1.8) | +1.2 (1.2) | −2.7 / −6.0 / −6.3 | refuted |

Counted by the plan's numbers: 8 real (1, 3, 4, 15, 17, 19, 22, 26), 5 borderline (2, 6, 7, 10, 11), 11 refuted, 5
pull against (13, 18, 20, 21, 24). What I did with them:

- **Strengthened by the Wick changes:** 3 (−4.1 → −6.2) and 4 (−2.8 → −4.9) on the elite; 15b held (−7.1 → −5.7)
  while Moth to the Flame stopped costing HP alone. One pair the plan did not list came from the Wick tuning: Candle End
  + Moth Swarm, −10.3 (2.2) on the elite and −3.8 (1.5) on the boss (`tune/var/mid-both1-out.txt`, measured with Candle
  End at 2 Grit, before its raise to 3).
- **Lost by a change:** 13 and 24. Shatter at cost 0 is strong alone (+3.1 → −11.9), so Live Ember and Wind Chime add
  to it but no longer multiply it. Kept: the card earns its place alone now, which it did not before.
- **Refuted or pulling against:** not claimed. No card was cut for them; each card is in the pool for its own worth
  (section 5), and the pulls are real choices (Gutter wants an empty lamp, Oil Flask fills it).

**Whole runs** (`tune/final/pairs-runs-c3-dev100.txt`; c3, the card always taken when offered, three cards a reward,
dev[0..100), base 37 won): Candle End 37, Moth Swarm 30 (−7 [−12, −2]), both 32: interaction +2 wins. Relight 35, Bell Buoy 39, both 39:
+2. Lamp Oil 33, Dawn Chorus 38, both 34: 0. At 100 runs the interval is about ±5 wins, so no pair reads in whole runs,
and forcing every copy floods a deck (Moth Swarm without enough Grit costs 7). These were the three strongest fixed-deck
pairs whose cards c3 drafts at all.

## 7. Sameness

c3 on Hard; "map" is the map's baseline, "old" the old pool on fresh seeds (`mothold`, the game at b7823f0ca), "now"
the final pool. Likeness is the harness's: added cards two winning decks share over the larger deck's added cards,
averaged over all pairs of winning runs. Deck kinds (`tune/kinds.py`): each added card votes for the plan's routes
(its first route 1, the others 0.5; old cards tagged as the plan's section 3 places them); a deck's kind is its top
route, or two routes when the second is within a quarter of the top.

| Measure | map, dev[0..200) | now, dev[0..200) | old, confirm[100..300) | now, confirm[100..300) | three cards, dev / confirm |
|---|---|---|---|---|---|
| Mean likeness of winning decks | 0.521 | **0.317** | 0.523 | **0.318** | 0.292 / 0.288 |
| Winning runs holding Twin Flint, Star Chart and North Star | 108/108 | 7/99 | 94/94 | 7/101 | 8/84 / 8/77 |
| Lantern taken | Twin Flint 200/200 | Slow Match 200/200 | Twin Flint 200/200 | Slow Match 200/200 | Slow Match |
| Winning decks holding 5 of the old core six | 87% | 11% | 85% | 9% | 6% / 5% |
| Normal fights won on turn 1 | 83.2% | 38.4% | 84.1% | 37.4% | 32.3% / 33.2% |
| Distinct top-5 played sets among winners | 55 of 108 | 67 of 99 | 50 of 94 | 66 of 101 | 62 of 84 / — |

Deck kinds among winning runs:

| Seeds | Kinds (share of winning runs) |
|---|---|
| map, dev[0..200) | Ash/Trail 54%, Ash 19%, Trail 12%, Ash/Lamp 8%, Lamp/Trail 6%, Lamp 1% |
| now, dev[0..200) | Lamp 35%, Ash/Lamp 19%, Lamp/Trail 16%, Ash/Trail 15%, Lamp/Wick 4%, Ash 4%, Trail 3%, Ash/Wick 2%, Trail/Wick 1% |
| old, confirm[100..300) | Ash/Trail 46%, Ash 28%, Trail 13%, Lamp/Trail 10%, Lamp 2%, Ash/Lamp 2% |
| now, confirm[100..300) | Lamp 30%, Ash/Lamp 23%, Ash/Trail 16%, Lamp/Trail 15%, Ash 11%, Trail 4%, Lamp/Wick 1%, Ash/Wick 1% |
| three cards, dev[0..200) | Lamp 32%, Lamp/Trail 23%, Ash/Lamp 15%, Ash/Trail 12%, Ash/Wick 5%, Lamp/Wick 5%, Trail/Wick 4%, Ash 2%, Wick 2% |

No kind holds most of the wins: the largest is Lamp at about a third. Wick shows in 7% and 2% of wins with four cards a
reward (16% with three, none before): with more choice c3 takes its favourites, and it seldom sees the Wick payoffs
(section 5). Brine and Fog decks almost never win with c3, which drafts their makers into other decks; as fixed decks
they clear the bar (section 8). The lantern is still one lantern, but that is the drafter's pick: forced, Slow Match won
38 of 100 and Twin Flint 33 (section 3).

## 8. The owner's standing faults

**A line that waits in safety: smaller, not gone.** The plan's bar: no deck's boss fight both lasts longer than the
old wall's and loses less health than it. The old wall (the map's corrected-pick deck) lost 14.1 HP over 8.9 turns at
the Act 3 boss. As built, every new defensive card added to it (Low Tide ×2, Night Watch, Tallow, Driftwood, Fog Bank
×2, Ship's Bell ×2, Relight ×2, Brine Barrel; North Star kept) made it lose 7.6 over 10.2 turns, and any one group of
them made it safer too. The root: no foe grew over a fight. Now (`tune/final/wall30-out.txt`, 30 a cell):

| Deck at the Act 3 boss | As built | Now (tide, Ship's Bell at 3) |
|---|---|---|
| The old wall | 14.1 HP, 8.9 turns | 28.2 HP, 9.3 turns |
| + Ship's Bell ×2, Relight ×2 | 10.4, 9.4 | 17.4, 9.5 |
| + Low Tide ×2, Night Watch, Tallow, Driftwood, Fog Bank ×2, Barrel | 9.7, 9.4 | 14.2, 9.5 |
| + all of them | 7.6, 10.2 | 9.8, 10.1 (13.1 and 13.9 on two other seed sets) |
| Long Night for North Star | 33.7, 11.5 | 62.7 (28 of 30 die) |

The old wall now loses twice what it did. A deck that stacks every defensive card still loses about 10 to 14 HP over
10 turns, a little safer than the old wall's reference. Getting that deck needs eleven defensive cards on top of the
old engine, which the pool now offers a third as often; I measured no run that drafts it. The next price, if wanted, is
a larger tide at Act 3 (each +1 Grit there costs the 5-7 turn decks too; section 4.3).

**A fight no deck can finish: none found.** Every boss and elite was won by some route deck and by c3. Deaths moved to
Act 3: c3's deaths on dev[0..200) are the Act 2 boss 28, the Act 3 boss 62, the Act 3 elite 5 and the Act 3 Broken
Pier 6 (the map: 29, 61, 1 and 1). The Act 3 normal fights cost more HP than before because more of them take two turns
(section 2). The
fire census on the final pool plays every card, fires every relic and finds 0 stalemates (section 5).

**A route that is one count stacked: no.** The largest winning kind is Lamp at about a third (section 7); the old
Ash/Trail long first turn held 46 to 54%. The Wick, the game's own rule, went from no winning deck to 2 to 7% of wins
as a bridge with four cards a reward (16% with three).

**A lift that costs nothing to hold.**

- *Oil Flask* (uncommon, 0 cost, "Next turn, gain 2 energy", never Exhausts): taken on 73 to 82% of offers and strong
  alone (strength +7.0, level with Fresnel Lens at the top). A price of 1 energy (with 3 next turn) killed the Lamp deck
  (14 → 29 of 30 deaths) and moved no whole run, so it stays as built. It is the Lamp route's engine; I call it strong.
- *Star Chart* (boss relic, draw 2 every turn, no price) is held in 94 to 98% of winning runs now (100% before): **the
  pool's one lift taken nearly always.** It is the drafter's favourite at every boss choice; I did not price it here,
  since it is old, a boss reward, and the next lever on difficulty. *Slow Match* is in
  100% (the drafter's lantern; forced, it is not ahead of Twin Flint beyond the noise). *Tide Clock* (+2 energy, one
  fewer card a turn) is the strongest single piece in the mid deck (−18.6 HP at the Act 2 elite) and is held in 78 to 81%
  of wins; it has a price (a card fewer each turn). *Pilot Light* (+1 Grit a turn, no price) is held in 21% of runs and wins 33% of them: not a
  problem in play.
- *Coral Crown* is now held by no run at all (the drafter cannot see a turn-1 Grit relic), and *Brine Barrel*, *Glass
  Chimney*, *Lantern Hook*, *Ash Urn* and *Ash Pan* are held in 2 to 6% of runs.

## 9. Not done, and limits

**Still weak or strong in the pool now:**

- **The new Trail deck dies 37 of 40 at the Act 3 boss** (34 before; today's Trail deck, with five Fan the Wicks and
  two Daybreaks, dies 1). Trail lives only as a bridge (Lamp/Trail, Ash/Trail, Trail/Wick win). Its new cards are makers
  (Shatter, Hatch, Flotsam, Wingbeat, Dawn Chorus); its payoffs are the old Afterglow, Sea Foam, Arc Lamp and Echo
  Chamber, and none of the new cards is a Trail payoff of its own. I did not add or reshape one.
- **Brine and Fog win no runs with c3**: it drafts their makers into other decks and never drafts their payoffs
  (Brine Lash, Salt the Wound, Corposant, Sea Fire at 0 to 2%). As fixed decks they clear the bar.
- **The wall is smaller, not gone** (section 8).
- **Strong and kept:** Oil Flask, Gutter, Shatter, Moth Rain, Ghost Light, Low Tide alone; Tide Clock among relics.
- **Weak and kept as data:** Driftwood (section 5); Hot Coals as a lantern (22 of 100 forced, against Slow Match's 38).
- **Coral Crown** is held by no run (the drafter cannot see turn-1 Grit).

**Not measured:**

- Per-card forced arms for all 69 cards (the map ran 19; I ran 11 on the pool as built and Ship's Bell again after its
  price). The
  "worth" of most cards below the floor rests on the strength measure and the route decks, not on forced whole runs.
- Synergies in the map's core deck (the plan asked for both decks; I measured the mid deck at 60 a cell, not 120), and
  whole-run synergy beyond three pairs at 100 runs, which cannot read effects under about 5 wins.
- A person's run on the new pool. The search players' turn leaf scores Grit at 2 a stack and does not score the
  exhausted pile; a Grit-aware leaf did not change the Wick deck's result, so I did not mend it.
- Nothing else in the gates: `pnpm game --game mothlight --workers 2` at `ebb19e211` passes 37 of 38 steps; the one
  failure is two fast tests on the Beast and Delve story hooks (`games/beast/test/story.test.ts`,
  `games/delve/test/story.test.ts`), which the map found failing at the branch's base. The game's tests (340), the
  client tests (7), the loop finder (0 loops in 20,000 decks) and the fire census pass. No file under `yard/packages`
  changed.
- Regular is derived from Hard and was only checked (section 2), not tuned.

**Limits of the measures:** fixed-deck fights use different shuffles per deck, so a 2x2 at 60 a cell has an se of 1.5
to 2.3 HP, and the same deck under another build id moved by 4 HP once (section 8). 100-run arms read about ±5 to ±9
wins. The machine's load ran from 10 to 72 during this seat; each measure used at most 2 workers, and up to four ran at
once under the machine's shared worker lock.

## Appendix: every reward card on the final pool

c3, Hard, 400 runs (dev[0..200) and confirm[100..300)), four cards a reward. "Plays a copy" counts plays of a held copy
in elite and boss fights (blank when no run held it). "Alone" is the strength measure's excess in the starter as dealt.

| Card | Rarity | Offered | Taken | Take % | Plays a copy (elite, boss) | Alone (strength excess) | Floor |
|---|---|---|---|---|---|---|---|
| Fan the Wick | common | 359 | 308 | 86% | 0.60 | -0.2 | ok |
| Tide Mark | common | 361 | 264 | 73% | 0.55 | -1.3 | ok |
| Kindling | common | 390 | 283 | 73% | 0.57 | -0.3 | ok |
| Singe | common | 370 | 234 | 63% | 0.53 | +1.2 | ok |
| Signal Rocket | common | 346 | 193 | 56% | 0.49 | +0.3 | ok |
| Candle End | common | 380 | 210 | 55% | 0.55 | +1.6 | ok |
| Nightjar | common | 371 | 158 | 43% | 0.81 | +2.2 | ok |
| Marsh Wisp | common | 369 | 141 | 38% | 0.53 | +0.4 | ok |
| Flotsam | common | 352 | 120 | 34% | 0.65 | +1.0 | ok |
| Searchlight | common | 353 | 111 | 31% | 0.41 | -2.4 | ok |
| Lantern Swing | common | 373 | 113 | 30% | 0.62 | -0.2 | ok |
| Skim | common | 394 | 99 | 25% | 0.60 | -1.7 | ok |
| Tern | common | 362 | 79 | 22% | 0.83 | +0.5 | ok |
| Low Tide | common | 386 | 70 | 18% | 0.88 | +4.4 | ok |
| Mist Veil | common | 395 | 70 | 18% | 0.50 | +0.1 | ok |
| Wingbeat | common | 370 | 63 | 17% | 0.51 | -0.2 | ok |
| Kingfisher | common | 339 | 44 | 13% | 0.67 | -1.4 | ok |
| Sea Foam | common | 386 | 50 | 13% | 0.49 | +1.0 | ok |
| Flashbulb | common | 406 | 41 | 10% | 0.42 | -0.6 | ok |
| Broken Glass | common | 338 | 14 | 4% | 0.52 | -1.2 | below |
| Ash Flurry | common | 393 | 14 | 4% | 0.44 | -2.7 | below |
| Fog Horn | common | 421 | 9 | 2% | 1.02 | +1.7 | below |
| Fish Hook | common | 384 | 8 | 2% | 0.30 | -1.6 | below |
| Lamp Oil | common | 349 | 6 | 2% | 0.82 | +1.2 | below |
| Lamp Wick | common | 370 | 4 | 1% | 0.77 | +0.4 | below |
| Fog Bank | common | 348 | 3 | 1% | 0.50 | +1.0 | below |
| Last Drop | common | 392 | 0 | 0% | | +2.0 | below |
| Brine Lash | common | 399 | 0 | 0% | | -2.9 | below |
| Driftwood | common | 405 | 0 | 0% | | -0.3 | below |
| Dawn Chorus | uncommon | 282 | 240 | 85% | 0.52 | -0.1 | ok |
| Arc Lamp | uncommon | 271 | 225 | 83% | 0.60 | +1.1 | ok |
| Oil Flask | uncommon | 292 | 213 | 73% | 0.70 | +7.0 | ok |
| Salt Spray | uncommon | 307 | 177 | 58% | 0.88 | +3.0 | ok |
| Moon Jar | uncommon | 274 | 132 | 48% | 0.51 | -1.7 | ok |
| Night Watch | uncommon | 249 | 119 | 48% | 0.70 | -0.5 | ok |
| Smoke Signal | uncommon | 264 | 122 | 46% | 0.50 | +0.0 | ok |
| Live Ember | uncommon | 271 | 109 | 40% | 0.49 | -2.3 | ok |
| Moon Glass | uncommon | 293 | 115 | 39% | 0.70 | -0.1 | ok |
| Shingle | uncommon | 270 | 103 | 38% | 0.35 | -2.8 | ok |
| Sun Fleck | uncommon | 263 | 63 | 24% | 0.36 | -1.2 | ok |
| Fireflies | uncommon | 268 | 64 | 24% | 0.66 | +0.7 | ok |
| Cinder Coat | uncommon | 280 | 43 | 15% | 0.33 | -1.6 | ok |
| Moth to the Flame | uncommon | 274 | 39 | 14% | 0.52 | -0.4 | ok |
| Ghost Light | uncommon | 283 | 37 | 13% | 0.47 | +4.5 | ok |
| Prism | uncommon | 269 | 25 | 9% | 0.81 | +2.9 | below |
| Spark Shower | uncommon | 253 | 23 | 9% | 0.68 | +0.4 | below |
| Gutter | uncommon | 256 | 9 | 4% | 1.42 | +6.6 | below |
| Brine Squall | uncommon | 267 | 8 | 3% | 0.33 | -3.4 | below |
| Ebb Tide | uncommon | 284 | 5 | 2% | 0.23 | -1.4 | below |
| Plumb Line | uncommon | 286 | 5 | 2% | 1.07 | -2.2 | below |
| Corposant | uncommon | 256 | 3 | 1% | 0.38 | -2.9 | below |
| Salt Fog | uncommon | 267 | 3 | 1% | 0.28 | +0.6 | below |
| Moth Swarm | uncommon | 299 | 3 | 1% | 0.86 | -0.4 | below |
| Tallow | uncommon | 284 | 0 | 0% | | +3.5 | below |
| Hatch | uncommon | 280 | 0 | 0% | | +0.2 | below |
| Shatter | uncommon | 293 | 0 | 0% | | +5.2 | below |
| Relight | uncommon | 296 | 0 | 0% | | -2.1 | below |
| Daybreak | rare | 401 | 364 | 91% | 0.57 | +1.2 | ok |
| Bell Buoy | rare | 387 | 318 | 82% | 0.51 | +2.6 | ok |
| Fresnel Lens | rare | 377 | 254 | 67% | 0.66 | +7.0 | ok |
| Lighthouse | rare | 403 | 231 | 57% | 0.53 | +2.5 | ok |
| Echo Chamber | rare | 386 | 175 | 45% | 0.66 | +3.0 | ok |
| Kindle | rare | 381 | 102 | 27% | 0.41 | +0.8 | ok |
| Moth Rain | rare | 429 | 83 | 19% | 0.62 | +5.1 | ok |
| Pyre | rare | 401 | 22 | 5% | 0.31 | -2.9 | below |
| Ship's Bell | rare | 371 | 0 | 0% | | -2.0 | below |
| Bellows | rare | 406 | 0 | 0% | | -2.6 | below |
| Salt the Wound | rare | 393 | 0 | 0% | | -2.7 | below |
| Sea Fire | rare | 408 | 0 | 0% | | -2.4 | below |
