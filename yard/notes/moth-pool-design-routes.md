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
- **Measured.** Three unstated pairs were played together and apart, in fixed decks against fixed fights, and each pair
  beat the sum of its parts:
  - Grit makers with multi-hit cards.
  - Brine Barrel with Bleeding makers.
  - Moth to the Flame with multi-hit cards.

  Two stated pairs did as well: Bleeding makers with Salt the Wound and Brine Lash, and Corposant with status makers.
  Five argued pairs showed no interaction at the bot's level of play. They are listed as such in section 5.
- **Whole decks.** A Slow Burn deck and a Fog Bank deck reach the strength of today's Energy and Spread decks against
  the Act 3 boss. A Steady Flame deck and a Lamp Keeper deck do not yet (section 6). Section 6 also says what each
  needs.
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
- **Why it is not one count stacked higher.** Grit rises only on the turns you give up energy for it, or pay health
  for it. It pays only through the hits you draw. Grit never falls within a fight, so its price is the energy each turn
  and the card slots the makers take.
- **Wait in safety.** No Block grows with Grit. A Flame deck with no Block dies at the Act 3 boss (section 6).

### 3.2 Slow Burn: cut deep, then let the sea do it

**What it pays for.** Damage in the enemy's turns, past its Block. Bleeding loses 1 stack each time it hurts, so a
stack must be fed, doubled or read before it fades.

- **Makers:**
  - Salt Spray (existing), Broken Glass, Fish Hook, Brine Squall, Shingle, Barnacle Rake, Salt Fog
  - the relics Salt Crust and Brine Barrel
- **Payoffs:**
  - stated: Salt the Wound (double the target's Bleeding), Red Tide (double each enemy's), Brine Lash (reads Bleeding)
  - unstated: Brine Barrel. Its 1 a turn cancels the drop, so a stack stops shrinking, and a doubled stack stays doubled.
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
| Candle End | common, 0 | `exhaust; gainGrit 1` | gainGrit 2 | Gain 1 Grit. Exhaust. | Every multi-hit card (unstated); Ash readers, since it Exhausts (unstated); Afterglow and Arc Lamp, since it costs 0 (unstated) |
| Trim the Wick | uncommon, 1 | `exhaust; gainGrit 2` | gainGrit 3 | Gain 2 Grit. Exhaust. | Multi-hit (unstated, measured p1); Bonfire (stated) |
| Moth to the Flame | uncommon, 0 | `gainGrit 2; applyStatus bleeding 2 player` | gainGrit 3 | Gain 2 Grit. Gain 2 Bleeding. | Multi-hit (unstated, measured p14). It costs 3 health a play, past Block. |
| Ash Moth | rare, 1 | `exhaust; gainGrit 0+1xexhausted` | gainGrit 1+1xexhausted | Gain Grit equal to the number of cards Exhausted this encounter. Exhaust. | Trail and Ash decks, which exhaust 4 to 10 cards (stated count); then any multi-hit card (unstated) |
| Wingbeat | common, 0 | `damage 2 x2 chosen` | damage 3 x2 | Deal 2 damage twice. | Grit (unstated); Afterglow, Arc Lamp, Sea Foam, Echo Chamber and Shingle, since it costs 0 (unstated) |
| Storm Petrels | uncommon, 2 | `damage 3 x4 chosen` | damage 4 x4 | Deal 3 damage 4 times. | Grit (unstated); the wick, since a 2-cost card leaves exactly 1 of 3 energy (unstated) |
| Pilot Light | common, 1 | `damage 3 x2 chosen; block 4` | damage 4 x2 | Deal 3 damage twice. Gain 4 Block. | Grit (unstated). The route's Block card, and flat. |
| Lantern Swing | common, 1 | `damage 3 x2 allEnemies` | damage 4 x2 | Deal 3 damage to all enemies twice. | Grit, on each hit on each enemy (unstated); two-foe fights |
| Moth Swarm | rare, 0 | `addCard moth_wing temporary` | adds an upgraded Wingbeat | Add a temporary Wingbeat to your hand. | Grit, since each Wingbeat it makes is 2 more hits for the fight (unstated); the played count (unstated). Holding it costs no energy. Each play leaves one more Wingbeat in the deck for the fight. |
| Bonfire | rare, 1 | `exhaust; gainGrit 0+1xgritOn(player)` | cost 0 | Double your Grit. Exhaust. | Every Grit maker and the wick (stated) |

### 4.2 Slow Burn

| Card | Rarity, cost | Base (engine) | Upgrade | Face | Strong with |
|---|---|---|---|---|---|
| Broken Glass | common, 1 | `applyStatus bleeding 3 chosen; damage 5 chosen` | 4 Bleeding, 7 damage | Apply 3 Bleeding. Deal 5 damage. | Salt the Wound and Brine Lash (stated, measured p5); Brine Barrel (unstated, measured p6) |
| Fish Hook | common, 0 | `exhaust; applyStatus bleeding 2 chosen` | 3 Bleeding | Apply 2 Bleeding. Exhaust. | Ash readers and the played count (unstated); Salt the Wound (stated) |
| Brine Squall | uncommon, 1 | `applyStatus bleeding 3 allEnemies` | 5 | Apply 3 Bleeding to all enemies. | Red Tide (stated); Haunting Bell, which triggers once per enemy (stated on the Bell); two-foe fights |
| Shingle | uncommon, 1 | `applyStatus bleeding 2+1xplayedThisTurn chosen` | 2+2xplayed | Apply 2 Bleeding, plus 1 for each card you played this turn. | The Trail engine: Bell Buoy, Fan the Wick, Wing Dust, Wingbeat (stated count) |
| Barnacle Rake | common, 1 | `applyStatus bleeding 2 chosen; damage 2 x3 chosen` | 3 Bleeding | Apply 2 Bleeding. Deal 2 damage 3 times. | Grit (unstated); the Bleeding payoffs (stated) |
| Salt Fog | uncommon, 1 | `applyStatus bleeding 2 allEnemies; applyStatus shaken 1 allEnemies` | 3 Bleeding | Apply 2 Bleeding and 1 Shaken to all enemies. | Corposant (stated, measured p9); Red Tide (stated) |
| Brine Lash | uncommon, 1 | `damage 3+2xbleedingOn(chosen) chosen` | 3+3x | Deal 3 damage, plus 2 for each Bleeding on the target. | Every Bleeding maker (stated, measured p5); Grit and Exposed, since it is a hit (unstated) |
| Salt the Wound | rare, 1 | `exhaust; applyStatus bleeding 0+1xbleedingOn(chosen) chosen` | cost 0 | Double the target's Bleeding. Exhaust. | Every Bleeding maker (stated, measured p5); Brine Barrel, which stops the doubled stack shrinking (unstated) |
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
| Lighthouse Glare | common, 1 | `applyStatus exposed 1 allEnemies; draw 1` | 2 Exposed | Apply 1 Exposed to all enemies. Draw 1 card. | Multi-hit with Grit (unstated; no interaction at Grit 4, p2); Fog Lamp and Sounding Line (stated) |
| Ghost Light | uncommon, 0 | `exhaust; applyStatus exposed 1 chosen; applyStatus shaken 1 chosen` | 2 Exposed | Apply 1 Exposed and 1 Shaken. Exhaust. | Corposant (stated, measured p9); Sounding Line (stated); Ash readers (unstated) |
| Corposant | uncommon, 1 | `damage 4+6xdifferentStatusesOn(chosen) chosen` | 4+8x | Deal 4 damage, plus 6 for each different status on the target. | Every status maker (stated, measured p9); Exposed, which also multiplies it (unstated) |
| Sounding Line | common, 0 | `exhaust; if statusesOnEnemies [exposed, shaken] then draw 2` | draw 3 | If Exposed and Shaken are each on at least one enemy, draw 2 cards. Exhaust. | Ghost Light; Fog Bank with Glare (stated) |
| Haunting Bell | rare, 1, **Habit** | habit: `statusApplied (to enemy) -> damage 3 subject` | cost 0 | Whenever you apply a status to an enemy, deal 3 damage to it. | All-enemy makers and Brine Barrel (stated on the Bell; none measured with the Barrel alone, p13). **Needs client work** (section 9). |

### 4.5 Relics

| Relic | Rarity | Engine | Text | Route and partners |
|---|---|---|---|---|
| Tinder Box | common | `encounterStart -> gainGrit 1` | Start each encounter with 1 Grit. | Flame; multi-hit (unstated) |
| Glass Chimney | uncommon | `turnStart, if compare gritOn(player) atLeast 6 -> gainEnergy 1` | At the start of your turn, if you have 6 or more Grit, gain 1 energy. | Flame; it pays back the wick's spare energy once Grit is high (stated) |
| Salt Crust | common | `encounterStart -> applyStatus bleeding 2 allEnemies` | At the start of each encounter, apply 2 Bleeding to all enemies. | Salt; Salt the Wound on turn 1 (unstated) |
| Brine Barrel | uncommon | `turnStart -> applyStatus bleeding 1 allEnemies` | At the start of your turn, apply 1 Bleeding to all enemies. | Salt; cancels the drop (unstated, measured p6); Haunting Bell (unstated) |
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

Measured means a 2x2 in `routes/out/`: the base deck, the base with A, the base with B, and the base with both. Each
build is played by the expert (t2) on Hard at 64 HP, 30 fights a cell, into fixed fights. The base deck is the starter
plus Soot, Fan the Wick, Marsh Wisp and Skim, unless the line says otherwise. The cases are the Act 1 elite and boss
and the Act 2 elite.

The interaction is (A+B − B) − (A − base):

- **on damage a turn.** Positive means the pair deals more than its parts.
- **on HP lost.** Negative means the pair saves more than its parts.

An effect is read only at about two standard errors.

SYNERGIES_PLACEHOLDER

## 6. Whole decks: the routes against today's decks

DECKS_PLACEHOLDER

## 7. What these cards do to today's decks, and the deck kinds they add

TODAY_PLACEHOLDER

## 8. Pieces acting on each thing, and the drafter

PIECES_PLACEHOLDER

## 9. Engine and client changes

CHANGES_PLACEHOLDER
