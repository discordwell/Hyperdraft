# Mothlight card pool: the turns designer (2026-12-13)

This seat designs from the single turn. The wick asks the player to end each turn on exactly 1 energy. These cards
change what a turn's energy, hand and order are worth. No game file is changed.

Each card here was played by the workspace's own players in fixed fights, with real decks, before it was written down.
The scripts and raw outputs are in the scratch folder
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/turns/`
(called `turns/` below). The final proposal as data, ready to paste into `content/cards.ts`, is
`moth-pool-design-turns.final.json` beside this file (made by `turns/tools/final.ts`). Progress notes: `moth-pool-design-turns.notes.md` beside this file.

**The proposal:** 31 cards (29 action cards and 2 Habits), 7 new relics, changes to 4 of the 23 cards and to 1 relic.
18 synergies were measured as 2x2 pairs. 12 of them are unstated.

## 1. What the measuring found before any card was proposed

- **New cards must clear a high bar.** The test deck was a mid-run deck (`act2`, below) against the Act 2 boss on Hard.
  Adding two copies of most existing 1-cost attacks made it lose more health:
  - losers: Searchlight -10.8, Spark Shower -8.9, Prism -7.7, Skim -7.5, First Light -7.0
  - winners: Fresnel Lens +11.1, Bell Buoy +10.4, Fog Horn +6.9, Sea Foam and Cinder Coat +6.7, Echo Chamber +6.5,
    Mist Veil +6.2
  - A card that costs energy has to beat Fresnel Lens at 4 energy. Most cards below therefore cost 0, pay energy back,
    or move energy from one turn to the next. (`turns/runs/screen3.txt`)
- **Pairs pay off only in long fights.** At the Act 2 elite (3.4 turns) almost no pair measures. At the bosses (5 or
  more turns) the pairs do. That matches where runs end: 123 of 126 Hard deaths are at a boss (map section 3).
- **The rollout player agrees.** With c3 (`--bot c3`), the same pair (Strike the Match + Spark Shower) measured -6.2
  against the expert's -6.9. Gutter (+4.7) and Fog Bank (+10.7) also match the expert. The verdicts are not one bot's
  quirk. (`turns/runs/c3check.txt`)
- **The search does not see a Habit's later turns.** Keep the Light was played in 3% of the fights it was dealt, and
  Still Water in 47%. A Habit cannot be measured by these players until the leaf values it (section 8).

## 2. How each card was tested

- **The lab** (`turns/tools/lab.ts`) gives the players a copy of the game with the proposals added. No game file
  changes. It plays a fixed deck into a fixed fight with `fightBuilds` from `packages/sim`, starting at 64 HP on Hard.
  It plays the fight only, and stops elite and boss fights at the kill.
  - Every build plays the same seeds, so each comparison is paired by sample.
  - The player is the expert (`--skill expert`). c3 cross-checked the main results.
- **Decks** (`turns/tools/decks.ts`):
  - `act2`: the starter, Soot, Fan the Wick, Marsh Wisp, Salt Spray, Fresnel Lens, Skim and Prism, with Twin Flint,
    Paper Kite and North Star.
  - `core`: the expert's winning medoid deck 1000668, with its six relics.
  - `wall`: the corrected-picks Block wall, medoid 1000234.
- **Fights:**
  - `act2` goes into the Act 2 boss (Mother of Bells, 316 HP) and the Act 2 elite.
  - `core` goes into the Act 3 boss (The Last Eclipse, 567 HP) and the Act 3 elite.
- **Alone:** a card is added twice. Its worth is the health saved against the deck without it, paired by sample.
  Positive is better. The first three single-card screens used 40 samples (se about 1 to 2). The later screens and
  every pair used 100 (se about 0.6 to 1.1).
- **Pair:** the interaction is (A+B - B) - (A - base), measured on health lost, paired by sample. Negative means the two
  cards together do better than each adds alone. With 100 samples the se is about 1.3 to 1.7, so only effects of about
  3 or more can be read.
- **Every count is checked in a fight** by `turns/tools/texts.ts`:
  - Block soaks Singe's self-damage.
  - A temporary Flashbulb counts toward cards played and cards exhausted.
  - Moth Swarm hits once for each energy left after it is paid for.
  - Habit statics work.
- **The loop finder** (`turns/tools/loops.ts`, the workspace's `findLoops` on this game) finds no loops in 20,000
  trials. It caught three loops in the drafts, all fixed:
  - Tide Mark as a non-exhaust 0-cost card
  - a 0-cost Skim
  - Bell Rope with Last Drop or Singe (Bell Rope was then cut)

## 3. The cards

Notation follows `content/cards.ts`. The existing helpers are `hit`, `sweep`, `block`, `draw`, `oil` (gainEnergy) and
`status`. The new helpers are:

- `grit(n)`: `gainGrit`
- `later(...)`: `delay`
- `top(n)`: `topdeck`
- `burn(n)`: `exhaustFromHand`
- `add(c)`: `addCard`, temporary
- `self(n)`: `damage` aimed at `player`
- `if(cond, then, else)`
- the counts `energy`, `played` (playedThisTurn), `exhausted`, `gritYou` (statusStacks grit on the player) and
  `on(x)` (statusStacks x on the chosen enemy)

X means Exhaust. Every word below is the renderer's own output from `core/src/text/render.ts`, unless marked.

"Alone" gives health saved in two places: `act2` against the Act 2 boss, then `core` against the Act 3 boss. A dash means
that version was not measured there. "Strong with" names partners. Their measured numbers are in section 7.

### 3.1 The last energy: pieces that act on the wick and on Grit

Grit today comes only from the wick and two relics that are never held. No card makes or reads it, and only two cards
hit more than once (map section 2.8). These nine cards give the wick makers, enablers and payoffs, in the way Slay the
Spire's strength has them.

| Card | Rarity, cost | Effect | Upgrade | Words | Alone | Strong with |
|---|---|---|---|---|---|---|
| Last Drop | common, 0 | `if(energy <= 1, [oil(1)])` | oil(2) | If you have 1 or less energy, gain 1 energy. | +0.8 / +2.5 | Spark Shower, Tern, Wax Seal (via the wick) |
| Gutter | uncommon, 0 | `hit({18, -6 per energy})` | 24 | Deal 18 damage, minus 6 for each energy you have. | +4.0 (c3 +4.7) / 0.0 | works against the wick: end on 0 for 18, or on 1 for 12 and Grit; Bank the Coals |
| Strike the Match | common, 0 | `grit(2)`, X | grit(3) | Gain 2 Grit. Exhaust. | +4.8 / - | Spark Shower, Tern, Plumb Line, Bellows |
| Bellows | rare, 1 (up 0) | `grit({0, 1 per gritYou})`, X | cost 0 | Double your Grit. Exhaust. | -6.6 / -4.0 | Strike the Match, Pyre |
| Plumb Line | uncommon, 1 | `hit({6, 4 per gritYou})` | 6 per | Deal 6 damage, plus 4 for each Grit you have. | -6.3 / - | Strike the Match |
| Gull Peck | common, 0 | `hit(3, 2)`, X | 4 twice | Deal 3 damage twice. Exhaust. | -1.9 / +4.1 (2 twice) | Backdraft, any Grit |
| Tern | common, 1 | `hit(7, 2)` | 9 twice | Deal 7 damage twice. | -4.5 / - | Strike the Match, Last Drop |
| Moth Swarm | rare, 0 | `hit(4, times {0, 1 per energy})` | 5 | Deal 4 damage once for each energy you have. | +9.3 / - | Bank the Coals, Marsh Wisp, Lamp Oil, Grit |
| Pyre | rare, 1 | `burn(2)`, `grit({0, 1 per exhausted})`, X | burn(3) | Exhaust up to 2 cards from your hand. Gain Grit equal to the number of cards Exhausted this encounter. Exhaust. | -1.3 / +2.8 | Spark Shower, Kindling, Bellows |

Why the costs are what they are:

- Strike the Match costs 0. At cost 1 it measured -5.5 alone. At cost 0 it measured +4.8 (+10.3, se 1.0, better), because
  then it does not compete with Fresnel Lens for energy.
- Moth Swarm went from cost 1 (-6.5) to cost 0 (+9.3). It is best as a turn's first card, and the wick wants energy
  left at the end, so the two pull against each other inside one turn.
- What holding them costs:
  - Last Drop and Gutter are free, but each pays only as the last card of a turn.
  - Strike the Match, Bellows and Pyre give Grit that lasts the fight, once per fight (Exhaust).
  - Pyre also eats up to 2 cards from the hand.
- Bellows and Plumb Line are weak alone and strong with a Grit maker. Their text names Grit, so those pairs are stated.

### 3.2 Order: cards better first, later, or second

The starters already teach order: First Light wants energy (early) and Afterglow wants cards played (late). These cards
put more weight on the first two slots and on the end of the turn.

| Card | Rarity, cost | Effect | Upgrade | Words | Alone | Strong with |
|---|---|---|---|---|---|---|
| Lamp Oil | common, 0 | `if(played <= 1, [oil(2)])` | + draw(1) | If you played 1 or fewer cards this turn, gain 2 energy. | +3.9 / - | Dawn Chorus, Moth Swarm, First Light |
| Still Flame | uncommon, 0 | `if(played <= 1, [hit(12)])` | 16 | If you played 1 or fewer cards this turn, deal 12 damage. | +1.0 / - | competes for the first slots with Lamp Oil, Dawn Chorus, Moth Swarm |
| Dawn Chorus | uncommon, 0 | `draw({0, 1 per energy})`, X | `draw({1, 1 per energy})` | Draw cards equal to your energy. Exhaust. | +3.5 / - | Lamp Oil, Marsh Wisp, Bell Buoy, Slow Match |
| Backdraft | uncommon, 2 | `hit(16)`, `if(played >= 3, [oil(2)])` | 20 | Deal 16 damage. If you played 3 or more cards this turn, gain 2 energy. | -1.9 / - | Gull Peck, Shatter, every 0-cost card |
| Kingfisher | uncommon, 1 | `if(on(exposed) >= 1, [hit(16)], [status(exposed, 2)])` | 20 | If the target has 1 or more Exposed, deal 16 damage. Otherwise, apply 2 Exposed. | -2.7 / +5.0 (14) | itself (the second copy hits), Prism |
| Lighthouse | rare, 3 | `hit(15, 3)` | 18 three times | Deal 15 damage 3 times. | -3.9 / -8.8 (12 x3) | Tide Clock, Bank the Coals, Grit |

- Backdraft costs nothing when played late, and the refund can also land the turn on exactly 1 energy.
- Kingfisher is the only card here that wants a second copy in the same hand.
- Lighthouse is weak in a deck with 4 energy a turn. It is the payoff of the Tide Clock deck (section 4).
- Still Flame measured -2.9 at cost 2 (core) and -5.7 at cost 1 (act2). At cost 0 it measured +1.0. It is kept for the
  choice it forces about who goes first, not for its own power.

### 3.3 The hand: holding cards and energy for later, and emptying the hand

Today nothing carries from one turn to the next except the exhausted count (map section 3). These cards carry energy,
cards or Block into the next turn, or burn the hand.

| Card | Rarity, cost | Effect | Upgrade | Words | Alone | Strong with |
|---|---|---|---|---|---|---|
| Glass Float | uncommon, 0 | Pocket. `hit({3, 3 per energy})` | 4 per | Pocket. Deal 3 damage, plus 3 for each energy you have. | +5.0 / - | Bank the Coals, Sea Fret, Nightjar, Tide Clock |
| Driftwood | common, 1 | Pocket. `block(8)` | 11 | Pocket. Gain 8 Block. | +3.0 (q3 +4.0) / +1.6 | holding it for the boss's High water turn |
| Tide Mark | common, 0 | `draw(2)`, `top(1)`, X | draw(3) | Draw 2 cards. Put a card from your hand on top of your draw pile. Exhaust. | - / +4.5 | Fog Bank, Lighthouse, Live Ember |
| Flotsam | common, 0 | `top(1)`, `oil(1)` | oil(2) | Put a card from your hand on top of your draw pile. Gain 1 energy. | -0.3 / - | Glass Float, the wick |
| Bank the Coals | uncommon, 1 (up 0) | `later(oil(2))` | cost 0 | Next turn, gain 2 energy. | -3.7 / +0.8 | Moth Swarm, Glass Float, Gutter |
| Night Watch | common, 1 | `block(6)`, `later(draw(2))` | 9 | Gain 6 Block. Next turn, draw 2 cards. | +3.4 / +2.7 | - |
| Nightjar | common, 1 | `hit(9)`, `later(oil(1))` | 12 | Deal 9 damage. Next turn, gain 1 energy. | +1.8 / - | Sea Fret, Bank the Coals |
| Sea Fret | common, 1 | `block(6)`, `later(oil(1))` | 9 | Gain 6 Block. Next turn, gain 1 energy. | +8.4 / - | Nightjar, Bank the Coals |
| Kindling | common, 0 | `burn(2)`, `draw(2)`, X | draw(3) | Exhaust up to 2 cards from your hand. Draw 2 cards. Exhaust. | +0.6 / +7.6 | Live Ember, Pyre, Soot |

- Kindling burns Hard's Soot and the starter Cocoons. Every exhausted card adds to Live Ember, Cinder Coat, Daybreak and
  Hot Coals.
- Bank the Coals, Nightjar and Sea Fret turn this turn's energy into next turn's.
- Pocket cards and Tide Mark choose which card gets the big turn.
- Glass Float is free to keep, and pays most on the turn with the most energy. Its 1-cost version measured -3.3 to -5.5.
- What holding them costs: Pocket holds a hand slot. Bank, Nightjar and Sea Fret give up this turn's energy. Flotsam puts
  a card back. Each of those prices is visible.

### 3.4 Block and statuses turned into something else

| Card | Rarity, cost | Effect | Upgrade | Words | Alone | Strong with |
|---|---|---|---|---|---|---|
| Singe | common, 0 (type skill, so the self-hit is not an attack) | `self(4)`, `oil(2)` | self(3) | Deal 4 damage to yourself. Gain 2 energy. | 0.0 / +1.5 | any Block played before it (Block soaks the cost); Moth Swarm, Fresnel Lens, First Light |
| Undertow | uncommon, 1 | `hit({4, 3 per on(bleeding)})` | 5 per | Deal 4 damage, plus 3 for each Bleeding on the target. | -2.2 / +2.1 | Salt Spray, Fish Hook |
| Fish Hook | common, 1 | `hit(5)`, `status(bleeding, 3)` | 7, 4 | Deal 5 damage. Apply 3 Bleeding. | -6.2 / - | Undertow, Sounding Line |
| Shatter | uncommon, 1 | `add(Flashbulb)`, `add(Flashbulb)` | upgraded Flashbulbs | needs words (section 8): "Add 2 temporary Flashbulbs to your hand." | -7.1 / -2.0 | Live Ember, Backdraft, Afterglow, Arc Lamp, Daybreak |
| Fog Bank | uncommon, 2 (up 1) | `changeIntent(chosen, hesitate)`, X | cost 1 | Change an enemy's intent to Hesitate. Exhaust. | +9.9 (c3 +10.7) / +16.8 | reading the boss's High water |

- Singe turns Block into energy: the Block absorbs the self-damage. In the check fight it took Block from 6 to 2 and
  left health unchanged.
- Singe does not feed the Block wall. Singe + Mist Veil measured +0.7 (se 1.9).
- Fog Bank is the strongest single card proposed. It is once a fight (Exhaust), so it gives no way to wait in safety.
  The tuner should start from it and dial down (owner: tune down from strong).
- Shatter is this game's shiv. Its Flashbulbs count as cards played and as cards exhausted. Nothing on Shatter says so.

### 3.5 Habits: proposed, but not measurable by today's players

| Card | Rarity, cost | Passives | Words | Note |
|---|---|---|---|---|
| Keep the Light | uncommon Habit, 1 (up 0) | turnStart, when `gritYou >= 2`: `oil(1)` | At the start of your turn, if you have 2 or more Grit, gain 1 energy. | Played in 3% of the fights it was dealt. The search does not value a Habit's later turns. Argued: it turns Grit, a status, into energy. Once lit, every turn can spend 3 and still keep 1 for the wick. Strong with Strike the Match, Blue Flame and Coral Crown. |
| Still Water | rare Habit, 1 (up 0) | static `endOfTurnKeep all → hand` | Your hand is not discarded at the end of your turn. | Played in 47%. Measured -1.7 alone, and pairs with Bank -1.3 and with Glass Float -1.2 (se 1.2). Not proved. Argued: the holding deck's engine. Kept only if the leaf is fixed and it then measures. |

## 4. Relics: 7 new, 1 changed

7 of today's 12 relics fire only on turn 1 (map section 3). None of these does. "Holding cost" is what the relic asks of
the deck or the turn, since a relic takes no card slot.

| Relic | Rarity | Passives | Words | Measured | Holding cost |
|---|---|---|---|---|---|
| Wax Seal | uncommon | static `energyCarry cap 1` | Unused energy carries over to your next turn, up to 1. | +2.8 (se 0.8) act2; +1.7 core; with Last Drop the pair is +7.5 | the wick's own price: 1 energy left unspent. It makes the wick a tempo choice as well as Grit. |
| Slow Match | lantern (rare) | turnStart when `turnIs 2`: `oil(2)`, `draw(2)` | At the start of your turn, if it is turn 2, gain 2 energy and draw 2 cards. | In place of Twin Flint: Act 2 boss +5.5, Act 3 boss (core) +8.1, Act 1 boss +0.7; normal fights -1.3 and -2.4 (turn-1 wins fall: 1.02 to 1.50 turns) | turn 1 is plain. It is a lantern because Twin Flint is taken in 200 of 200 runs: this gives the first choice a rival that trades normal-fight speed for boss strength. |
| Tide Clock | boss | static `energyPerTurn +2`, `drawPerTurn -1` | Gain 2 more energy each turn. Draw 1 fewer card each turn. | In place of North Star: +5.8 (se 1.1) and +5.3 (se 1.7); with heavy cards, interaction -4.0 (se 1.6). With -2 draw, 67 of 100 died. | one card a turn. It is the first boss relic measured to rival North Star, which every winning run holds. |
| Glass Case | common | static `endOfTurnKeep leftmost → hand` | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. | +4.0 act2; +2.4 core | none to choose: it keeps the oldest card |
| Sounding Line | rare | `statusApplied to enemy`: `grit(1)` | Whenever you apply a status to an enemy, gain 1 Grit. | +6.0 and +6.3 act2; +4.7 core; with Spark Shower -3.1 | pays only with status cards (Prism, Fog Horn, Salt Spray, Fish Hook, Kingfisher) |
| Ember Pot | uncommon | `turnEnd`: `sweep({0, 4 per energy})` | At the end of your turn, deal 4 damage to all enemies for each energy you have. | act2 -1.9; core +1.6; wall +3.7 and 1.3 fewer turns at the Act 3 boss | every energy kept is a card not played. Needs a wick.ts change (section 8). |
| Ship's Bell | common | turnStart when `gritYou >= 3`: `draw(1)` | At the start of your turn, if you have 3 or more Grit, draw 1 card. | at 4 Grit: -0.2 act2, -0.7 core, which is neutral | the threshold. At 4 the expert seldom gets there; 3 is proposed and unmeasured. |
| **Coral Crown (change)** | boss → rare | turnStart: `grit(1)` | At the start of your turn, gain 1 Grit. | as an extra relic +6.8 (se 1.0). In the boss slot instead of North Star: -18.0, and today's turn-1 4 Grit: -15.6 | moved out of the boss slot, where it can never beat North Star |

## 5. The 23 cards: which should change

- **Echo Chamber: change the words only.**
  - Its effect is strong in fights: +6.5 act2 and +7.0 in a later screen.
  - Reworked as "4 damage once for each card played", it measured -4.8. Today's Echo is better by 11.3 (se 1.5).
    Keep the effect.
  - The words are unreadable: "Deal 2 damage, plus 2 for each card you played this turn 3 times."
  - Proposed words, through wick.ts `cardText`: "Three times: deal 2 damage, plus 2 for each card you played this turn."
  - Its forced-in -12 in the map's arms comes from drafting, not from fights.
- **Spark Shower: 3 damage x3 becomes 4 damage x3 (upgrade 5 x3).**
  - It is the weakest card in the map (0 of 345 picks, forced in -20), because Grit is rare in drafted decks.
  - With a Grit maker it gains 6 to 9 health a boss fight: measured with Strike the Match, Last Drop, Pyre and
    Sounding Line.
  - At 4 x3 it is better by 2.3 (se 0.7) at the boss. With the 0-cost Strike the Match the pair is +8.2 against base.
- **Searchlight: becomes an opener.**
  - New version: cost 1, `status(exposed, 1, allEnemies)` then `sweep(6)` (upgrade 9). Words: "Apply 1 Exposed to all
    enemies. Deal 6 damage to all enemies."
  - Measured better than today's by 3.2 (se 1.7) at the boss, but still -7.6 against base.
  - Today it is a flat 2-cost hit to all enemies, and the boss is one enemy.
  - As an opener it makes each later hit that turn half again as large. Argued more than measured.
- **Cinder Coat: add Exhaust.** This is the owner's choice to make, with the number below.
  - It is the only Block card whose count grows the longer a fight lasts. That makes it the piece that makes waiting
    safe.
  - In the wall deck at the Act 3 boss, adding Exhaust costs the wall 8.6 health a fight (se 1.3): 13.0 rises to 21.6,
    over the same 7.5 turns.
  - With Exhaust it gives one large Block a fight, and the wall must win before it burns out.
  - The other way to remove the safety is a foe that adds a clock, which is another seat's work. Ember Pot (wall: 1.3
    fewer turns) and the cut Shell Burst (0.9 fewer) shorten the wall's fights without cutting it.
- **Coral Crown (relic): moved out of the boss slot.** Details in section 4.
- **Skim: named, not changed.**
  - It is weak in every measure: arms -19, strength -1.9, my act2 screen -7.5.
  - It is a 1-cost card that is neither a first card nor a last one.
  - A way to give it a place, unmeasured: "Deal 7 damage. If you have 1 or less energy, draw 2 cards." This makes it a
    finisher for the wick.
- **Daybreak and Arc Lamp: no change from this seat.**
  - In fights they measure -2.7 and -5.1 (act2). The map's never-take gains (+27 and +15) come from the drafter
    choosing them over better cards.
  - Their scaling hits all enemies, and the boss is one enemy.
- **No change:** First Light, Afterglow, Cocoon, Wing Dust, Flashbulb (it gains a role through Shatter), Mist Veil, Sea
  Foam, Marsh Wisp, Fan the Wick, Fog Horn (+6.9 in fights, so its 3% take rate is the drafter's error), Prism, Sun
  Fleck, Live Ember (Kindling and Shatter feed it), Salt Spray, Bell Buoy and Fresnel Lens.
- **Relics with no change:**
  - Twin Flint now has a rival in Slow Match. North Star now has one in Tide Clock.
  - Blue Flame now has partners (Keep the Light, Plumb Line, the multi-hit cards).
  - Storm Glass loses to North Star by 10.7 and stays a wall piece nobody takes.

## 6. What the cards do to today's decks, and the decks they make possible

Today's decks (map section 3):

- **Energy flavour** (core medoid 1000668), measured at the Act 3 boss:
  - Fog Bank +16.8, Slow Match in place of Twin Flint +8.1, Kindling +7.6, Kingfisher +5.0, Sounding Line +4.7,
    Tide Mark +4.5, Gull Peck +4.1.
  - It gains free energy readers (Moth Swarm, Glass Float, Dawn Chorus) and burn fuel for Live Ember (Kindling, Shatter).
- **Trail flavour** (5 Fan the Wick, 3 Arc Lamp), not measured: it gets more 0-cost cards to stretch its chain (Gull
  Peck, Tide Mark, Kindling, Lamp Oil, Still Flame, Flotsam, Strike the Match, Gutter), and Backdraft refunds its late
  turn.
- **Spread flavour** (Searchlight, Mist Veil, Skim): gets the opener Searchlight and Kingfisher. Night Watch and Sea
  Fret give it Block with tempo.
- **The Block wall** (corrected picks), measured at the Act 3 boss, where it loses 13.0 health over 7.5 turns:
  - My cards add little to it. Fog Bank +2.8, Gutter -0.6. Singe does not feed Mist Veil.
  - Ember Pot makes its fights 1.3 turns shorter.
  - The risk is my Block cards: Sea Fret (+8.4 act2) and Night Watch thicken it.

Deck kinds that do not exist today:

1. **The wick deck (Grit).**
   - Makers: Strike the Match, Pyre, Sounding Line.
   - Enablers that end the turn on exactly 1: Last Drop, Lamp Oil, Wax Seal, Keep the Light.
   - Payoffs: Spark Shower, Tern, Gull Peck, Echo Chamber, Plumb Line, Bellows, Moth Swarm.
   - It is the first deck where the wick is the plan and not a leftover. Last Drop raised the most Grit in a fight from
     1.5 to 4.3, and Strike the Match to 5.7.
2. **The burn pile.**
   - Pieces: Kindling, Pyre, Shatter, Tide Mark, Gull Peck, Strike the Match, feeding Live Ember, Cinder Coat, Daybreak
     and Hot Coals.
   - On Hard it burns its own Soot.
3. **The bleed deck.** Salt Spray, Fish Hook, Undertow and Sounding Line. Undertow + Salt Spray is +13.6 against base,
   the largest pair measured.
4. **The banked turn.**
   - Pieces: Tide Clock, Bank the Coals, Nightjar, Sea Fret, Glass Float, Lighthouse and Backdraft, with First Light,
     Fresnel Lens and Mist Veil.
   - Turns alternate between saving and spending, instead of every turn being one long chain.
5. **The first-slot deck.**
   - Lamp Oil, Still Flame, Dawn Chorus and Moth Swarm all want the first two plays.
   - Gutter, Last Drop and Backdraft want the end of the turn.
   - Every hand becomes a puzzle of who goes first. Lamp Oil + Dawn Chorus is +11.6 against base.

## 7. Synergies, one per line

Measured pairs give the interaction at the Act 2 boss (act2 deck, 100 paired samples, se in brackets). Negative means
the pair does better than its parts. "Stated" means a card's text names the thing the partner makes.

1. Strike the Match + Spark Shower: -6.9 (1.4) expert, -6.2 (1.4) c3; at cost 0 with Spark 4x3: -9.4 (1.5). UNSTATED, MEASURED.
2. Strike the Match + Tern: -5.4 (1.3); second numbers -5.9 (1.5). UNSTATED, MEASURED.
3. Strike the Match + Plumb Line: -10.5 (1.5). STATED, MEASURED.
4. Strike the Match + Bellows: -8.2 (1.6). STATED, MEASURED.
5. Last Drop + Spark Shower (through the wick): -4.9 (1.4). UNSTATED, MEASURED.
6. Last Drop + Tern: -3.5 (1.4). UNSTATED, MEASURED.
7. Last Drop + Wax Seal: -4.0 (1.2), the pair +7.5 against base. UNSTATED, MEASURED.
8. Pyre + Spark Shower: -8.7 (1.5). UNSTATED, MEASURED.
9. Pyre + Kindling: -5.8 (1.4). STATED (Exhaust), MEASURED.
10. Kindling + Live Ember: -9.1 (1.4), the pair +9.1 against base. STATED (Exhaust), MEASURED.
11. Shatter + Live Ember (Flashbulb's own Exhaust feeds the count): -8.7 (1.7). UNSTATED, MEASURED.
12. Sounding Line + Spark Shower (each status becomes Grit, each hit uses it): -3.1 (1.3). UNSTATED, MEASURED.
13. Undertow + Salt Spray: -10.5 (1.6), the pair +13.6 against base. STATED, MEASURED.
14. Undertow + Fish Hook: -10.9 (1.7). STATED, MEASURED.
15. Lamp Oil + Dawn Chorus (energy first, then draw by energy): -4.2 (1.5), the pair +11.6. UNSTATED, MEASURED.
16. Bank the Coals + Moth Swarm (its first, 1-cost version): -4.2 (1.3). UNSTATED, MEASURED.
17. Backdraft + Gull Peck (first numbers): -4.0 (1.3). UNSTATED, MEASURED.
18. Tide Clock + heavy cards (Lighthouse, Still Flame and Plumb Line at first numbers): -4.0 (1.6). UNSTATED, MEASURED.
19. Ember Pot in the Block wall: 1.3 fewer turns at the Act 3 boss, +3.7 (0.8). UNSTATED, MEASURED (single, not a 2x2).
20. Gutter against the wick: end the turn on 0 for Gutter's full 18, or on 1 for 12 and 2 Grit. UNSTATED, ARGUED. It is a tension, not a pair.
21. Gutter + Bank the Coals: empty this turn, refill the next. UNSTATED, ARGUED.
22. Singe + any Block played before it (Cocoon, Driftwood, Salt Spray, Fresnel Lens): the Block pays the self-damage. UNSTATED, ARGUED (the mechanism was checked in a fight).
23. Singe + Moth Swarm: -2.0 (1.6), not readable. UNSTATED, ARGUED.
24. Kindling + Soot and Cocoon: burns dead cards into the exhausted count. UNSTATED, ARGUED.
25. Moth Swarm + Marsh Wisp, Lamp Oil or North Star: more energy means more hits, so play it first. UNSTATED, ARGUED. Lamp Oil + Moth Swarm measured additive: +1.8 (1.7), the pair +11.3.
26. Dawn Chorus + Marsh Wisp, Bell Buoy, or Slow Match's turn 2. UNSTATED, ARGUED.
27. Glass Float + Bank the Coals, Sea Fret, Nightjar or Tide Clock: hold it for the turn with the most energy. UNSTATED, ARGUED (Bank + the 1-cost Float: -1.8 (1.3), not readable).
28. Tide Mark or Flotsam + Fog Bank or Lighthouse: put the answer on top for the turn that needs it. UNSTATED, ARGUED.
29. Still Flame against Lamp Oil, Dawn Chorus, Moth Swarm and First Light: all want the first two slots. UNSTATED, ARGUED. It is a tension.
30. Kingfisher + Prism (Exposed already on, so it hits at once): STATED, ARGUED.
31. Sounding Line + Prism, Fog Horn, Salt Spray, Fish Hook or Kingfisher: STATED (the relic names "apply a status"), ARGUED.
32. Bellows + Pyre: Grit equal to the exhausted pile, then doubled. STATED, ARGUED.
33. Backdraft + Shatter (two Flashbulbs reach "3 or more cards"): UNSTATED, ARGUED.
34. Sea Fret, Nightjar and Bank the Coals together: next turn's energy adds up. UNSTATED, ARGUED.
35. Slow Match + Moth Swarm or Dawn Chorus (turn 2 is the big turn): UNSTATED, ARGUED.
36. Glass Case + Gutter, Glass Float or Fog Bank (a kept card waits for its turn): UNSTATED, ARGUED.
37. Keep the Light + Strike the Match or Blue Flame (Grit on turn 1 turns it on at once): STATED, ARGUED.
38. Coral Crown (changed) + Plumb Line or Keep the Light: STATED, ARGUED.

Measured and not readable (within 2 se): Still Water + Bank -1.3 (1.2), Still Water + Glass Float -1.2 (1.2), Shatter +
Echo Chamber -2.1 (1.7), Sounding Line + Kingfisher -1.1 (1.1), Strike the Match + Moth Swarm -0.6 (1.5, additive: the
pair +14.7), Kaleidoscope + Fog Horn -0.2 (1.5), Singe + Mist Veil +0.7 (1.9).

## 8. What needs work beyond `content/cards.ts`

- **The packages:** no change for any card or relic proposed. Every op, count, condition and trigger used is live in
  Mothlight (map section 2).
- **Game-local changes in `games/mothlight/mechanics/wick.ts`, each with a test:**
  - `cardText` words for Shatter ("Add 2 temporary Flashbulbs to your hand."). Two `addCard` ops render as two
    sentences.
  - `cardText` words for Echo Chamber (section 5).
  - **Ember Pot:** `hooks.turnEnd` must fire the turnEnd triggers after the wick's Grit check, the way
    `mechanics/src/case/spend.ts:103` does (`fireAtOnce(es, { on: "turnEnd" })`). Today no turnEnd trigger fires in
    Mothlight (map section 2.6). The lab's copy of the wick does exactly this (`turns/tools/game.ts`).
- **Content lint:** `addCard` (Shatter) is not on `OPS_ALLOWED_IN.card`. It works in Mothlight. Check that no lint
  blocks it before shipping.
- **The client:**
  - a "Pocket" keyword line in `client/index.tsx` `words.keywords` (Glass Float, Driftwood)
  - an "Exhaust" line, which has none today
  - For the two Habits: a kind word other than "habit" in `faceOf`, a row for Habits in play in `client/fight.tsx`
    `Held`, and a `habits` entry in `client/beats.tsx` `ZONE` (map section 4).
  - New cards need no picture, because `badge()` draws one from the id.
- **The players.** These are not changes for this seat; they decide what can be measured.
  - The search's leaf does not see a Habit's later turns, so Keep the Light is played in 3% of fights. A Habit cannot
    be measured or drafted right until the leaf can see what it does on later turns.
  - The leaf values Grit at 2 a stack (`packages/sim/src/eval.ts` playerStatus), less than its worth over a 5-turn boss
    fight.
  - The drafter scores `topdeck`, `exhaustFromHand` and `addCard` as "misc". Kindling, Tide Mark, Flotsam, Pyre and
    Shatter will be under-drafted. Measure them with forced picks.
- **A trap for implementers.** A trigger that fires on its own effect runs the process out of memory. This draft's Salt
  Charm did it: "whenever a status is applied to you, gain 1 Grit", and Grit is a status. Core has no guard. No shipped
  content does this. A lint would catch it.

## 9. Cut from the first draft, with the reason

- Glass Rain: sweep 3 x4 for 2. -10.2 act2 and -5.0 core. It hits all enemies, and bosses are one enemy.
- Kaleidoscope: 3 + 5 per different status. -5.1 to -5.9; with Fog Horn -0.2.
- Into the Flame: gain 2 Exposed and 3 Grit. -7.1 act2 and -4.3 core. Exposed costs more against a boss hit than the
  Grit gives.
- Shell Burst: damage equal to your Block, through a wick.ts `cardOp`. -5.0 act2 and -6.7 core. In the wall it measured
  -1.2 but made fights 0.9 turns shorter. It needs an engine change.
- Bell Rope: it looped with Last Drop and with Singe until it was made Exhaust, then measured -5.7.
- Salt Charm: +1.0 once fixed to enemy-applied statuses.
- Heron Feather: -1 energy, +3 draw. All 40 died.
- Storm Lamp: a Habit that carried 1 energy. It duplicates Wax Seal.

## 10. Limits

- **Fights, not runs.**
  - These are fixed decks in fixed fights from 64 HP, fight only. The drafter and the map are not involved.
  - The act2 deck is one plausible deck and the core deck is one winner. A card's worth moves with the deck.
  - Whole-run arms (`card-arms.ts` with `--prefer`) are the next measure, after implementation.
- **Some versions were measured in one place only.** Rows marked "-" were not measured there. Seven final versions were
  measured only in act2: Strike the Match at cost 0, Moth Swarm at cost 0, Lamp Oil at 2, Glass Float at cost 0, Still
  Flame at cost 0, Sea Fret and Flotsam.
- **Unmeasured changes** (section 4): Ship's Bell's threshold of 3 and Slow Match as a lantern.
- **Tuning starts from the strongest singles:** Fog Bank, Moth Swarm and Sea Fret.
- **The words are the renderer's.** Pyre's text is long, and the tuner of words may want a `cardText` line for it.
- **The machine was shared.** Every measurement used at most 2 processes.
