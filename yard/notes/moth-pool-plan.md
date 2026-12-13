# Mothlight card pool: the plan (2026-12-13)

This is the planner's seat in the card-breadth run, and the one plan the builder builds from. It chooses one pool
from the three designers' proposals:

- `moth-pool-design-pairs.md`
- `moth-pool-design-routes.md`
- `moth-pool-design-turns.md`

It rests on the mapper's findings in `moth-pool-map.md`. No game file is changed here.

- **Engine data for every card and relic below** is in `moth-pool-plan.pool.json`, beside this file, ready to paste
  into `games/mothlight/content/cards.ts`. Ids are plain strings there. The `plan` field holds routes and sources and is
  not an engine field.
- **Progress notes:** `moth-pool-plan.notes.md`.
- **Scratch.** The tools that made and checked this plan are in
  `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/plan/`
  (called `plan/` below):
  - `pool.ts`: the pool in the engine's shapes.
  - `game.ts`: Mothlight plus the pool, with a scratch wick module that does the three game-local things in section 9.
  - `texts.ts`: every face in the renderer's own words.
  - `loops.ts`: the sim's loop finder.
  - `checks.ts`: scripted fights.
  - `share.py`: the mechanic shares.
  - `export.ts`: writes the JSON.

## 1. The choice in short

- **50 new cards: 21 common, 21 uncommon and 8 rare.** The game goes from 23 playable cards to 73: 4 starter, 29
  common, 28 uncommon and 12 rare.
- **15 new relics.** The game goes from 12 relics to 27.
- **Two of the present cards change:**
  - Cinder Coat gains Exhaust.
  - Echo Chamber keeps its effect and gets readable words.
- **Every other present card and relic is unchanged.** That includes Spark Shower, Searchlight, Skim and Coral Crown.
  Section 7 says why each designer's change to them was not taken.
- **No package changes.** Three game-local changes go in `games/mothlight/mechanics/wick.ts`, and the client needs
  small word and intent changes (section 9). No other game is touched.
- **Six deck kinds.** Each has makers, payoffs and bridges (section 3). Four of them are the present counts, and two
  are statuses:
  - **Wick:** Grit, and ending the turn on exactly 1 energy.
  - **Ash:** cards exhausted.
  - **Trail:** cards played this turn.
  - **Lamp:** energy kept, moved to a later turn, or held.
  - **Brine:** Bleeding.
  - **Fog:** Exposed, Shaken and Hesitate.
- **Checked here:**
  - Every face renders through core's renderer (`plan/texts.out`).
  - The sim's loop finder found 0 loops in 20,000 trials on the final pool (`plan/loops-final.out`).
  - The new mechanics behave as written in scripted fights (`plan/checks.out`, `plan/checks2.out`; section 11).
- **The tuner measures the synergies, and the checker tries to refute them.** The measured numbers below come from the
  three designers' fixed-deck fights. No whole run was played with this pool. Section 10 lists what to measure.

## 2. How the pool was chosen

The map's diagnosis decided what the pool had to do:

1. **All three counts pay for the same long first turn.** Energy left, cards played and cards exhausted are all raised
   by chaining 0-cost draw and energy cards that exhaust. So every strong deck is the same deck.
   - Every winning Hard run holds Twin Flint, Star Chart and North Star.
   - 88% of winning Hard decks hold at least five of the same six cards.
2. **Nothing reads Grit, Block or a status, and each status has one maker.** The wick is a leftover: the expert banks
   Grit on 12 to 16% of elite and boss turns.
3. **The strongest deck found is a Block wall that waits in safety.** Cinder Coat's Block grows with a count that only
   rises as the fight goes on.
4. **The drafter cannot see unstated synergies.** A card's take rate measures the drafter, not the card.

So each card in this pool does at least one of these things:

- **It gives a count a second job, or pulls it against another count.** Kindle and Pyre turn energy and exhausted cards
  into Grit. Gutter pays for an empty lamp while the wick pays for one energy left. Lamp Oil and Moth Rain want to go
  first, while Afterglow and Lantern Swing want to go last.
- **It moves the big turn later.** Oil Flask, Low Tide, Nightjar, Night Watch, Moon Jar, Slow Match and Slack Water
  give a turn a reason to be quiet so the next one is large.
- **It deals damage in a different shape.** Bleeding works in the enemy's turn. Statuses that drop each turn must be
  kept up. Many small hits cash in Grit.
- **It works with a present card without saying so.** Section 8 lists 29 such pairs, 19 of them measured.

These owner rules shaped the choice:

- **Tune on Hard against the strongest play, and tune down from strong.** Where two designers proposed the same card,
  the measured face was taken, and the stronger one when both were measured. Low Tide, Oil Flask and Ship's Bell are
  strong alone. They are kept strong and flagged for the tuner to dial down, with no cap.
- **No card is another with a bigger number.** This rule removed many proposals. For example:
  - Storm Petrels (3 damage 4 times) is a bigger Spark Shower.
  - Trim the Wick is a bigger Candle End.
  - Backdraft is Lantern Swing doubled.
  - Moonrise is Oil Flask with more on it.

  For the same reason, Fireflies was lowered from 3 damage 3 times to 2 damage 3 times. At 3 it would be Spark Shower
  aimed at every enemy.
- **The commons carry the routes.** Each route can start from commons:
  - Wick: Candle End, Lamp Wick, Last Drop and Tern.
  - Ash: Kindling and Ash Flurry.
  - Trail: Lantern Swing and every 0-cost card.
  - Lamp: Low Tide, Nightjar and Lamp Oil.
  - Brine: Broken Glass, Fish Hook and Brine Lash.
  - Fog: Fog Bank and Kingfisher.

  Three payoffs moved down to common for this: Brine Lash, Ash Flurry and Kingfisher.
- **A power-up is priced by what holding it costs.**
  - Cards that Exhaust keep no place after use: Candle End, Kindle, Pyre, Bellows and Ship's Bell.
  - Relics keep no slot: Pilot Light and Glass Chimney.
  - These sit a rarity up, or behind a condition.
  - Ship's Bell, the strongest single card any designer measured, is rare at cost 2.
- **No line of play lets the player wait in safety.**
  - Cinder Coat gains Exhaust. It is the one Block card whose count grows with the length of a fight.
  - No new card adds Block that grows with a count.
  - The new defensive pieces are each paid for:
    - Ship's Bell Exhausts.
    - Long Night hides intents.
    - Low Tide, Night Watch, Tallow and Driftwood give flat Block.
  - Section 10 has the wall test.
- **A core mechanic needs many cards and relics acting on it.** Section 6 counts this against the reference.
- **Few words on a card, said as a person would say them.** Every face is the renderer's own words. Only three cards
  get words of their own: Echo Chamber, Shatter and Tallow (section 9).
- **No Habits.** The bots seldom play a Habit:
  - Keep the Light was played in 3% of the fights it was dealt.
  - Lighthouse and Signal Flare were played 0.03 to 0.45 times a fight.
  - Still Water was played in 47% of its fights and measured nothing readable.

  So every Habit fails the fire gate. Mothlight's client also has no row for Habits. Habits wait until the search's
  leaf can value later turns.

## 3. The deck kinds: makers, payoffs and bridges at each rarity

Present cards are in *italics*. A bridge is a card that takes one kind's count into another kind. In the relic lists,
L means lantern, C common, U uncommon, R rare and B boss.

### 3.1 Wick: end the turn on exactly 1 energy, and cash the Grit with many hits

**What it pays for.** The wick gives 2 Grit for ending the turn on exactly 1 energy. Grit adds 1 to every hit for the
rest of the fight. This deck turns that leftover into a plan.

**What it pulls against.**

- Each turn, spend the last energy or keep it.
- Kindle, First Light and Fresnel Lens all want the same energy.
- Gutter pays for ending on 0.
- Coral Crown, a boss relic no run holds today, becomes this deck's rival to North Star. The routes designer measured
  it: a Flame deck holding Coral Crown and Star Chart died 5 times in 30 at the Act 3 boss, and 13 times with today's
  Star Chart and North Star.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | Candle End, Lamp Wick; landers Last Drop, Flotsam, Singe, *Marsh Wisp* | Moth to the Flame; lander Tallow | Kindle, Pyre, Bellows |
| Payoffs | Tern, Wingbeat | Moth Swarm, Plumb Line, Fireflies, *Spark Shower* | Bellows, *Echo Chamber*, Moth Rain, Lighthouse, Sea Fire |
| Bridges | Ash Flurry (Ash), Lantern Swing (its refund lands the wick), Kingfisher's Exposed (Fog) | Hatch (Ash and Trail), Moon Glass (Fog), Gutter (the tension) | Kindle (Lamp), Pyre (Ash), Moth Rain (Lamp) |

Relics: Candle Stub (C); Glass Chimney, Ash Urn, Ember Pot and *Blue Flame* (U); Pilot Light and Sounding Line (R);
*Coral Crown* and Long Night (B).

### 3.2 Ash: burn cards, then read the pile

**What it pays for.** The exhausted count lasts the whole fight. Burning junk and the starter Cocoons from the hand
(Kindling, Smoke Signal, Pyre) raises the count without raising the played count. That pulls against Trail.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | Kindling; cards that Exhaust themselves: Candle End, Wingbeat, Fish Hook, Tide Mark, Signal Rocket, *Flashbulb*, *Marsh Wisp*, *Fan the Wick* | Smoke Signal, Shatter (two Flashbulbs that Exhaust), Ghost Light, Hatch, Ebb Tide, *Sun Fleck* | Pyre, *Bell Buoy*, Kindle, Bellows, Salt the Wound, Ship's Bell |
| Payoffs | Ash Flurry | *Live Ember*, *Cinder Coat* (now once a fight), Relight | Pyre, *Daybreak* |
| Bridges | Wingbeat and Candle End (Wick), Fish Hook (Brine), Tide Mark (Lamp) | Hatch (Wick), Ghost Light (Fog), Smoke Signal (Lamp) | Pyre (Wick) |

Relics: *Hot Coals* (L), Ash Pan (C), Ash Urn (U).

### 3.3 Trail: many cards in one turn

**What it pays for.** Today's long chain. It gains payoffs that send the count somewhere else: Lantern Swing refunds
energy, Shingle turns it into Bleeding, and Wind Chime turns it into damage at the end of the turn. Lamp Oil and Slack
Water pull the other way.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | every 0-cost card: Last Drop, Flotsam, Singe, Wingbeat, Candle End, Kindling, Fish Hook, Tide Mark, *Flashbulb*, *Marsh Wisp* | Shatter, Hatch, Ebb Tide, Dawn Chorus, Night Watch (next turn) | *Bell Buoy* |
| Payoffs | Lantern Swing, *Sea Foam*, *Afterglow* (starter) | Shingle, *Arc Lamp* | *Echo Chamber* |
| Bridges | Lantern Swing (Wick) | Shingle (Brine) | *Echo Chamber* (Wick) |

Relics: Wind Chime (U). Slack Water (U) pays for the opposite.

### 3.4 Lamp: the big turn you choose

**What it pays for.** Moving energy and cards to a later turn, and holding a card for the right turn. Turns alternate
between saving and spending.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | Low Tide, Nightjar, Lamp Oil, Flotsam and Tide Mark (both put a card on top) | Oil Flask, Night Watch, Smoke Signal | *Bell Buoy* |
| Payoffs | *Mist Veil*, *First Light* (starter); held: Driftwood | Moon Jar, Dawn Chorus, Gutter, *Sun Fleck* | Moth Rain, Lighthouse, *Fresnel Lens*; held: Ship's Bell |
| Bridges | Flotsam (Wick), Tide Mark (Ash) | Gutter (Wick), Smoke Signal (Ash) | Kindle and Moth Rain (Wick), Ship's Bell (Fog) |

Relics: Slow Match (L, new), *Oil Jar* (L), Candle Stub and Lantern Hook (C), Ember Pot, Slack Water and Glass Chimney
(U), Tide Clock (B), *North Star* (B).

### 3.5 Brine: damage in the enemy's turn

**What it pays for.** Bleeding goes past Block and loses a stack each time it hurts. So a stack must be fed, doubled or
read before it fades.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | Broken Glass, Fish Hook | *Salt Spray*, Brine Squall, Salt Fog, Shingle | Salt the Wound (doubles) |
| Payoffs | Brine Lash | Corposant | Salt the Wound |
| Bridges | Fish Hook (Ash and Trail) | Salt Fog (Fog), Shingle (Trail), Ebb Tide (re-fires *Salt Spray*) | Corposant is uncommon, so Brine's rare bridge is Sounding Line, a relic |

Relics: Brine Barrel (U), Sounding Line (R).

### 3.6 Fog: blind them, then strike the blinded

**What it pays for.** Different statuses on one enemy, kept up together, and choosing which intent to cancel.

| | Common | Uncommon | Rare |
|---|---|---|---|
| Makers | Fog Bank, *Fog Horn*, Kingfisher (when no Exposed) | Moon Glass, Ghost Light, Salt Fog, *Prism* | Ship's Bell (control) |
| Payoffs | Kingfisher | Corposant | Sea Fire |
| Bridges | Kingfisher's Exposed (Wick) | Moon Glass (Wick), Ghost Light (Ash), Salt Fog (Brine) | Sea Fire (Wick: three hits) |

Relics: Fog Lamp (U), Sounding Line (R), Long Night (B).

**Thin cells.** Brine has no rare maker other than the doubler. The rare control card, Ship's Bell, sits in Fog and
Lamp. Every route has a payoff at each rarity.

## 4. The cards: 50 new and 1 changed

Notation:

- `x2` means `times: 2`, and `x0+1/exhausted` is a hit count that grows with a count.
- `a+b/count` is the Amount `{ base: a, per: b, of: count }`. A negative `b` subtracts (Gutter).
- `bleeding(target)` is `statusStacks bleeding chosen`, and `grit(you)` is `statusStacks grit player`.
- `statusesOn(target)` is `differentStatusesOn chosen`.
- `onEnemies(exposed+shaken)` is `statusesOnEnemies`.
- `all` targets all enemies. With no target named, the target is the chosen enemy.
- `{exhaust}` and `{pocket}` are keywords.
- `delay[...]` happens as the next turn starts.
- `mech wick:x` is a `cardOp` in `wick.ts` (section 9).

The words are the renderer's output. The three cards marked † get their words from `wick.ts cardText`. The kind
(attack or skill) is set explicitly. Singe is a skill so that Grit does not add to its hit on yourself. Kingfisher is
an attack. Ship's Bell is a skill.

### 4.1 Commons (21)

| id | Name | Rarity, kind | Cost | Base (engine) | Upgrade (engine) | Words | Upgraded words | Routes | Taken from |
|---|---|---|---|---|---|---|---|---|---|
| `moth_candle` | Candle End | common skill | 0 | {exhaust} gainGrit 2 | {exhaust} gainGrit 3 | Gain 2 Grit. Exhaust. | Gain 3 Grit. Exhaust. | Wick, Ash | routes Candle End = turns Strike the Match |
| `moth_lampwick` | Lamp Wick | common attack | 1 | damage 7; if energy<=1 [gainGrit 1] | damage 10; if energy<=1 [gainGrit 1] | Deal 7 damage. If you have 1 or less energy, gain 1 Grit. | Deal 10 damage. If you have 1 or less energy, gain 1 Grit. | Wick | pairs |
| `moth_lastdrop` | Last Drop | common skill | 0 | if energy<=1 [gainEnergy 1] | if energy<=1 [gainEnergy 2] | If you have 1 or less energy, gain 1 energy. | If you have 1 or less energy, gain 2 energy. | Wick, Trail | turns |
| `moth_flotsam` | Flotsam | common skill | 0 | topdeck 1; gainEnergy 1 | topdeck 1; gainEnergy 2 | Put a card from your hand on top of your draw pile. Gain 1 energy. | Put a card from your hand on top of your draw pile. Gain 2 energy. | Wick, Lamp, Trail | turns Flotsam = pairs Undertow |
| `moth_singe` | Singe | common skill | 0 | damage 4 player; gainEnergy 2 | damage 3 player; gainEnergy 2 | Deal 4 damage to yourself. Gain 2 energy. | Deal 3 damage to yourself. Gain 2 energy. | Wick, Lamp, Trail | pairs, turns |
| `moth_tern` | Tern | common attack | 1 | damage 7 x2 | damage 9 x2 | Deal 7 damage twice. | Deal 9 damage twice. | Wick | turns |
| `moth_wingbeat` | Wingbeat | common attack | 0 | {exhaust} damage 3 x2 | {exhaust} damage 4 x2 | Deal 3 damage twice. Exhaust. | Deal 4 damage twice. Exhaust. | Wick, Ash, Trail | turns Gull Peck = routes Wingbeat |
| `moth_kindling` | Kindling | common skill | 0 | {exhaust} exhaustFromHand 2; draw 2 | {exhaust} exhaustFromHand 2; draw 3 | Exhaust up to 2 cards from your hand. Draw 2 cards. Exhaust. | Exhaust up to 2 cards from your hand. Draw 3 cards. Exhaust. | Ash, Trail | turns Kindling = pairs Bonfire |
| `moth_rocket` | Signal Rocket | common attack | 1 | {exhaust} damage 12 all | {exhaust} damage 16 all | Deal 12 damage to all enemies. Exhaust. | Deal 16 damage to all enemies. Exhaust. | Ash | pairs |
| `moth_ashflurry` | Ash Flurry | common attack | 1 | damage 3 x0+1/exhausted | damage 4 x0+1/exhausted | Deal 3 damage once for each card Exhausted this encounter. | Deal 4 damage once for each card Exhausted this encounter. | Ash, Wick | pairs |
| `moth_hook` | Fish Hook | common attack | 0 | {exhaust} applyStatus bleeding 2 | {exhaust} applyStatus bleeding 3 | Apply 2 Bleeding. Exhaust. | Apply 3 Bleeding. Exhaust. | Brine, Ash, Trail | routes |
| `moth_glass` | Broken Glass | common attack | 1 | applyStatus bleeding 3; damage 5 | applyStatus bleeding 4; damage 7 | Apply 3 Bleeding. Deal 5 damage. | Apply 4 Bleeding. Deal 7 damage. | Brine | routes = pairs Barnacle Cut = turns Fish Hook |
| `moth_lash` | Brine Lash | common attack | 1 | damage 4+3/bleeding(target) | damage 4+4/bleeding(target) | Deal 4 damage, plus 3 for each Bleeding on the target. | Deal 4 damage, plus 4 for each Bleeding on the target. | Brine | turns Undertow = pairs Gull Peck = routes Brine Lash |
| `moth_swing` | Lantern Swing | common attack | 1 | damage 8; if playedThisTurn>=3 [gainEnergy 1] | damage 11; if playedThisTurn>=3 [gainEnergy 1] | Deal 8 damage. If you played 3 or more cards this turn, gain 1 energy. | Deal 11 damage. If you played 3 or more cards this turn, gain 1 energy. | Trail, Wick | pairs |
| `moth_lowtide` | Low Tide | common skill | 1 | block 6; delay[gainEnergy 1] | block 9; delay[gainEnergy 1] | Gain 6 Block. Next turn, gain 1 energy. | Gain 9 Block. Next turn, gain 1 energy. | Lamp | pairs Low Tide = turns Sea Fret |
| `moth_nightjar` | Nightjar | common attack | 1 | damage 9; delay[gainEnergy 1] | damage 12; delay[gainEnergy 1] | Deal 9 damage. Next turn, gain 1 energy. | Deal 12 damage. Next turn, gain 1 energy. | Lamp | turns |
| `moth_drift` | Driftwood | common skill | 1 | {pocket} block 8 | {pocket} block 11 | Pocket. Gain 8 Block. | Pocket. Gain 11 Block. | Lamp, Fog | routes, turns |
| `moth_lampoil` | Lamp Oil | common skill | 0 | if playedThisTurn<=1 [gainEnergy 2] | if playedThisTurn<=1 [gainEnergy 2; draw 1] | If you played 1 or fewer cards this turn, gain 2 energy. | If you played 1 or fewer cards this turn, gain 2 energy and draw 1 card. | Lamp, Trail | turns |
| `moth_tidemark` | Tide Mark | common skill | 0 | {exhaust} draw 2; topdeck 1 | {exhaust} draw 3; topdeck 1 | Draw 2 cards. Put a card from your hand on top of your draw pile. Exhaust. | Draw 3 cards. Put a card from your hand on top of your draw pile. Exhaust. | Lamp, Ash, Trail | turns |
| `moth_fogbank` | Fog Bank | common skill | 1 | applyStatus shaken 1 all; block 4 | applyStatus shaken 2 all; block 4 | Apply 1 Shaken to all enemies. Gain 4 Block. | Apply 2 Shaken to all enemies. Gain 4 Block. | Fog | routes |
| `moth_kingfisher` | Kingfisher | common attack | 1 | if exposed(target)>=1 [damage 16] else [applyStatus exposed 2] | if exposed(target)>=1 [damage 20] else [applyStatus exposed 2] | If the target has 1 or more Exposed, deal 16 damage. Otherwise, apply 2 Exposed. | If the target has 1 or more Exposed, deal 20 damage. Otherwise, apply 2 Exposed. | Fog | turns |

### 4.2 Uncommons (21)

| id | Name | Rarity, kind | Cost | Base (engine) | Upgrade (engine) | Words | Upgraded words | Routes | Taken from |
|---|---|---|---|---|---|---|---|---|---|
| `moth_moonglass` | Moon Glass | uncommon skill | 1 | applyStatus exposed 2 all; draw 1 | applyStatus exposed 3 all; draw 1 | Apply 2 Exposed to all enemies. Draw 1 card. | Apply 3 Exposed to all enemies. Draw 1 card. | Fog, Wick | pairs Moon Glass = routes Lighthouse Glare |
| `moth_mothflame` | Moth to the Flame | uncommon skill | 0 | gainGrit 2; applyStatus bleeding 2 player | gainGrit 3; applyStatus bleeding 2 player | Gain 2 Grit. Gain 2 Bleeding. | Gain 3 Grit. Gain 2 Bleeding. | Wick | routes |
| `moth_swarm` | Moth Swarm | uncommon attack | 1 | damage 1 x5 | damage 1 x7 | Deal 1 damage 5 times. | Deal 1 damage 7 times. | Wick | pairs |
| `moth_plumb` | Plumb Line | uncommon attack | 1 | damage 6+4/grit(you) | damage 6+6/grit(you) | Deal 6 damage, plus 4 for each Grit you have. | Deal 6 damage, plus 6 for each Grit you have. | Wick | turns |
| `moth_gutter` | Gutter | uncommon attack | 0 | damage 18-6/energy | damage 24-6/energy | Deal 18 damage, minus 6 for each energy you have. | Deal 24 damage, minus 6 for each energy you have. | Wick, Lamp | turns |
| `moth_fireflies` | Fireflies | uncommon attack | 1 | damage 2 x3 all | damage 3 x3 all | Deal 2 damage to all enemies 3 times. | Deal 3 damage to all enemies 3 times. | Wick | pairs (lowered from 3 x3) |
| `moth_tallow` | Tallow † | uncommon skill | 1 | block 5; if energy<=0 [gainEnergy 1] | block 8; if energy<=0 [gainEnergy 1] | Gain 5 Block. If you have no energy, gain 1 energy. | Gain 8 Block. If you have no energy, gain 1 energy. | Wick | pairs |
| `moth_hatch` | Hatch | uncommon skill | 0 | {exhaust} addCard moth_swarm temporary | {exhaust} addCard moth_swarm+ temporary | Add a temporary Moth Swarm to your hand. Exhaust. | Add a temporary upgraded Moth Swarm to your hand. Exhaust. | Wick, Ash, Trail | pairs |
| `moth_smoke` | Smoke Signal | uncommon skill | 0 | {exhaust} exhaustFromHand 3; gainEnergy 1 | {exhaust} exhaustFromHand 3; gainEnergy 2 | Exhaust up to 3 cards from your hand. Gain 1 energy. Exhaust. | Exhaust up to 3 cards from your hand. Gain 2 energy. Exhaust. | Ash, Lamp | pairs |
| `moth_shatter` | Shatter † | uncommon skill | 1 | addCard moth_flash temporary; addCard moth_flash temporary | addCard moth_flash+ temporary; addCard moth_flash+ temporary | Add 2 temporary Flashbulbs to your hand. | Add 2 temporary upgraded Flashbulbs to your hand. | Ash, Trail | turns |
| `moth_relight` | Relight | uncommon skill | 1 | {exhaust} mech wick:relight | {exhaust} mech wick:relight; draw 1 | Put the card you last Exhausted into your hand. Exhaust. | Put the card you last Exhausted into your hand. Draw 1 card. Exhaust. | Ash | pairs |
| `moth_ebb` | Ebb Tide | uncommon skill | 0 | {exhaust} mech wick:ebb | {exhaust} mech wick:ebb; draw 1 | Put the top card of your discard pile into your hand. Exhaust. | Put the top card of your discard pile into your hand. Draw 1 card. Exhaust. | Trail, Brine, Lamp | pairs |
| `moth_ghost` | Ghost Light | uncommon attack | 0 | {exhaust} applyStatus exposed 1; applyStatus shaken 1 | {exhaust} applyStatus exposed 2; applyStatus shaken 1 | Apply 1 Exposed and 1 Shaken. Exhaust. | Apply 2 Exposed and 1 Shaken. Exhaust. | Fog, Ash | routes |
| `moth_shingle` | Shingle | uncommon attack | 1 | applyStatus bleeding 2+1/playedThisTurn | applyStatus bleeding 2+2/playedThisTurn | Apply 2 Bleeding, plus 1 for each card you played this turn. | Apply 2 Bleeding, plus 2 for each card you played this turn. | Brine, Trail | routes |
| `moth_saltfog` | Salt Fog | uncommon skill | 1 | applyStatus bleeding 2 all; applyStatus shaken 1 all | applyStatus bleeding 3 all; applyStatus shaken 1 all | Apply 2 Bleeding and 1 Shaken to all enemies. | Apply 3 Bleeding and 1 Shaken to all enemies. | Brine, Fog | routes |
| `moth_squall` | Brine Squall | uncommon skill | 1 | applyStatus bleeding 3 all | applyStatus bleeding 5 all | Apply 3 Bleeding to all enemies. | Apply 5 Bleeding to all enemies. | Brine | routes |
| `moth_chorus` | Dawn Chorus | uncommon skill | 0 | {exhaust} draw 0+1/energy | {exhaust} draw 1+1/energy | Draw cards equal to your energy. Exhaust. | Draw 1 card, plus 1 for each energy you have. Exhaust. | Lamp, Trail | turns |
| `moth_flask` | Oil Flask | uncommon skill | 0 | delay[gainEnergy 2] | delay[gainEnergy 3] | Next turn, gain 2 energy. | Next turn, gain 3 energy. | Lamp | pairs Oil Flask = turns Bank the Coals |
| `moth_moonjar` | Moon Jar | uncommon attack | 1 | {pocket} damage 2+5/energy | {pocket} damage 2+7/energy | Pocket. Deal 2 damage, plus 5 for each energy you have. | Pocket. Deal 2 damage, plus 7 for each energy you have. | Lamp | pairs Moon Jar = routes Hooded Lantern = turns Glass Float |
| `moth_watch` | Night Watch | uncommon skill | 1 | block 6; delay[draw 2] | block 9; delay[draw 2] | Gain 6 Block. Next turn, draw 2 cards. | Gain 9 Block. Next turn, draw 2 cards. | Lamp, Trail | turns |
| `moth_corposant` | Corposant | uncommon attack | 1 | damage 4+6/statusesOn(target) | damage 4+8/statusesOn(target) | Deal 4 damage, plus 6 for each different status on the target. | Deal 4 damage, plus 8 for each different status on the target. | Fog, Brine | routes Corposant = pairs Full Moon |

### 4.3 Rares (8)

| id | Name | Rarity, kind | Cost | Base (engine) | Upgrade (engine) | Words | Upgraded words | Routes | Taken from |
|---|---|---|---|---|---|---|---|---|---|
| `moth_shipbell` | Ship's Bell | rare skill | 2 | {pocket,exhaust} changeIntent hesitate | cost 1; same | Pocket. Change an enemy's intent to Hesitate. Exhaust. | Pocket. Change an enemy's intent to Hesitate. Exhaust. | Fog, Lamp | routes Ship's Bell, at turns' Fog Bank price |
| `moth_kindle` | Kindle | rare skill | 1 | {exhaust} gainGrit 0+1/energy | cost 0; same | Gain Grit equal to your energy. Exhaust. | Gain Grit equal to your energy. Exhaust. | Wick, Lamp | pairs |
| `moth_pyre` | Pyre | rare skill | 1 | {exhaust} exhaustFromHand 2; gainGrit 0+1/exhausted | {exhaust} exhaustFromHand 3; gainGrit 0+1/exhausted | Exhaust up to 2 cards from your hand. Gain Grit equal to the number of cards Exhausted this encounter. Exhaust. | Exhaust up to 3 cards from your hand. Gain Grit equal to the number of cards Exhausted this encounter. Exhaust. | Wick, Ash | turns Pyre = routes Ash Moth |
| `moth_bellows` | Bellows | rare skill | 1 | {exhaust} gainGrit 0+1/grit(you) | cost 0; same | Double your Grit. Exhaust. | Double your Grit. Exhaust. | Wick | turns Bellows = routes Bonfire |
| `moth_rain` | Moth Rain | rare attack | 0 | damage 4 x0+1/energy | damage 5 x0+1/energy | Deal 4 damage once for each energy you have. | Deal 5 damage once for each energy you have. | Lamp, Wick | turns Moth Swarm = pairs Moth Rain |
| `moth_wound` | Salt the Wound | rare attack | 1 | {exhaust} applyStatus bleeding 0+1/bleeding(target) | cost 0; same | Double the target's Bleeding. Exhaust. | Double the target's Bleeding. Exhaust. | Brine | routes |
| `moth_seafire` | Sea Fire | rare attack | 2 | damage 10; if onEnemies(exposed+shaken) [damage 10 x2] | damage 13; if onEnemies(exposed+shaken) [damage 13 x2] | Deal 10 damage. If Exposed and Shaken are each on at least one enemy, deal 10 damage twice. | Deal 13 damage. If Exposed and Shaken are each on at least one enemy, deal 13 damage twice. | Fog, Wick | planner (unmeasured) |
| `moth_lighthouse` | Lighthouse | rare attack | 3 | damage 15 x3 | damage 18 x3 | Deal 15 damage 3 times. | Deal 18 damage 3 times. | Lamp, Wick | turns |

### 4.4 Present cards that change

| id | Name | Rarity, kind | Cost | Base (engine) | Upgrade (engine) | Words | Upgraded words | Routes | Why |
|---|---|---|---|---|---|---|---|---|---|
| `moth_cinder` | Cinder Coat | uncommon skill | 1 | {exhaust} block 6+3/exhausted | {exhaust} block 6+4/exhausted | Gain 6 Block, plus 3 for each card Exhausted this encounter. Exhaust. | Gain 6 Block, plus 4 for each card Exhausted this encounter. Exhaust. | Ash | It is the one Block card whose count only grows as a fight goes on, so it is what makes waiting safe. With Exhaust it gives one large Block a fight, and it now feeds the count it reads. Measured (turns): in the wall deck at the Act 3 boss, Exhaust raises the HP lost from 13.0 to 21.6 (se 1.3) over the same 7.5 turns. This is a price, not a cap. |
| `moth_echo` | Echo Chamber † | rare attack | 1 | unchanged: damage 2+2/playedThisTurn x3 | unchanged: damage 2+3/playedThisTurn x3 | Three times: deal 2 damage, plus 2 for each card you played this turn. | Three times: deal 2 damage, plus 3 for each card you played this turn. | Trail, Wick | Words only. Today it reads "Deal 2 damage, plus 2 for each card you played this turn 3 times." The effect stays: turns measured it +6.5 in fights, and the reworked effect lost to it by 11.3 (se 1.5). |

## 5. The relics: 15 new

| id | Name | Rarity | Engine | Words | Routes | Taken from |
|---|---|---|---|---|---|---|
| `moth_slowmatch` | Slow Match | rare, **a lantern** (add to `firstChoice.relics`) | turnStart if turn=2: gainEnergy 2; draw 2 | At the start of your turn, if it is turn 2, gain 2 energy and draw 2 cards. | Lamp | turns |
| `moth_stub` | Candle Stub | common | static energyCarry 1 | Unused energy carries over to your next turn, up to 1. | Wick, Lamp | pairs Candle Stub = turns Wax Seal |
| `moth_lanternhook` | Lantern Hook | common | static endOfTurnKeep leftmost->hand | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. | Lamp | pairs and routes Lantern Hook = turns Glass Case |
| `moth_ashpan` | Ash Pan | common | turnStart if exhausted>=5: draw 1 | At the start of your turn, if 5 or more cards are Exhausted this encounter, draw 1 card. | Ash | planner (unmeasured) |
| `moth_chimney` | Glass Chimney | uncommon | turnStart if grit(you)>=4: gainEnergy 1 | At the start of your turn, if you have 4 or more Grit, gain 1 energy. | Wick, Lamp | pairs (routes had 6) |
| `moth_barrel` | Brine Barrel | uncommon | turnStart: applyStatus bleeding 1 all | At the start of your turn, apply 1 Bleeding to all enemies. | Brine | routes |
| `moth_foglamp` | Fog Lamp | uncommon | turnStart if onEnemies(exposed+shaken): gainEnergy 1 | At the start of your turn, if Exposed and Shaken are each on at least one enemy, gain 1 energy. | Fog | routes |
| `moth_urn` | Ash Urn | uncommon | turnStart if exhausted>=4: gainGrit 1 | At the start of your turn, if 4 or more cards are Exhausted this encounter, gain 1 Grit. | Ash, Wick | pairs (there a boss relic at 6) |
| `moth_emberpot` | Ember Pot | uncommon | turnEnd: damage 0+4/energy all | At the end of your turn, deal 4 damage to all enemies for each energy you have. | Lamp, Wick | turns; needs turnEnd live (section 9) |
| `moth_chime` | Wind Chime | uncommon | turnEnd: damage 0+2/playedThisTurn all | At the end of your turn, deal 2 damage to all enemies for each card you played this turn. | Trail | planner (unmeasured); needs turnEnd live |
| `moth_slack` | Slack Water | uncommon | turnEnd: if playedThisTurn<=2 [delay[gainEnergy 1]] | Renderer: "At the end of your turn, if you played 2 or fewer cards this turn, next turn, gain 1 energy." Wanted, through the relic's `says`: "At the end of your turn, if you played 2 or fewer cards, gain 1 energy next turn." | Lamp, Trail | planner (unmeasured); needs turnEnd live |
| `moth_sounding` | Sounding Line | rare | statusApplied(to enemy): gainGrit 1 | Whenever you apply a status to an enemy, gain 1 Grit. | Wick, Fog, Brine | turns |
| `moth_pilot` | Pilot Light | rare | turnStart: gainGrit 1 | At the start of your turn, gain 1 Grit. | Wick | turns' every-turn Coral Crown, as its own relic |
| `moth_tideclock` | Tide Clock | boss | static energyPerTurn 2; static drawPerTurn -1 | Gain 2 more energy each turn. Draw 1 fewer card each turn. | Lamp | turns |
| `moth_night` | Long Night | boss | static enemyStatusesStay; static hideIntents | Exposed and Shaken on enemies do not drop. You cannot see enemy intents. | Fog, Wick | routes |

What the relics do to the sameness the map found:

- **Lanterns.** Twin Flint is taken in 200 of 200 runs. Slow Match is its rival: it trades speed in normal fights for
  strength at bosses. Measured in place of Twin Flint (turns):
  - Act 2 boss: +5.5 HP.
  - Act 3 boss (core deck): +8.1 HP.
  - Act 1 boss: +0.7 HP.
  - Normal fights: −1.3 and −2.4 HP.
- **Boss relics.** North Star is held in every winning run. Three relics now rival it, each for its own deck:
  - Tide Clock, for any heavy deck: measured +5.8 (se 1.1) against North Star.
  - Coral Crown, for the Wick deck: section 3.1.
  - Long Night, for Fog and Wick.
- **No new relic fires only on turn 1.** Today seven of the twelve do.
- **Two pairs pull in opposite directions,** so holding both is a choice each turn:
  - Ember Pot pays for energy kept, and Wind Chime pays for cards played.
  - Slack Water pays for a short turn.

## 6. Mechanic shares against the reference

**The reference.** `docs/yard/research/reference-mechanic-share.md` is **not on this branch**. It is on `origin/main`
at commit cf07609d5, and was read with `git show`. Its section 8 proposes these floors for each core mechanic of a
character:

- Cards strict: at least 6.7% of the pool, and at least 5 cards.
- Cards wide: at least 12%.
- Relics: at least 3 that act on the mechanic, with at least 1 that makes or pays it.

For all core mechanics together, each card counted once: strict at least 14.7%, and wide at least 24%. For comparison,
Slay the Spire's poison is 12.0% strict, shivs 6.7% strict and 13.3% wide, and exhaust 14.7% strict and 33.3% wide.

**Roles.** These are the reference's roles, applied to Mothlight by `plan/share.py`:

- **Makes:** puts the thing into play, such as gaining energy or Grit, exhausting other cards, or adding cards to
  play.
- **Pays:** reads the count.
- **Both:** makes and pays.
- **Bears** (wide only), for cards exhausted: Exhausts itself. For cards played: costs 0, which makes it a free play,
  as a Shiv is.
- **Leans** (wide only), for the wick: hits more than once, or is a 0-cost energy card measured to raise the Grit a
  fight reaches (Flotsam, Singe, Marsh Wisp).

A card share is of the game's card kinds, with each starter kind counted once and junk left out.

| Count | Today: 23 kinds, strict / wide | Plan: 73 kinds, strict / wide | Relics today / plan (of 12 / 27) | Against the floors |
|---|---|---|---|---|
| Energy left | 7 (30.4%) / 7 (30.4%) | 23 (31.5%) / 24 (32.9%) | 5 / 12 | above all |
| Cards played | 4 (17.4%) / 9 (39.1%) | 11 (15.1%) / 31 (42.5%) | 0 / 2 | cards above; **relics 2, below the floor of 3** |
| Cards exhausted | 3 (13.0%) / 9 (39.1%) | 9 (12.3%) / 28 (38.4%) | 1 / 3 | at or above all |
| The wick and Grit | 0 (0.0%) / 3 (13.0%) | 9 (12.3%) / 23 (31.5%) | 2 / 6 strict, 7 wide | above all |
| All four, a card once | 14 (60.9%) / 17 (73.9%) | 42 (57.5%) / 57 (78.1%) | | above both |

Each count has more cards and relics acting on it than today:

- Energy left: 7 cards become 23, and 5 relics become 12.
- Cards played: 4 cards become 11, and 0 relics become 2.
- Cards exhausted: 3 cards become 9, and 1 relic becomes 3.
- The wick: 0 cards become 9, and 2 relics become 6.

**The one shortfall is relics on cards played.** No trigger fires as a card is played. The only reader is a turn-end
trigger, which is why Wind Chime and Slack Water use one. A third relic would need a new `cardPlayed` trigger in
`packages/core`, which every game would carry. It was not taken.

The Wick count is the one that grows from nothing. Its 9 strict cards make or read Grit or land the turn on 1, and 14
more lean on it with many hits. That is the shape of Slay the Spire's Strength (7 strict and 13 wide of 75).

## 7. Cuts: every designer proposal not taken, one line each

Three names were changed because they collide with names in the game:

- "Strike the Match" is the Act 1 boss fight's name.
- "Undertow" is the Organ Ray's opening move.
- "Barnacle" is the Act 2 crab.

"Moth Swarm" named three different cards. The pairs designer's 1-damage-5-times card keeps the name, and the turns
designer's became Moth Rain.

**From the pairs designer:**

- Spare Match: a third card that lands the wick, beside Last Drop and Flotsam, with no role of its own.
- Matchbox: the routes designer measured its twin, Spare Wick, and the bot played it exactly like Marsh Wisp.
- Gull Flock: Echo Chamber beats it below about 10 Grit, and it was weak alone (+6.0, +3.6). Moth Swarm already
  carries the many-hits role.
- Moonrise: it is Oil Flask with draw added, at a higher cost.
- Lantern Fish: Afterglow with Pocket; even alone, and no pair found.
- Barnacle Cut: the same card as Broken Glass (taken).
- Gull Peck (reads Bleeding): the same card as Brine Lash (taken under that name).
- Full Moon: the same card as Corposant (taken under that name, at uncommon).
- Dark Water: with Last Drop it can loop in a deck burned thin. It draws 2 at 0 energy, and Last Drop refills 0 to 1.
  Gutter covers ending the turn empty.
- Second Wind: a smaller Slow Match.
- Gull Feather: acts on no count; no pair found.
- Moonstone: keeps Shaken up all fight with no price. Long Night carries that effect with a price.
- Ash Urn as a boss relic at 6: it measured 0.0, and as a boss it can never beat North Star. Taken as an uncommon at
  4.
- The pairs designer's own cuts stand, with the reasons in its section 10. These are Pour the Oil, Heron Strike, Slow
  Fuse, Last Light, Night Heron, Kelp Line, Tide Mark at 8, Lamp Black, Pyre at 5, Lighthouse as a Habit, Signal Flare
  and Starfall.

**From the routes designer:**

- Trim the Wick: a bigger Candle End.
- Storm Petrels (3 damage 4 times for 1): strictly better than Spark Shower.
- Pilot Light (the card): a small Tern with Block. Its name went to the every-turn Grit relic.
- Lantern Swing (3 damage to all enemies twice): Fireflies covers it. The name went to the pairs designer's card.
- The routes designer's Moth Swarm (adds a Wingbeat): Hatch does that job with a measured pair.
- Bonfire (double your Grit): the same card as Bellows (taken under that name).
- Red Tide: the all-enemies Salt the Wound, a second doubler in one small route.
- Message in a Bottle: Flotsam and Tide Mark cover putting a card on top.
- Banked Coals: Oil Flask with draw at a higher cost.
- Glass Float (Block, and draw next turn): a weaker Night Watch.
- Hooded Lantern: the same card as Moon Jar (taken).
- Beacon Fire: an all-enemies energy card against bosses that are one enemy, and weak until energy is banked.
- Lighthouse Glare: Moon Glass at 1 Exposed. The pairs designer's 2-Exposed face carries the measured pair.
- Sounding Line (the card): a 0-cost draw with a condition. The name went to the relic.
- Haunting Bell: a Habit, which fails the fire gate (section 2).
- Ash Moth: Pyre without its burn. Pyre has the stronger measures.
- Tinder Box: a smaller Blue Flame.
- Salt Crust: another start-of-fight relic, weak on its own.
- The routes designer's Tide Clock (turn 2, +2 energy): a smaller Slow Match. The name went to the boss relic.
- Still Water: measured 25 deaths in 30 against 7 with Star Chart.
- Spare Wick: the routes designer's own cut.
- Glass Chimney at 6: taken at 4, the measured pairs face; tune it down from there.
- The routes designer's Low Tide (4 Block, 2 energy next turn): the pairs designer's 6 Block and 1 energy was taken.
  It was measured by two designers.

**From the turns designer:**

- Bank the Coals: Oil Flask with a cost.
- Backdraft: Lantern Swing doubled, in cost, damage and refund.
- Still Flame: measured +1.0. Lamp Oil, Dawn Chorus and Moth Rain carry the first-card puzzle.
- Glass Float (Pocket, 0-cost energy hit): the same job as Moon Jar, which carries the measured pair.
- Sea Fret: the same card as Low Tide (taken).
- The turns designer's Fish Hook (5 damage, 3 Bleeding): the same card as Broken Glass.
- Fog Bank (Hesitate): merged into Ship's Bell, which takes its cost of 2 and keeps Pocket.
- Keep the Light and Still Water: Habits, played in 3% and 47% of the fights they were dealt.
- Wax Seal and Glass Case: the same as Candle Stub and Lantern Hook.
- Ship's Bell (the relic): neutral at 4 Grit. Its name went to the card.
- The turns designer's own cuts stand: Kaleidoscope, Glass Rain, Into the Flame, Shell Burst, Bell Rope, Salt Charm,
  Heron Feather and Storm Lamp.

**Changes to present cards and relics that were not taken:**

- Spark Shower at 4 damage 3 times. It is weak because drafted decks have no Grit, and this pool gives it Grit. Raising
  it would also make it a plain good card. It is left as a measure for the tuner (section 10, item 8).
- Searchlight as an opener: it still measured −7.6, and it would be a second Moon Glass. With this pool it gains Ebb
  Tide, and the wick, because spending 2 of 3 energy leaves 1.
- Skim as a finisher for the wick: unmeasured, and the same condition as Lamp Wick. Skim stays weak; that is for the
  tuner.
- Coral Crown moved out of the boss slot: the routes designer measured it as the Wick deck's rival to North Star.
  Moving it would remove that late-run choice. The every-turn Grit idea became Pilot Light.

## 8. The unstated synergies the pool is built around

A pair is unstated when neither card's words name what the other card makes or reads. The link is a rule, a cost, a
pile or an order. Measured numbers are the designers' 2x2 interaction on HP lost:

- The interaction is (A+B − B) − (A − base).
- A negative number means the two cards do better together than apart. "se" is its standard error.
- "120/cell" pairs were confirmed at 120 fights a cell; the rest were screened at 40 to 100.
- Decks:
  - The pairs designer's mid deck: c3, Hard, 64 HP, against the Act 2 elite and the Act 1 boss.
  - The turns designer's act2 deck: the expert, Hard, 100 paired samples, against the Act 2 boss.
  - The routes designer's base deck: the expert, 30 a cell.

For each pair, "Measure" says what the tuner should see together against apart. The checker should try to refute
each one.

| # | Cards | How it works (said nowhere on the cards) | Evidence | Measure: what together against apart should show |
|---|---|---|---|---|
| 1 | Relight + Bell Buoy | Relight brings back the free card that draws 3 and gives 1 energy, so 1 energy buys three more cards. The owner's Matic and Strike Twice shape. The only shared word is Exhaust, and nothing says a free card is the one to bring back. | pairs, 120/cell: −7.7 (1.6) elite, −2.8 (0.8) boss; Bell Buoy played 2.0 → 3.3 times a fight | Interaction ≤ −3 HP on the elite; more Bell Buoy plays a fight. Relight + Fan the Wick measured no pair (+3.5), so the card brought back must be worth a card and an energy. |
| 2 | Ebb Tide + Daybreak, Searchlight or Salt Spray | Fire the big card just played again, for a 0-cost card | pairs: Daybreak −4.0 (2.6) elite; Salt Spray −3.3 (1.4) boss | At 120/cell, negative on the boss for Salt Spray and on the elite for Daybreak |
| 3 | Candle End + Spark Shower | Grit adds to every hit, and Spark hits 3 times | turns (as Strike the Match): −6.9 (1.4) expert, −6.2 (1.4) c3 | Interaction ≤ −4 at the Act 2 boss with both players |
| 4 | Candle End + Tern | The same rule, with two hits | turns: −5.4 (1.3); −5.9 (1.5) at the final numbers | ≤ −3 |
| 5 | Pyre + Spark Shower | The exhausted pile becomes Grit, and the hits cash it | turns: −8.7 (1.5) | ≤ −4; Spark's damage a turn rises with the exhausted count |
| 6 | Kindle + Moth Swarm | Energy becomes Grit, and 5 hits multiply it | pairs, 120/cell: −6.0 (1.3), −3.0 (0.9) in the mid deck; 0.0 (2.1) in the core deck at the Act 3 boss | Negative in a mid-run deck. Also test with banked energy (Oil Flask, Tide Clock): expect a larger effect. Confirm the core-deck null. |
| 7 | Kindle + Hatch | Hatch's temporary Swarm cashes Kindle's Grit. Hatch names Swarm, not Kindle. | pairs: −3.8 (2.0), −3.5 (1.5) | At 120/cell, ≤ −2 |
| 8 | Last Drop + Spark Shower | Last Drop turns 0 or 1 energy into the wick's exact 1 every turn, and the hits cash the Grit | turns: −4.9 (1.4) | ≤ −3; the share of turns banking Grit rises |
| 9 | Last Drop + Candle Stub | End on exactly 1, carry it, and start the next turn on 4 | turns (as Wax Seal): −4.0 (1.2); the pair +7.5 HP against base | ≤ −2 |
| 10 | Candle Stub + Moth Swarm | The carried 1 keeps the wick lit every turn, and the 5 hits cash it | pairs, 120/cell: −2.0 (1.2), −2.3 (0.8) | ≤ −1.5 on the boss |
| 11 | Oil Flask + Moon Jar | Hold the jar (Pocket) for the turn the oil lands | pairs, 120/cell: −4.3 (1.3), −2.1 (0.8) | ≤ −2; Moon Jar's damage a play rises |
| 12 | Low Tide + Moon Jar | The same hold, from a Block card | pairs: −0.1 (2.2) elite, −4.1 (1.4) boss | Negative on the boss only |
| 13 | Shatter + Live Ember | Each Flashbulb Exhausts itself, which Shatter never says | turns: −8.7 (1.7) | ≤ −4 |
| 14 | Moon Glass + Echo Chamber | Exposed multiplies each of the three hits | pairs, at 2 Exposed: −5.4 (2.4), −3.2 (1.5) | At 120/cell, ≤ −2. At 1 Exposed (with Spark) it was not a pair, so keep 2. |
| 15 | Moth to the Flame + Tern or Spark Shower | Health becomes Grit, and the hits cash it | routes p14 (3 self-Bleeding; now 2): −6.8 (2.1), −11.0 (2.7) at Act 1 | Negative. Alone it costs HP, so check the pair holds at 2 Bleeding. |
| 16 | Lantern Swing + Flashbulb and Marsh Wisp | Free cards reach "3 or more", so Swing refunds its own energy | pairs, 120/cell: −3.2 (1.4) elite, +0.1 boss | Negative on the elite |
| 17 | Lamp Oil + Dawn Chorus | Order: the oil first, then draw by energy | turns: −4.2 (1.5); the pair +11.6 against base | ≤ −2. Lamp Oil + Moth Rain measured additive (+1.8), so do not claim it. |
| 18 | Tide Clock + Lighthouse | Five energy a turn pays a 3-cost card | turns, with heavy cards at first numbers: −4.0 (1.6) | Negative at the Act 3 boss with the final Lighthouse |
| 19 | Sounding Line + Spark Shower | Each status becomes Grit, and each hit uses it | turns: −3.1 (1.3) | ≤ −2 |
| 20 | Gutter + Oil Flask | Empty the lamp now for Gutter's full 18, and refill next turn | argued | Gutter's damage a play and the turn after; a 2x2 at the Act 2 boss |
| 21 | Singe after Block (Cocoon, Low Tide, Driftwood) | The Block pays the self-hit | argued; mechanism checked by turns (Block 6 → 2, health unchanged) | Singe's HP cost a fight with and without early Block |
| 22 | Kindling + Soot | Burn Hard's junk. It then counts for Live Ember, Cinder Coat, Daybreak, Hot Coals, Ash Urn and Ash Pan. | argued | On Hard decks holding Soot: Live Ember's damage and the exhausted count by turn 3 |
| 23 | A 2-cost card (Searchlight, Daybreak, Sea Fire, Ship's Bell) + the wick | Spending 2 of 3 energy leaves exactly 1 | argued | The share of turns banking Grit in decks with two or more 2-cost cards |
| 24 | Wind Chime + Shatter or Hatch | Free plays raise the played count | argued (planner's relic) | Wind Chime's damage a turn with and without |
| 25 | Slack Water + Lighthouse or Moon Jar | A quiet turn gives 1 energy, then a big one | argued (planner's relic) | Big-card plays a fight; HP at the Act 3 boss |
| 26 | Ember Pot + Candle Stub | End on 1: 4 damage to every enemy, the wick's Grit, and the 1 carries | argued | Ember Pot damage a fight with and without Stub |
| 27 | Relight + Kindle, Pyre or Bellows | Fire the Grit maker twice | argued | Most Grit held; HP at the bosses |
| 28 | Night Watch + Afterglow or Arc Lamp | Two more cards next turn, so more cards played | argued | Cards played a turn on the turn after Night Watch |
| 29 | Tide Mark + Ship's Bell or Driftwood | Put the answer on top for the turn it is needed | argued | Ship's Bell aimed at High water; HP at the Act 3 boss |

19 are measured (1 to 19), and 10 are argued (20 to 29).

**Pulls and anti-synergies the checker should also confirm:**

- Long Night hides intents, which blinds Ship's Bell and Driftwood.
- Kindle competes with First Light and Fresnel Lens for the same energy.
- Gutter pays for ending on 0, and the wick pays for ending on 1.
- Lamp Oil wants to go first, and Afterglow wants to go last.
- Ember Pot and Slack Water work against Wind Chime.

**Stated pairs that are part of the design but not counted above:**

- Kindling + Live Ember: turns −9.1 (1.4); pairs as Bonfire, −5.4 (1.3) at 120.
- Fish Hook + Live Ember: routes p22.
- Signal Rocket + Live Ember: pairs −7.0 (2.2).
- Smoke Signal + Live Ember: pairs −5.7 (2.4).
- Brine Lash with Salt Spray and Broken Glass: turns −10.5 (1.6) and −10.9 (1.7).
- Salt the Wound with Bleeding makers: routes p5.
- Brine Barrel with Bleeding makers: routes p6, −8.6 (1.8); c3 −4.6 (1.6).
- Corposant with Ghost Light and Salt Fog: routes p9.
- Plumb Line and Bellows with Candle End: turns −10.5 and −8.2.
- Glass Chimney with Kindle and Spark: pairs −3.6.
- Ash Flurry with Kindling: pairs −3.8.
- Long Night with Moon Glass and many hits: routes p20, −6.2 (2.5).
- Kingfisher played twice.
- Fog Lamp with Long Night.

**Measured with no pair.** Do not claim these:

- Wingbeat ×3 with Afterglow ×2 (routes p23).
- Flotsam with Bell Buoy.
- Singe with Mist Veil.
- Oil Flask with Fresnel Lens.
- Lamp Oil with Moth Rain (additive).
- Brine Barrel with Salt the Wound.
- Relight with Fan the Wick.

## 9. What the builder builds outside the card data

**Packages: no change.** Every op, count, condition, trigger and static used is live in Mothlight (the map, section 2).
Other games are untouched. The game-local work is below, and each item needs its own test.

1. **`games/mothlight/content/cards.ts`.**
   - Widen `card()` to take Pocket, an upgrade cost and an explicit kind, as the turns designer's `Opts` does. Or use
     plain objects.
   - Add the 50 cards and give Cinder Coat Exhaust.
   - Add the 15 relics, with Slow Match among `lanterns`, so `firstChoice.relics` holds four.
   - Copy the data from `moth-pool-plan.pool.json`.
   - `addCard` (Shatter, Hatch) is not on `OPS_ALLOWED_IN.card`. It works on a card, and only the first game's tests
     read that list. Confirm that no Mothlight lint trips on it.
2. **`games/mothlight/mechanics/wick.ts`.** The working copy is `plan/game.ts wickPlan`.
   - **`cardOp` with `relight` and `ebb`.** Each moves one card with core's `toHandOrDiscard`:
     `piles.exhausted.at(-1)` and `piles.discard.at(-1)`.
     - The pile is read while the playing card resolves, so Relight never returns itself.
     - A full hand sends the card to the discard pile.
     - The words: "put the card you last Exhausted into your hand" and "put the top card of your discard pile into
       your hand".
     - Relight must keep cost 1 and Exhaust, and Ebb Tide must keep Exhaust. Without these, two copies loop (pairs,
       section 9).
     - Tests:
       - Relight returns the last exhausted card and not itself.
       - Ebb Tide returns the discard pile's top card.
       - A full hand sends the card to discard.
       - Both do nothing on an empty pile.
     - Also check whether the module's `writes` must name the piles.
   - **`hooks.turnEnd` fires the turnEnd triggers after the wick's own check,** with `fireAtOnce(es, { on: "turnEnd" })`
     from `packages/mechanics/src/case/steps.ts`. This is an import, not a change, and it is the same call the case
     module's `spend.ts:103` makes. Today no turnEnd trigger fires in Mothlight. Ember Pot, Wind Chime and Slack Water
     need it.
     - Test: a turnEnd relic fires once a turn, after the wick, and reads the turn's energy and played count.
     - The scripted fight did this: Ember Pot at 4 energy plus Wind Chime after 1 card dealt 16 + 2 = 18.
   - **`cardText`** for Echo Chamber, Shatter and Tallow, at both tiers. The words are in section 4.
     - `cardText` replaces the whole face, keywords included, and also the live numbers a card in hand shows. Echo
       Chamber in hand will show its fixed words.
     - Test: the three faces read as written.
3. **Client (`games/mothlight/client/`).**
   - Add `words.keywords` entries in `index.tsx` for Pocket, Exhaust and Hesitate. Today the list holds Block, Exposed,
     Grit, Shaken and Bleeding.
   - Make `intentOf` in `table.tsx` show a Hesitate chip. Today it ignores `i.hesitate`. Copy Beast's
     `if (i.hesitate) return { chips: [{ glyph: "lost", ... }] }`, with a glyph Mothlight has.
   - Long Night's hidden intents already show (`intentsHidden`).
   - Check that Shatter's and Hatch's added cards arrive in hand on the fight screen.
   - The page sweep (`client/test/pages.test.tsx`) covers every new face with no picture work, because `badge()` draws
     from the id.
   - Optional and cosmetic: let `badge()` give the shield mark to Block keys `lowtide`, `drift`, `watch`, `tallow` and
     `fogbank`.
4. **Words for Slack Water.** Use the relic's `says` with the wanted words in section 5, or accept the renderer's.
5. **Gates before handing over:**
   - `pnpm exec vitest run games/mothlight/test`.
   - The client tests.
   - `node packages/sim/bin/loops.ts 20000 1 --game mothlight`: 0 loops. The plan's copy found 0 in 20,000 trials.
   - `node packages/sim/bin/coverage.ts 3000 300 500 --game mothlight --workers 2`: every new card played and every
     new relic fired.
   - `pnpm game --game mothlight --workers 2`. At this branch's base it fails only on Beast's and Delve's hooks (the
     map, item 11).
   - Note the new pool and its measures in `docs/yard/mothlight/README.md`.

**What this costs other games: nothing.** `wick.ts` and the Mothlight client belong to Mothlight alone.

## 10. Measures for the tuner (and what the checker should try to break)

Whole runs need forced picks. Every unforced player drafts by the same linear table, and that table cannot see these
synergies. It scores `mech`, `addCard`, `topdeck`, `exhaustFromHand` and Pocket as "misc". So take rates will say
nothing about Relight, Ebb Tide, Hatch, Shatter, Kindling, Pyre, Tide Mark, Flotsam, Moon Jar or Ship's Bell.

Use these players:

- c3 (`--bot c3`), the strongest unforced player.
- Forced arms (`card-arms.ts --prefer`, `sim:ab --prefer`).
- Fixed decks (`sim:damage fight` with `map/tools/make-builds.py` and `fight-by-build.py`).

Use fresh seeds from confirm 100 up (the map, item 9). Run at most 2 workers.

1. **The fire gate.** Every new card is played and every relic fires in self-play. Run `coverage.ts` and a play rate
   per card dealt in its route deck. Flag any card played in fewer than 20% of the fights it is in hand.
   - Known risks:
     - Relight and Ebb Tide (a `mech` op).
     - Moon Jar and Ship's Bell (Pocket).
     - Kingfisher (`if`).
     - Lighthouse (cost 3).
     - Gutter (0 damage at full energy).
     - Bellows and Salt the Wound (late).
     - Slack Water (asks for a short turn).
   - A card the bot never fires is not done (HYPERDRAFT `CLAUDE.md`).
2. **The 29 synergies of section 8.**
   - Run each as a 2x2 at 120 fights a cell with c3, in the pairs designer's mid deck and in the map's core deck, at
     the cases named.
   - Report the interaction with its se against the expected sign. A pair whose interaction is not below 0 by 2 se in
     either deck is refuted.
3. **One deck per route, and the bridges.**
   - Build Wick, Ash, Trail, Lamp, Brine, Fog, Salt-and-Fog, Ash-and-Wick and Lamp-and-Wick decks of 26 cards each,
     with route relics.
   - Play them into the Act 2 and Act 3 bosses, 40 a cell, with c3 and the expert.
   - Report deaths, HP, turns, damage a turn, most Grit and Bleeding share.
   - The bar: every route does at least as well as today's Energy deck at the Act 3 boss (21 deaths of 30). The best
     routes come near today's Trail and Spread decks (1 and 4). None is a wall (next item).
   - Today's comparison decks: Trail 1, Spread 4 and Energy 21 deaths of 30, and the Block wall 0 (routes, section 6).
4. **Wait in safety.** Play these at the Act 3 boss:
   - The corrected-pick wall with Cinder Coat's Exhaust.
   - The same wall with Low Tide ×2, Night Watch, Tallow, Driftwood, Fog Bank ×2, Ship's Bell ×2 with Relight ×2,
     Long Night and Brine Barrel.

   The bar: no deck's boss fight both lasts longer than the old wall's and loses less health than it. The old wall's
   fights lasted 6.6 turns in the map's runs and 8.7 in the routes designer's fixed fights. They cost 12 to 13 HP.

   If a deck passes that bar, fix it with a price, never a cap. Ship's Bell's cost and Pocket, and Long Night, come
   first.
5. **Whole runs on Hard, forced by route.** Use card arms with `--prefer` set to each route's commons and uncommons,
   with c3 and the expert, 100 runs or more.
   - Report wins by act and HP as each boss starts, against today's baseline: expert 37%, c3 54%, and corrected picks
     99.5%.
   - Hard must be tuned against the strongest play found. That is another seat's work, but this measure finds the
     play.
6. **Sameness.** Measure with c3 and with the forced-route arms:
   - Deck likeness: today 0.528 for the expert on Hard and 0.521 for c3.
   - The share of winning runs holding Twin Flint, Star Chart and North Star: today 100%.
   - Twin Flint's share of lantern picks: today 200 of 200.
   - The core-six share: today 88%.
   - Normal fights won on turn 1: today 83.6% on Hard.

   The pool should lower each. A drop that shows only in forced arms is the drafter's limit, not the pool's.
7. **The wick rate.** The share of elite and boss turns that bank Grit. Today it is 12 to 16% for the expert. Measure
   it in the Wick deck and in the forced-Wick runs.
8. **Price arms.** Tune down from strong, and fix nothing strong with a cap.
   - Spark Shower at 3 damage 3 times against 4 damage 3 times, in the Wick deck.
   - Fireflies at 2 damage 3 times against 3 damage 3 times. Raise both together, or neither.
   - Ship's Bell at cost 2 against cost 1, and with Pocket against without.
   - Low Tide and Oil Flask, both strong alone.
   - Lamp Wick at 7 damage against 9.
   - Glass Chimney at 4 Grit against 6, and Ash Urn at 4 cards against 6.
   - Wind Chime at 2 a card against 1.
   - Kingfisher, Brine Lash and Ash Flurry at common.
   - Sea Fire at cost 2.
9. **Relic forks.**
   - At the boss choice: North Star against Tide Clock, Coral Crown and Long Night, by route deck.
   - At the lantern choice: Twin Flint against Slow Match, Oil Jar and Hot Coals, as take shares under forced routes.
10. **Words and screens.**
    - The page sweep passes, with every face as section 4 prints it.
    - The Hesitate chip shows on the enemy plate.
    - The Pocket, Exhaust and Hesitate tooltips show.
    - Added cards arrive in hand.
11. **Recount the shares** with `plan/share.py` after the build, against section 6.

## 11. What was checked here, and the limits

**Faces.**

- Every card and relic renders through core's renderer (`plan/texts.out`).
- Kindle and Bellows read the same at both tiers. Their upgrade changes only the cost. Ship's Bell and Salt the Wound
  are the same.

**Loops.** The sim's `findLoops` ran on the plan game (pool plus the scratch wick):

- 20,000 trials with no relics held and 20,000 with starter fillers.
- **0 loops and 0 flagged** (`plan/loops-final.out`, about 4 minutes at a load average of 134).
- Dark Water was cut by reasoning, before the run, as a likely loop with Last Drop in a thin deck.

**Scripted fights** (`plan/checks.out`, `plan/checks2.out`):

- Relight returned Bell Buoy to the hand.
- Ebb Tide returned Broken Glass.
- Ember Pot and Wind Chime fired at the end of the turn for 18.
- Ship's Bell stayed in hand through a turn end (Pocket), and its target's intent became Hesitate.
- Gutter dealt 0 at 3 energy.
- Tallow played on the last energy refilled it, and the turn ended with Grit 2.
- Kindle gave 2 Grit.
- Hatch's Swarm hit 5 times for 3.
- Lamp Oil then Moth Rain hit 5 times for 4.
- Shatter's Flashbulbs counted toward Ash Flurry.
- Sounding Line with Salt Fog on two foes gave 4 Grit.
- Cinder Coat exhausted.
- Ash Pan's trigger was not reached in its script. Its shape is Hot Coals', which works.

**Limits.**

- **No synergy was re-measured here.** Every measured number in section 8 is a designer's, taken in fixed decks against
  fixed fights.
- **Some faces differ from what was measured:**
  - Fireflies is at 2 damage 3 times.
  - Ship's Bell has a cost of 2 with Pocket.
  - Moon Glass, Brine Lash, Kingfisher, Ash Flurry, Tallow, Hatch, Corposant and Ship's Bell changed rarity.
  - Five cards and relics are the planner's own and unmeasured: Sea Fire, Wind Chime, Slack Water, Ash Pan, and Ash
    Urn at 4.
- **The search's leaf limits what the bots show.**
  - It scores Grit at 2 a stack, Bleeding at 1 a stack, and a delayed effect at a flat 3.
  - It does not score the exhausted pile.
  - So Wick, Brine and Ash will read low under the bots. Use c3, and a Grit-aware evaluation for the Wick (pairs,
    section 8: `--eval playerStatus.grit=5`).
- **The machine was loaded** (load average 97 to 134) while this was written. The loop run took about 4 minutes.
