# Mothlight card pool: the map (2026-12-13)

The mapper's seat for the card-breadth run. No game file is changed here. Everything below was read from this
branch (`yard-moth-pool`, cut at b7823f0ca) or measured on it. Raw outputs and the scripts that made them are in the
scratch folder `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/map/`
(called `map/` below; `map/tools/` holds the scripts).

## 1. The checkout works

- `pnpm install --frozen-lockfile --prefer-offline` in `yard/`: done in 6 s.
- `pnpm exec vitest run games/mothlight/test`: 12 of 12 pass (4 s).
- `pnpm exec vitest run --config games/mothlight/client/vitest.config.ts`: 5 of 5 pass (10 s). This is the page sweep
  (every card in hand, laid and offered, on every page) and save/resume.
- `pnpm game --game mothlight --workers 2` (the gameplay gate): see section 5, row "pnpm game".

## 2. Vocabulary: what a card or relic can do now, with no engine change

Types are in `yard/packages/core/src/ops.ts` (`Op`, `Amount`, `Count`, `Condition`, `Sel`, `Trigger`, `StaticMod`),
`yard/packages/core/src/content.ts` (card and relic shapes) and `yard/packages/core/src/statuses.ts`. Each op runs in
`yard/packages/core/src/ops/<op>.ts`. Card text is rendered from the data (`core/src/text/render.ts`), so a new card
needs no words of its own. The example lines below are the renderer's own output. Every entry marked "verified" was
played in a Mothlight fight by `map/tools/semantics-probe.ts` or `map/tools/semantics-probe2.ts` (outputs
`map/semantics-probe.txt` and `map/semantics-probe2.txt`).

**Live** means it works in Mothlight today. **Dead** means it runs but does nothing here, because it needs a module
Mothlight does not have.

### 2.1 Card shapes (`content.ts`)

- `ActionCardDef`, `type: "attack" | "skill"`, with a `base` and an `upgraded` `CardFace { cost, keywords, effect, spent? }`.
  An upgrade may change anything: cost, keywords or effect. In `games/mothlight/content/cards.ts` the `card()` helper
  sets the type to attack when the card deals damage or puts a status on the chosen enemy.
- `HabitCardDef`, `type: "habit"`: a face plus `passives { triggers, statics }`. These are in force from the turn it is
  played until the fight ends, like a Slay the Spire Power. Live, verified: "Whenever you apply a status to an enemy,
  deal 3 damage to it." The first game has 20 Habits. Mothlight has none.
- `JunkCardDef { leaves: "encounter" | "act" | "never", says? }`: cannot be played. Example: Soot, "Can never be removed."
  Enemies can add junk with `addJunk`.
- `Keyword` (`content.ts`):
  - `exhaust`: the card goes to the exhausted pile, which is what the `exhausted` count reads. Live.
  - `pocket`: the card stays in hand at the end of the turn (`engine/zones.ts discardHandAtEndOfTurn`). Live, verified:
    "Pocket. Gain 3 Block."
  - `both`: dead. It needs cards to be spent, and Mothlight's spend limit is 0.
- `Rarity` is starter, common, uncommon, rare or special. Setting `kept: true` stops the shop from removing a card.

### 2.2 Ops on a card (`ops.ts Op`; the allowed list is `OPS_ALLOWED_IN.card`)

Live:

- `damage { amount, times, target }`. The target is `chosen`, `allEnemies`, `player` (yourself) or `named`. Example:
  "Deal 3 damage 3 times." `times` can grow with a count (verified), but its text reads badly: "Deal 3 damage once, plus
  once for each card you played this turn." Self-damage is verified: "Deal 3 damage to yourself. Gain 2 energy."
- `block { amount }`: "Gain 6 Block."
- `draw { n }`: "Draw 2 cards."
- `gainEnergy { n }`: "Gain 1 energy."
- `applyStatus { status, stacks, target }`. The target is `chosen`, `allEnemies`, `player`/`self`, `subject` or `named`.
  Examples: "Apply 2 Exposed." On yourself (verified): "Gain 1 Exposed."
- `gainGrit { n }`: "Gain 2 Grit." Verified.
- `changeIntent { target: chosen | allEnemies, to: "hesitate" }`: "Change an enemy's intent to Hesitate." Verified: the
  enemy skips its move.
- `delay { effect }`: "Next turn, draw 2 cards and gain 1 energy." Verified: it fires as the next turn starts.
- `topdeck { n }`, which pauses for a choice: "Put a card from your hand on top of your draw pile." Verified. The client
  already shows this choice ("ON TOP").
- `exhaustFromHand { n }`, which pauses for a choice: "Exhaust up to 2 cards from your hand." Verified. The client
  already shows this choice ("EXHAUST"). It feeds the `exhausted` count.
- `if { cond, then, else }`. Verified examples: "Deal 30 damage. If this defeats the target, gain 1 energy." and "If you
  have 1 or less energy, draw 2 cards. Otherwise, gain 4 Block."
- `mech { id: "wick", ev, n, target? }`: an effect done by the game's own module, through `Mechanic.cardOp` in
  `games/mothlight/mechanics/wick.ts`. This is the game-local way to add an effect the chassis lacks. `wick.ts` has no
  `cardOp` today, so it would need code, a test and its own words.

Works but needs client work:

- `scry { n }`. The engine pauses with a `scryPlace` choice (verified), and the "window" part of the screen turns on.
  The Mothlight client has no screen for placing scried cards: `client/fight.tsx` skips `scryPlace`, and
  `client/facts.tsx` empties the window.

Not on the card list, but they work when put on a card (verified; no lint on this game stops them):

- `addCard { card, upgraded, temporary }`: "Add a temporary Flashbulb to your hand."
- `heal { amount }`: "Heal 4."

Dead on a card in Mothlight:

- `drink` and `setDrunk`: there is no drunk module.
- `fill` and `meter`: there are no case steps and no meter.
- `spendLimit`, `giveBoth`, and the `spent:` slot: nothing is ever spent.
- `setPaired`: pairs are off (`tuning.pairs: false`) and cards have no symbols.

### 2.3 Amounts and counts (`ops.ts Amount = number | { base, per, of: Count }`)

Live counts:

- `energy`: "plus 3 for each energy you have". It is read when the op runs, after the card is paid for.
- `playedThisTurn`: "plus 4 for each card you played this turn". It counts cards finished this turn, not the card
  being played.
- `exhausted`: "plus 5 for each card Exhausted this encounter".
- `statusStacks { status, target: chosen | player | subject }`: "plus 3 for each Grit you have". Verified.
- `enemies`: enemies on the board. Verified: "Deal 4 damage to all enemies for each enemy on the board."
- `differentStatusesOn { target }`: how many of the four statuses the unit has. Verified: "Deal 1 damage, plus 5 for
  each different status on the target."
- `enemiesNamed { enemy }`: enemies of one type. Mothlight's enemy ids differ by act.
- `scriedThisEncounter` and `windowSize`: only with scry.

Dead counts: `drunk`, `differentSymbols`, `pairedInHand`, `filledSteps`, `meterFilled`, `spendLimit`, and
`playedThisTurn` with `only: "drink"`.

### 2.4 Conditions (`ops.ts Condition`)

Live:

- `turnIs { turn }`: every "first turn" relic uses it.
- `compare { of: <live count>, atLeast | atMost }`: "if 2 or more cards are Exhausted this encounter".
- `targetDefeated`: verified (section 2.2).
- `statusesOnEnemies { statuses }`: "At the start of your turn, if Exposed and Shaken are each on at least one enemy, gain
  7 Block." Verified.

Dead: `paired`, `flag` (Mothlight sets no flags), `hasMeter`, `passed` (read only when a case closes) and `piece`.

### 2.5 Selectors (`ops.ts Sel`)

`chosen`, `allEnemies`, `player`, `self`, `subject` (the unit or card that set off the trigger) and `named { enemy }`.
`leftOfSelf` is for enemies.

### 2.6 Triggers for relics and Habits (`ops.ts Trigger`)

Fired by core, so live:

- `encounterStart` (`engine/encounter.ts:156`): "At the start of each encounter, apply 1 Exposed to all enemies."
  Verified.
- `turnStart` (`engine/turn.ts:68`): ten of Mothlight's relics use it.
- `cardDrawn`, whose subject is the drawn card: "Whenever you draw a card, gain 1 Block." Verified.
- `statusApplied { to, status?, by? }` (`engine/statuses.ts:54`): "Whenever you apply a status to an enemy, deal 3
  damage to it." Verified.
- `enemyDefeated` (`encounter.ts:365`): "Whenever an enemy is defeated on your turn, gain 2 energy." Verified.
- `caseClosed` (`run/rewards.ts:188`; it may only heal or give a reward): "When you win a fight, heal 5." Verified.
- `scried`: only with scry.

Dead in Mothlight:

- **`turnEnd`.** Its only caller is `mechanics/src/case/spend.ts:103`, inside the first game's case module. A turnEnd
  relic and a turnEnd Habit were both played here and neither fired (`map/tools/turnend-probe.ts`). Nothing in
  Mothlight uses it today. Making it live is a change to `games/mothlight/mechanics/wick.ts` (its `hooks.turnEnd`
  would fire the hook), not to the packages.
- `hunch`, `floor`, `cardSpent`, `playerStepFilled`, `anyStepFilled` and `meterFull`: case module only.
- `cardDrawnPaired`: pairs are off.
- `drinkPlayed` and `cardMissed`: drunk module only.

The ops a passive may run (slot `passive`): `damage`, `block`, `draw`, `gainEnergy`, `applyStatus`, `gainGrit`,
`delay`, `changeIntent`, `heal` and `if`.

### 2.7 Static modifiers (`ops.ts StaticMod`)

Live:

- `drawPerTurn { delta }`: "Draw 1 more card each turn." Verified on a Habit.
- `energyPerTurn { delta }`: North Star.
- `energyCarry { cap }`: Oil Jar.
- `endOfTurnKeep { which: leftmost | rightmost | all, to: hand | drawTop }`: "the leftmost card left in your hand that
  is not Junk stays in your hand". Verified.
- `economy { field: offerSize | studyUpgrades | leadLifespan | offDutyPerAct | healAfterCase }`.
- `enemyStatusesStay`: "Exposed and Shaken on enemies do not drop." Verified.
- `hideIntents`: a downside.
- `scryBonus`: only with scry.

Dead: `symbolIsWild`, `hunchBonus`, `hunchThreshold`, `floorRule`, `spendLimitAlways`, `firstDrinkFree`,
`deadSpendWild`, `missPaid`, `spendFromWindow`, and `endOfTurnKeep` with `which: "paired"`.

### 2.8 Statuses (`statuses.ts`)

Mothlight plays `CLASSIC_STATUSES`:

| Status | Behaviour | How it drops | Notes |
|---|---|---|---|
| grit | `hitBonus`: +1 a hit per stack | never | |
| exposed | `takesMore` | 1 at its side's end | spares a fresh application |
| shaken | `dealsLess` | 1 at its side's end | |
| bleeding | `overTime`: loses its stacks in HP as its turn starts | 1 after it hurts | |

A game can state its own table (`Game.statuses`). Each entry takes one of the four behaviours and one way to drop:
never, at the side's end, or after it hurts. A cap is optional. Example: a second `hitBonus` status that drops at the
side's end would be "strength for this turn".

Two catches with a new status:

- The search's leaf scores only the classic four, by name (`packages/sim/src/eval.ts statusValue`), so a new status is
  worth 0 there.
- The client needs a glyph for its id (`client/glyphs.tsx`).

Grit today comes only from the wick (+2 for ending the turn on exactly 1 energy) and from two relics, Blue Flame (2) and
Coral Crown (4). No card gives Grit or reads it.

### 2.9 Relic shape (`content.ts RelicDef`)

`{ rarity: common | uncommon | rare | boss | fence, passives, says? }`. Lanterns are the relics of the first choice
(`content/index.ts firstChoice.relics`).

### 2.10 The module door (`core/src/mechanic.ts Mechanic`)

All of these are game-local, in `games/mothlight/mechanics/wick.ts`, and need no package change:

- `cardOp`: a new card effect.
- `hooks.turnStart` and `hooks.turnEnd`: a second rule, or firing the turnEnd triggers.
- `canPlay`, `draw` (changes the turn's draw) and `beforeBlock` (takes part of a hit).
- `value`: the module state's worth at the search's leaf.
- `observe`, `narrate` and `tell`: what screens show.
- `cardText`.

The drafter scores an unknown op as `misc`.

### 2.11 Enemy ops (for foes)

`attack { amount, times, flags }`, `damage`, `gainBlock`, `mend`, `applyStatus`, `summon`, `flee`, `addJunk`,
`addCard`, `swapAction`, `mech` and `if`. Mothlight uses only `attack`, `gainBlock` and `applyStatus`.

### 2.12 What the first game uses that Mothlight does not

Counted by `map/tools/vocab-census.ts` and `map/tools/enemy-census.ts`. Output: `map/vocab-census.txt` and
`map/enemy-census.txt`. Size: the first game has 112 cards, 56 relics and 43 enemies. Mothlight has 24 cards (23
playable and Soot), 12 relics and 15 enemies.

Usable in Mothlight as it stands (counts are the first game's):

| Kind | What the first game uses |
|---|---|
| Card kinds and keywords | Habit cards (20), Pocket (3) |
| Ops on cards | `if` (14 cards), `topdeck` (3), `exhaustFromHand` (3), `changeIntent` (2 cards and 1 relic), `delay` (1 card and 5 passives), `gainGrit` on a card (2) |
| Counts | `statusStacks` on grit (4), bleeding (2) and shaken (1); `differentStatusesOn` (1); `enemies` (2) |
| Conditions | `targetDefeated` (2); `compare` on energy, playedThisTurn and enemies; `statusesOnEnemies` (1) |
| Triggers | `encounterStart` (8), `enemyDefeated` (3), `statusApplied` (3), `cardDrawn` (1), `caseClosed` (1) |
| Statics | `drawPerTurn` (4), `endOfTurnKeep` (3), `economy` (6), `hideIntents` (1) |
| Selector | `subject` (2) |
| Enemy ops | `summon` (10), `addJunk` (4), `addCard` (2), `flee` (1), enemy `if` (1) |

Not usable without work:

- Scry (11 cards) and the window counts: the client needs a screen for it.
- `turnEnd` (4): needs a change to `wick.ts`.
- `spent:` text (6), Both, `fill`, `meter`, `spendLimit`, drink and Drunk (10), pairs and symbols: other modules.

## 3. The game as it plays

**The pool.** 23 playable cards (4 starter, 8 common, 7 uncommon, 4 rare) plus Soot, the junk card Hard deals.
12 relics: 3 lanterns, 3 common, 2 uncommon and 4 boss. Text of each card and relic: `map/card-texts.txt`.

**What the cards read.**

- Energy left: First Light, Mist Veil, Sun Fleck, Fresnel Lens.
- Cards played this turn: Afterglow, Sea Foam, Arc Lamp, Echo Chamber.
- Cards exhausted this fight: Live Ember, Cinder Coat, Daybreak, and the relic Hot Coals.
- Status cards: Fog Horn (Shaken), Prism (Exposed), Salt Spray (Bleeding).
- Six cards exhaust. Three of them, Marsh Wisp, Fan the Wick and Bell Buoy, cost 0 or 1 and give energy back.
- Draw comes from Wing Dust, Skim, Fan the Wick and Bell Buoy.
- 7 of the 12 relics fire only on turn 1.
- No card reads Block, Grit or a status. Apart from the exhausted count, which lasts the fight, nothing carries from one
  turn to the next: there are no Habits, Pocket cards or delayed effects.

**How many pieces act on each thing.** The owner measures this against Slay the Spire's poison, shivs and exhaust.

| Thing | Cards and relics that make it | Cards and relics that read it |
|---|---|---|
| Energy left, and the wick (exactly 1 left) | Marsh Wisp, Fan the Wick, Bell Buoy; Twin Flint, Dry Wick, North Star; Oil Jar carries it | First Light, Mist Veil, Sun Fleck, Fresnel Lens. Nothing reads "exactly 1". |
| Cards played this turn | every 0-cost card (Wing Dust, Flashbulb, Marsh Wisp, Sun Fleck, Bell Buoy) and draw | Afterglow, Sea Foam, Arc Lamp, Echo Chamber |
| Exhausted this fight | 6 cards that exhaust | Live Ember, Cinder Coat, Daybreak; Hot Coals |
| Grit | the wick; Blue Flame, Coral Crown | none (multi-hit cards gain from it: Spark Shower, Echo Chamber) |
| Shaken, Exposed, Bleeding | Fog Horn, Prism, Salt Spray (one each) | none |
| Block | 7 cards; Limpet, Storm Glass | none |

**Why the runs feel alike.** All three counts pay for the same turn. Chaining 0-cost draw and energy cards that exhaust
raises the played count and the exhausted count at once. Those cards also leave energy for First Light and Fresnel Lens.
No count pulls against another, so every strong deck is the same long first turn.

**The wick rule is mostly unused by the drafted deck.** With the expert on Hard the wick fires on 16% of elite turns,
12% of boss turns and 6% of normal turns. 54% of elite fights and 62% of boss fights end with no Grit banked. The
strongest play found (section 6.1) banks Grit in 90% of its boss fights.

**The foes.** Five shapes (crab, jelly, gull, ray, boss), re-skinned for each act with the same moves and bigger
numbers. Per-fight health and moves: `map/foes.txt`. The Act 3 boss on Hard has 567 health.

**Measured:** expert, Hard, dev[0..200).

- Normal fights are won on turn 1 in 83.6% of cases on Hard and 96.4% on Regular.
- Elite fights last 3.6 turns and boss fights 4.2 on average.
- 123 of Hard's 126 deaths come at a boss: 88 at the Act 3 boss and 35 at the Act 2 boss.

**The decks a strong player ends on.** Measured on the 74 winning Hard runs and clustered by `map/tools/decks.py`
(output `map/expert-hard-dev200.decks.txt`).

The core:

- Every winning run on Hard, and every run on Regular, holds Twin Flint, Star Chart and North Star.
- All 200 runs on each difficulty took Twin Flint as the lantern.
- 88% of winning Hard decks hold at least 5 of these 6 cards: Daybreak, Fan the Wick, Marsh Wisp, Bell Buoy, Salt
  Spray, Arc Lamp.
- A winning deck holds about 27 cards. The drafter almost never skips: 11 skips in 2,609 card rewards.

Three flavours of the same deck:

| Flavour | Share of winning decks | What it adds to the core |
|---|---|---|
| Energy | 45% | Fresnel Lens, Live Ember, Sun Fleck |
| Trail | 24% | 4 or 5 Fan the Wick, 3 Arc Lamp, Sea Foam, Cinder Coat |
| Spread | 31% | Searchlight, Mist Veil, Skim |

Cards almost never taken:

| Card | Picked when offered |
|---|---|
| Spark Shower | 0 of 345 |
| Fog Horn | 3% |
| Sea Foam | 7% |
| Mist Veil | 8% |
| Prism | 9% |
| Cinder Coat | 10% |

The pool the expert actually uses is about ten cards. Blue Flame, Coral Crown and Storm Glass are never held. The
rollout player (`--bot c3`) drafts by the same table and ends on the same deck: likeness 0.521, the relic trio in 108
of 108 winning runs, and at least 5 of the core 6 in 87%.

**The strongest deck found is a Block wall, and the drafter never builds it.** Card arms (section 6.2) showed which
picks the drafter gets wrong. The expert with those picks corrected won **199 of 200 on Hard**. The corrected picks:

- always take Bell Buoy, Mist Veil, Cinder Coat, Sea Foam and Fresnel Lens
- never take Daybreak, Arc Lamp, Skim, Searchlight, Live Ember or Echo Chamber

What that run looks like (`map/picked-hard-dev200.decks.txt`):

- **The deck.** The draw and energy engine (Bell Buoy, Fan the Wick, Marsh Wisp) plus the three Block cards that grow
  with a count: Mist Veil with energy, Sea Foam with cards played, Cinder Coat with cards exhausted. Then Fresnel Lens and
  Salt Spray. It cuts two Cocoons. Its three flavours differ only in how many of each it holds.
- **The fights.** Boss fights last 6.6 turns and cost 12 HP. The long first turn becomes a wall the bosses cannot break.
  That is the "wait in safety" line the owner rules out.
- **The wick.** This deck banks Grit in 90% of its boss fights.
- **Pick-forced.** Its likeness is 0.583.

**How the expert's drafter scores a card.** This decides a new card's take rate. `map/tools/drafter-view.ts` prints the
score for every reward card (output `map/drafter-view.txt`).

- The drafter is linear (`packages/sim/src/policy.ts effectFeatures`). It adds up damage, block, draw, energy, debuff,
  Grit and cost.
- `packages/sim/src/deck-policy.ts` raises the three counts to what the current deck would make. In a core deck it
  assumes about 4.2 cards played, 4.1 energy and 3.75 cards exhausted.
- It cannot see an unstated synergy. Spark Shower scores as 9 flat damage, last of 19 in both the starter and a core
  deck, because nothing models Grit on each hit.
- `topdeck`, `exhaustFromHand`, `addCard` and `mech` all score as `misc`. Pocket scores 0.5 `misc`. A new status scores
  as a "debuff".
- Block cards score low, so Mist Veil, Sea Foam and Cinder Coat sit near the bottom.

## 4. The client: what a new card needs

The card face is drawn from data by the shell (`packages/shell/src/ui/card/Card.tsx`), using `faceOf` in
`games/mothlight/client/table.tsx`:

- title: the name, plus "+" when upgraded
- text: from core
- kind word: the card's `type`
- rarity colour
- cost mark
- picture: `card/<id>`
- glyph: the hit glyph for attacks, the junk glyph for junk, and the guard glyph for everything else

The picture is `badge(key)` in `client/art.tsx`, a seeded SVG made from a hash of the key:

- the hue is one of 4
- there are 5 to 13 rays
- the mark is a shield when the key contains `fold`, `mist`, `coat` or `foam`, and a flame otherwise

So a new card of the existing kinds needs **no client change and no picture**. The page sweep in
`client/test/pages.test.tsx` covers every card automatically.

What other kinds of card need:

- **Keyword tooltips.** These live in `client/index.tsx` under `words.keywords`, which today lists only Block, Exposed,
  Grit, Shaken and Bleeding. "Exhaust" has no tooltip today. A Pocket card needs a "Pocket" entry.
- **A Habit:**
  - Its face shows the raw word "habit", because the kind word is the type. Rename it in `faceOf`.
  - It gets the guard glyph.
  - The fight screen has no row for Habits in play: `Held` in `client/fight.tsx` shows relics only, and
    `client/beats.tsx` `ZONE` has no `habits` entry for the card's flight.
- **Scry:** a placement screen in `client/fight.tsx`, and the window in `client/facts.tsx`.
- **topdeck and exhaustFromHand:** already handled by `ChoicePrompt` in `client/fight.tsx`, and covered by the
  `fight-choice` frame.
- **A new status:** a glyph under its id in `client/glyphs.tsx`, and a keyword line. `statusChips` reads the game's
  table.
- **A `mech` op:** its words come from `cardOp.text`. Any module state the player must see needs `observe` plus a place
  on the screen.
- **A neater shield mark** for a Block card whose key lacks those four substrings: a one-line change in `badge()`. This
  is cosmetic.

Sprites (`client/sprites.ts`, `client/skin/*`) are for figures only. Cards never use them.

## 5. The tools that play the game without a person

All commands run from `yard/`.

- **Timings.** "Wall" is measured at 2 workers on this machine during the run. The load average was 40 to 85 on 16
  cores, and a machine-wide worker lock (`~/.cache/yard/workers`, 8 slots) was shared with other sessions. Expect up
  to twice as fast on a quiet machine.
- **Smoke tests.** Each was run on Mothlight at a tiny size. Outputs are in `map/tools-smoke/`.
- **`--skill expert`.** This is `--bot t2` with the shipped run policy and the deck-engine drafter
  (`packages/sim/src/deck-policy.ts`). It is the strongest player measured (section 6.1).

| Tool and command | What it measures | Time | Works on Mothlight |
|---|---|---|---|
| `pnpm sim:damage runs --game mothlight --skill expert --hard --runs 200 --seeds dev --workers 2 --out F.json` | Whole runs. Per run: result, act, every fight (turns, HP, cards played), every card offer and pick, Fence visits, the final deck and relics. **The baseline tool.** Read it with `map/tools/analyze.py F.json` (wins by act, take rates, sameness) and `map/tools/decks.py F.json 3` (deck kinds). | 200 runs: 3:45 Hard, 5:05 Regular | yes |
| `pnpm sim:runs --game mothlight --skill expert --hard --runs N --seeds dev --workers 2 --out F.json` | The same runs as summary tables: per card offered, picked, drawn and played; per relic offered and taken; leads. Rows hold no decks. Without `--out` it writes into `packages/sim/out/`. | about 1.1 s a run | yes |
| `pnpm sim:damage runs --game mothlight --bot c3 --hard --runs 200 --seeds dev --workers 2 --out F.json` | The same run census as the baseline tool, played by the rollout player (`--bot c3`: T2 with rollouts in its fights, the shipped table and the deck drafter). It is the strongest unforced player measured. | 200 runs: about 6 min Hard; 100 runs: 2:31 Regular | yes |
| `node packages/sim/bin/card-arms.ts --game mothlight --skill expert --hard --cards a,b --runs 100 --seeds dev --workers 2 --out F.json` | Per card, a forced-in arm (always take it) and a forced-out arm (never take it) against the base, on paired seeds: the change in win rate with a 95% interval, and HP as the boss starts. Read it with `map/tools/arms-table.py F.json map/card-texts.txt`. | 39 arms × 100 runs: 1 h 13 min | yes (section 6.2) |
| `pnpm sim:ab --game mothlight --hard --a "--skill expert" --b "--skill expert --card moth_spark --content cards.moth_spark.base.cost=0" --runs 200 --workers 2` | Two configurations on paired seeds: win difference and interval, HP, and a sequential test (SPRT) that stops early. `--card` adds a card to the starting deck, `--prefer` and `--omit` force picks, `--content path=value` overrides content. | about the same as runs, times 2 | yes |
| `pnpm sim:damage fight --game mothlight --skill expert --hard --builds B.json --cases moth_2_deep,moth_3_beacon --samples 40 --hp 64 --day 1 --workers 2 --out F.json` | **A fixed deck against a fixed fight.** Each build in B.json is played into each case from full health. Elite and boss fights stop at the kill. Write B.json with `map/tools/make-builds.py B.json "base=" "A=moth_spark,moth_spark" "B=moth_echo" "A+B=moth_spark,moth_spark,moth_echo"`, then read it with `map/tools/fight-by-build.py F.json B.json`, which prints each build × case and the 2×2 interaction (AB − B) − (A − base). Shuffle seeds differ per build. `--cases elite,boss` resolves only act-1 cases, so name the act 2 and 3 ids. A worked example is in `map/demo-spark-crown.*`: a winning core deck against the act 2 and 3 bosses, alone, with 2 Spark Shower, with Coral Crown, and with both. Spark alone costs 5 to 6 HP. With Crown its cost falls to 1.5 to 3. The interaction is −2.3 and −4.4 HP, each with a standard error of 3 to 4 at 30 samples a cell, so it is in the expected direction but not significant. To read a 4 HP interaction, use about 120 samples a cell. | 4 builds × 2 cases × 30, with c3: 1:14 | yes |
| `pnpm sim:fights --game mothlight --skill expert --hard --runs N` (with `--a`/`--b` for paired arms) | HP lost by fight and case kind, one-turn share, deaths. | 4 runs: 35 s at 1 worker | yes |
| `pnpm sim:cases --game mothlight --skill expert --hard --runs N --harvest boards.json`, then `--boards boards.json --shuffles 4 [--a "" --b "<override>"]` | Normal fights replayed from the boards the expert met, paired over a change. Its "rulings" line is the first game's. | 13 s and 8 s, tiny | yes |
| `pnpm sim:spread --game mothlight --skill expert --hard --runs N --samples 8` | How far one deck in one fight moves with the shuffle alone. Writes `packages/sim/out/spread-*.json`. | 29 s, tiny | yes |
| `pnpm sim:asks --game mothlight --skill expert --runs N --seeds confirm` | Pay by fight and quiet foe turns. | 14 s, tiny | yes |
| `pnpm sim:cause --game mothlight --skill expert --hard --runs N` | Whether a wider search beats the player's turns. A good check before trusting a "card is weak" reading. | 32 s for 2 runs | yes |
| `pnpm sim:ends --game mothlight --skill expert --hard --runs N` | Whether every fight ends. | 6 s, tiny | yes |
| `node packages/sim/bin/dial.ts --game mothlight --hard --eps 0,3,10 --runs N` | The skill dial: weaker versions of the expert on the same seeds. | 12 s, tiny | yes |
| `node packages/sim/bin/coverage.ts 3000 300 500 --game mothlight --workers 2` | Fire census: cards never played, relics never fired, crashes and stalemates under deep checks. Run it after adding cards. | 300/40/10 at 1 worker: 54 s | yes |
| `node packages/sim/bin/loops.ts 20000 1 --game mothlight` | Infinite-loop finder: fails on a loop of 3 or fewer cards that pays back more energy and cards than it costs. Run it after any new 0-cost draw or energy card. | 2,000 trials: 4 s | yes (0 loops today) |
| `node packages/sim/bin/random-runs.ts 2000 200 1 --game mothlight` and `node packages/sim/bin/bench.ts 3000 --game mothlight` | Crash volume with random play; engine speed (18 µs an action). | 2 s and 1 s | yes |
| `pnpm discover:routes --game mothlight --workers 2` | Scalers and routes: each scaler alone, with partners and among filler, on every elite and boss. Also its own deck likeness. It found 12 scalers, and reads Spark Shower and Echo Chamber as Grit scalers. | tiny: 26 s; full size not run | yes, but its whole runs use the weak "strongest" (see section 7) |
| `pnpm discover:strength --game mothlight --workers 2` | Each card's worth in fights with nothing arranged: one more copy against the deck without it, paired by fight, over 27 cases, by the search pilot. The drafter is not involved. | full: 27 s (4,050 fights; section 6.2) | yes |
| `pnpm discover:census`, `discover:boss`, `discover:growth`, `discover:tiers`, `discover --game mothlight --hard` (the full lab pass; `--bill` prints its cost: 1.0 to 3.5 thread-hours) | Dud census; boss turns; growth; strength at tiers; the whole lab. | census 9 s and boss 7 s, tiny | yes, with the weak "strongest" |
| `pnpm play --game mothlight --seed N [--hard]` and `pnpm play:session new/act --dir D --game mothlight` | The text game, and the driver a model player uses to play a whole run. | instant | yes |
| `pnpm game --game mothlight --workers 2` | The gameplay gate: typechecks, every package's fast tests, harness checks, and the game's client tests. | 8 min 49 s | runs. 1 of 38 steps fails, on the Beast and Delve hooks, not on Mothlight (section 7, item 11) |
| `pnpm full --game mothlight`, `pnpm pilot --game mothlight` | A whole run in a real browser kept in step with a headless copy; a model pilot in the browser. | not run (a browser, and a model call for the pilot) | listed by `docs/yard/mothlight/README.md` as passing earlier |
| `pnpm sim:bench`, `sim:route-gain`, `sim:growth`, `yard balance` | The first game's STAND-IN bench; map routes; comparison with people's runs. | — | **no**: no bench cases, "not travelled on a map", and no person's Mothlight run is recorded |
| `sim:forks`, `forks-search`, `sim:calibrate`, `players-record`, `record-hand-run`, `build-value` | The first game's forks, model players and bench. | — | not for Mothlight (read, not run) |

## 6. The baseline

Saved in `map/`:

- expert, Hard and Regular: `expert-hard-dev200.json` and `expert-regular-dev200.json`, each read in its
  `*.analysis.txt`, with deck kinds in `*.decks.txt`
- c3: `c3-hard-dev200.json`, `c3-regular-dev100.json` and `c3-hard-dev40.json`
- corrected picks: `picked-hard-dev200.json` and `picked-c3-hard-dev100.json`; the paired A/B is
  `combined-ab-dev100.json`
- card arms: `arms-hard-dev100.json`, with the table in `arms-hard-dev100.table.md`
- the strength measure: `strength/strength.md`
- the measuring rung: `rung-hard-dev100.json`

### 6.1 Wins by act. Seeds: dev[0..200) unless shown (`pnpm sim:damage runs ... --seeds dev --from 0`)

| Player | Difficulty | Runs | Reached act 2 | Cleared act 2 | Won (cleared act 3) | 95% Wilson interval |
|---|---|---|---|---|---|---|
| expert (`--skill expert`) | Hard | 200 | 200 | 163 (81.5%) | **74 (37.0%)** | 30.6 to 43.9% |
| expert | Regular | 200 | 200 | 200 | **200 (100%)** | 98.1 to 100% |
| **c3 (`--bot c3`), the strongest unforced player** | Hard | 200 | 200 | 170 (85.0%) | **108 (54.0%)** | 47.1 to 60.8% |
| c3 | Regular | 100, dev[0..100) | 100 | 100 | **100 (100%)** | 96.3 to 100% |
| expert with the corrected picks (section 3), the strongest play found | Hard | 200 | 200 | 200 | **199 (99.5%)** | 97.2 to 99.9% |
| c3 with the corrected picks | Hard | 100, dev[0..100) | 100 | 100 | **100 (100%)** | 96.3 to 100% |

Deaths on Hard:

- expert: Act 2 boss 35, Act 3 boss 88, Act 2 elite 2, Act 3 elite 1. HP as each boss fight starts: 60.6 on average.
- c3: Act 2 boss 29, Act 3 boss 61, Act 2 elite 1, Act 3 normal fight 1.
- expert with the corrected picks: one death, at the Act 3 boss.

Paired by seed on Hard dev[0..200), c3 won 38 runs the expert lost, and lost 4 the expert won.

**Which player is strongest.** These are the paired comparisons:

| Comparison | Seeds | Result |
|---|---|---|
| c3 against the expert | dev[0..40) | c3 won 24, the expert 15. Paired: c3 alone won 9, the expert alone 0. |
| c3 against the expert | dev[0..200) | c3 won 108, the expert 74. Paired: c3 alone won 38, the expert alone 4. |
| The harness's own measuring player against the expert | dev[0..100) | The measuring player won 0 of 100, the expert 43. |

The harness's measuring player (`harness/jobs/ladder.ts measuringRung`) is `--bot p4 --policy prior --la-kinds hub
--la-beam 4 --la-samples 2 --la-horizon 0 --probes 1`. It falls back to this because Mothlight has no fitted run
policy. Its `--policy` flag turns the deck drafter off (`packages/sim/src/task.ts:108`), and the deck drafter is what
finds Fan the Wick.

Every unforced player drafts with the same linear table, and that table is wrong (section 6.2). With the picks corrected,
**Hard falls to the expert 199 of 200 times and to c3 100 of 100**. So:

- Today's Hard is not tuned against the strongest play. The 37% to 54% comes from the drafter, not from the game.
- A tuner should measure new cards with c3 and with forced picks. Expect the next drafter blind spot to be a new card
  whose synergy is unstated.

### 6.2 Each card: how often it is taken, and what taking it does

**Take rate** (expert, dev[0..200)) is the share of 3-card reward offers holding the card in which it was picked. Pure
chance would be about 33%.

| Card | Hard picked/offered | Hard pick % | Fence bought/stocked (Hard) | Regular pick % | Hard runs holding an added copy |
|---|---|---|---|---|---|
| Daybreak | 390/435 | 90% | 12/12 | 91% | 188/200 |
| Fan the Wick | 346/410 | 84% | 65/68 | 89% | 177/200 |
| Arc Lamp | 296/372 | 80% | 40/41 | 77% | 169/200 |
| Bell Buoy | 250/406 | 62% | 8/8 | 58% | 152/200 |
| Salt Spray | 210/378 | 56% | 43/50 | 54% | 156/200 |
| Marsh Wisp | 249/465 | 54% | 56/60 | 54% | 163/200 |
| Live Ember | 124/341 | 36% | 30/41 | 39% | 110/200 |
| Fresnel Lens | 114/404 | 28% | 10/10 | 24% | 91/200 |
| Sun Fleck | 96/369 | 26% | 20/36 | 27% | 92/200 |
| Searchlight | 116/454 | 26% | 48/58 | 28% | 118/200 |
| Skim | 112/466 | 24% | 37/58 | 26% | 113/200 |
| Echo Chamber | 74/421 | 18% | 10/10 | 16% | 68/200 |
| Flashbulb | 76/459 | 17% | 30/56 | 15% | 79/200 |
| Cinder Coat | 36/376 | 10% | 16/42 | 13% | 41/200 |
| Prism | 33/386 | 9% | 4/35 | 8% | 33/200 |
| Mist Veil | 34/430 | 8% | 25/59 | 9% | 51/200 |
| Sea Foam | 30/435 | 7% | 17/47 | 5% | 39/200 |
| Fog Horn | 12/475 | 3% | 0/69 | 3% | 12/200 |
| Spark Shower | 0/345 | 0% | 0/35 | 0% | 0/200 |

Relics held at the end (Hard, of 200 runs):

| Relic | Held | Of those, won |
|---|---|---|
| Twin Flint | 200 | 37% |
| Star Chart | 192 | 39% |
| North Star | 171 | 43% |
| Hot Coals | 125 | 47% |
| Rip Tide | 113 | 36% |
| Oil Jar | 111 | 36% |
| Paper Kite | 111 | 34% |
| Dry Wick | 57 | 47% |
| Limpet | 43 | 40% |
| Blue Flame, Coral Crown, Storm Glass | 0 | — |

**Worth** is what forcing the card in or out does to the Hard win rate. Seeds: dev[0..100). Base: expert. Command:
`node packages/sim/bin/card-arms.ts --game mothlight --skill expert --hard --cards <19 cards> --runs 100 --seeds dev --workers 2`.

The base won 43 of 100. Wall time: 1 h 13 min for 39 arms × 100 runs at 2 workers. The B-only/A-only columns count
paired runs where only the forced arm won and where only the base won. "Base picks" includes Fence buys.

| Card | Base picks/offers | Always take: win change [95%] | B-only/A-only runs | Boss-start HP | Never take: win change [95%] | B-only/A-only runs |
|---|---|---|---|---|---|---|
| Bell Buoy | 138/220 | +20 [+12, +28] | 21/1 | +0.0 | -23 [-32, -14] | 2/25 |
| Mist Veil | 34/229 | +18 [+9, +27] | 21/3 | +0.7 | -3 [-6, +0] | 0/3 |
| Cinder Coat | 25/181 | +18 [+9, +27] | 22/4 | +0.3 | -3 [-8, +2] | 2/5 |
| Sea Foam | 23/203 | +14 [+4, +24] | 21/7 | +0.6 | +0 [-3, +3] | 1/1 |
| Fresnel Lens | 70/213 | +14 [+4, +24] | 21/7 | +0.0 | -7 [-13, -1] | 2/9 |
| Marsh Wisp | 158/234 | +6 [-2, +14] | 12/6 | -0.5 | -20 [-30, -10] | 4/24 |
| Fan the Wick | 220/215 | +2 [-4, +8] | 5/3 | +0.0 | -15 [-25, -5] | 6/21 |
| Prism | 21/206 | +2 [-8, +12] | 13/11 | +0.1 | -3 [-7, +1] | 1/4 |
| Salt Spray | 131/200 | +1 [-5, +7] | 5/4 | +0.1 | -2 [-12, +8] | 11/13 |
| Sun Fleck | 50/186 | -1 [-9, +7] | 8/9 | -0.3 | -1 [-5, +3] | 2/3 |
| Arc Lamp | 162/179 | -4 [-9, +1] | 1/5 | -0.2 | +15 [+7, +23] | 17/2 |
| Daybreak | 218/226 | -4 [-8, -0] | 0/4 | +0.0 | +27 [+17, +37] | 29/2 |
| Fog Horn | 9/239 | -5 [-14, +4] | 9/14 | +0.3 | +2 [-1, +5] | 2/0 |
| Flashbulb | 53/242 | -6 [-14, +2] | 6/12 | +0.2 | +3 [-2, +8] | 5/2 |
| Live Ember | 81/157 | -12 [-20, -4] | 2/14 | -0.3 | +8 [+0, +16] | 12/4 |
| Echo Chamber | 45/217 | -12 [-22, -2] | 8/20 | +0.0 | +0 [-5, +5] | 3/3 |
| Skim | 73/224 | -19 [-28, -10] | 2/21 | -0.5 | +11 [+4, +18] | 13/2 |
| Searchlight | 68/212 | -20 [-29, -11] | 2/22 | -1.3 | +10 [+4, +16] | 10/0 |
| Spark Shower | 0/192 | -20 [-28, -12] | 0/20 | -0.9 | +0 [+0, +0] | 0/0 |

How to read it:

- **The drafter is wrong in both directions.**
  - Taking these more often wins more: Bell Buoy +20, Mist Veil +18, Cinder Coat +18, Sea Foam +14 and Fresnel Lens
    +14.
  - Never taking these wins more: Daybreak +27, Arc Lamp +15, Skim +11, Searchlight +10 and Live Ember +8.
  - Daybreak and Arc Lamp are the drafter's two most-taken cards, and each is a trap at its pick rate.
  - The three Block cards the drafter leaves (Mist Veil, Cinder Coat, Sea Foam) are among the best to force in. Hard
    deaths come at bosses, and the drafter undervalues Block.
- **What holds the deck up.** Never taking Bell Buoy costs 23, Marsh Wisp 20 and Fan the Wick 15. These three cards
  carry it.
- **Spark Shower is the weakest card.** Forcing it in costs 20 (0 runs gained, 20 lost). It is weak as well as
  never drafted: the expert has almost no Grit to give it.
- **The intervals are about ±9 points**, so only effects of about 10 or more are readable. The arms do not add up, and
  a combined arm is read in section 6.1.
- **Observed rates mislead.** "Won when holding" in `map/expert-hard-dev200.analysis.txt` is confounded by how far a run
  got. For example, it reads Daybreak 38.8% held against 8.3% not held. Use the arms, not those rates.

**Worth in a fight, with nothing arranged.** From `pnpm discover:strength --game mothlight --workers 2
--no-reward-work`, output `map/strength/strength.md`. One more copy of a card is set against the deck without it,
paired over 81 fights on every case at full health on Hard. A loss counts as −40% of starting health. The drafter is not
involved.

- **In the starter as dealt.** The median card adds 2.8 health a fight.
  - Above the median: Fresnel Lens +6.8, which "carries" the deck at 2.4 times the next card; Echo Chamber +2.9; Salt
    Spray +2.9; Prism +2.7; Bell Buoy +2.4.
  - Below the median: Searchlight −2.5, Live Ember −2.4, Cocoon −2.1, Skim −1.9, Spark Shower −1.8, Sun Fleck −1.3.
- **In random drafts.** Bell Buoy is far ahead at +4.0. At the bottom are First Light, Searchlight, Spark Shower and
  Live Ember.
- **The Block cards read about the median alone.** Their worth in the arms comes from the engine they ride with, which
  this measure does not arrange.
- **Where the two measures agree:** Searchlight, Skim, Live Ember and Spark Shower are weak, and Bell Buoy and Fresnel
  Lens are strong.

### 6.3 Sameness: the number to move

**Deck likeness.** For every pair of winning Hard runs on dev[0..200), take the cards each final deck added to the
starter (copies counted, Soot left out). Divide the number of added cards the two decks share by the larger deck's
number of added cards, and average over all pairs. This is the harness's own `likeness`
(`packages/discover/src/routes.ts`).

| Player and difficulty | Mean likeness | Pairs more than half alike | Winning decks | Pairs |
|---|---|---|---|---|
| expert, Hard (the baseline) | **0.528** | 55.2% | 74 | 2,701 |
| expert, Regular | 0.524 | 54.1% | 200 | 19,900 |

Lower likeness means more varied decks.

The same likeness for the other players:

| Player and difficulty | Mean likeness | Pairs more than half alike |
|---|---|---|
| c3, Hard | 0.521 | 52.4% |
| c3, Regular | 0.526 | 55.0% |
| corrected picks, expert, Hard | 0.583 | 75.7% |
| corrected picks, c3, Hard | 0.589 | 78.5% |

The corrected-picks numbers are higher by construction, because the picks are forced.

Beside it, three plainer numbers the later stages can move:

- **Relic trio.** Winning runs holding Twin Flint, Star Chart and North Star: **100%** (Hard 74/74, Regular 200/200).
  Lantern Twin Flint: 200/200 on each difficulty.
- **Core share.** Winning Hard decks holding at least 5 of Daybreak, Fan the Wick, Marsh Wisp, Bell Buoy, Salt Spray and
  Arc Lamp: **88%** (Regular 84%).
- **Turn-one fights.** Normal fights won on turn 1: **83.6%** on Hard, 96.4% on Regular. Elites: 2.3% on Hard, 72.2% on
  Regular.
  - c3: 83.2% on Hard, 97.0% on Regular.
  - The Block wall from the corrected picks: 55.1% on Hard. It is slower, and its boss fights last 6.6 turns.

## 7. Limits

1. **The machine was loaded.** The load average ran 40 to 85 on 16 cores. Sim tools take slots from a machine-wide worker
   lock (`~/.cache/yard/workers`, 8 slots) that other sessions' tests also hold, so wall times here can run about
   twice a quiet machine's.
2. **The harness's "strongest" player is the weak one for this game.** Mothlight has no fitted run policy
   (`games/mothlight/players/run-policy.json`), so `harness/jobs/ladder.ts measuringRung` falls back to the search on
   the prior policy. That player won 0 of 100 on Hard. `discover:census`, `discover:boss`, `discover:growth`, the
   discover pass and the ladder all play it. For whole runs, use `--bot c3` (the strongest) or `--skill expert`. Fitting a policy
   (`pnpm sim:fit --game mothlight`) would add the reference rung. It was not done here: it is large, and it would
   change what the discover tools play.
3. **Take rates measure the drafter's judgement, not what a card is worth.** The drafter cannot see unstated synergies
   (section 3). Prove a synergy by forcing it: card arms with `--prefer`, `sim:ab --card`, or `sim:damage fight` builds.
   Never prove it by take rate.
4. **The turn search looks one turn ahead, plus the enemy's turn.** Its leaf scores:
   - health and enemy health
   - the classic four statuses
   - Pocket cards kept in hand
   - delayed effects
   - carried energy

   It does not score the exhausted pile or a status the game adds itself. So a card whose payoff comes later is played
   less than its worth, unless that worth shows up in one of those terms.
5. **Dead or unfinished vocabulary** (details in section 2):
   - `turnEnd` triggers never fire here (section 2.6).
   - Scry needs a client screen.
   - Habits need a row on the fight screen and a kind word other than "habit".
   - Spending, Both, pairs, drink and case steps all belong to other modules.
6. **No person's Mothlight run is on disk.** `sim:growth`, `yard balance` and discover's people boards therefore report
   "blind". The README's human Hard run (seed 1291093464) is not in `playtests/runlogs`.
7. **`sim:damage fight` has three gaps:**
   - `--cases elite,boss` resolves only Act 1 cases, so give the case ids.
   - It prints no table per build; use `map/tools/fight-by-build.py`.
   - Shuffle seeds differ per build, so the comparison is not paired. Use 30 or more samples, or one file per build
     with the same id.
8. **Two tools write into the worktree.** `sim:runs` without `--out` and `sim:spread` write to `packages/sim/out/`. Git
   ignores that folder. I deleted my copies.
9. **This seed range was partly used before.** The baseline seeds dev[0..200) include dev[0..48), which the earlier
   tuning inspected (`docs/yard/mothlight/README.md`). For a fresh check, use confirm from 100.
10. **Found while mapping, and already broken before this run.** None is a live bug in Mothlight's own content:
    - The street lead "The Shoal" (`moth_{1,2,3}_shoal`) is never offered in whole runs (`coverage.ts`).
    - The renderer words a hit count that grows awkwardly: "Deal 3 damage once, plus once for each card you played this
      turn." The existing Echo Chamber reads "Deal 2 damage, plus 2 for each card you played this turn 3 times." Any
      new multi-hit card will meet this.
    - A greedy random-deck stalemate shows up in `moth_2_deep` (seed 7000171, coverage).

11. **`pnpm game --game mothlight --workers 2` fails at this head** (8 min 49 s), for reasons that do not involve
    Mothlight:
    - Two fast tests fail because a recent commit, which revised the shelf blurbs, gave the Beast and Delve hooks two
      sentences: `games/beast/test/story.test.ts:63` and `games/delve/test/story.test.ts:60` expect one.
    - The story check and the intake/stop-page/restart steps failed under load, then passed alone (53 of 54 and 137 of
      137).
    - Every Mothlight step passes.

12. **Card arms at 100 runs give a 95% interval of about ±9 points.** Smaller effects need 300 runs or more, which
    takes about 3.5 h at 2 workers here.
