# Mothlight pool: the pairs designer (2026-12-13)

One of three designer seats for the card-breadth run. This seat designs from two- and three-card combinations that
nothing on the cards announces: a card that repeats, moves, copies, refunds, delays or re-triggers something, set
beside cards for which that is worth far more than it looks. No game file is changed. Every number below was played by
the workspace's own fight player. The progress log is `moth-pool-design-pairs.notes.md` beside this file.

Scratch (called `pairs/` below):
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/pairs/`

## 1. What the measurements say

1. **The pair that pays most is a re-use.** Relight ("Put the card you last Exhausted into your hand") costs HP when it
   is alone. Beside Bell Buoy it is the largest pair measured: −7.7 HP on the elite and −2.8 on the boss, at 120
   fights a cell. This is the owner's Matic and Strike Twice shape: a cheap card that makes a strong card go twice,
   with nothing on either card naming the other.
2. **The next is a converter that feeds a trap.** Kindle ("Gain Grit equal to your energy") is flat alone. Moth Swarm
   is a trap alone. Together they save 6.0 HP on the elite and 3.0 on the boss at 120 a cell. Kindle turns the energy
   count into the Grit count, and the many-hit card multiplies the Grit. The same rescue held at 40 a cell for
   Fireflies, Hatch, and Spark Shower with Glass Chimney.
3. **The third is a holder that waits for a spike.** Moon Jar (Pocket, damage per energy) is a trap alone. Oil Flask
   ("Next turn, gain 2 energy") makes the spike that Moon Jar waits for in hand. The pair saves 4.3 and 2.1 HP at 120
   a cell.
4. **The fourth burns cards for a count.** Bonfire exhausts cards from the hand. Live Ember reads the exhausted count.
   The pair saves 5.4 HP on the elite at 120 a cell.
5. **In most pairs that held, one half is a trap alone.** That is how an unstated synergy looks to the drafter. The
   drafter scores each card on its own (the map, section 3), so it will skip Relight, Moth Swarm, Fireflies, Moon Jar,
   Moon Glass and Barnacle Cut. Prove these with forced picks, not with take rates.
6. **A pair can vanish in a finished deck.** Kindle with Moth Swarm saved 6.0 HP in the Act 2 deck. In the core
   winning deck on the Act 3 boss it saved 0.0 (se 2.1). That deck is already full of strong cards, so two Swarms only
   thin it.
7. **Decks built on the pairs compete with today's best deck** (section 6). Each deck has the same six relics, 26
   cards and the same player. On the Act 3 boss, the re-use and carry decks lose 11 to 13 HP less than the core deck.
   The burn deck ties it. The Grit deck kills the boss a turn faster. None is a wall: their boss fights last 3.4 to
   4.9 turns. The Block wall's last 6.6.
8. **Three player limits bend the reading** (section 8). The search values a Grit at 2 HP in any deck. It scores
   nothing for the exhausted pile. It almost never plays a Habit. Pyre, Lighthouse, Signal Flare and Starfall failed
   the fire gate, so they are left out.

## 2. How a pair was measured

- **The game.** `pairs/pairs-game.ts` is Mothlight with every proposal added. Its wick module also carries the two card
  words that Relight and Ebb Tide need, as a `cardOp` (section 9). Every proposal renders through the game's own text
  (`pairs/texts.ts`). Each was played in 40 random fights: 0 crashes.
- **Loops.** `pairs/loops.ts` runs the sim's loop finder on the prototype. The first pass found four loops: two Spare
  Matches with no Exhaust, Bonfire at 0 cost, Relight at 0 cost, and Dark Water with Spare Match. The faces below fix
  all four. Later passes over 50,000 decks found 0 loops.
- **The fight.** `pairs/pairfight.ts` plays a fixed deck into a fixed fight. It runs through the sim's own worker pool
  and worker lock with 2 workers. The player is c3, the strongest fight player the map found, on Hard, from 64 HP.
  Elite and boss fights stop at the kill. The tool prints:
  - HP lost and turns
  - enemy HP taken on turns 1 to 3
  - the most Grit held
  - how often the bot played each added card (the fire gate)
- **The 2x2.** Each pair is four decks: the base, base + A, base + B, and base + A + B. The interaction is
  (A+B − B) − (A − base) on HP lost. A negative interaction means the two cards save more together than apart. "se" is
  its standard error.
- **Base decks.**
  - *Mid* is an Act 2 deck that holds neither half: the starter with Soot, plus Fan the Wick, Marsh Wisp, Salt Spray,
    Skim, Prism, Searchlight and Twin Flint (17 cards). It is played into the Act 2 elite (Organ Ray, 173 HP on Hard)
    and the Act 1 boss (168 HP). The Act 2 boss (316 HP) killed every arm of it, so that fight shows nothing.
  - *Core* is the map's medoid winning deck (26 cards and six relics), played on the Act 3 boss (567 HP).
- **Samples.** Each pair was screened at 40 fights a cell, about ±2.3 HP on an interaction. Pairs that held were run
  again at 120 a cell, about ±1.3.
- **Outputs.** Each test's table is `pairs/out/<name>.txt`, its fights are `pairs/out/<name>.json`, and its config is
  `pairs/builds/<name>.json`.

## 3. The cards (30)

Effects are in the engine's own words (`packages/core/src/ops.ts`). The words on each face are the renderer's output,
except for Relight and Ebb Tide, whose words come from the module. Ids would be `moth_<key>`. "Alone" is what two copies
(one of Kindle) do to HP lost in the mid deck, on the elite and then the boss. A negative number means the copies
help.

Each pair line uses two tags:

- UNSTATED means nothing on either card names the other. STATED means a card's words name the thing the pair shares.
- MEASURED gives the 2x2 interaction in HP, where a negative number is good. ARGUED was not measured.

### 3.1 Re-use: a cheap card that makes a strong card go twice

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Relight (`relight`) | uncommon, 1, Exhaust | `mech wick ev:relight`: the last card in the exhausted pile goes to your hand | adds `draw 1`; cost stays 1, because at 0 two Relights loop | Put the card you last Exhausted into your hand. Exhaust. | +2.6, +1.0 |
| Ebb Tide (`ebb`) | uncommon, 0, Exhaust | `mech wick ev:ebb`: the top card of the discard pile goes to your hand | adds `draw 1` | Put the top card of your discard pile into your hand. Exhaust. | −3.0, −0.6 |
| Signal Rocket (`rocket`) | common, 1, Exhaust | `damage 12, allEnemies` | 16 | Deal 12 damage to all enemies. Exhaust. | +3.0, +2.4 |

- **Relight + Bell Buoy.** UNSTATED, MEASURED −7.7 (se 1.6) on the elite and −2.8 (se 0.8) on the boss, at 120 a
  cell. Fights end 0.9 turns sooner. With Relight the bot plays Bell Buoy 3.3 times a fight instead of 2.0.
- **Relight + Marsh Wisp+.** UNSTATED, MEASURED −2.0 (se 2.7) and −3.8 (se 1.6).
- **Relight with smaller cards.** No pair with Fan the Wick (+3.5), Kindle (+2.4) or Signal Rocket (+0.2). The card it
  repeats must be worth a card and an energy again.
- **Ebb Tide + Daybreak.** UNSTATED, MEASURED −4.0 (se 2.6) on the elite and 0.0 on the boss.
- **Ebb Tide + Salt Spray.** UNSTATED, MEASURED −3.3 (se 1.4) on the boss and +2.0 on the elite.
- **Ebb Tide + Searchlight.** UNSTATED, ARGUED. This is the owner's shape exactly: a 2-energy card fired twice for 0.
- **Signal Rocket + Live Ember.** UNSTATED, MEASURED −7.0 (se 2.2) on the elite and +0.3 on the boss. Signal Rocket is
  an attack that also feeds the exhausted count.
- **Price.** Relight keeps no place once it is used, because it exhausts. It is priced by the strong exhaust card it
  needs in the deck, and by being dead without one. Ebb Tide is cheap because the top of the discard pile is often a
  Cocoon.

### 3.2 Energy into Grit, and the many-hit cards that Grit multiplies

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Kindle (`kindle`) | rare, 1, Exhaust | `gainGrit {base 0, per 1, of energy}` | cost 0 | Gain Grit equal to your energy. Exhaust. | +0.4, +0.8 |
| Moth Swarm (`swarm`) | uncommon, 1 | `damage 1 × 5, chosen` | 1 × 7 | Deal 1 damage 5 times. | +3.8, +1.0 |
| Fireflies (`fireflies`) | common, 1 | `damage 3 × 3, allEnemies` | 4 × 3 | Deal 3 damage to all enemies 3 times. | +5.7, +2.6 |
| Gull Flock (`flock`) | uncommon, 1 | `damage 2 × {0, 1, playedThisTurn}, chosen` | 3 a hit | Deal 2 damage once for each card you played this turn. | +6.0, +3.6 |
| Moth Rain (`rain`) | uncommon, 1 | `damage 3 × {0, 1, energy}, chosen` | 4 a hit | Deal 3 damage once for each energy you have. | +6.5, +4.4 |
| Sea Glass (`seaglass`) | common, 1 | `damage 6; gainGrit 1` | damage 9 | Deal 6 damage. Gain 1 Grit. | +6.3, +2.7 |
| Lamp Wick (`lampwick`) | common, 1 | `damage 7; if energy ≤ 1 then gainGrit 1` | damage 10 | Deal 7 damage. If you have 1 or less energy, gain 1 Grit. | +5.2, +2.1 |
| Hatch (`hatch`) | common, 0, Exhaust | `addCard moth_swarm, temporary` | adds an upgraded Swarm | Add a temporary Moth Swarm to your hand. Exhaust. | +2.0, +1.1 |

- **Kindle + Moth Swarm.** UNSTATED, MEASURED −6.0 (se 1.3) on the elite and −3.0 (se 0.9) on the boss, at 120 a
  cell. In the core deck on the Act 3 boss it measured 0.0 (se 2.1).
- **Kindle + Fireflies.** UNSTATED, MEASURED −4.7 (se 2.0) and −4.0 (se 1.6).
- **Kindle + Hatch.** UNSTATED, MEASURED −3.8 (se 2.0) and −3.5 (se 1.5). Hatch names Moth Swarm, but nothing names
  Kindle.
- **Kindle + Gull Flock.** UNSTATED, MEASURED −1.9 (se 2.1) on the Act 3 boss in the core deck at 120 a cell. This is
  not significant: the screen's −9.4 there was noise.
- **Kindle + Spark Shower or Echo Chamber.** UNSTATED, ARGUED by the same arithmetic: each hit gains the Grit.
- **Kindle + Oil Flask.** UNSTATED, MEASURED −2.2 (se 2.2), not significant. Kindle waits a turn for the Flask's
  energy.
- **Kindle pulls against First Light and Fresnel Lens.** All three want the same energy, so a turn spends it on damage
  now or on Grit for later. Kindle is a turn-1 investment that pays in a boss fight's later turns.
- **Sea Glass + Spark Shower.** STATED (Grit), MEASURED −4.2 (se 2.2) and −2.7 (se 1.6).
- **Moth Rain + Oil Flask.** UNSTATED, MEASURED −4.3 (se 2.4) and −2.4 (se 1.5). Moth Rain is seldom played (0.5 a
  fight) until the Flask's energy arrives.
- **Lamp Wick.** It raises the most Grit held of any card tried: 2.1 → 4.7. Lamp Wick + Spark Shower is STATED (Grit),
  MEASURED −2.7 (se 2.2) and −2.0 (se 1.6). Its 7 damage sits under the game's rate of about 10 an energy. If a tuner
  finds it weak in a built deck, 9 damage is the next step.
- **Gull Flock + 0-cost chains** (Wing Dust, Marsh Wisp, Matchbox, Spare Match, Bonfire). UNSTATED, ARGUED. Each
  0-cost card raises the count Gull Flock reads.
- **Why the many-hit cards are traps alone.** The mid deck holds about 2 Grit at most. A hit is worth its base plus
  the Grit, so 5 hits of 1 is a poor card until something gives Grit. Owner's rule: this is data, so these cards are
  priced for the Grit deck, not raised to stand alone.
- **Price.** Kindle's Grit lasts the fight and keeps no place after, because Kindle exhausts. That is why it is rare.
  Sea Glass gains one Grit a play and holds a deck place for it, so it is common.

### 3.3 Landing the wick: energy that comes at no cost

The wick gives 2 Grit for ending the turn on exactly 1 energy. Today the expert lands it on 12 to 16% of boss and elite
turns. These cards make the last energy free or late. A turn can spend what it wants and still end on 1.

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Matchbox (`matchbox`) | common, 0, Pocket, Exhaust | `gainEnergy 1` | adds `draw 1` | Pocket. Gain 1 energy. Exhaust. | −7.4, −4.1 |
| Spare Match (`match`) | common, 0, Exhaust | `draw 1; if energy ≤ 0 then gainEnergy 1` | `draw 2` | Draw 1 card. If you have no energy, gain 1 energy. Exhaust. | −7.5, −1.7 |
| Tallow (`tallow`) | common, 1 | `block 5; if energy ≤ 0 then gainEnergy 1` | block 8 | Gain 5 Block. If you have no energy, gain 1 energy. | −10.9, −4.8 |
| Undertow (`undertow`) | common, 0 | `topdeck 1; gainEnergy 1` | adds `block 4` | Put a card from your hand on top of your draw pile. Gain 1 energy. | −3.1, −1.6 |
| Singe (`singe`) | common, 0 | `damage 3 to player; gainEnergy 2`. It is a Skill, so Grit does not add to the self-hit. | 2 damage | Deal 3 damage to yourself. Gain 2 energy. | −8.4, −1.8 |

- **Each card raises the Grit a fight reaches.** The most Grit held in the mid deck on the elite is 2.1 at base.
  Undertow raises it to 4.8, Singe to 4.0, Tallow to 3.1, Matchbox to 3.1, and Candle Stub to 4.5. The bot never
  reads these as wick cards. It simply has an energy left at the end of the turn.
- **Tallow** played with the last energy goes 1 → 0 → 1. Nothing on it says "wick".
- **Matchbox + Spark Shower.** UNSTATED, MEASURED −2.8 (se 2.4) and −2.7 (se 1.5). With a player who values Grit at 5
  HP (`--eval playerStatus.grit=5`), the pair saves 11.9 HP on the elite, against 8.8 for Matchbox alone.
- **Undertow + Spark Shower** is UNSTATED, MEASURED −2.2 and −2.2 (se 1.6). Tallow + Spark Shower: −1.5 and −2.5
  (se 1.5). Singe + Spark Shower: −1.2 and −2.4 (se 1.6). All are small and in the same direction.
- **Spare Match + Dark Water.** UNSTATED, MEASURED −2.6 (se 2.6) and −4.6 (se 1.7). Spare Match + Moth Swarm: no pair
  (−0.7).
- **Undertow + Bell Buoy** (draw the topped card back the same turn): no pair (+6.1, se 2.6). Singe + Mist Veil (Block
  soaks the self-hit): no pair (+6.5, se 2.6).
- **These five are strong alone.** They are here as pieces on the wick, which the owner's measure says needs many
  pieces. Tallow and Singe should be priced on their own by a tuner:
  - Tallow is a better Cocoon, so it is a Block card: watch it with the Block wall.
  - Singe is a free energy card.
- **Price.**
  - Matchbox holds a hand place until it is used, and it is used once a fight.
  - Undertow, Singe and Tallow keep their deck place and repeat each time they are drawn.
  - Undertow pays with a card put back, Singe with health, and Tallow pays only on an empty turn.

### 3.4 Carrying a turn into the next: delays and Pocket

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Oil Flask (`flask`) | uncommon, 0 | `delay [gainEnergy 2]` | 3 energy | Next turn, gain 2 energy. | −12.0, −5.7 |
| Moon Jar (`moonjar`) | uncommon, 1, Pocket | `damage {base 2, per 5, of energy}, chosen` | 7 an energy | Pocket. Deal 2 damage, plus 5 for each energy you have. | +1.2, +1.3 |
| Moonrise (`moonrise`) | rare, 1 | `delay [draw 2, gainEnergy 2]` | draw 3 | Next turn, draw 2 cards and gain 2 energy. | −5.2, −3.0 |
| Low Tide (`lowtide`) | common, 1 | `block 6; delay [gainEnergy 1]` | block 9 | Gain 6 Block. Next turn, gain 1 energy. | −14.6, −4.5 |
| Lantern Fish (`lanternfish`) | uncommon, 1, Pocket | `damage {base 4, per 4, of playedThisTurn}, chosen` | 6 a card | Pocket. Deal 4 damage, plus 4 for each card you played this turn. | −0.4, −2.3 |

- **Oil Flask + Moon Jar.** UNSTATED, MEASURED −4.3 (se 1.3) on the elite and −2.1 (se 0.8) on the boss, at 120 a
  cell. Moon Jar alone costs HP: it waits in hand for a spike that never comes.
- **Oil Flask at other prices.**
  - At 1 cost it was a tempo loss: +1.5 alone, and no pair.
  - At +1 energy for 0, alone it measured −6.5 and −3.9. With Moon Jar the pair mostly goes (−1.1, −1.9).
  - The +2 is the price the pair needs, and it makes Flask strong alone, so it is uncommon.
- **Low Tide + Moon Jar.** UNSTATED, MEASURED −0.1 (se 2.2) on the elite and −4.1 (se 1.4) on the boss.
- **Moonrise** is good alone at 1 cost and pairs with nothing tried (Fresnel Lens +4.4). At 2 cost it was played 0.4
  times a fight.
- **Lantern Fish** is even alone and pairs with nothing tried (Bell Buoy −0.7). It is Afterglow that waits in hand for
  the long turn. Lantern Fish + 0-cost chains is UNSTATED, ARGUED.
- **Oil Flask + Fresnel Lens:** no pair (+5.1, se 2.0). Both are strong, so the second adds less.
- **Moon Jar + Moonrise, Oil Jar, North Star or Matchbox:** UNSTATED, ARGUED.
- **Pull.** Every card here lowers this turn's counts (energy left, cards played) to raise the next turn's. They pull
  against Afterglow, Arc Lamp, Sea Foam and the turn-1 relics, which all pay for one long turn.
- **Price.**
  - A delay is paid for now and is lost if the fight ends first. It is worth least in the normal fights that end on
    turn 1, and most in boss fights.
  - A Pocket card holds a hand place every turn it waits.
  - Low Tide is strong alone because the elite hits hard and it is a Cocoon that pays itself back. Watch it, with
    Tallow, against the Block wall.

### 3.5 Burning cards from the hand

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Bonfire (`bonfire`) | common, 0, Exhaust | `exhaustFromHand 2; draw 2` | up to 3, draw 3 | Exhaust up to 2 cards from your hand. Draw 2 cards. Exhaust. | −6.0, −3.8 |
| Smoke Signal (`smoke`) | uncommon, 0, Exhaust | `exhaustFromHand 3; gainEnergy 1` | 2 energy | Exhaust up to 3 cards from your hand. Gain 1 energy. Exhaust. | −5.7, −2.8 |
| Ash Flurry (`ashflurry`) | uncommon, 1 | `damage 3 × {0, 1, exhausted}, chosen` | 4 a hit | Deal 3 damage once for each card Exhausted this fight. | +3.6, +1.4 |

- **Bonfire + Live Ember.** UNSTATED, MEASURED −5.4 (se 1.3) on the elite and −1.3 (se 0.8) on the boss, at 120 a
  cell.
- **Smoke Signal + Live Ember.** UNSTATED, MEASURED −5.7 (se 2.4) on the elite and −1.0 (se 1.5) on the boss. Smoke
  Signal is Pyre with an energy on it: the search does not value the exhausted pile, but it plays a card that gives
  energy (1.9 times a fight, against Pyre's 0.03 to 0.35).
- **Ash Flurry + Bonfire.** STATED (both name Exhaust), MEASURED −3.8 (se 2.1) and −2.7 (se 1.4). At 2 a hit Ash
  Flurry was a trap: +5.6 on the elite and +9.4 on the Act 3 boss. The count is small in the middle of a fight.
- **Bonfire + Soot.** UNSTATED, ARGUED. Hard's junk card can never be removed from the deck. Bonfire can burn it for
  the fight, and it then counts toward Live Ember, Daybreak, Cinder Coat and Hot Coals.
- **Ash Flurry + Kindle.** UNSTATED, ARGUED: the count of hits times the Grit on each.
- **Bonfire's price.** At 1 cost with no Exhaust it was a worse Fan the Wick (+4.5 HP).
- **Pull.** These cards raise the exhausted count without the played count. That pulls against Afterglow, Arc Lamp
  and Sea Foam, which a 0-cost card that is played would feed.

### 3.6 Long turns that pay back

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Lantern Swing (`swing`) | common, 1 | `damage 8; if playedThisTurn ≥ 3 then gainEnergy 1` | damage 11 | Deal 8 damage. If you played 3 or more cards this turn, gain 1 energy. | +1.1, −1.2 |
| Dark Water (`darkwater`) | common, 1 | `damage 9; if energy ≤ 0 then draw 2` | damage 12 | Deal 9 damage. If you have no energy, draw 2 cards. | +6.8, +3.3 |

- **Lantern Swing + Flashbulb and Marsh Wisp.** UNSTATED, MEASURED −3.2 (se 1.4) on the elite at 120 a cell, and +0.1
  on the boss.
- **Dark Water + Spare Match.** UNSTATED, MEASURED −2.6 (se 2.6) and −4.6 (se 1.7). Dark Water wants the lamp empty,
  so it pulls against First Light and Mist Veil.
- **Price.** Each pays back only when its condition holds. The rest of the time it is a plain attack.

### 3.7 Statuses

| Card | Rarity, cost | Effect | Upgrade | Words | Alone |
|---|---|---|---|---|---|
| Moon Glass (`moonglass`) | uncommon, 1 | `applyStatus exposed 2, allEnemies; draw 1` | 3 Exposed | Apply 2 Exposed to all enemies. Draw 1 card. | +6.1, +3.0 |
| Barnacle Cut (`barnacle`) | common, 1 | `applyStatus bleeding 3, chosen; damage 4` | 4 Bleeding, 6 damage | Apply 3 Bleeding. Deal 4 damage. | +2.6, +3.1 |
| Gull Peck (`peck`) | common, 1 | `damage {base 4, per 3, of statusStacks bleeding chosen}, chosen` | 4 a stack | Deal 4 damage, plus 3 for each Bleeding on the target. | −0.5, −1.6 |
| Full Moon (`fullmoon`) | rare, 1 | `damage {base 4, per 6, of differentStatusesOn chosen}, chosen` | 8 a status | Deal 4 damage, plus 6 for each different status on the target. | +1.6, −1.1 |

- **Moon Glass + Echo Chamber.** UNSTATED, MEASURED −5.4 (se 2.4) and −3.2 (se 1.5). Exposed multiplies every hit
  after Grit is added. Moon Glass is a trap in the mid deck because that deck already holds Prism: a second Exposed
  adds no second multiplier. At 1 Exposed with Spark Shower it measured +0.3 and −1.4 at 120 a cell, so it is not a
  pair at that size.
- **Barnacle Cut + Gull Peck.** STATED (Bleeding), MEASURED −5.6 (se 2.3) and −4.9 (se 1.6).
- **Gull Peck + Salt Spray.** STATED (Bleeding), MEASURED −4.0 (se 2.1) and −3.3 (se 1.4).
- **Barnacle Cut + Ebb Tide.** UNSTATED, ARGUED: the Bleeding is applied twice.
- **Full Moon + Fog Horn and Moon Glass.** STATED in kind ("each different status"), MEASURED 0, so no pair. It is the
  only card here that reads Fog Horn's Shaken. Fog Horn is the least-taken card today (3%).
- **The status deck** (section 6) is the weakest kind built: 54 HP lost on the Act 3 boss, against the core's 45. It
  was built with Signal Flare, which never fired, before Barnacle Cut existed.

## 4. The relics (7)

| Relic | Rarity | Passive | Words | Alone |
|---|---|---|---|---|
| Candle Stub (`stub`) | common | static `energyCarry cap 1` | Unused energy carries over to your next turn, up to 1. | −7.5, −4.0 |
| Glass Chimney (`chimney`) | uncommon | `turnStart` when `compare statusStacks grit player ≥ 4`: `gainEnergy 1` | At the start of your turn, if you have 4 or more Grit, gain 1 energy. | −2.7, −0.9 |
| Second Wind (`second`) | common | `turnStart` when `turnIs 2`: `gainEnergy 1; draw 2` | At the start of your turn, if it is turn 2, gain 1 energy and draw 2 cards. | −7.6, −5.8 |
| Gull Feather (`feather`) | uncommon | `enemyDefeated`: `gainEnergy 1; draw 1` | Whenever an enemy is defeated on your turn, gain 1 energy and draw 1 card. | −3.3, −4.0 (two-enemy fights) |
| Ash Urn (`urn`) | boss | `turnStart` when `compare exhausted ≥ 6`: `gainGrit 1` | At the start of your turn, if 6 or more cards are Exhausted this encounter, gain 1 Grit. | −0.1, 0.0 |
| Lantern Hook (`hook`) | rare | static `endOfTurnKeep leftmost, hand` | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. | −2.3, −2.1 |
| Moonstone (`moonstone`) | uncommon | static `enemyStatusesStay` | Exposed and Shaken on enemies do not drop. | −2.4, −0.1 |

- **Candle Stub + Moth Swarm.** UNSTATED, MEASURED −2.0 (se 1.2) on the elite and −2.3 (se 0.8) on the boss, at 120 a
  cell. Nothing on Candle Stub says "wick". A turn that ends on exactly 1 now also carries that 1. The next turn starts
  on 4 and can land on 1 again.
- **Glass Chimney + Kindle and Spark Shower.** STATED (Grit), MEASURED −3.6 (se 2.2) and −2.8 (se 1.6).
- **Ash Urn + Bonfire and Spark Shower:** no pair (−1.7, −2.1). The mid deck seldom reaches 6 exhausted. Ash Urn +
  the burn deck is ARGUED.
- **No pair for the rest.** Second Wind + Moon Jar −0.3 and −1.3. Gull Feather + Searchlight and Arc Lamp in two-enemy
  fights +0.8 and +0.7. Lantern Hook + Fresnel Lens −0.1. Moonstone + Spark Shower −0.5 and −1.5.
- **Moonstone is a risk.** With Fog Horn it keeps Shaken on an enemy for the whole fight, a step toward waiting in
  safety.
- **Price.**
  - Candle Stub, Second Wind and Gull Feather keep no place and act every fight. They sit at common and uncommon only
    because each needs a condition: ending on exactly 1, turn 2, or a kill.
  - Glass Chimney and Ash Urn are North Star behind a gate, and the gate is their price.

## 5. Every pair, one line each

Confirmed at 120 a cell (mid deck, elite then boss):

1. Relight + Bell Buoy: UNSTATED, MEASURED −7.7 (se 1.6), −2.8 (se 0.8).
2. Kindle + Moth Swarm: UNSTATED, MEASURED −6.0 (se 1.3), −3.0 (se 0.9). In the core deck on the Act 3 boss: 0.0
   (se 2.1).
3. Bonfire + Live Ember: UNSTATED, MEASURED −5.4 (se 1.3), −1.3 (se 0.8).
4. Oil Flask + Moon Jar: UNSTATED, MEASURED −4.3 (se 1.3), −2.1 (se 0.8).
5. Lantern Swing + Flashbulb and Marsh Wisp: UNSTATED, MEASURED −3.2 (se 1.4), +0.1 (se 0.9).
6. Candle Stub + Moth Swarm: UNSTATED, MEASURED −2.0 (se 1.2), −2.3 (se 0.8).

Screened at 40 a cell:

7. Signal Rocket + Live Ember: UNSTATED, MEASURED −7.0 (se 2.2), +0.3 (se 1.5).
8. Barnacle Cut + Gull Peck: STATED, MEASURED −5.6 (se 2.3), −4.9 (se 1.6).
9. Moon Glass + Echo Chamber: UNSTATED, MEASURED −5.4 (se 2.4), −3.2 (se 1.5).
10. Kindle + Fireflies: UNSTATED, MEASURED −4.7 (se 2.0), −4.0 (se 1.6).
11. Moth Rain + Oil Flask: UNSTATED, MEASURED −4.3 (se 2.4), −2.4 (se 1.5).
12. Sea Glass + Spark Shower: STATED, MEASURED −4.2 (se 2.2), −2.7 (se 1.6).
13. Gull Peck + Salt Spray: STATED, MEASURED −4.0 (se 2.1), −3.3 (se 1.4).
14. Ebb Tide + Daybreak: UNSTATED, MEASURED −4.0 (se 2.6), 0.0 (se 1.5).
15. Kindle + Hatch: UNSTATED, MEASURED −3.8 (se 2.0), −3.5 (se 1.5).
16. Ash Flurry + Bonfire: STATED, MEASURED −3.8 (se 2.1), −2.7 (se 1.4).
17. Glass Chimney + Kindle and Spark Shower: STATED, MEASURED −3.6 (se 2.2), −2.8 (se 1.6).
18. Ebb Tide + Salt Spray: UNSTATED, MEASURED +2.0 (se 2.3), −3.3 (se 1.4).
19. Relight + Marsh Wisp+: UNSTATED, MEASURED −2.0 (se 2.7), −3.8 (se 1.6).
20. Spare Match + Dark Water: UNSTATED, MEASURED −2.6 (se 2.6), −4.6 (se 1.7).
21. Low Tide + Moon Jar: UNSTATED, MEASURED −0.1 (se 2.2), −4.1 (se 1.4).
22. Matchbox + Spark Shower: UNSTATED, MEASURED −2.8 (se 2.4), −2.7 (se 1.5).
23. Lamp Wick + Spark Shower: STATED, MEASURED −2.7 (se 2.2), −2.0 (se 1.6).
24. Undertow + Spark Shower: UNSTATED, MEASURED −2.2 (se 2.4), −2.2 (se 1.6).
25. Tallow + Spark Shower: UNSTATED, MEASURED −1.5 (se 2.1), −2.5 (se 1.5).
26. Kindle + Gull Flock: UNSTATED, MEASURED −1.9 (se 2.1) on the Act 3 boss at 120 a cell. This is not significant;
    the 40-a-cell −9.4 was noise.
27. Smoke Signal + Live Ember: UNSTATED, MEASURED −5.7 (se 2.4), −1.0 (se 1.5).

Argued, not measured:

28. Ebb Tide + Searchlight: UNSTATED. The owner's shape: a 2-energy card fired twice for 0.
29. Bonfire + Soot: UNSTATED. Hard's junk burned for the fight, feeding the exhausted count.
30. Kindle + Spark Shower and Echo Chamber: UNSTATED. Each hit gains the Grit.
31. Gull Flock and Lantern Fish + 0-cost chains: UNSTATED.
32. Moon Jar + Moonrise, Oil Jar or North Star: UNSTATED.
33. Ash Flurry + Kindle: UNSTATED. Hits times Grit.
34. Barnacle Cut + Ebb Tide: UNSTATED. Bleeding applied twice.
35. Ash Urn + the burn deck: UNSTATED.

Measured with no pair, so not proposed as pairs:

- Relight + Fan the Wick, Kindle or Signal Rocket.
- Undertow + Bell Buoy. Singe + Mist Veil.
- Oil Flask + Fresnel Lens. Moonrise + Fresnel Lens. Lantern Fish + Bell Buoy.
- Full Moon + Fog Horn and Moon Glass. Moon Glass (1 Exposed) + Spark Shower at 120.
- Spare Match + Moth Swarm.
- Gull Feather + Searchlight and Arc Lamp. Moonstone + Spark Shower. Lantern Hook + Fresnel Lens.
- Second Wind + Moon Jar. Ash Urn + Bonfire and Spark Shower. Lamp Black + Live Ember.

## 6. Deck kinds: what the pairs make possible

Each deck below is 26 cards: the starter less a Cocoon, with Soot, plus 16. Each holds the core deck's six relics
(Twin Flint, Paper Kite, Star Chart, Hot Coals, North Star, Dry Wick). Each was played 40 times a case by c3 on Hard
from 64 HP (`pairs/builds/d1-kinds.json`, `pairs/out/d1-kinds.txt`).

| Deck | What it adds | Act 3 boss HP lost (deaths) | turns | most Grit | Act 2 boss | Act 3 elite |
|---|---|---|---|---|---|---|
| core (today's medoid winner) | Salt Spray+ x2, Marsh Wisp+, Echo Chamber, Daybreak+, Daybreak, Fan the Wick x2, Flashbulb, Fresnel Lens x2, Sun Fleck+, Bell Buoy, Arc Lamp x2, Live Ember | 45.1 (2) | 4.40 | 0.9 | 10.2 | 8.7 |
| re-use | Relight x2, Ebb Tide x2, Bell Buoy x2, Fan the Wick x2, Marsh Wisp+, Daybreak+, Fresnel Lens x2, Salt Spray+ x2, Heron Strike x2 (a plain 2-cost 24, left out as weak) | **34.2** (0) | 4.42 | 0.6 | 4.5 | 3.4 |
| carry | Oil Flask x3, Moon Jar x2, Moonrise, Fresnel Lens+ x2, Salt Spray+ x2, Undertow x2, Fan the Wick, Bell Buoy, Prism, Skim | **32.4** (0) | 3.88 | 2.5 | 8.4 | 10.1 |
| burn | Pyre (left out), Bonfire x2, Ash Flurry+ (2 a hit) x2, Daybreak+, Daybreak, Live Ember x2, Fan the Wick x2, Marsh Wisp, Bell Buoy, Sun Fleck+, Flashbulb, Salt Spray+ | 45.6 (0) | 3.63 | 0.9 | 13.9 | 13.7 |
| Grit | Kindle+, Matchbox x2, Undertow x2, Spark Shower+ x2, Moth Swarm+ x2, Sea Glass x2, Moon Glass (1 Exposed), Prism, Fan the Wick, Bell Buoy, Echo Chamber | 49.7 (3) | **3.42** | 9.8 | 19.9 | 20.4 |
| status | Moon Glass (1 Exposed) x2, Full Moon+ x2, Gull Peck x2, Salt Spray+ x2, Prism x2, Fog Horn, Signal Flare (left out), Fresnel Lens, Bell Buoy, Fan the Wick, Spark Shower | 54.0 (6) | 4.85 | 0.4 | 17.5 | 13.5 |

- **New kinds that compete.** Two kinds that do not exist today beat the best deck that does on the Act 3 boss, and the
  burn deck ties it. The re-use deck is the strongest measured, even though it holds two weak Heron Strikes.
- **The Grit deck kills fastest.** It kills the Act 3 boss in 3.42 turns with 9.8 Grit, and loses more health on the
  way. It was built with no Block card beyond the three Cocoons. With a player who values Grit at 5 HP it loses 49.1
  HP and no run (`pairs/out/d2-kinds-gritaware.txt`). A player would add one or two Block cards; Tallow is the one
  built for this deck.
- **None is a wall.** The longest boss fight here is 4.85 turns. The Block wall's is 6.6.
- **None needs the core's six cards as a set** (Daybreak, Fan the Wick, Marsh Wisp, Bell Buoy, Salt Spray, Arc Lamp).
  The carry deck holds two of them, and so does the Grit deck.
- **What was not measured.** These decks were built by hand before the later cards (Tallow, Barnacle Cut, Smoke
  Signal, Moon Glass at 2) existed. They were not drafted, and they were not played through whole runs.

## 7. What the proposals do to today's decks

- **Energy flavour** (Fresnel Lens, Live Ember, Sun Fleck; 45% of winning Hard decks). Oil Flask, Moonrise and Singe
  feed First Light and Fresnel Lens on a later turn, not the same one. Kindle competes with them for the same energy.
  Oil Flask + Fresnel Lens measured no pair, so this flavour gains cards, not a combo.
- **Trail flavour** (Fan the Wick stacks, Arc Lamp, Sea Foam, Cinder Coat; 24%). Lantern Swing refunds the energy a
  long turn spends. Gull Flock and Lantern Fish are the trail's payoffs; Gull Flock needs Grit to pay. Bonfire and
  Smoke Signal feed Cinder Coat and Hot Coals without the played count.
- **Spread flavour** (Searchlight, Mist Veil, Skim; 31%). Ebb Tide fires Searchlight twice. Fireflies and Moon Glass
  add hits to all enemies. Gull Feather pays for a kill in a two-enemy fight.
- **The Block wall** (the corrected picks; boss fights 6.6 turns). Relight makes Bell Buoy, the wall's engine, twice
  as available. Oil Flask feeds Mist Veil. Tallow and Low Tide are Block cards that pay energy back. Those are the ways
  these proposals could feed the wall. No proposal adds Block that grows with a count. Section 6's decks all end boss
  fights in under 5 turns.

## 8. Limits

1. **The search values a Grit at 2 HP in any deck** (`packages/sim/src/eval.ts`, `EVAL_WEIGHTS.playerStatus.grit`).
   In a deck of many-hit cards a Grit is worth more, so the Grit pairs read low. A probe at 5 HP
   (`--eval playerStatus.grit=5`) showed:
   - The mid deck banks 7.7 Grit instead of 2.1, but loses 6 HP more on the elite.
   - Spark Shower alone goes from +5.4 HP to −2.0.
   - Banking pays only in a deck built for it. That is the fork the wick should be, and the shipped player does not
     see it.
2. **The search scores nothing for the exhausted pile.** Pyre ("Exhaust up to 5 cards from your hand") was played
   0.03 to 0.35 times a fight, so it fails the fire gate and is left out. Smoke Signal is Pyre with energy on it, which
   the search does see.
3. **The bot almost never plays a Habit.** Lighthouse (a Habit at 2 that gives Grit every turn) was played 0.05 times
   a fight. Signal Flare (a Habit at 1 that deals 3 damage on each status applied) was played 0.03 to 0.45 times. Both
   fail the fire gate and are left out. The client also has no fight row for Habits (the map, section 4).
4. **Starfall at 3 and at 2 energy was played 0.1 to 0.6 times a fight.** It is left out.
5. **Fixed decks, not runs.** Each pair was played in one base deck and two fights.
   - A pair's worth in a drafted deck depends on what else the deck holds. Kindle with Moth Swarm shows this: −6.0 in
     the mid deck, 0.0 in the core deck.
   - Whole runs with the new pool were not played. The drafter cannot see unstated synergies (the map, item 5), so its
     take rates would say nothing about these cards.
6. **Seeds are not paired across arms,** because a deck of another size shuffles differently. Several 40-a-cell
   readings did not survive 120: Kindle + Moth Swarm and Kindle + Gull Flock on the Act 3 boss, and Moon Glass +
   Spark Shower. Treat a 40-a-cell line as a screen.

## 9. What needs a change outside the content

- **Relight and Ebb Tide need two card words in the wick module.** This is a `cardOp` in
  `games/mothlight/mechanics/wick.ts` with `relight` and `ebb`, plus a test and the words. The prototype's version
  (`wickPairs` in `pairs/pairs-game.ts`) is about 20 lines: each word moves one card with core's `toHandOrDiscard`. No
  package change. The part that was played:

  ```ts
  cardOp: {
    apply(es, _s, ev) {
      const piles = es.enc.piles;
      const uid = ev === "relight" ? piles.exhausted.at(-1) : ev === "ebb" ? piles.discard.at(-1) : undefined;
      if (uid !== undefined) toHandOrDiscard(es, uid); // a full hand sends it to the discard pile
    },
    text: (ev) => ev === "relight" ? "put the card you last Exhausted into your hand" : "put the top card of your discard pile into your hand",
  },
  ```

  Relight reads the pile while it is itself resolving, so it never returns itself. Both cards must keep Exhaust, and
  Relight must keep a cost of 1: without these, two copies loop (`pairs/loops.ts`).
- **Hatch uses `addCard` on a card.** It works (the map verified it), but `OPS_ALLOWED_IN.card` in
  `packages/core/src/ops.ts` does not list it. Only the first game's tests read that list, so Mothlight's tests pass.
- **"If you have 0 or less energy"** is how the renderer words `compare energy atMost 0` (Spare Match, Tallow, Dark
  Water). "If you have no energy" is the form a person would say. That is a text change in `packages/core/src/text/`,
  or a module `cardText` for these three cards. The tables above give the wanted words.
- **Client words.** Matchbox, Moon Jar and Lantern Fish need a "Pocket" tooltip in `client/index.tsx`
  `words.keywords`. The Exhaust cards would use an "Exhaust" tooltip. Neither exists today.
- **Everything else is content alone.** Every other card and every relic uses ops, counts, triggers and statics that
  are live in Mothlight today. New cards need no picture: the client draws each face from its id.

## 10. Tried and left out

| Card | Why |
|---|---|
| Pour the Oil (spend all but 1 energy, 6 then 10 damage each) | weak at both prices (+3.3, +3.7 HP); no pair with energy cards (+2.6, +0.5) |
| Heron Strike (a plain 2-cost 17, then 24) | weak at both (+10.2, +5.2); no pair with Ebb Tide (−3.2 n.s., +0.1) |
| Slow Fuse (next turn, 4 then 6 to all, 3 times) | weak (+3.9, +3.8); no pair with Kindle |
| Last Light (3, plus 3 a Grit) | weak (+6.8); no pair with Lighthouse |
| Night Heron (7; +2 energy on a kill) | weak (+1.0, +2.0 in two-enemy fights); no pair with Fireflies |
| Kelp Line (draw 2, top 1) | played 0.5 a fight; weak (+6.5) |
| Tide Mark (8; next turn draw 2) | weak (+5.5, +2.1); no pair with Moon Jar |
| Lamp Black (6 Block; exhaust up to 1 from the hand) | even alone (−1.5, −0.3) and makes fights longer (8.5 turns on the elite against 7.1); no pair with Live Ember (−1.0, +0.1) |
| Pyre, Lighthouse, Signal Flare, Starfall | fail the fire gate (section 8) |
