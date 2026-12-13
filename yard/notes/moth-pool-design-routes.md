# Mothlight card pool: routes (designer's seat, 2026-12-13)

The routes designer's proposal for the card-breadth run. No game file is changed. Every card and relic below was built
in memory on top of Mothlight and played by the workspace's own fight players. Progress notes:
`moth-pool-design-routes.notes.md` beside this file.

Scratch (called `routes/` below):
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/routes/`

- `routes/designgame.ts` is Mothlight plus every proposal, as data in the engine's own shapes. An implementer can copy
  each entry. Its `x_` cards and Spare Wick are test-only variants (rarity special).
- `routes/pairs.ts` plays fixed decks into fixed fights through the sim's own `fightBuilds` job on 2 workers.
- `routes/texts.ts` and `routes/vocab.ts` print each face as the renderer words it and as engine vocabulary.
- `routes/loops.ts` runs the sim's loop finder over the design.
- `routes/out/` holds every measurement (`*.txt` tables, `*.json` fights).

## 1. Summary

- **33 cards and 9 relics in four new routes.** Each route has makers, payoffs and bridges into the others. None needs
  a package change. One card, Haunting Bell, is a Habit, and the Mothlight client needs a little work to show Habits.
- The four routes:
  - **Steady Flame**: keep Grit and hit many times.
  - **Slow Burn**: feed Bleeding, double it and read it.
  - **Lamp Keeper**: hold cards and carry energy to the turn you choose.
  - **Fog Bank**: put different statuses on one enemy, and time the control.
- **Each route pulls against today's one long first turn.** Steady Flame asks you to leave energy unspent. Slow Burn
  deals its damage in the enemies' turns. Lamp Keeper moves the big turn later. Fog Bank's statuses drop each turn and
  must be kept up.
- **Measured.** 19 pairs were played together and apart, in fixed decks against fixed fights (section 5). Five
  unstated pairs beat the sum of their parts:
  - Grit makers with multi-hit cards. c3 repeated it.
  - Moth to the Flame with multi-hit cards.
  - Long Night with Lighthouse Glare.
  - Ash Moth with multi-hit cards.
  - Brine Barrel with Bleeding makers. c3 half repeated it.

  Three stated pairs did as well:
  - Bleeding makers with Salt the Wound and Brine Lash.
  - Fish Hook with Live Ember.
  - Corposant with status makers.

  Eight pairs showed no interaction at the bot's level of play. Section 5 lists them as measured nulls, not as
  synergies.
- **Whole decks.** Each route's deck was played into the Act 2 and Act 3 bosses next to today's deck kinds
  (section 6). At the Act 3 boss on Hard:
  - Slow Burn, Lamp Keeper and Fog Bank died 7 to 13 times of 30. That is between today's Spread deck (4) and Energy
    deck (21).
  - A Salt-and-Fog bridge deck died 0 times of 30.
  - Steady Flame stood only after its numbers rose a tier: 5 deaths of 30, at 153 damage a turn. It did so with Coral
    Crown and Star Chart, not today's North Star, which every winning run holds now.
  - Today's decks for comparison: Trail 1, Spread 4, Energy 21, the Block wall 0.
- **Today's drafter would never pick most route payoffs** (section 8). A whole-run measure of these routes must force
  picks or fix the drafter first.

## 2. Why routes, and what each must pull against

From the map (`moth-pool-map.md`):

- The three counts (energy left, cards played this turn, cards exhausted) all pay for the same long first turn.
- No card reads Grit, Block or a status. Each status has one maker.
- The wick is unused: the expert banks Grit on 12 to 16% of elite and boss turns.
- The strongest deck found is a Block wall that waits in safety.

So each route below:

1. pays for a different shape of fight from the long first turn;
2. has at least two decisions inside a fight and one late in a run;
3. is not one count stacked higher, or if a count does grow, something spends it, caps it or makes it cost each turn;
4. adds no Block that grows with a count, so it adds nothing to the wall.

## 3. The four routes

### 3.1 Steady Flame: keep a small flame and hit often

**What it pays for.** Holding back. End your turn on exactly 1 energy and the wick gives +2 Grit for the fight. Grit
adds 1 to every hit, so many small hits cash it in. Nothing on a multi-hit card names Grit. The rule does the work.

- **Makers:**
  - the wick itself
  - Candle End, Trim the Wick, Moth to the Flame, Ash Moth
  - the relics Tinder Box and Glass Chimney
  - Blue Flame and Coral Crown, which exist today and are never held
  - Marsh Wisp (existing), which lands you on exactly 1 after you spend everything
- **Payoffs:**
  - unstated: Wingbeat, Storm Petrels, Pilot Light, Lantern Swing, Moth Swarm (makes Wingbeats), Barnacle Rake, and the
    existing Spark Shower and Echo Chamber
  - stated: Bonfire (double your Grit)
- **Bridges:**
  - Wingbeat and Moth Swarm, to Trail: they are 0-cost cards, so they raise the played count.
  - Ash Moth, to Ash: its Grit is the exhausted count.
  - Barnacle Rake, to Slow Burn: 3 hits and Bleeding.
  - Lighthouse Glare and Ghost Light, to Fog Bank: Exposed multiplies each Grit-boosted hit.
  - Low Tide, to Lamp Keeper: 1 energy now for 2 next turn.
- **Decisions in a fight:**
  - Each turn: spend the last energy, or keep it for Grit. Grit is worth most early in a fight and least when the
    enemy is nearly dead, so the answer changes as the fight goes.
  - Moth to the Flame trades health for Grit on every play.
  - Bonfire: double early and every later wick turn adds to a doubled base; double late and fewer hits are left to use it.
  - Which hits to take: many small ones (Grit) or one large one (Exposed).
- **Late in a run:**
  - The boss relic. North Star makes the wick cost 1 of 4 energy, not 1 of 3. Coral Crown gives 4 Grit at once. Long
    Night keeps Exposed up, so every Grit hit is half again as large.
  - Bonfire and Ash Moth are rares that pay only in a built deck.
  - Which upgrade: Wingbeat gains 2 a play, Storm Petrels 4.
  - Measured (section 6.4): a Flame deck that takes Coral Crown and Star Chart died 5 times of 30 at the Act 3 boss.
    With today's Star Chart and North Star it died 13 times.
- **Why it is not one count stacked higher.** Grit rises only on the turns you give up energy for it, or pay health
  for it. It pays only through the hits you draw. Grit never falls within a fight, so its price is the energy each turn
  and the card slots the makers take.
- **Wait in safety.** No Block grows with Grit. The Flame deck holds no Block card but Salt Spray, and it must kill
  the Act 3 boss in about 4 turns or die (section 6.4).

### 3.2 Slow Burn: cut deep, then let the sea do it

**What it pays for.** Damage in the enemy's turns, past its Block. Bleeding loses 1 stack each time it hurts, so a
stack must be fed, doubled or read before it fades.

- **Makers:**
  - Salt Spray (existing), Broken Glass, Fish Hook, Brine Squall, Shingle, Barnacle Rake, Salt Fog
  - the relics Salt Crust and Brine Barrel
- **Payoffs:**
  - stated: Salt the Wound (double the target's Bleeding), Red Tide (double each enemy's), Brine Lash (reads Bleeding)
  - unstated: Brine Barrel. Its 1 a turn cancels the drop, so a stack stops shrinking (measured p6). A doubled stack
    should then stay doubled, but Barrel with Salt the Wound showed no interaction (p19).
- **Bridges:**
  - Shingle, to Trail: its Bleeding grows with cards played this turn.
  - Fish Hook, to Ash and Trail: a 0-cost card that Exhausts.
  - Salt Fog, to Fog Bank: two statuses on every enemy.
  - Barnacle Rake, to Steady Flame: 3 hits.
- **Decisions in a fight:**
  - Feed, double or read, and when: doubling a small stack wastes the rare, and reading it then leaves less to tick.
  - Which enemy, in two-foe fights.
  - Play Bleeding on the turn the enemy shells up (Tuck in, Sink, Low water). Its Block eats a hit but not Bleeding.
    Nothing on the card says so.
  - Shingle is worth more at the end of a long turn, so card order matters.
- **Late in a run:**
  - Salt the Wound and Red Tide earn a slot only with three or more makers.
  - Is there enough burst left for normal fights? Today 84% of Hard normal fights are won on turn 1. A slow deck pays
    for that in health.
  - Brine Barrel or a common relic.
- **Why it is not one count stacked higher.** The stack decays every enemy turn. Reading it (Brine Lash) and doubling
  it (Salt the Wound) pull on the same stack at different times.
- **Wait in safety.** Bleeding still needs the deck to survive while it works. The stall line, Bleeding with Fog
  Bank, Long Night and Ship's Bell, is measured in section 6.3.

### 3.3 Lamp Keeper: save the light for the dark hour

**What it pays for.** A turn you choose in advance. Pocket keeps a card in hand. "Next turn" effects carry energy and
cards forward. Still Water keeps the whole hand.

- **Makers:**
  - Low Tide, Banked Coals, Glass Float, Message in a Bottle
  - the relics Tide Clock and Lantern Hook
  - Oil Jar (existing)
- **Payoffs:**
  - Hooded Lantern (an energy hit you can hold) and Beacon Fire (an energy sweep)
  - today's energy readers: First Light, Fresnel Lens, Mist Veil, Sun Fleck
  - held answers: Ship's Bell (Hesitate the big hit) and Driftwood (held Block)
- **Bridges:**
  - Low Tide, to Steady Flame and to the Energy deck.
  - Ship's Bell, to Fog Bank: control.
  - Banked Coals, to Trail: more cards next turn.
  - Hooded Lantern, to the Energy deck.
- **Decisions in a fight:**
  - What to hold and what to play.
  - When to cash the banked turn.
  - Which intent to Hesitate: the Act 3 boss's High water (34 on Hard) or Shipwreck (9 x4).
  - Hand space. The hand holds 10 cards, and Pocket cards compete with Star Chart's two extra draws.
- **Late in a run:**
  - Still Water against Star Chart: one keeps the hand, the other fills it.
  - Lantern Hook against Oil Jar.
- **Why it is not one count stacked higher.** It has no count. It is timing.
- **Wait in safety.** Ship's Bell is the strongest single card measured (section 5). It Exhausts, so each copy skips
  one enemy turn a fight.

### 3.4 Fog Bank: blind them, then strike the blinded

**What it pays for.** Different statuses on one enemy, kept up together:

- Corposant reads how many statuses the target has.
- Sounding Line and Fog Lamp ask for Exposed and Shaken both to be up.
- Haunting Bell pays for each status you apply.

Each status does a different job. Exposed makes hits on the enemy larger, Shaken makes its hits smaller, and Bleeding
works over time.

- **Makers:**
  - Fog Bank, Lighthouse Glare, Ghost Light, Salt Fog
  - existing: Fog Horn, Prism, Salt Spray
  - every Bleeding maker
- **Payoffs:** Corposant, Haunting Bell, Sounding Line, Fog Lamp, Long Night.
- **Bridges:**
  - Salt Fog and Broken Glass, to Slow Burn.
  - Lighthouse Glare and Ghost Light, to Steady Flame: Exposed on the multi-hit turn.
  - Ship's Bell, to Lamp Keeper.
- **Decisions in a fight:**
  - Which status next.
  - Exposed and Shaken drop each turn, so keeping three up is a rotation, not a stack.
  - Spend the turn's Shaken on the big intent, and Exposed on your burst turn.
- **Late in a run:**
  - Long Night (boss): Exposed and Shaken stay, but you cannot see what enemies intend. That blinds your own Ship's
    Bell.
  - Haunting Bell pays only with several all-enemy makers.
- **Why it is not one count stacked higher.** The count stops at 3, the statuses an enemy can hold, and it falls each
  turn unless you keep it up.
- **Wait in safety.** Shaken on every enemy, kept by Long Night, cuts enemy hits by a third for the whole fight.
  Section 6.3 measures it.

## 4. Cards and relics

Shared notes:

- **Words.** "Face" is the renderer's own text (`routes/texts.ts`). A new card needs no words of its own.
- **Vocabulary.** It is `ops.ts`. `x2` means `times: 2`. `a+bxN` is the Amount `{ base: a, per: b, of: N }`.
  `bleedingOn(chosen)` is `statusStacks bleeding chosen`. `gritOn(player)` is `statusStacks grit player`.
- **Kind.** The card is an attack when it deals damage or puts a status on the chosen enemy (the `card()` helper in
  `content/cards.ts`).
- **No engine change** unless the line says so. "Holding" says what keeping the card costs: a slot, a turn's energy or
  health.

### 4.1 Steady Flame

| Card | Rarity, cost | Base (engine) | Upgrade | Face | Strong with |
|---|---|---|---|---|---|
| Candle End | common, 0 | `exhaust; gainGrit 2` | gainGrit 3 | Gain 2 Grit. Exhaust. | Every multi-hit card (unstated); Live Ember, Cinder Coat and Daybreak, since it Exhausts (stated); Afterglow and Arc Lamp, since it costs 0 (unstated) |
| Trim the Wick | uncommon, 1 | `exhaust; gainGrit 3` | gainGrit 4 | Gain 3 Grit. Exhaust. | Multi-hit (unstated, measured p1); Bonfire (stated) |
| Moth to the Flame | uncommon, 0 | `gainGrit 2; applyStatus bleeding 2 player` | gainGrit 3 | Gain 2 Grit. Gain 2 Bleeding. | Multi-hit (unstated, measured p14). It costs 3 health a play, past Block. |
| Ash Moth | rare, 1 | `exhaust; gainGrit 0+1xexhausted` | gainGrit 1+1xexhausted | Gain Grit equal to the number of cards Exhausted this encounter. Exhaust. | Trail and Ash decks, which exhaust 4 to 10 cards (stated count); then any multi-hit card (unstated) |
| Wingbeat | common, 0 | `damage 3 x2 chosen` | damage 4 x2 | Deal 3 damage twice. | Grit (unstated); Afterglow, Arc Lamp, Sea Foam, Echo Chamber and Shingle, since it costs 0 (unstated) |
| Storm Petrels | uncommon, 1 | `damage 3 x4 chosen` | damage 4 x4 | Deal 3 damage 4 times. | Grit, 4 hits for 1 energy (unstated); Long Night with Exposed (unstated) |
| Pilot Light | common, 1 | `damage 3 x2 chosen; block 4` | damage 4 x2 | Deal 3 damage twice. Gain 4 Block. | Grit (unstated). The route's Block card, and flat. |
| Lantern Swing | common, 1 | `damage 3 x2 allEnemies` | damage 4 x2 | Deal 3 damage to all enemies twice. | Grit, on each hit on each enemy (unstated); two-foe fights |
| Moth Swarm | rare, 0 | `addCard moth_wing temporary` | adds an upgraded Wingbeat | Add a temporary Wingbeat to your hand. | Grit, since each Wingbeat it makes is 2 more hits for the fight (unstated); the played count (unstated). Holding it costs no energy. Each play leaves one more Wingbeat in the deck for the fight. |
| Bonfire | rare, 1 | `exhaust; gainGrit 0+1xgritOn(player)` | cost 0 | Double your Grit. Exhaust. | Every Grit maker and the wick (stated) |

### 4.2 Slow Burn

| Card | Rarity, cost | Base (engine) | Upgrade | Face | Strong with |
|---|---|---|---|---|---|
| Broken Glass | common, 1 | `applyStatus bleeding 3 chosen; damage 5 chosen` | 4 Bleeding, 7 damage | Apply 3 Bleeding. Deal 5 damage. | Salt the Wound and Brine Lash (stated, measured p5); Brine Barrel (unstated, measured p6) |
| Fish Hook | common, 0 | `exhaust; applyStatus bleeding 2 chosen` | 3 Bleeding | Apply 2 Bleeding. Exhaust. | Live Ember and the other Ash readers (stated, measured p22); Salt the Wound (stated); the played count, since it costs 0 (unstated) |
| Brine Squall | uncommon, 1 | `applyStatus bleeding 3 allEnemies` | 5 | Apply 3 Bleeding to all enemies. | Red Tide (stated); Haunting Bell, which triggers once per enemy (stated on the Bell); two-foe fights |
| Shingle | uncommon, 1 | `applyStatus bleeding 2+1xplayedThisTurn chosen` | 2+2xplayed | Apply 2 Bleeding, plus 1 for each card you played this turn. | The Trail engine: Bell Buoy, Fan the Wick, Wing Dust, Wingbeat (stated count) |
| Barnacle Rake | common, 1 | `applyStatus bleeding 2 chosen; damage 2 x3 chosen` | 3 Bleeding | Apply 2 Bleeding. Deal 2 damage 3 times. | Grit (unstated); the Bleeding payoffs (stated) |
| Salt Fog | uncommon, 1 | `applyStatus bleeding 2 allEnemies; applyStatus shaken 1 allEnemies` | 3 Bleeding | Apply 2 Bleeding and 1 Shaken to all enemies. | Corposant (stated, measured p9); Red Tide (stated) |
| Brine Lash | uncommon, 1 | `damage 3+2xbleedingOn(chosen) chosen` | 3+3x | Deal 3 damage, plus 2 for each Bleeding on the target. | Every Bleeding maker (stated, measured p5); Grit and Exposed, since it is a hit (unstated) |
| Salt the Wound | rare, 1 | `exhaust; applyStatus bleeding 0+1xbleedingOn(chosen) chosen` | cost 0 | Double the target's Bleeding. Exhaust. | Every Bleeding maker (stated, measured p5); Brine Barrel, which stops the doubled stack shrinking (unstated; no interaction measured, p19) |
| Red Tide | rare, 2 | `exhaust; applyStatus bleeding 2 allEnemies; applyStatus bleeding 0+1xbleedingOn(chosen) allEnemies` | 3 then double | Apply 2 Bleeding to all enemies. Double each enemy's Bleeding. Exhaust. | Brine Squall and Salt Fog (stated); the wick, since it costs 2 (unstated) |

### 4.3 Lamp Keeper

| Card | Rarity, cost | Base (engine) | Upgrade | Face | Strong with |
|---|---|---|---|---|---|
| Low Tide | common, 1 | `block 4; delay[gainEnergy 2]` | block 7 | Gain 4 Block. Next turn, gain 2 energy. | First Light, Fresnel Lens and Hooded Lantern next turn (unstated). It is strong alone (p17); tune down from here. |
| Banked Coals | uncommon, 1 | `delay[draw 2; gainEnergy 1]` | cost 0 | Next turn, draw 2 cards and gain 1 energy. | Afterglow and Arc Lamp next turn (unstated) |
| Glass Float | common, 1 | `block 7; delay[draw 1]` | block 10 | Gain 7 Block. Next turn, draw 1 card. | Pocket cards, since the extra draw comes after the hold (unstated). Flat Block. |
| Message in a Bottle | common, 0 | `draw 1; topdeck 1` | draw 2 | Draw 1 card. Put a card from your hand on top of your draw pile. | The wick: park the card you cannot afford and keep 1 energy (unstated); Banked Coals (unstated) |
| Driftwood | common, 1 | `pocket; block 8` | block 11 | Pocket. Gain 8 Block. | Reading intents: hold it for High water (unstated). Flat. |
| Hooded Lantern | uncommon, 1 | `pocket; damage 3+4xenergy chosen` | 3+5x | Pocket. Deal 3 damage, plus 4 for each energy you have. | Low Tide, Banked Coals, Tide Clock and Oil Jar (unstated); the energy engine (stated count) |
| Ship's Bell | uncommon, 1 | `pocket, exhaust; changeIntent chosen hesitate` | cost 0 | Pocket. Change an enemy's intent to Hesitate. Exhaust. | The boss's big intent (unstated, measured p10); Bleeding, which still ticks while the enemy hesitates (unstated). Anti-synergy: Long Night hides the intent. |
| Beacon Fire | rare, 2 | `damage 6+4xenergy allEnemies` | 6+5x | Deal 6 damage to all enemies, plus 4 for each energy you have. | Banked energy (unstated); the wick, since it costs 2 (unstated) |

### 4.4 Fog Bank

| Card | Rarity, cost | Base (engine) | Upgrade | Face | Strong with |
|---|---|---|---|---|---|
| Fog Bank | common, 1 | `applyStatus shaken 1 allEnemies; block 4` | 2 Shaken | Apply 1 Shaken to all enemies. Gain 4 Block. | Corposant and Fog Lamp (stated); Long Night (unstated) |
| Lighthouse Glare | common, 1 | `applyStatus exposed 1 allEnemies; draw 1` | 2 Exposed | Apply 1 Exposed to all enemies. Draw 1 card. | Long Night, which keeps its Exposed up, with multi-hit (unstated, measured p20); multi-hit with Grit alone (unstated; no interaction at Grit 4, p2); Fog Lamp and Sounding Line (stated) |
| Ghost Light | uncommon, 0 | `exhaust; applyStatus exposed 1 chosen; applyStatus shaken 1 chosen` | 2 Exposed | Apply 1 Exposed and 1 Shaken. Exhaust. | Corposant (stated, measured p9); Sounding Line (stated); Ash readers (stated) |
| Corposant | uncommon, 1 | `damage 4+6xdifferentStatusesOn(chosen) chosen` | 4+8x | Deal 4 damage, plus 6 for each different status on the target. | Every status maker (stated, measured p9); Exposed, which also multiplies it (unstated) |
| Sounding Line | common, 0 | `exhaust; if statusesOnEnemies [exposed, shaken] then draw 2` | draw 3 | If Exposed and Shaken are each on at least one enemy, draw 2 cards. Exhaust. | Ghost Light; Fog Bank with Glare (stated) |
| Haunting Bell | rare, 1, **Habit** | habit: `statusApplied (to enemy) -> damage 3 subject` | cost 0 | Whenever you apply a status to an enemy, deal 3 damage to it. | All-enemy makers and Brine Barrel (stated on the Bell; none measured with the Barrel alone, p13). **Needs client work** (section 9). |

### 4.5 Relics

| Relic | Rarity | Engine | Text | Route and partners |
|---|---|---|---|---|
| Tinder Box | common | `encounterStart -> gainGrit 1` | Start each encounter with 1 Grit. | Flame; multi-hit (unstated) |
| Glass Chimney | uncommon | `turnStart, if compare gritOn(player) atLeast 6 -> gainEnergy 1` | At the start of your turn, if you have 6 or more Grit, gain 1 energy. | Flame; it pays back the wick's spare energy once Grit is high (stated) |
| Salt Crust | common | `encounterStart -> applyStatus bleeding 2 allEnemies` | At the start of each encounter, apply 2 Bleeding to all enemies. | Salt; Salt the Wound on turn 1 (stated) |
| Brine Barrel | uncommon | `turnStart -> applyStatus bleeding 1 allEnemies` | At the start of your turn, apply 1 Bleeding to all enemies. | Salt; cancels the drop (unstated, measured p6); Haunting Bell (stated on the Bell; none measured, p13) |
| Tide Clock | common | `turnStart, if turnIs 2 -> gainEnergy 2` | At the start of your turn, if it is turn 2, gain 2 energy. | Keep; the turn-2 counterpart of today's seven turn-1 relics |
| Lantern Hook | uncommon | `static endOfTurnKeep leftmost hand` | At the end of your turn, the leftmost card left in your hand that is not Junk stays in your hand. | Keep; any card becomes a Pocket card |
| Still Water | boss | `static endOfTurnKeep all hand` | Your hand is not discarded at the end of your turn. | Keep; competes with Star Chart for hand space (late decision) |
| Fog Lamp | uncommon | `turnStart, if statusesOnEnemies [exposed, shaken] -> gainEnergy 1` | At the start of your turn, if Exposed and Shaken are each on at least one enemy, gain 1 energy. | Fog (stated) |
| Long Night | boss | `static enemyStatusesStay; static hideIntents` | Exposed and Shaken on enemies do not drop. You cannot see enemy intents. | Fog and Flame; the price blinds Ship's Bell and Driftwood (unstated) |

Cut while measuring:

- **Spare Wick** ("Pocket. Gain 1 energy. Exhaust."): the bot played it exactly like Marsh Wisp (p16).
- **Low Tide at cost 2**: worse than no card (p17).
- **Snuff**, a Grit cash-out: it needed a `mech` op. Bonfire does the job with none.

## 5. Synergies

The pair measurements below were taken with the first Flame numbers (Candle End 1 Grit, Trim the Wick 2, Wingbeat 2 x2,
Storm Petrels 2 energy for 3 x4). Section 6.4 says why those numbers rose.

Measured means a 2x2 in `routes/out/`: the base deck, the base with A, the base with B, and the base with both. Each
build is played by the expert (t2) on Hard at 64 HP, 30 fights a cell, into fixed fights. The base deck is the starter
plus Soot, Fan the Wick, Marsh Wisp and Skim, unless the line says otherwise. The cases are the Act 1 elite and boss
and the Act 2 elite.

The interaction is (A+B − B) − (A − base):

- **on damage a turn.** Positive means the pair deals more than its parts.
- **on HP lost.** Negative means the pair saves more than its parts.

An effect is read only at about two standard errors.

**STATED** means one card's words name what the other card makes: Bleeding, Grit, statuses, the exhausted count or
cards played. **UNSTATED** means neither card's words name the other's thing. The pair works through a rule: Grit on
every hit, Bleeding past Block, Bleeding's drop, a 2-cost card leaving 1 of 3 energy, or a held card.

### 5.1 Measured, and the pair beat its parts

| Pair | Kind | Result |
|---|---|---|
| Grit makers (Trim the Wick, Candle End) with multi-hit (Wingbeat x2, Storm Petrels) | UNSTATED | p1: HP −5.4/−9.3/−4.2 (se 1.8/2.3/1.4), damage +1.0/+1.9/+1.6 (se 0.9/1.0/1.1). c3 repeats it (c1): HP −3.2/−3.3 (se 1.7/1.6), damage +3.0 (se 1.3) at the Act 1 boss. Grit makers alone cost health; they need the hits. |
| Moth to the Flame x2 with multi-hit | UNSTATED | p14, with 3 self-Bleeding: HP −6.8/−11.0 (se 2.1/2.7) at Act 1. Alone it costs 11 to 15 HP a fight, because the bot plays it every cycle. Its self-Bleeding is now 2. |
| Long Night with Lighthouse Glare x2, multi-hit in the deck | UNSTATED | p20: damage +1.8/+4.0/+3.1 (se 1.6/1.5/1.5), HP −6.2 (se 2.5) at the Act 2 elite. Exposed that stays makes every hit half again as large. |
| Ash Moth with multi-hit, in a deck that Exhausts | UNSTATED on the hits; the count is stated | p21: damage +4.1/+3.8 (se 2.2/2.0), HP −3.1/−7.1 (se 2.2/3.2). Only about two standard errors. |
| Brine Barrel with Bleeding makers (Salt Spray, Broken Glass x2) | UNSTATED | p6: damage +2.1/+2.5/+1.6 (se 0.9/1.0/0.6), HP −8.6 (se 1.8) at the Act 2 elite. c3 half repeats it (c6): HP −4.6 (se 1.6) at the Act 2 elite, none at the Act 1 boss. |
| Bleeding makers (Broken Glass x2, Fish Hook) with Salt the Wound and Brine Lash | STATED | p5: damage +2.9/+5.0/+4.1 (se 1.1/1.2/0.8), HP −3.1/−7.8/−4.9. |
| Fish Hook x3 with Live Ember x2 | STATED (Exhaust) | p22: damage +3.6/+7.6/+6.3 (se 1.2/1.1/1.3), HP −9.5/−11.8 (se 2.1/1.6). |
| Corposant x2 with Ghost Light and Salt Fog | STATED | p9: damage +4.8/+6.8/+3.8 (se 1.3/1.8/0.7). Corposant alone is worse than no card. |

### 5.2 Measured, strong alone (not a pair)

- **Ship's Bell x2** in the Energy deck without its relics, at the Act 2 boss: HP lost 52 to 23 (se 1.2/2.4) (p10).
  It is the strongest single card measured. Pocket's own share was 23 against 28 without Pocket (se 2.4/2.3), which is
  not significant. UNSTATED partner: the boss's big intent.
- **Low Tide x2 at cost 1**: at the Act 2 elite, deaths 28 to 0 and HP lost 64 to 30 (p17).
- **Moth Swarm x2**: at the Act 2 elite, deaths 28 to 5 (p11).
- **Salt Spray with Broken Glass x2**: at the Act 2 elite, deaths 28 to 0 (p6).
- **Ghost Light with Salt Fog**: at the Act 2 elite, deaths 28 to 2 (p9).

### 5.3 Measured, and no interaction at the bot's play

The bot's play has three limits that matter here: the expert banks Grit only to 4 to 8, its leaf scores Bleeding at 1
a stack, and it scores a delayed effect at a flat 3.

| Pair | Kind | Result |
|---|---|---|
| Lighthouse Glare with Grit makers (multi-hit in every build) | UNSTATED | p2: none. Grit reached only 4 to 5. |
| Low Tide with Fresnel Lens | UNSTATED | p3: none on damage. Each is strong alone. |
| Moth Swarm with Arc Lamp; Moth Swarm with Grit makers | UNSTATED | p11, p12: none. |
| Wingbeat x3 with Afterglow x2 | UNSTATED | p23: none. |
| Bonfire with Grit makers | STATED | p15: none at Grit 6 to 8. Argued to pay at the 10 or more a Flame deck reaches (section 6). |
| Brine Barrel with Salt the Wound | UNSTATED | p19: none. |
| Haunting Bell with Brine Barrel | STATED on the Bell | p13: none. The Bell needs many all-enemy makers. |

### 5.4 Argued, not measured

| Pair | Kind | Why |
|---|---|---|
| 2-cost cards (Red Tide, Beacon Fire, Searchlight, Daybreak) with the wick | UNSTATED | One 2-cost card from 3 energy leaves exactly 1. |
| Marsh Wisp with the wick | UNSTATED | Spend all, then +1, and end on exactly 1. Spare Wick, a Pocket copy of it, was cut because the bot played it exactly like Marsh Wisp (p16). |
| Bleeding with an enemy's Block turn (Tuck in, Sink, Low water) | UNSTATED | Block eats hits, not Bleeding. |
| Bleeding with Ship's Bell | UNSTATED | A hesitating enemy still bleeds. Section 6.3's Salt-and-Fog deck holds both. |
| Lantern Swing and Brine Squall with two-foe fights | UNSTATED | They hit each enemy, and each of Lantern Swing's hits takes Grit. |
| Barnacle Rake with Grit | UNSTATED | Same rule as the first pair in 5.1. |
| Shingle with the Trail engine (Bell Buoy, Fan the Wick, Wing Dust, Wingbeat) | STATED | Its Bleeding grows with cards played. |
| Red Tide with Brine Squall and Salt Fog | STATED | It doubles what they spread. |
| Salt Crust with Salt the Wound on turn 1 | STATED | |
| Candle End, Trim the Wick, Ghost Light and Sounding Line with Live Ember, Cinder Coat, Daybreak and Hot Coals | STATED (Exhaust) | The same shape as Fish Hook with Live Ember. |
| Hooded Lantern with Low Tide, Banked Coals, Tide Clock and Oil Jar | UNSTATED | Hold the lantern for the turn the energy arrives. |
| Message in a Bottle with the wick | UNSTATED | Park the card you cannot afford and end on 1. |
| Driftwood with reading intents | UNSTATED | Hold the Block for High water. |
| Glass Chimney with Grit; Fog Lamp and Sounding Line with Ghost Light, or Fog Bank with Glare | STATED | |
| Corposant with Exposed | UNSTATED | Exposed also multiplies Corposant's own hit. |
| Long Night with Ship's Bell and Driftwood | UNSTATED anti-synergy | You cannot see the intent you are holding them for. |
| Still Water with Star Chart | UNSTATED anti-synergy | A kept hand plus 2 more draws fills the 10-card hand. Measured as a deck (section 6): Lamp Keeper with Still Water in place of Star Chart died 25 times of 30 at the Act 3 boss, against 7. |

## 6. Whole decks: the routes against today's decks

Each deck is the starter plus Soot plus its cards, played into the Act 2 and Act 3 bosses from 64 HP. The expert plays,
on Hard, 30 fights a cell.

- **Today's decks** are the map's deck-kind medoids: the expert's Energy, Trail and Spread, and the Block wall from the
  corrected picks. Each holds Twin Flint, Star Chart, North Star and Hot Coals.
- **The route decks** share an engine of Fan the Wick x2, Marsh Wisp and Bell Buoy. In the revised ("-b") decks they
  also hold Fresnel Lens and Salt Spray, the generics any run meets. Each adds 10 to 12 route cards and one route relic,
  and keeps Twin Flint, Star Chart and North Star unless the row says otherwise.

Today's decks are final decks of winning runs, so they are survivors. The route decks are first hand builds.

### 6.1 The decks

| Deck | Cards added to the starter |
|---|---|
| Energy (today) | Arc Lamp x2, Bell Buoy, Echo Chamber, Live Ember, Fan the Wick x2, Flashbulb, Fresnel Lens x2, Salt Spray x2, Sun Fleck, Daybreak x2, Marsh Wisp; −1 Cocoon |
| Trail (today) | Arc Lamp x3, Bell Buoy x2, Cinder Coat, Fan the Wick x5, Sea Foam, Salt Spray, Daybreak x2, Marsh Wisp x3; −1 Cocoon |
| Spread (today) | Arc Lamp, Bell Buoy x2, Cinder Coat, Live Ember, Fan the Wick, Fresnel Lens, Mist Veil, Salt Spray, Skim, Daybreak x2, Searchlight, Marsh Wisp x2; −1 Cocoon |
| Block wall (today) | Bell Buoy x2, Cinder Coat, Fan the Wick x2, Sea Foam x2, Fresnel Lens, Mist Veil x3, Salt Spray x2, Marsh Wisp x2; −2 Cocoon |
| Flame-b | engine, Lens, Salt Spray, Trim the Wick, Candle End, Moth to the Flame, Wingbeat x3, Spark Shower, Storm Petrels x2, Moth Swarm; Tinder Box |
| Salt-b | engine, Lens, Salt Spray x2, Broken Glass x2, Fish Hook, Brine Squall, Shingle, Brine Lash, Salt the Wound, Red Tide; Brine Barrel |
| Keep-b | engine, Low Tide x2, Banked Coals, Hooded Lantern x2, Beacon Fire, Ship's Bell x2, Lens x2, Salt Spray, Driftwood; Lantern Hook |
| Fog-b | engine, Lens, Salt Spray, Fog Bank, Lighthouse Glare, Ghost Light x2, Salt Fog, Corposant x3, Haunting Bell, Prism; Fog Lamp |
| Salt-and-Fog | Salt-b, Fog Bank x2, Ship's Bell; Long Night in place of North Star |

### 6.2 Results (`routes/out/d1-decks.txt`, `d2-decks.txt`, `w1-wall.txt`, `f1-flame.txt`)

| Deck | Act 2 boss: HP lost | Act 3 boss: deaths of 30 | Act 3 boss: HP lost | turns | damage a turn | most Grit | Bleeding share |
|---|---|---|---|---|---|---|---|
| Energy (today) | 19.3 | 21 | 62.7 | 4.7 | 102 | 0.4 | 6% |
| Trail (today) | 4.6 | 1 | 34.0 | 4.6 | 125 | 0.5 | 4% |
| Spread (today) | 13.2 | 4 | 51.2 | 6.3 | 89 | 0.9 | 4% |
| Block wall (today) | 1.3 | 0 | 13.2 | 8.7 | 66 | 8.3 | 26% |
| Flame-b, first numbers | 32.5 | 30 | 64.0 | 4.1 | 74 | 6.5 | 5% |
| Flame-b, first numbers, route cards upgraded | 30.6 | 27 | 63.3 | 4.1 | 94 | 9.3 | 4% |
| Flame-b, first numbers, Coral Crown in place of Star Chart, Bonfire in place of Moth Swarm | 28.8 | 27 | 63.4 | 4.0 | 91 | 17.9 | 3% |
| Flame-b, first numbers, a 1-cost Storm Petrels, Ship's Bell x2, Coral Crown | 13.0 | 11 | 50.7 | 5.4 | 93 | 13.2 | 3% |
| Flame, final numbers, Coral Crown and Star Chart (section 6.4) | 22.9 | 5 | 58.1 | 3.7 | 153 | 19.0 | 1% |
| Salt-b | 25.8 | 13 | 55.1 | 4.3 | 115 | 0.5 | 42% |
| Keep-b | 6.2 | 7 | 51.0 | 7.8 | 70 | 3.8 | 8% |
| Keep-b, Still Water in place of Star Chart | 9.7 | 25 | 62.8 | 7.8 | 54 | 4.7 | 8% |
| Fog-b | 14.2 | 9 | 54.3 | 6.0 | 91 | 0.7 | 6% |
| **Salt-and-Fog** | — | **0** | 41.4 | 6.2 | 94 | 0.4 | 48% |

What it says:

- **Slow Burn, Fog Bank and Lamp Keeper already stand between today's Spread and Energy decks** at the Act 3 boss.
  Their fights have different shapes:
  - Salt-b deals 42% of its damage as Bleeding.
  - Keep-b's fights last 7.8 turns and turn on its held answers.
  - Fog-b sits at Spread's numbers with no exhaust engine of its own.
- **Salt-and-Fog, a bridge deck, is the strongest route deck: 0 deaths of 30, and not a wall.** It loses 41 HP over 6
  turns. Salt-b alone died 13 times.
- **Steady Flame did not stand with its first numbers.** Those decks banked 7 to 18 Grit and still died by turn 4. A
  Flame deck has almost no Block, and its Grit pays only after the turns it gave up energy for. Ship's Bell, a Lamp
  Keeper bridge, took it from 30 deaths to 11. One tier of numbers up, it stands (section 6.4).

### 6.3 The wait-in-safety check

Today's Block wall, with and without these cards, at the Act 3 boss (`w1-wall.txt`):

| Build | HP lost | turns | damage a turn |
|---|---|---|---|
| Block wall | 13.2 (se 0.8) | 8.7 | 66 |
| with Fog Bank x2 | 11.8 (se 0.9) | 9.5 | 60 |
| with Fog Bank x2, Long Night in place of North Star | 15.8 (se 0.9) | 11.0 | 52 |
| with Ship's Bell x2 | 11.4 (se 1.5) | 8.7 | 65 |

None of these cards makes the wall safer by a readable margin. Fog Bank and Long Night make its fights longer, not
safer. The Salt-and-Fog deck, which holds Shaken, Long Night, Ship's Bell and Bleeding together, still loses 41 HP at
the Act 3 boss. In these tests the stall the owner rules out does not appear. The wall itself is today's fault, and
it is the tuners' to fix.

### 6.4 What Steady Flame needed (`f1-flame.txt`, `f2-bold.txt`, `f3-bold-c3.txt`, `f4-flame-new.txt`)

The first Flame numbers were too low. The "bold" deck played its route cards one tier up: Trim the Wick 3 Grit,
Candle End 2, Wingbeat 3 x2, Spark Shower 4 x3, and Storm Petrels at cost 1 for 4 x4. It also held Bonfire and Moth
Swarm, and took Coral Crown with Star Chart in place of North Star. At the Act 3 boss:

| Build | Player | deaths of 30 | HP lost | damage a turn | most Grit |
|---|---|---|---|---|---|
| bold | expert | 3 | 57.8 | 158 | 19.4 |
| bold | c3 | 0 | 55.2 | 156 | 20.4 |
| bold with Ship's Bell | expert / c3 | 0 / 1 | 39.4 / 38.8 | 151 / 148 | 19 to 21 |
| bold, North Star in place of Star Chart | expert | 13 | 57.6 | 118 | 20.2 |
| bold, North Star in place of Coral Crown | expert | 11 | 57.2 | 124 | 13.5 |

So the card table (section 4.1) now carries those numbers as the base faces. Each upgrade adds one more. Following the
owner's rule, this is the strong version to dial down from. The same deck with no upgrades at all
(`f4-flame-new.txt`) does this:

| Boss relics | Act 3 boss: deaths of 30 | HP lost | damage a turn |
|---|---|---|---|
| Coral Crown and Star Chart | 5 | 58.1 | 153 |
| Star Chart and North Star (today's trio) | 13 | 58.2 | 119 |
| Coral Crown and North Star | 15 | 58.3 | 117 |

At the Act 3 boss it deals more a turn than today's Trail deck (125) and dies a little more. **This is the late-run
decision the route was built to make.** Every winning run today takes North Star. A Flame run does better taking Coral
Crown, a relic no run holds today, and keeping Star Chart.

## 7. What these cards do to today's decks, and the deck kinds they add

### 7.1 Today's decks (the map's three expert flavours and the corrected-pick wall)

- **Energy** (Fresnel Lens, Live Ember, Sun Fleck; 45% of winning expert decks):
  - It gains Low Tide, Banked Coals, Tide Clock, Hooded Lantern and Beacon Fire. Each makes or reads energy, spread
    over two turns.
  - Risk: Low Tide is strong alone (p17). It would make this deck stronger and more alike unless it is tuned down.
  - Measured: this deck died 21 times of 30 at the Act 3 boss. The Keep-b deck, which banks energy across two turns
    and holds Ship's Bell, died 7 times.
- **Trail** (Fan the Wick x5, Arc Lamp x3; 24%):
  - It gains new 0-cost Exhaust fuel: Fish Hook, Candle End, Ghost Light and Sounding Line.
  - It can turn the played count into Bleeding (Shingle) and the exhausted count into Grit (Ash Moth, p21).
  - So a Trail run can branch into Slow Burn or Steady Flame halfway through, from cards it already holds.
- **Spread** (Searchlight, Mist Veil, Skim; 31%): it gains all-enemy cards: Lantern Swing, Brine Squall, Salt Fog,
  Red Tide and Beacon Fire.
- **Block wall** (Bell Buoy, Fan the Wick and Marsh Wisp with Mist Veil, Sea Foam and Cinder Coat):
  - Its fault is the Block that grows with a count. None of these cards adds such Block.
  - Measured (section 6.3): Fog Bank and Long Night make its fights longer, not safer.

The counts today's decks share (energy, cards played, cards exhausted) each gain new makers. They also gain readers
that send the count somewhere else: Shingle turns cards played into Bleeding, Ash Moth turns cards exhausted into
Grit, and Hooded Lantern and Beacon Fire read energy. A long first turn no longer has to end in Daybreak.

### 7.2 Deck kinds that do not exist today

| Kind | Core | Shape of its fight | Measured |
|---|---|---|---|
| Steady Flame | the wick, Trim the Wick, Candle End, Wingbeat, Storm Petrels, Spark Shower, Bonfire; Coral Crown | gives up energy early, hits many times late | 5 of 30 deaths at the Act 3 boss, 153 a turn (6.4) |
| Slow Burn | Salt Spray, Broken Glass, Fish Hook, Salt the Wound, Brine Lash, Red Tide; Brine Barrel | 42% of its damage in the enemy's turns | 13 of 30 (6.2) |
| Lamp Keeper | Low Tide, Banked Coals, Hooded Lantern, Beacon Fire, Ship's Bell, Driftwood; Lantern Hook | long fights turned by held answers | 7 of 30, 7.8 turns (6.2) |
| Fog Bank | Fog Bank, Lighthouse Glare, Ghost Light, Salt Fog, Corposant; Fog Lamp | three statuses kept up together | 9 of 30 (6.2) |
| Salt and Fog (bridge) | Slow Burn with Fog Bank, Ship's Bell and Long Night | Bleeding while the boss is Shaken or hesitating | 0 of 30, 41 HP lost (6.2) |
| Flame and Fog (bridge) | multi-hit with Lighthouse Glare and Long Night | Exposed that stays on every Grit hit | the pair, p20 |
| Ash and Flame (bridge) | today's Trail engine with Ash Moth and multi-hit | the exhausted count turned into Grit | the pair, p21 |
| Trail and Salt (bridge) | today's Trail engine with Shingle and Fish Hook | the played count turned into Bleeding | argued; Fish Hook with Live Ember, p22 |

## 8. Pieces acting on each thing, and the drafter

### 8.1 How many pieces act on each thing

This is the owner's measure (Slay the Spire's poison, shivs and exhaust). Counts are cards and relics, today, then with
the proposals added.

| Thing | Makers today | Makers added | Readers or payoffs today | Readers or payoffs added |
|---|---|---|---|---|
| Grit | the wick; Blue Flame, Coral Crown | Candle End, Trim the Wick, Moth to the Flame, Ash Moth, Bonfire; Tinder Box | none named; Spark Shower and Echo Chamber gain per hit | Bonfire, Glass Chimney (named); Wingbeat, Storm Petrels, Pilot Light, Lantern Swing, Barnacle Rake, Moth Swarm (per hit) |
| Bleeding on enemies | Salt Spray | Broken Glass, Fish Hook, Brine Squall, Shingle, Barnacle Rake, Salt Fog, Red Tide; Salt Crust, Brine Barrel | none | Brine Lash, Salt the Wound, Red Tide, Corposant |
| Exposed | Prism | Lighthouse Glare, Ghost Light; Long Night keeps it | none | Corposant, Sounding Line, Fog Lamp |
| Shaken | Fog Horn | Fog Bank, Ghost Light, Salt Fog | none | Corposant, Sounding Line, Fog Lamp |
| Held cards, next turn | Oil Jar | Low Tide, Banked Coals, Glass Float, Message in a Bottle, Driftwood, Hooded Lantern, Ship's Bell; Tide Clock, Lantern Hook, Still Water | none | Hooded Lantern, Beacon Fire; the held answers |
| Cards exhausted | 6 cards | Candle End, Trim the Wick, Fish Hook, Ghost Light, Sounding Line, Ship's Bell, Salt the Wound, Red Tide, Bonfire, Ash Moth | Live Ember, Cinder Coat, Daybreak; Hot Coals | Ash Moth |
| Cards played (0-cost) | 5 cards | Candle End, Moth to the Flame, Wingbeat, Moth Swarm, Fish Hook, Ghost Light, Message in a Bottle, Sounding Line | Afterglow, Sea Foam, Arc Lamp, Echo Chamber | Shingle |
| Energy left | Marsh Wisp, Fan the Wick, Bell Buoy; three relics | Low Tide, Banked Coals; Tide Clock, Fog Lamp, Glass Chimney | First Light, Mist Veil, Sun Fleck, Fresnel Lens | Hooded Lantern, Beacon Fire |

### 8.2 Today's drafter will not take most of this

The expert's linear drafter (`packages/sim/src/policy.ts`, `deck-policy.ts`) ranked the 56 reward cards
(`routes/out/drafter-view.txt`; rank in the starter deck / in a core deck, out of 56):

- **Near the top:** Low Tide 4/10, Banked Coals 8/9, Beacon Fire 11/7. The drafter sees energy and draw.
- **Near the bottom:** Moth to the Flame 45/50, Sounding Line 47/31, Haunting Bell 48/53, Moth Swarm 49/52, Ship's
  Bell 50/38, Brine Lash 52/55, Bonfire 53/48, Ash Moth 54/17, Salt the Wound 55/54, Red Tide 56/56. These are the
  route payoffs and the strongest single card measured (Ship's Bell).

So a whole-run census with today's players would show these routes as never taken. That says how the drafter scores
cards, not what the routes are worth (the map's limit 3). Before whole runs can judge the routes, a tuner must do one
of two things:

- force the picks (`card-arms.ts --prefer`, `sim:ab --prefer`); or
- teach the drafter three things: Grit per hit, Bleeding's whole worth (its leaf scores 1 a stack), and Hesitate.

## 9. Engine and client changes

### 9.1 Packages: none

Every op, count, condition, trigger and static used above is live in Mothlight (the map's section 2). The design was
played through the unchanged packages.

### 9.2 Game content (`games/mothlight/content/cards.ts`)

The entries are data. The `card()` helper takes one cost and one Exhaust flag, so these need a wider helper or plain
objects:

- Pocket: Driftwood, Hooded Lantern, Ship's Bell.
- A cost that changes on upgrade: Bonfire, Salt the Wound, Banked Coals, Ship's Bell.
- `if`: Sounding Line.
- `addCard`: Moth Swarm.
- `delay`: Low Tide, Banked Coals, Glass Float.
- A Habit: Haunting Bell.

`routes/designgame.ts` holds every entry in its final shape.

- **`addCard` and `heal`** are not on `OPS_ALLOWED_IN.card`, but they work on a card, and only the first game's tests
  lint that list. Moth Swarm's Wingbeat must stay a reward card, or become rarity special as a token only.

### 9.3 Client (`games/mothlight/client/`)

- **Haunting Bell is a Habit.** Mothlight shows none today. A Habit needs three things:
  - a kind word in `faceOf` in `table.tsx` (today it would read "habit");
  - a row for Habits in play (`Held` in `fight.tsx` shows relics only);
  - a `habits` entry in `beats.tsx` `ZONE`.

  The cheaper choice is to ship it as a rare relic with the same trigger. That needs no client work, but Mothlight
  then still has no Habit card.
- **Keyword tooltips** in `index.tsx` `words.keywords`: Pocket and Hesitate are new, and Exhaust has none today.
- **Moth Swarm adds a card to the hand in the middle of a turn.** The page sweep covers every card face. A tester
  should still check that the fight screen shows the added Wingbeat arriving.
- **Cosmetic:** `badge()` gives a shield mark only to keys holding fold, mist, coat or foam. Driftwood (`drift`), Glass
  Float (`float`) and Fog Bank (`fogbank`) would get the flame mark.

### 9.4 Checks run on the design

- **The loop finder** (`routes/loops.ts`, the sim's `findLoops` over every card and relic, 20,000 trials, after the
  final numbers) found 0 loops. Sounding Line Exhausts for this reason: without it, its "draw 2" under a condition is a
  0-cost card that pays back more cards than it uses.
- **Every face** was rendered by core's renderer (`routes/out/texts.tsv`). None reads badly. Ash Moth's base reads
  "Gain Grit equal to the number of cards Exhausted this encounter."

### 9.5 For the tuner

- **Strongest measured:** Ship's Bell (two copies saved 29 HP at the Act 2 boss), Low Tide at cost 1, and Moth Swarm.
  Tune these down from here. Do not cap them.
- **Weak alone, as payoffs should be:** Corposant, Haunting Bell, and the Grit makers without hits.
  - Haunting Bell showed nothing with Brine Barrel alone (p13). It needs a deck of all-enemy makers. It was not
    measured in one.
- **The fight player limits these routes.** The expert banks the wick only when the deck pays for it (most Grit 2 to 3
  in a plain deck, 15 to 20 in a Flame deck). Its leaf scores Bleeding at 1 a stack and a delayed effect at a flat 3.
  Use c3 for Slow Burn and Lamp Keeper. c3 repeated the Grit pair and half repeated the Brine Barrel pair here.
- **Next measures:**
  - Whole runs with each route's cards forced in (`card-arms.ts --prefer`) on Hard, on seeds confirm[100..).
  - Deck likeness with and without the routes. The map's baseline is 0.528. The relic trio is held in 100% of winning
    runs today.
