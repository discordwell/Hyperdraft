# YARD core: design

The deterministic TypeScript core of HYPERDRAFT YARD, proven first on the noir
detective game. The rules are fixed in `docs/yard/noir/bible/01-mechanics.md`
(cited here as "rule N" and "section N"), the build in
`docs/yard/noir/bible/03-build-and-evals.md`, and the full card and relic set,
with the 34 vocabulary additions it needs ("V1" to "V34"), in
`docs/yard/noir/bible/04-cards-and-relics.md` section 10. This file says what the data
looks like, why, where each rule lives in code, and how the remaining work is
split. The bar is the owner's: every mechanic works exactly as its rule says.

## 1. Packages

```
yard/
  packages/core          @yard/core          state, actions, engine, interpreter, text, run layer, observe, examples. No dependencies.
  packages/mechanics     @yard/mechanics     the case track (case/) and drinking (drink/), plugged into core's slots.
  packages/content-noir  @yard/content-noir  the noir game as data, the executable examples, and `noir: Game`.
  packages/protocol      @yard/protocol      observation as text, action names, command parsing; bin/play.ts is the text game.
  packages/sim           @yard/sim           the bots (random, greedy, turn search T2, encounter search C3), the measured-run harness, the worker pool, the fire census.
  packages/wiki          @yard/wiki          the wiki generator, its checks and its own worked examples.
```

Dependencies point one way: `core` <- `mechanics` <- `content-noir`; `protocol`
and `sim` depend on `core`, and use `content-noir` only in `bin/` and tests
(sim's worker loads the game by module name at run time, `src/task.ts`).
`wiki` depends on `core`, `sim` (its fight simulator) and `content-noir`.

**One mechanics package, two folders.** The bible lists `mechanics/case` and
`mechanics/drink` as packages. Drink is rules 80 to 83 and 143, about a
hundred lines: Drink N, the cap and the drop. As its own package it would
hold a manifest, a tsconfig and an import of the case package, with no
isolation gained. What Drunk costs the next turn (rules 165 to 174) lives in
the engine (`engine/drunk.ts`), as Paired does, because a card's miss and dead
symbols are marks every play and spend reads. The seam the bible wants,
"a new mechanic costs one module and no engine change", is kept at the folder
level: each folder exports one engine slot and one operation table.

**Game = content + rules.** `core` cannot import `mechanics`, yet `step` must
run the case track. So the engine takes a `Game` (`core/src/rules.ts`):
`{ content: Content; rules: Rules }`. `content` is pure data. `rules` holds the
operation registry, the case's goals (`goals`) and the game's two modules
behind the mechanic contract (`mechanics: { defining, risk }`,
`core/src/mechanic.ts`; docs/yard/harness/X4-contract.md): the first game's are
`case` (the spend) and `drink`. `mechanics/src/index.ts` assembles `rules`, and
`content-noir` exports `noir = { content, rules }`. The bible's
`step(content, state, action)` is `step(game, state, action)`.

**Toolchain.** TypeScript 7.0.2, Vitest 5.1.2, fast-check 4.11.0, pnpm 10,
Node 24 or later. Imports use `.ts` specifiers and every package exports `src/index.ts`,
so Node runs the code with no build step (`pnpm play`). Strict settings
include `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and
`erasableSyntaxOnly` (no enums or namespaces). `core` compiles with
`lib: es2023` and `types: []`, so `process`, `window`, timers and `console`
fail the typecheck there.

Commands, from `yard/`: `pnpm install`, `pnpm typecheck`, `pnpm test`,
`pnpm lint` (the determinism lint alone), `pnpm play`, `pnpm sim`,
`pnpm bench`, `pnpm sim:runs`, `pnpm sim:ab`, `pnpm sim:coverage`,
`pnpm sim:forks`, `pnpm wiki:build`, `pnpm wiki:check`. README.md says what each does.

## 2. Data shapes

### 2.1 Identifiers (`core/src/ids.ts`)

Every id is a branded type: `CardId`, `RelicId`, `EnemyId`, `CaseId`,
`LeadId`, `FlagId`, `StepKey`, `ActionId` (content strings) and `CardUid`,
`EnemyUid` (engine integers), plus `Seed`. Passing an enemy id where a card id
belongs is a type error, and so is indexing a card table with an enemy id
(tested on TS 7). Constructors such as `cardId("jab")` check the format once.

- `CardUid` is unique for the run. Actions name cards by uid, never by hand
  position, so a recorded action stays valid and a fast-check command (an
  index into `legalActions`) never goes stale.
- `EnemyUid` is unique within an encounter and counts arrivals from 1, so the
  bible's R1 to R6 are uids 1 to 6.
- `CardOrigin` and `EnemyOrigin` (engine strings) name where a card or enemy
  came from, for its rolls alone (rule 129, section 2.7). A uid counts every
  card or arrival before it, so an unrelated earlier gain, skip or arrival
  would move it; an origin it does not.
- A step has a `StepKey`, not an index. A Rewrite keeps the key (rule 44), and
  content refers to steps by name, not by position.

### 2.2 Content (`core/src/content.ts`)

Content is data a package builds once. Tables are `Record<Id, Def>`, built with
`indexById`, which fails on a repeated id.

- **Cards.** `CardDef` is a union on `type`. Attack and Skill cards have a
  `base` and an `upgraded` `CardFace` (rule 11 prints both in full), each with
  its own cost, keywords and effect. A Habit's faces add `passives` (rule 5).
  Junk has no faces and no symbols (rule 9), only `leaves: "encounter" | "act"
  | "never"`, so a Junk card that can be played or spent cannot be written.
  A face's optional `spent` effect is its Spent: text (V18), the one thing
  spending does besides placing symbols.
  Symbols are a tuple of 0 to 3 (rule 3). Keywords are Exhaust, Both and
  Pocket. Drink is an operation, because its place in the text matters
  ("Gain 1 energy. Draw 1 card. Drink."), and `n: 1 | 2` makes lint 3 the type.
- **Relics** carry `passives: { triggers, statics }`.
- **Enemies and Scenes** share one `PatternDef` (section 8): the actions, an
  `opener` run once in order, then a `cycle` or a weighted `pick` with
  `notTwice`, plus `swaps` by filled step or set flag (rule 139). "On turn 2
  the lights go out, otherwise nothing" is an opener of two actions and a cycle
  of one, so no turn-number branch is needed. A Scene with `pattern: null`
  does nothing. An intent is an `ActionDef` whose text is rendered from its
  effect.
- **Cases.** A step's `goals` is one goal, or two ways of which at most one
  takes symbols (rule 37). The type lists the legal pairs, so a step's symbol
  progress is always one number (`StepState.placed`). A step also has an
  `onFill` effect (rule 138) and flag-gated `startProgress` (rule 141). The
  optional step is symbols only. A rival has a meter size, the actors whose
  `advance` counts, and a result effect. Enemy slots carry a cast name (rule
  146), the step "its case's step" means for that enemy (rule 142), and an
  optional `ifFlag`: the enemy is there only when that flag is set as the
  encounter starts ("the midpoint case gains a Goon"). A Defeat goal names
  `all`, an enemy type, or `{ cast }`, the one enemy shown under a fixed cast
  name ("Defeat Haller" among three Goons).
  `onClose` runs when the case closes; the Ashworth Study's "sets letter_found
  unless the letter burned" is `if(flag letter_burned unset, setFlag)`.
- **Leads** have a hint text, lifespan, cold outcome (`vanish`, `sour`,
  `consequence` with its flag), a target (one case, or a split lead's two
  routes) and the flags they read. No hint symbol is stored: rule 113 computes
  it (lint 5).
- **Acts** name cold opens, the boss (flag-chosen variants with a fallback),
  the midpoint, elites, the lead pool and street leads. The run is won by the
  last act's boss (rule 102), so content with one act is a whole game.
- **Economy** holds the numbers of section 3.1 that no fork varies.
  Percentages are basis points (10000 = 100%). Balance changes are data
  changes.
- **Tuning** holds the numbers section 9's forks vary: the spend limit, the
  cards drawn each turn, Hunch's threshold and its two payouts, the Floor
  (`null` for none) with its minimum spend and wilds, and drinking's numbers
  (the cap of rules 81 and 143, and rule 165's chances of a miss and of dead
  symbols by the Drunk read, the owner's table, in basis points). The engine reads each where
  its rule applies, the content's values are the defaults, and a playtest bot
  forks a game with `withTuning(game, { draw: 6 })` (`rules.ts`). Each number
  lives in one place, so these left `Economy`; `economy.drunkCap` stays only
  as a mirror packages/client still reads.

**Named tunings** (`core/src/tunings.ts`; BRIEF 5.11, 2026-12-06: "let me play both the loose and the extra loose
ones"). A game may carry several sets of numbers for one content: `Game.tunings` holds the content as written (the
default tuning's) and a list of `NamedTuning`s, each a map of dotted content paths to values. A value replaces a leaf
of the same kind (a number, a word, a yes-or-no, a list of numbers or words) and must change it, so a tuning can move a
cost, an amount, a rarity or an enemy's HP but cannot fork the card list or the rules' structure (`tuningFaults`).
`withNamedTuning(game, name)` gives the game under a tuning, one memoized `Game` a name, with `Game.tuningName` set. A
run records its tuning (`RunState.tuning`, absent for the default, so a default run's state is byte for byte what it
was before tunings) and its content hash is the tuned content's; `RunSetup.tuning` chooses it at `newRun`, and
`gameForRun(game, run)` gives the game a saved or replayed state plays under. A run log's setup names the tuning too
(protocol `RunLogSetup.tuning`), so its replay plays that tuning's game. The numbered rules state the economy and
the status factors as text, so a tuning leaves those alone until the rules read them from the game.

### 2.3 Operations (`core/src/ops.ts`)

An effect is `readonly Op[]`, run one at a time (rule 68). `Op` is a closed
union of 32 kinds: the 13 card ops, 11 enemy and Scene ops and 4 case and run
ops of section 8 (`damage` and `applyStatus` are shared), `if`, and part 4's
`delay` (V11), `topdeck` (V12), `exhaustFromHand` (V13), `meter` (V14) and
`giveBoth` (V16). `fill` takes `on: "optional"` (V15), `changeIntent` takes
`allEnemies` (V17), and `damage` and `attack` take a counted number of hits
(V10; the Ragman's Foreclose is 4 once for each Debtor).

- **Amounts** are a constant or `{ base, per, of: Count }`. There are 13
  counts: section 8's `windowSize`, `drunk`, `turn`, `differentStatusesOn`,
  `filledSteps` and `enemiesNamed`; `differentSymbols` with `in: "otherCards" |
  "hand" | "window"` (V6, which replaced `differentSymbolsInOtherCards`); and
  V1 to V7's `energy`, `playedThisTurn`, `statusStacks`, `enemies`,
  `pairedInHand` and `exhausted`. Every count has a "for each" phrase, an
  "equal to" phrase and a condition phrase in `text/grammar.ts`. Every Angle
  is `{ base: 4, per: 4, of: differentStatusesOn(chosen) }`. Integers only.
- **Selectors** (`Sel`) are data: `chosen`, `allEnemies`, `player`, `self`,
  `leftOfSelf`, `subject` (the unit a trigger's event touched) and `named`.
  Each operation's field narrows which selectors it accepts
  (`SelOf<"chosen" | ...>`), so a Bluff aimed at all enemies does not typecheck.
- **Conditions** are the five of section 8, `compare` (V8: a count at least
  or at most a number, read when the `if` is reached), `targetDefeated`
  (V9). `flag` has `set: boolean` for "unless".
- **`if`** expresses "Paired:" text. "Draw 1 card. Paired: draw 2 cards
  instead." is `if(paired, then [draw 2], else [draw 1])`; "Paired: gain 1
  energy." has an empty `else`. The renderer prints these forms.
- **Triggers** are a union on `on` with an optional condition and an effect:
  section 8's seven, `cardDrawn`, and part 4's `cardSpent`, `turnEnd`,
  `hunch`, `floor`, `drinkPlayed`, `scried`, `enemyDefeated`,
  `playerStepFilled` and `caseClosed` (V19 to V27), and `cardMissed` (V35). `statusApplied` takes the
  `status` and `by: "enemy"` filters (V28). `stepFilled` is not a trigger: it
  is `StepDef.onFill`.
- **Static modifiers** are read at a named point and never run: section 8's
  eight (`spendLimitAlways` gains a live `when` condition, V33) and part 4's
  `hunchThreshold`, `floorRule`, `endOfTurnKeep`, `economy`,
  `spendFromWindow`, `enemyStatusesStay`, `deadSpendWild`, `missPaid`,
  `energyCarry` and `hideIntents` (V29 to V34). `drunkThreshold`,
  `drunkBoost` and `drunkStays` went with the spend penalty (2026-12-03), and
  `blurredSpendWild` and `blurPlayable` with Blurred (2026-12-04).
- `OPS_ALLOWED_IN` lists which operations each content slot may use: `card`,
  `passive`, `spent` (a Spent: text and a delayed effect, the passive set),
  `intent`, `caseEffect` and `run` (a `caseClosed` trigger: `heal` and
  `reward`). Only the card slot holds the operations that pause (`scry`,
  `topdeck`, `exhaustFromHand`). Content tests enforce it. The type does not,
  because `if` holds any effect. `triggerFeedsItself` (`engine/triggers.ts`)
  is V28's lint: a trigger whose effect fires its own hook with no filter
  never ends, and the content test fails it.

**Deviation: the `cardDrawn` hook.** Section 8 lists 7 hooks. Master Plan
("Each card you draw is Paired") needs a trigger on every drawn card, and
`cardDrawnPaired` fires only for cards already Paired, so `cardDrawn` is the
eighth. `setPaired` acts on the trigger's subject.

### 2.4 State (`core/src/state.ts`)

`GameState = { schema, contentHash, run, screen }`. It is plain JSON: no
functions, Maps, classes or `undefined` values, so a save is
`JSON.stringify` at any moment, mid-effect included. `step` clones it once and
mutates the clone, so fields are mutable; a returned state is never mutated
again.

- **`RunState`** holds the seed and forced rolls, difficulty, the Act 1 cold
  open variant (rule 150, an input, not a roll), act and day, HP, gold, the
  deck (`Record<CardUid, CardInstance>`, which iterates in uid order), relics
  and flags in the order got, open leads, offered leads, closed cases,
  off-duty actions left, removals bought, rare pity, Fence visits, and the
  last encounter's result. A card's `lifetime` (`run`, `act`, `encounter`)
  says when it leaves on its own (rules 144, 145, Junk); its `origin`, set as
  it is made and kept by an upgrade, names it in shuffles (section 2.7).
  An encounter's `arrived` lists every enemy's origin in arrival order, the
  defeated included; an enemy's uid is its place there, and each enemy keeps
  its own `origin`.
- **`Screen`** is a union: `encounter`, `board`, `reward` (a queue of choices
  plus the follow-ups that join after them, rule 96), `fence`, `study`, `over`.
  An encounter exists only on the encounter screen, so a pending choice
  outside an encounter cannot be written.
- **Piles.** The draw pile is `window` then `unseen`, top first. The window
  (rule 85) is a prefix of the draw pile by construction, with no "seen
  count" to keep in sync. Drawing takes the window's front (rule 88); a card
  put on top joins it (rule 89); a shuffle empties it. The hand is a row of
  `{ uid, paired }` (rules 14, 93). `resolving` holds the card being played
  (rule 16), which is why Case File's draw shuffles a discard pile without
  Case File in it. Every deck card is in exactly one zone; Tier 0 checks it.
- **Intents.** An actor stores its `PatternCursor` (actions chosen so far, last
  random pick) and its `ShownIntent` (the action after swaps, and whether a
  card changed it to Hesitate). The pick is rolled when shown (rule 48). A
  Bluff sets `hesitate` and leaves the cursor alone (rule 56). Numbers are
  never stored; they are computed when shown (rule 47).
- **Case progress.** The steps stand in beats (rule 183), as the case's
  `beats` give them. Each `StepState` holds its key, its current `def` (a
  Rewrite replaces it), symbols placed and `filled`. The open beat, the first
  whose steps have not all filled, is derived (rules 31, 183; core
  `query.ts` `openSteps`). The optional step and the rival meter sit beside
  it.
- **Paused effects.** The interpreter runs from an explicit frame stack:
  `Frame = { effect, next, ctx, done }`. A scry pauses by moving the stack
  into `enc.pending = { choice, stack }`; the `scryPlace` action restores and
  drives it. A `topdeck` or `exhaustFromHand` pauses the same way with a
  `topdeck` or `exhaustFromHand` choice and `remaining`; each `chooseCard`
  takes one card of the hand (`engine/choose.ts`), so a choice never offers
  more than 10 actions. `ctx` is data: the source (which also decides whether damage is
  an attack, rule 64), the chosen target, the trigger subject, and whether the
  played card was Paired as it left the hand (rule 94). `done` is data too:
  `{ done: "cardPlayed", card }` moves a played card on after its text
  finishes, even if that text paused.
- `turnState` (spend delta, Both cards played and which were Paired, whether
  anything went onto a step, cards played and Drink cards played, the Both
  marker of V16, the wilds Fills gave in rule 21 steps 2 and 3, the Both
  cards played with dead symbols, and the Drunk this turn read) resets every
  turn, which is rule 24; `freshTurnState()` builds it.
- A turn's marks (rules 166 to 171): a hand card carries `miss: true` or
  `dead: true` when its rule 13 roll landed (absent otherwise), so a mark goes
  when the card leaves the hand, and both end after rule 21 (a `marked` event
  each way). `effectiveSymbols` reads a dead card as no symbols, so spending,
  pairs, Hunch and every symbol count follow rule 168 at once. A play of a
  card marked to miss carries `misses: true` in its effect context, set by
  `startCardPlay` unless Iron Liver paid for the hit, so every damage part of
  that card deals nothing and the rest of its text runs. `placed` makes rule 29's "nothing at all
  went onto a step this turn" literal: a Fill played earlier in the turn
  counts.
- `EncounterState.delayed` holds V11's stored effects, each with its source
  and the turn it happens on, until the end of that turn's rule 13.
- `EncounterState.soured` records a soured lead's case (rules 118, 148), so
  closing it pays no card.

### 2.5 Actions (`core/src/actions.ts`)

`Action` is a union on `t`. `endTurn` carries the spend set and, when an
optional step is open, whether it goes first (rules 21, 42); one action, not a
sequence of marks, because rule 27 makes the order irrelevant. Under
`spendFromWindow` (V34a) the window's front card may be in the set.
`scryPlace` answers a pending scry; `chooseCard` and `doneChoosing` answer a
pending topdeck or exhaust (V12, V13). Rewards, the Fence and Study name cards and relics by
id. `actionKey` makes a canonical string per action (spend sets sorted), and
`step` accepts an action only if its key is among `legalActions`' keys.

### 2.6 Events and the view (`core/src/events.ts`, `core/src/view.ts`)

`step` returns `EventBlock[]`: nested blocks (`play`, `trigger`, `turnStart`,
`enemyTurn`, `caseStep` and others) of events that record values at the time
(`hp` with `delta` and `after`, `cardMoved` with zones and index, `placed`
with the step's progress after). `View` is the engine's projection, and
Tier 0 checks `foldEvents(projectView(old), events) == projectView(new)`.
Every change visible in `View` therefore needs an event. With
`{ events: false }` the log is a no-op and the state must be identical.

These events and `projectView` are the engine's whole record: a shuffle's
dealt order and every intent rolled, hidden ones included. A client or a
narration shows only `playerEvents(events, observe(before), observe(after))`
and keeps `playerView(state)` (both in `engine/public-sample.ts`): the
shuffle names its cards in uid order, and an intent event survives only when
the later screen shows that very intent. Folding `playerEvents` into
`playerView` gives the next `playerView`. `protocol/narrate.ts` reads only
`playerEvents`.

- A hand card's marks are in `View` (`miss`, `dead`), folded from the `marked`
  event that follows the card's `cardMoved` into the hand, a Hair of the
  Dog's cure, and the end of the turn; the observation shows them too, with
  what the relics in force leave a marked card.
- `encounterStarted` carries the case track as it starts (`beats`, `meter`,
  rule 141's starting progress included), so a client can draw it.
- `triggered` names the relic, Habit or enemy whose trigger fires (rule
  79), emitted as the hook is checked, before its effect runs. It changes
  nothing in `View`; a client flashes the source, and sim's fire census
  counts it.
- Every zone change is one `cardMoved`. A new card (a reward, a Junk card, a
  temporary card) is a `cardGained`, which adds it to the deck only, and, in
  an encounter, a `cardMoved` from `deck` into its pile. Playing a card goes
  through `zones.removeFromHand` and adding one through
  `zones.toHandOrDiscard`, `toDiscard` or `toDrawTop`.

### 2.7 Randomness (`core/src/rng.ts`, `core/src/rng-keys.ts`)

A roll is `hash32(seed, key, n)`: a pure function of the run seed, a key and a
counter, with no stream state to save. Keys come only from `rngKeys`
(shuffle by encounter and count, intent by encounter, actor and turn, offer,
Fence, lead, and the others rule 129 names), so lint 7 holds by construction.
A shuffle or a draw from a pool that choices change gives each card or
candidate a roll of its own, `itemRoll(seed, key, n, id)`: `rollShuffle`
orders the cards by theirs (by origin), and `drawFrom` (`rollFrom` for a
single-roll key) takes the lowest candidate, one draw per counter for a
multi-card offer. So the order cards reached a pile never changes a deal, and
a lead, relic or card leaving a pool changes a draw only where it was drawn
(review R3, R42). Leads, the Fence's cards and relics, card offers, elite,
bonus and boss relics and rule 146's cast names draw this way.
The Scene's arrival rolls are its intent rolls. An encounter's key is its case
id, plus act and day for a street case (rule 122).

A roll that belongs to a card or an enemy names it by its origin, never its
uid (review check F1, F2). A starting card's origin is its place in the
starting deck, from 1; a card gained later is named by where (the encounter
and the moment, turn and phase; or the act, day and reward choice or Fence
slot), its card id and how many of that id were gained there before it. A
case's enemy is named by its slot; an arrival by the moment, its type and
how many of that type arrived then before it, the defeated included. So a
card taken or skipped earlier moves no later card in a deal, and a Goon
killed earlier changes no later Goon's punches and grabs. An intent is
`rngKeys.intent(encounter, scene or origin, turn)`; an arrival's cast name
`rngKeys.arrivalCast(encounter, origin)`.

A `reward` operation's grants each roll on their own key,
`rngKeys.bonus(encounter, n)`.

`run.forced` maps a key to a stated result (a shuffle order, a pick, an
index). The engine checks it before hashing. That is how the bible's playtest
states its shuffles and arrivals, and it keeps an example plain state. An
example names enemies by arrival order before the run starts, when an
arrival's origin is not yet known, so a stated pick is found under
`rngKeys.statedIntent(encounter, scene or uid, turn)`.

### 2.8 The registry (`core/src/rules.ts`)

`OpRegistry` is a mapped type over every operation kind, each an `OpModule`
with `execute(op, ctx, es)` and `text(op, tc)`. Leaving an operation out of
`rules` is a type error. `CoreOps`, `CaseOps` and `DrinkOps` split the kinds by
package. Text functions return a lower-case clause; `text/render.ts` composes
card, relic and intent text from them, so text cannot disagree with
behaviour. With `tc.combat` set, numbers come from the same functions the
executor uses (rule 47). `tc.voice` says who the text speaks about: card,
relic and Habit text speaks to the player ("deal 6 damage"), intent text
describes the actor ("gains 10 Block").

`EncSim` is the working context inside `step`: the game, the cloned state,
the log, the encounter, the run and the frame stack.

### 2.9 Executable examples (`core/src/examples/types.ts`)

An `Example` is a setup (case, difficulty, HP, gold, a labelled deck, relics,
flags, the encounter's shuffles in order, stated pattern picks, and enemy
labels mapped to arrival order), a script of actions and checks, and the rule
numbers it teaches. `expect` checks the state after the previous action.
`afterEnemyTurn` checks the moment between an enemy turn and the next player
turn, read from the view fold, because the bible's replay states Block and
Drunk at that moment and `endTurn` runs on into the next turn. Checks cover
the case, HP, Block, Drunk, energy, gold, the hand, Paired cards, enemies,
statuses, the turn, the result, an enemy's HP and Block, a pile's cards in
order (draw, window, discard, exhausted) and the rival's meter; `intent`,
`incoming`, `canPlay`, `spendLimit` and `optional` read `observe`, so they go
in `expect` only (`OBSERVED_CHECKS`). There is no run-level example format
yet, so rules 99 to 150 have no executable examples. The wine cellar example is
`content-noir/src/examples/wine-cellar.ts`; it checks every draw, cost, hit,
status and intent section 7.2 states.

### 2.10 Observation (`core/src/observe.ts`)

What a bot or model player sees, never `GameState`: run info, the screen as
display data (cards with rendered text, intents with computed damage, the case
track, the window, incoming damage after Block) and the legal actions. Part 4
adds the pending hand choice, "Next turn: ..." for each stored effect (V11),
the Both marker (V16), the energy that would carry over (V34e), and
`intentsHidden` (V34f: enemy intents are null and left out of Incoming; the
Scene's still shows). Drinking (rules 81, 165 to 172) adds `drinking`: the
free line, the cap and the refusal, the chances the Drunk now gives and the
debuff's words, the Drunk this turn read with its chances, and `next`, the
Drunk the next turn reads if you end the turn now, its chances and the turn
after it, from the forecast; each hand card says whether it will miss (or
Iron Liver pays for the hit, in its cost), which symbols are dead, and
whether you refuse it. An
offered card (reward, Fence) is a `CardFaceView`, which has no uid until the
card is taken. `protocol/src/narrate.ts` turns a step's events into short
lines ("Sewer Rat: you take 2"), which the text game prints before each screen.

`engine/public-sample.ts` owns what a player cannot see: the run seed and
forced rolls (and with them the next turn's misses and dead symbols, rolled
from the seed only as that turn's cards are drawn), the unseen pile's order, and every intent pick the screen does
not show (under hideIntents, under a Hesitate a card made, and an action
rule 155 shows as nothing). `publicSample(game, state, seed)` redraws all of
it, a pick shown as nothing until the redraw shows nothing too, and a bot plans
only on such samples (sim's `PublicModel`), so a hidden field added to state
is hidden there or nowhere. `PatternCursor.prevPick` lets a redrawn intent keep
"never twice in a row".

## 3. Determinism

- Integer math. `core/src/math.ts` is the only file that divides or rounds
  (`idiv`, `mulBps`). Rule 65's 1.5 and 0.75 are basis-point factors
  multiplied together and rounded down once.
- `core/test/determinism.test.ts` fails on `Math.random`, `Date` and other
  clocks, `/` outside `math.ts`, float literals, Math rounding outside
  `math.ts`, a `sort()` without a comparator, `globalThis`, and any import
  that is not relative. It strips comments and strings first and tests itself
  on known-bad lines. It also checks that `core` has no dependencies.
- No unordered iteration: tables iterate in insertion or integer-key order,
  and every list in state has a defined order.

## 4. Rule numbers to code

| Rules | Where |
|---|---|
| 1-3 | `core/src/symbols.ts` |
| 4-9 | `content.ts` CardDef, Keyword; `engine/encounter.ts` canPlayCard, finishCardPlay; `mechanics/case/module.ts` spendSets; `engine/zones.ts` discardHandAtEndOfTurn (8) |
| 10 | `mechanics/case/spend.ts` endTurnSpend |
| 11 | `content.ts` faces; `run/off-duty.ts` studyAction |
| 12-17 | `engine/turn.ts` startPlayerTurn (13 with the Drunk read and the draw's marks, V11's stored effects and V34e), endTurn (17 with V34e); `engine/encounter.ts` playCard, finishCardPlay |
| 18-20 | `engine/zones.ts` drawCards, shuffleDiscardIntoDraw |
| 21 | `engine/turn.ts` endTurn: step 1 is the action, steps 2 to 6 the `case` module's turn end, `endTurnSpend` (`core/src/mechanic.ts` runTurnEnd; `mechanics/case/spend.ts`), step 7 `zones.discardHandAtEndOfTurn` with V31, step 8 `decayStatuses` |
| 22-29 | `mechanics/case/spend.ts`, `mechanics/case/place.ts` |
| 30-37 | `mechanics/case/progress.ts`, `steps.ts`, `place.ts` |
| 38 | `mechanics/case/ops/fill.ts`, spend.fillWilds |
| 39-40, 69 | `engine/encounter.ts` settle; `mechanics/case/steps.ts` settle, checkVictory |
| 41-43 | `mechanics/case/place.ts`, `steps.ts` fillStep |
| 44-45, 142 | `mechanics/case/progress.ts` rewriteStep; `case/ops/rewriteStep.ts` |
| 46-48, 53, 56-57, 155 | `engine/intents.ts`; `ops/changeIntent.ts`; `text/render.ts` (155) |
| 47, 154, 155 | `engine/forecast.ts` forecastTurn (ends the turn on a copy with a spend, watching each actor through `ActWatch`); `plan.ts` planOf and endTurnPlan; `observe.ts` |
| 49-52, 54-55 | `engine/enemy-turn.ts`; `engine/encounter.ts` addEnemy; `ops/summon.ts` |
| 58-59 | `engine/encounter.ts` defeatEnemy; `ops/flee.ts` |
| 60-62 | `mechanics/case/rival.ts`; `case/ops/advance.ts` |
| 63 | `ops/addJunk.ts` |
| 64-67, 72 | `engine/damage.ts` |
| 68, 70-71 | `engine/interpreter.ts`; `engine/encounter.ts` needsTarget |
| 73-79 | `engine/statuses.ts`; `engine/triggers.ts` fireHook (79) |
| 80-83, 143 | `mechanics/drink/drunk.ts`, `drink/ops/*` (84 is retired) |
| 165-174 | `engine/drunk.ts` (chances by the Drunk read, keyed rolls, marks ended, Iron Liver's playCost, Rosa's Tab); `engine/zones.ts` drawCards (166's rolls on rule 13's draw only, 169); `engine/triggers.ts` effectiveSymbols (168: dead symbols are none); `engine/encounter.ts` cannotPlay (81), startCardPlay (167's miss, 168's Both), finishCardPlay (V35, 173); `ops/damage.ts` (a miss deals nothing, reads "miss"); `engine/forecast.ts` (172's next two turns); `observe.ts` drinkingView; `mechanics/case/spend.ts` (168: dead cards and Both cards spend nothing, or a wild under Rosa's Tab); `mechanics/drink/ops/restoreSymbols.ts` (Hair of the Dog) |
| 85-90 | `engine/scry.ts`; `engine/zones.ts` (88-89) |
| 91-94 | `engine/pairs.ts`; interpreter evalCondition (94) |
| 95, 97 | `engine/encounter.ts` startEncounter, finishEncounter |
| 96, 100-102 | `run/rewards.ts` closeCase, rewardAction |
| 98 | `engine/damage.ts` healPlayer |
| 99 | `engine/encounter.ts` finishEncounter |
| 103-105 | `run/flags.ts`; `run/leads.ts` leadInfo; `content.ts` BossDef |
| 106-111, 145 | `run/days.ts` |
| 112-122, 147, 149 | `run/leads.ts` |
| 123-125 | `run/rewards.ts` rollCardOffer |
| 126-127 | `run/fence.ts` |
| 128, 135, 150, 161 | `run/new-run.ts` (Profile, coldOpenFor, profileAfterRun; `rngKeys.coldOpen`) |
| 129 | `rng.ts`, `rng-keys.ts` |
| 130-134, 136-137, 148 | `run/difficulty.ts`; `run/days.ts` (132) |
| 138, 140 | `mechanics/case/steps.ts` fillStep |
| 139 | `engine/intents.ts` effectiveAction, refreshSwappedIntents; `ops/swapAction.ts` |
| 141 | `mechanics/case/progress.ts` initCase |
| 144 | `ops/addCard.ts`; `engine/zones.ts` toHandOrDiscard |
| 146 | `engine/encounter.ts` startEncounter (rngKeys.cast), arrivals (rngKeys.arrivalCast) |
| 160 | `engine/encounter.ts` canPlayCard (`economy.playsPerTurn`); `observe.ts` playsView |
| 162 | `observe.ts` nextTurn (V11) |
| 163 | `mechanics/case/spend.ts` (V19's Paired as the card left the hand) |
| 164 | `engine/interpreter.ts` evalCount `playedThisTurn` (V2) |
| Lint 12 | `core/src/loops.ts` loopsIn, loopOf; `content-noir/test/lints.test.ts`; the loop finder `sim/src/loops.ts`, `sim/src/loops-run.ts`, `sim/bin/loops.ts` |
| Section 8 | `core/src/ops.ts`; one module per operation in `core/src/ops/`, `mechanics/src/case/ops/`, `mechanics/src/drink/ops/` |
| Part 4, section 10 | counts and conditions: `engine/interpreter.ts` evalCount, evalCondition, with phrases in `text/grammar.ts`; hooks: `engine/triggers.ts` (filters), fired from `encounter.ts` (V23, V25), `scry.ts` (V24), `mechanics/case/spend.ts` (V19-V22), `mechanics/case/steps.ts` (V26), `run/rewards.ts` (V27); statics: `triggers.ts` staticTotal (V33), `case/spend.ts` (V29, V30), `zones.ts` (V31), `run/economy.ts` (V32), `case/module.ts` spendSets (V34a), `statuses.ts` (V34b), `case/spend.ts` and `case/module.ts` spendableCards (V34c), `engine/bill.ts` (V34d), `turn.ts` (V34e), `observe.ts` (V34f); V35 to V37: `encounter.ts` finishCardPlay, `drink/ops/endReeling.ts`, interpreter evalCondition; tuning: `content.ts` Tuning, read in `turn.ts`, `engine/bill.ts`, `case/spend.ts`, `drink/drunk.ts`, `run/difficulty.ts` |

A rule's executable examples carry its number in `teaches`. The wiki's coverage
check (lint 10) reads those lists.

## 5. Choices the bible left open

Each was decided here so the units agreed. On 2026-12-02 the bible took each
one as a numbered rule (cited after each item), so the bible now governs and
this list records where each reading came from.

1. **Bar Brawl's order.** "Deal 4 damage to all enemies twice": hits are the
   outer loop, targets left to right inside each hit (rule 67).
2. **Matchbook** fires for the drawn card that became Paired, not for its left
   neighbour (rule 157).
3. **Little Black Book** makes book a wild everywhere symbols are read:
   placement, Hunch (where it stops counting as a kind, as section 6.3 says)
   and pairs (rules 2, 151).
4. **An arrival during the player's turn** (an on-fill summon) shows its
   intent at once, for the current turn, so it can act; an arrival during the
   enemy turn waits for rule 53 (rule 54).
5. **The Scene's arrival rolls** are its intent rolls,
   `intent/<encounter>/scene/<turn>` (rule 129).
6. **Defeat goals name an enemy type or a fixed cast.** "Defeat Big Sal" is
   true when no enemy of that type is on the board; "Defeat Haller" when no
   enemy shown as Fritz Haller is. A content test checks that a cast-named
   goal names exactly one fixed cast among its case's enemies (rule 35).
7. **A Defeat way counts as boot once for its step** in rule 113, even when
   the step's symbol way also names boot (rule 113).
8. **Only card effects pause.** Scry is not allowed in triggers, intents or
   on-fill effects (`OPS_ALLOWED_IN`), so turn starts, enemy turns and end of
   turn never stop for a choice (lint 11).
9. **Rule 21's spend is one action** carrying the set and the optional-first
   choice.
10. **Provisional Act 1.** Only section 6's content exists, so
    `content-noir/src/acts.ts` is a provisional act that makes a whole run
    playable in text. Its ids are placeholders until the content unit authors
    them.
11. **The wine cellar's follow-up** is the split lead A1-2, authored.

### 5.1 Readings taken at integration

Where the numbered rules left a case open, the engine took these readings. Each
is now a numbered rule. Where the maintainer ruled differently on 2026-12-02,
the engine and its tests changed to match (marked **Ruled**).

- **Rules 79 and 156, Con Artist.** A player's "whenever you apply a status to an
  enemy" trigger fires only for statuses from the player's cards, Habits and
  relics; a trigger on statuses applied to the player fires whoever applied
  them; an enemy's trigger fires for any applier. Applying 0 stacks is not an
  application.
- **Rule 139.** A flag swap is in force only if its flag was set when the
  encounter started; a step swap applies the moment the step fills.
- **Ruled, rules 13 and 79, a trigger's condition.** A trigger's "if" is read
  when its own effect is about to run, after the triggers before it on the
  same hook have run (`Frame.gate`), so the order you got relics matters:
  Union Card's draw can complete the hand Index Box reads. A trigger whose
  condition fails then does nothing and emits no `triggered` event.
- **Ruled, rule 13 against encounter-start Block.** Block gained before your
  first turn is kept through turn 1 (rules 13, 72). It was removed as turn 1
  started.
- **Rule 17.** Unused energy is set to 0 at the end of the turn, with an event.
- **Rules 142 and 146.** When several listed closed cases qualify, the name is a keyed
  roll among them; a summoned enemy gets no cast name and takes the ownStep of
  the case's first slot of its type.
- **Rules 67, 68 and arrivals.** A multi-target, multi-hit operation fixes its
  targets when it starts.
- **Hit Him with Everything (rule 2).** Wilds, and books under Little Black Book, count as no symbol.
- **Rules 39 and 138, 140.** The last step's own on-fill effect still runs (it
  happens "the moment the step fills"); then the encounter ends, so no "when
  any step fills" reaction runs after the last step.
- **Rules 28 and 42.** The optional step gets symbols only when chosen first;
  leftovers no open step takes are held for later steps (up to what those
  still need) or lost, never given to it. Chosen first, it takes as many as it
  can, leaving the case the most it can use.
- **Rule 25.** Spent cards reach the discard pile before their symbols are
  placed.
- **Rule 1 in every list.** Symbols print in rule 1's order ("2 of boot or
  key"), and so do a card's symbols and a turn's spent symbols. Section 6 now
  prints them in that order too, and the content holds them so (a test in
  `verify/symbols.test.ts`).
- **Ruled, section 6.4's Goon.** Every stated odds must match its pattern
  within 5 points over 400 seeds (`content-noir/test/odds.test.ts`). 1:4
  weights punched 5/9, 5.6 points off "about half", so the sentence now says
  what equal weights do: even odds, never two grabs, about 2 turns in 3.
- **Intent text (rule 155).** An enemy's arrival keeps its action name ("Call the Boys:
  1 Goon arrives"); a Scene's reads as the arrival alone ("1 Sewer Rat
  arrives", section 7.2). An action that does nothing shows no intent ("does
  nothing"), except Hesitate (rule 57). "Does nothing" is read as the action
  would run when it acts: an attack or damage with 0 hits (Foreclose with no
  Debtor) or a summon that brings no one (Call the Boys with the Goons at
  their cap) shows no intent.
- **Rules 43 and 61, printed (presentation; the rules already say "printed").** The screen shows the optional step's reward
  about the step ("sets *cufflink*") and the rival's result as orders
  ("Rewrite step 3 to 3 of book, and set *letter_burned*"). A flag prints as
  its id in italics, as the bible writes flags, and orders join with a comma
  before "and".
- **Rules 18 and 19.** With a full hand and an empty draw pile, the draw ends
  without shuffling.
- **Rules 8 and 93.** A Pocket card keeps its place and stays Paired.
- **Rule 144.** An added card is not drawn, so it is never Paired by rule 91.
- **Master Plan (rule 152).** Each drawn card's triggers finish before the next draw.
- **Rule 81 with Hip Flask.** A free first Drink is playable at Drunk 4.
  (Rule 84's penalty, read here with Iron Liver's threshold, was retired by
  the bill on 2026-12-03.)
- **Rule 90.** A scry that asks for 0 or fewer cards does nothing.
- **Ruled, rules 116 and 117.** The board never holds more than 4 leads that
  are not follow-ups; follow-ups do not count. A lead pushed out at the cap
  vanishes and never sours or sets a flag. It used to go cold, so a souring
  lead came back and left 5 on the board (VERIFY.md section 5). A follow-up's
  last day is the day it joined plus its lifespan. Tier 0 checks the cap.
- **Rule 118.** A soured lead that goes cold vanishes; its 2 days also take
  Hard's -1. Leads still open when the act ends go cold (rule 158).
- **Rules 121 and 132.** The first elite can be one of day 2's leads; Hard's
  third elite arrives on a rolled day from 3 to 10 other than day 4.
- **Rule 124.** Pity moves points from common to rare and the rare chance is
  clamped at 0, so the three chances always sum to 100%.
- **Rule 126.** The Fence's cards use rule 123's normal odds without pity, its
  relics any non-boss relic not owned, and a Fence-only relic costs the
  common price.
- **Rule 100.** An elite's relic is uniform over the common, uncommon and rare
  relics not owned; a soured elite still pays it.
- **Rules 101 and 102.** Rule 101 goes by act number: an Act 1 or Act 2
  boss pays its heal, boss relic and rares even when its act is the last one
  the content has. The last act's boss wins the run once its rewards are
  chosen.
- **Rules 136 and 148.** "Largest symbol step" includes a two-way step's
  symbol way, and Hard and souring add up.
- **Ruled, rule 47.** A shown intent is the hit as it will land if you end
  the turn now: your Exposed and Shaken after they drop, the enemy's Grit, and
  the statuses the intents before it apply (`engine/forecast.ts`). `incoming`
  (rule 154) sums the hits of the Scene and of the enemies that live to act.
  Tier 0 checks it against what the enemy turn did on every end of turn that
  changes nothing about the enemies.
- **Encounter v2's A1 (2026-12-04).** Heat (rules 50, 51's Grit, 134),
  Stalling (rules 153, 159), Survive steps (rule 36), the "all" Defeat target
  and a Scene that fills a rival's meter are gone, with every field, event and
  reader. Rule 35 fills a Defeat step once its enemy has been defeated
  (`EncounterState.defeated`). The turn stays in the state for relics, the log
  and the bots; nothing shows it as a clock.
- **Encounter v2's A2 (2026-12-04): waves** (rules 176-182, `engine/waves.ts`).
  `CaseDef.waves` lists a case's later waves (`WaveDef`: enemies, a set turn,
  "N or N+1" or none, and rule 55's `upTo`); `EncounterState.waves` holds each
  one's `due` turn after Hard, souring and Fork 6's `waveOffset`
  (`run/difficulty.ts effectiveCase`), and how many times it `came`. A coin's
  pair stays in the state until `showIntents` of the turn before tosses it
  (`rngKeys.coin`, rule 129), so no sample reads it early. Waves come in on
  their turn after the Scene acts (rule 51), on a step's `call` (rule 138), or
  from `settle`'s cleared-room check after the victory check (rules 40, 69,
  180); an ordinary case then passes (victory with a step left unfilled, so
  `wayOf` derives "cracked" or "passed" and nothing stores it) and an elite's
  or boss's last wave comes again. A wave's enemy is named `w<i>s<slot>`
  (`w<i>r<k>s<slot>` when it comes again), so its rolls do not move with when
  it came. The tell (rule 179) is read from the forecast's copy of the enemy
  turn (`TurnForecast.comes`), so rule 55's caps count as they will.
- **Encounter v2's A5 (2026-12-04): the lints.** Lints 15 to 20 are
  functions that list the faults they find in any content
  (`content-noir/test/encounter-lints.ts`); a pattern's lints (16, 17) search
  every run of actions it can show, with any swap coming into force at any
  point. `lints.test.ts` fails a case staged by hand (`STAGED_BY_HAND`) and
  holds the rest to `STILL_NEEDED`, the list of what each still needs, so a
  content batch strikes its lines as it stages a case. Lint 20's spots read
  the largest row a case can hold (`incoming.ts largestRow`) against the
  client's layout of today, cited, since the redraw rules where four to six
  stand. Lint 1's Tier 0 bots (one that only spends, one that only attacks)
  are in `sim/test/stalemate.test.ts`. The manual prints the rules in force:
  a retired rule keeps its number in the bible and the wiki only.
- **The calendar's fixed numbers** (midpoint day 4, soured leads open 2 days,
  2 elites on Regular, the elite day windows) stay named constants in
  `run/leads.ts`: they are rules, not tuning.

### 5.2 Readings taken for bible part 4's vocabulary (2026-12-03)

Section 10 of part 4 is built as written except for these readings, where it
left a case open or where the literal version would have broken determinism
or another rule. Each has a test in `content-noir/test/verify/vocab.test.ts`
(behaviour, one test per ordering claim), `content-noir/test/vocab-text.test.ts`
(every part 4 text that uses an addition, rendered from its data),
`content-noir/test/verify/tuning.test.ts` (one test per tuning knob) or
`sim/test/vocab-tier0.test.ts` (random encounters over all of it under every
Tier 0 check).

- **V11.** A stored effect records the turn it happens on, as well as its
  effect and source. Without it, a `delay` in a start-of-turn trigger would run
  in the same rule 13 that stored it.
- **V12, V13.** One `chooseCard` per card, never a subset in one action, so a
  search sees at most 10 children. A topdeck takes min(N, hand) cards, fixed
  as it starts.
- **V16.** The marker is used by the next card played, even one with Both of
  its own; an Inside Job played as that next card gets Both and sets the
  marker again. Two `giveBoth` before a play still mark one card.
- **V18, V19.** A Spent: text runs as its card, never as an attack, with the
  card as its subject and the Paired state it had as it left the hand.
- **V25.** Its subject is the defeated enemy, which is already gone, so "it"
  in the effect names nothing. "Your turn" is the player phase from turn 1 on,
  rule 21 included.
- **V29.** With hunchThreshold statics in force, the largest replaces the
  tuning's threshold, even a smaller one.
- **V30.** Several floorRule statics: the smallest `minSpent` and the largest
  `wilds` count.
- **V32.** "Read live" for lead lifespans is kept by moving the last day of
  every open lead when a lifespan relic is gained (`run/leads.ts`
  shiftOpenLeads), soured leads included, whose 2 days take the relic's day
  too; the midpoint and Hard's forced elite keep their deadlines. Off-duty actions are read when an act starts, after the
  boss relic is chosen; Study when it opens.
- **V34c, V34d.** Rewritten for drinking's third design on 2026-12-04
  (section 5.8): a spent card with dead symbols shows 1 wild from rule 21
  step 1, and an Attack card marked to miss costs its cost plus the smallest
  `extraCost` in force, and hits.
- **V34f.** The observation's `intentsHidden` is true and enemy intents are
  null. The Tier 1 intent prior from each pattern's public odds is the bots'
  work and is not built here.
- **V8 text.** "N or more" and "N or fewer" always take the plural ("1 or more
  cards").
- **Text.** `clauses()` joins with "and" ("gain 1 energy and draw 1 card");
  only the rival's result and the optional step's reward pass `orders` and
  keep ", and". `heal` reads "heal 6", as part 4 prints Dime Novel and
  Shoeshine Kit.
- **Act 1 (story sections 5, 8, 10).** Two additions: `SummonOp.cast` names
  an arrival (the Nightbird's Mack shown as Leon Hatch, the Ragman's Debtors
  wearing faces the run met), each `fromClosed` arrival rolling on its own key
  (`rngKeys.arrivalCast`); and `AttackOp.times` takes a count, so Foreclose is
  4 once for each Debtor, as the story writes it, and Grit pays on each hit.
  Rule 146's "an enemy that arrives later shows no such name" then needs ",
  unless its arrival names one" in the bible.
- **Rule 25, fixed.** Spent cards went to the discard pile in the order of
  the action's uids; they now go in hand order, left to right, as the rule
  says (`mechanics/test/case-track.test.ts`).
- **The simulator.** `encounterState` now finishes an encounter won as it
  starts (Press Card on a one-step case), as `step` does; the Tier 0 Incoming
  check skips an end of turn that changed a status beyond rule 21's drop (a
  turnEnd trigger or a Spent: text) and a screen with hidden intents.

### 5.3 Readings taken at the part 4 integration (2026-12-03)

- **Rule 137.** "Elites and bosses" are the enemies, not the case tier:
  `enemyMaxHp` reads the enemy's role, so a Goon in Big Sal's office keeps 14
  HP on Hard.
- **Rule 47 and Bleeding.** An enemy that Bleeding defeats as it comes to act
  leaves the forecast, so a later intent that counts enemies (Foreclose's
  Debtors) does not count it.
- **Lint 8.** Measured as the mean over 120 seeds of the first 3 turns' shown
  Incoming, the player spending nothing. A flag version of a case (fire_unanswered,
  cufflink) must stay under the top; a flag the player earned may take it below
  the bottom. The wine cellar is lint 8's one exception, as it is lint 2's.
  Two samples were staged to fit: the Anchor's friends arrive at closing time
  (now its last wave, turn 4 or 5), and a second Goon comes into Big Sal's
  office (now wave 2, on turn 2).
- **Chains.** Part 1's "at most 2 chain starters" counts the cases that start a
  chain, since a pool case may have two lead texts.
- **Open for the owner** (ruled on 2026-12-03, section 5.4). No rule ended a fight that a deck can neither close nor
  lose: two Night Shifts make the spend limit 0 in a symbol-only case, or a deck
  with no damage meets a Defeat step behind stacking Block (Talk Him Down's
  Shaken, Iron Jaw's Grit), and swarm arrivals start at 0. Rule 159 answered it
  until encounter v2 deleted it with Heat (2026-12-04); `sim/test/stalemate.test.ts`
  holds the open seeds. Encounter v2's waves (A2) end the Night Shift one: the
  deck kills the rats and passes the case by fighting (rule 181). Free draw cards in a thin deck (Pick the Lock,
  Night Owl, a Paired Lie Low) can also loop without end, which with
  Combination is unbounded damage.

### 5.4 Readings taken for the maintainer's rulings (2026-12-03)

- **Rule 159, Stalling past Heat** (deleted with Heat, encounter v2,
  2026-12-04). The ruling named the 6th Heat turn unless more than 1
  encounter in 200 reaches it under T2: over 1,000 T2 dev runs, 433 of 10,898
  encounters reached a 6th Heat turn and 50 a 12th (1 in 218), so it was 12.
- **Lint 12 and loops.** "Nets energy and cards at once" is read as one cycle
  giving back more energy and more cards than it uses. A play's yield is read
  at its best (every `if` on its better branch, every count at its bound) with
  the per-play hooks of the passives in the set, so the lint can over-report
  (Peephole with Long Way Round cannot really loop: a scry's draw never
  reshuffles), never under-report; the loop finder plays the real engine with
  rule 160 lifted and confirms. Loops that only break even (Pick the Lock,
  Night Owl, Ace in the Hole, Lateral Thinking, Tip-Off, the upgraded Loose
  Thread and Case File) are left to rule 160.
- **Rule 160.** `turnState.played` counts plays whose text has finished, so the
  31st play is refused before it starts. The observation's `plays` is null
  before `economy.playsPerTurn.shownFrom` (20) plays.
- **Rules 150 and 161, the profile.** `Profile` is `{ runsPlayed,
  coldOpensSeen }`, the two facts the cold-open choice reads; Room 9 adds what
  it needs when it is built. A replay's named variant wins, then the profile's
  first unseen variant in listed order, and once all are seen the one started
  longest ago, runs given up included (`withOpenStarted`; 2026-12-22). With no profile, `rngKeys.coldOpen` rolls it, and a
  forced `index` can state it. `profileAfterRun` is the client's update after a
  run ends. The sim passes no profile, so its runs now open on all three.
- **Hidden-intent samples.** `publicSample` already rolls a hidden intent again
  from the pick before it (`PatternCursor.prevPick`), so "never twice in a row"
  holds in samples; `sim/test/hidden.test.ts` checks a Goon never shows a
  second grab in any sample, and fails with the pick forgotten.

### 5.5 The bots' numbers (2026-12-03)

The balance numbers are only as good as the bots, so the bots' free numbers
are now measured rather than guessed. Details and every run are in
`notes/balance-bots.notes.md`.

- **P4, the lookahead run policy** (`sim/src/lookahead.ts`, `--bot p4`). For
  a card reward, a relic choice, a board day and a Fence purchase, each option
  is taken on the same resampled futures (`PublicModel.sample`, so common
  random numbers pair the options) and played on for `horizon` days by a cheap
  T2, then the act's boss case is played from there as a probe of the deck.
  The value is the HP left, or -100 for a death. The cheap scorer still makes
  the choices inside a rollout and picks which Fence removals get one.
  Engine shuffles order the cards by their own keyed rolls (`rng.ts`, rule
  129), so a card added moves no other card's place among the rest in the
  encounter's first shuffle: rollouts of two options stay well paired.
- **The run policy** (`sim/src/policy.ts`, `run-policy.ts`) scores every
  option outside an encounter as a weighted sum of features read from the
  content's data and the observation, never from a name: a card is what it
  does (damage, Block, draw, scry, energy, statuses, Fill, cost, symbols
  against the deck), a Habit's passives and a relic's triggers and statics
  map into the same features times how often their hooks fire, Study is the
  value its best upgrades add, the Fence the expected best purchase the gold
  buys. The weights and the play rates are a table, `sim/policy/run-policy.json`,
  that `pnpm sim:fit` (`sim/bin/fit.ts`, `sim/src/fit.ts`) refits after any
  content change: a census of play rates, then lookahead labels (each option
  of a card reward, board day or Fence screen taken on the same public
  samples and the act played out by T2; survival first, then act damage,
  plus `--bench-acts` acts of the STAND-IN bench's value of the build each
  sample's act leaves (`sim/src/bench.ts`: ten harder fights made from Act
  1's cases, played by G1, until Acts 2 and 3 exist; the default is 0, by
  measurement: G1's bench is too noisy and biased to fit on, so the bench,
  played by T2, judges the fitted table instead), then ridge regression
  toward prior weights with each benefit's weight held at zero or more and
  each cost's at zero or less (lambda by the one-standard-error rule; a
  feature with too little support, and the missing-HP terms T2's labels cannot
  read, keep their priors), read on held-out seeds. An elite lead is its
  relic's features for the build against the risk its fight carries at the
  run's HP, read from the census's elite fights (no fixed HP line). `pnpm
  sim:bench` scores the builds a preset's runs leave on the same bench. `--policy PATH|NAME` plays by another table
  (`policy/prior.json` holds the priors). A table belongs to the game it was fitted on, which it names (`fitted`): on
  another game a player that names none plays by that game's `players/run-policy.json`, else by the priors, and one
  named that is another game's is refused (`sim/src/own-table.ts`). Notes: `notes/bots-scorer.notes.md`.
- **EVAL_WEIGHTS** are tuned on fights (`sim/src/fights.ts`,
  `sim/bin/tune-eval.ts`): encounter starts harvested from whole runs and
  replayed by each candidate from the same state, which removes the run-level
  divergence of picks and leads. A weight moves only past two paired standard
  errors, and stays only if whole runs on the confirm pool agree under T2 and
  greedy.
- **Turn classes** tell plans apart by where they leave the encounter
  (`model.ts` outcomeKey): the state after the enemy turn with every uid
  replaced by what it is, a won fight by what it leaves the run, a chance play
  by its outcome on each sample. Playing either of two equal cards, hitting
  either of two equal enemies, playing the same cards in another order or
  winning in two ways with one result is one plan. The first-action test it
  replaces counted mirrored targets as a second plan, and counting
  transpositions under it would have made any two commuting plays a tie.
  `TURN_BANDS` come from the measured gaps (`metrics.ts`).
- **The named skills** (`--skill`, one table in `sim/src/cli.ts`): expert and
  greedy. There is no weaker player on purpose: the owner asked for none
  (docs/yard/BRIEF.md 5.99), and a player who is weaker because the game is new to him is
  the first-time player's job (`sim/src/first-timer.ts`).
- **The leaf sees encounter v2** (game2-players, 2026-12-04): each wave still
  to come on its turn is priced as the same enemies on the board times the
  chance it comes before the case closes at the pace, a coin not tossed at the
  root read at even odds (`LeafContext.dues`); held symbols count at a share
  of placed ones; an optional step is worth what its reward does.
- **The retuning's instruments** (game2-players, 2026-12-04): the STAND-IN
  bench (`sim/src/bench.ts`, `pnpm sim:bench`) scores the build an act leaves
  on ten harder fights made from Act 1's cases until Acts 2 and 3 exist; each
  fight row books the build it was met with, and `sim:fights` reads ordinary
  fights against the act1-rulings' lines (with the growth thirds); `pnpm
  sim:spread` replays each followed ordinary case on other shuffles.
- **Long jobs** run on a generic job pool (`sim/src/jobs.ts`: runs, harvest,
  fights, labels, forks). The pool starts fresh workers for each batch and
  they import the sources then, so a tuning run that lasts while the tree
  changes must run from a copy.

### 5.6 The fork matrix (2026-12-03)

Bible part 1 section 9's forks 1, 2, 3, 4, 6, 7 and 8 are measured by one
script, `pnpm sim:forks` (`sim/bin/forks.ts`), so the measurement can be
rerun after any content change. The results and recommendations are in
`notes/forks.md`; the tables it writes are in `sim/out/forks/`.

- **Arms are overrides.** Every alternative is a tuning or content override
  on the default game (`sim/src/fork-matrix.ts` ARMS). Content arms are walks
  of the content, so they cover every card or case they name: Fork 6's
  "extra spends one weaker" lowers every positive `spendLimit` delta and
  `spendLimitAlways` static by 1, and Fork 7's arms scale every elite and
  boss enemy's HP and shrink every elite and boss case's largest symbol step.
- **Knobs for the drafts' rules.** Where an alternative needs rules code it
  is an optional `Tuning` field, off when absent, which noir's tuning states
  at its default so an override can name it: `margin` (draft C's variety
  reward), `substitution` (draft A's 3-for-1), `floor.energy` (draft C's
  "pay 2 energy") and `pairs`. The engine's side is
  `core/src/engine/forks.ts` and a line at each rule the knob changes; each
  alternative is under 40 lines. Fork 3 is retired: the owner set drinking's
  numbers himself (section 5.8).
  Two are approximations, stated where they live: C's margin marks played
  cards only, because spending happens as the turn ends here, and C's paid
  filing becomes a Floor that needs 2 unspent energy, because spends here
  are placed together rather than one card at a time. Draft A's
  substitution shows as a `floor` event, the rule it replaces.
- **Measurement.** The harness takes an `onStep` observer; the fork meter
  (`sim/src/fork-meter.ts`) keeps one row of counts per run, so arms played
  on the same seeds pair run by run. Rates are ratios of sums over runs with
  delta-method intervals, differences are paired by seed, and medians carry
  bootstrap intervals over runs. A test checks the meter's turns,
  zero-progress turns, Hunch and Floor counts against the harness's own.
- **Policies and decks.** Every arm runs under T2; forks 2, 3 and 4, whose
  thresholds are per archetype, also run under the five archetype-forced
  decks, and Fork 8 under the key deck. An arm that meets more thresholds
  than the default, or wins more with its interval above 0, is played again
  with the default on the confirm pool. The frozen pool is never used.
- **Cached runs.** Each configuration's rows are kept under
  `sim/out/forks/raw/`, stamped with a hash of the core, mechanics, content
  and sim sources and the configuration's own overrides, so a rerun plays
  only what changed. The tables' code is outside the hash, and
  `--cached --write` rebuilds the tables from whatever rows are cached,
  naming their stamps. The meter never changes play, so a meter-only change
  leaves every row it already had identical (checked when Fork 8's
  per-instance count was added).

### 5.7 Readings taken for the phase 4a review (2026-12-03)

- **Rules 47, 154: "if you end your turn now".** The forecast ends the turn
  on a copy with no spend and runs the enemy turn there (`forecastTurn`), so
  a Both card filling a step, its on-fill flee or swap, and end-of-turn
  triggers all count. Each intent is read as its actor comes to act, an
  end-of-turn swap applied. The copy's seed and unseen order are public
  redraws, hidden intents do nothing in it, a pending choice is dropped, and
  you cannot fall in it. Incoming's "after your current Block" is read as the
  Block each hit meets, Block gained at the end of the turn or during the
  enemy turn (Rainy Day Fund, Mouthguard) included. An enemy that arrives at
  the end of your turn and acts that enemy turn adds its hits to Incoming.
- **What an end of the turn costs (2026-12-22).** The number a page puts on
  END TURN is the forecast's `lost`: all the health gone by the start of the
  next turn, whatever took it (hits past Block, Bleeding, what a module takes
  as the turn ends or the next one starts), less what heals. The forecast
  opens the next turn on its copy to read it (`openPlayerTurn`), up to the
  draw. `foes` is each foe as it stands then, by id, with its Block. With
  anything in `unknown` both are the known part, so a page says "at least".
  `observe` gives `incoming.lost` for the bare END TURN (a game whose end
  carries a payload: the first it offers), `endTurnPlan(...).lost` for any
  other end.
- **"At the end of your turn" (2026-12-22).** Core fires the turnEnd triggers
  of relics and Powers for every game, before the modules' own turn end, with
  the energy and the hand still there; a wave that waits for the turn end
  (`WaveDef.afterTurnEnd`) waits past them. A module whose own order needs
  them elsewhere fires them itself and says so (`Mechanic.firesTurnEnd`: the
  first game's spend, Mothlight's wick).
- **The plan after a staged spend (screen T0, 2026-12-04).** `endTurnPlan`
  (`core/src/plan.ts`) runs the same forecast with the spend the screen has
  staged and returns where its symbols land (the ghost pips), whether the case
  closes first, each actor's move as it lands after the spend (an enemy the
  spend brings in among them, with where its figure waits), the total past
  Block, the hand cards kept, and the next turn's Bleeding. The observation's
  intents and Incoming are this plan with no spend (`planOf`), so the chips,
  the heart tag and the hatch read one call staged or not. An arrival the end
  of your turn brings in is just in (rule 54): it lands nothing in the coming
  enemy turn, and its move shown is the turn after's when its pattern fixes
  it (an opener, a cycle); a pick it rolls as it comes in (rule 48) is not
  rolled yet and shows as not known. What the plan cannot know it names in
  `unknown` (`hiddenIntents`, `unseenCard`): the totals are then the known
  part, a floor, and nothing is guessed.
- **Rule 155: does nothing.** An action whose intent ran in the forecast
  with no event and no swap shows no intent: an Advance on a full meter, a
  Rewrite of a filled step. One that never comes to act is judged from its
  effect as it stands. Hesitate, by card or by swap, always shows.
- **Card text in combat (rules 16, 68).** A hand card's numbers come from a
  copy of its play (`text/hand.ts`): the card out of the hand, its cost paid,
  each part read after the parts before it. After a part that waits for a
  choice, meets unseen cards or ends the encounter, counts print as their
  rule. A card that targets shows a sentence as it lands when every target
  agrees, else as read with no target (a hit before the target's own
  statuses). Spent: texts, Habit passives in hand, stored next-turn effects,
  a step's on-fill and cards outside the hand print counts as their rule; a
  Habit in play keeps its numbers now. When something between two hits of
  one part changes what the next hit lands (Lead Pipe's Grit on a kill), the
  copy runs that part and the text lists its hits as they landed, round by
  round, targets left to right: "Deal 4, 5 and 5 damage to all enemies, then
  5 and 6." After the play stops being known, such a part prints its number
  with your statuses now. In combat Hip Flask's free first Drink reads "Drink
  0" (rule 81), and a Fill on the optional step shows only what the step has
  room for, 0 when none is open (V15).

### 5.8 Readings taken for drinking's third design (2026-12-04)

The owner's numbers (BRIEF 5.3), as the maintainer read them; they replaced
the bill of 2026-12-03. Run notes: `notes/game2-drink.notes.md`.

- **Rolls.** A miss and dead symbols are keyed by encounter, turn and the
  card's place in rule 13's draw (`rngKeys.miss`, `rngKeys.dead`), each one
  roll in [0, 10000) compared with the chance the Drunk read gives, so a
  larger Drunk only adds marks and a forced `index` states a roll. Only an
  Attack card is rolled for a miss; Junk is not rolled but keeps its place.
- **The miss.** An Attack card marked to miss misses when played: its
  context carries `misses`, so every damage part deals nothing, its other
  parts run, its play counts (V2), and `cardMissed` (V35) fires after its
  text and before `drinkPlayed` (rule 173), once for each card that misses.
  Iron Liver's extra energy makes the play hit. A hand Attack card's text
  comes from a copy of its play and reads "Miss." in place of each damage
  part.
- **Dead symbols.** `effectiveSymbols` reads a dead hand card as no symbols,
  so the spend sets leave it out, pairs read none, Hunch and Hit Him with Everything count no
  kind from it. A Both card carries its mark out of the hand in
  `turnState.bothDead`, and spends nothing (or 1 wild under Rosa's Tab).
- **Rule 172's second turn.** The forecast reads the next turn's Drunk on its
  end-turn copy, then plays a dry turn on the copy (the drop, then the end of
  a turn with no plays and no spend, so Breath Mints counts) for the turn
  after it. It never starts a turn, so nothing is drawn or rolled. An enemy
  turn after that is not rolled yet, so while an enemy on the board can add
  Drunk (rule 143) `DrinkingView.next.thenMayRise` is set and the line says
  the second turn holds "if no enemy adds Drunk".
- **The cap.** At `drunkCap` (10) `canPlayDrink` refuses every Drink card,
  Hip Flask's free one too, and `setDrunkTo` keeps Drunk at 10 or below.

## 6. Units

This section is the record of how the work was split; the units are merged.
Seven units can run at once. Each owns the files listed and nothing else, and
depends on the others only through the types and signatures already written.
Every function body to write throws `notImplemented` today.

The integrator owns the shared contract and must approve any change to it:
`core/src/{index,ids,symbols,statuses,math,ops,content,state,actions,events,rules,rng-keys,todo}.ts`,
`core/src/engine/lookup.ts`, `core/src/ops/index.ts`,
`core/src/examples/types.ts`, `mechanics/src/{index,case/index,drink/index,case/ops/index,drink/ops/index}.ts`,
`core/test/determinism.test.ts`, `content-noir/test/text.test.ts` (the bible's
printed text) and `sim/test/tier0.test.ts`. A unit that
needs a new field or signature asks the integrator instead of editing these.

All paths below are relative to `yard/packages/`.

### U1. Engine: turn, damage, statuses, intents, triggers, randomness

Owns `core/src/rng.ts`, `core/src/engine/{step,clone,log,encounter,turn,enemy-turn,damage,statuses,intents,triggers}.ts`,
`core/test/{damage,rng}.test.ts` and new tests under `core/test/engine/`.

Rules 4-9 (playability), 12-17, 21 (order), 46-59, 64-79, 95, 97, 99, 129,
139 (swap derivation), 146. Fill every function in those files. `step` clones
once, rejects actions whose key is not legal, routes by screen (encounter
actions here, `scryPlace` to `scry.placeScried`, board, reward, fence and study
to the run layer's `boardAction`, `rewardAction`, `fenceAction`,
`studyAction`), and calls `finishEncounter` once `enc.outcome` is set.
`legalActions` builds the screen's actions (encounter here, others from the run
layer's `*Actions`). `computeHit` multiplies the Exposed and Shaken factors in
basis points and rounds down once. Emit an event for every change `View`
shows, and wrap each player turn start in a `turnStart` block (the example
runner folds up to it). Must pass `core/test/damage.test.ts`,
`core/test/rng.test.ts` and the determinism lint; add tests for rules 13, 21,
51-53, 56, 69, 72, 76, 77, 79 with inline content.

### U2. Operations, the interpreter and text

Owns `core/src/engine/interpreter.ts`, every file in `core/src/ops/` except
`index.ts`, `core/src/text/{grammar,render}.ts`, and new tests under
`core/test/ops/` and `core/test/text/`.

Section 8's core operations, rules 64 (via `damage.isAttack`), 68, 70, 71
(selectors) and 94. Fill `runEffect`, `pushEffect`, `drive`, `pause`,
`evalAmount`, `evalCondition`, `selectEnemies`, `selectUnits`, `actorOf`, both
functions of each of the 20 core operation modules, and the renderers. A
multi-target operation pushes one frame per target so rule 79's triggers run
between targets. The renderer's forms are documented at the top of
`text/render.ts`. Must pass `content-noir/test/text.test.ts` (33 cards and 10
relics against section 6) and its own operation tests with inline effects.

### U3. The case track

Owns `mechanics/src/case/{progress,place,spend,steps,rival,text}.ts`,
`mechanics/src/case/ops/{fill,spendLimit,rewriteStep,advance}.ts`,
`mechanics/test/place.test.ts` and new `mechanics/test/case-*.test.ts`.

Rules 2 (wilds), 7 (Both symbols), 10, 21-45, 60-62, 138, 140-142. Fill every
function in those files. `planPlacementDetail` is pure and implements rule 27 by
search over the open beat's steps and, once they all fill, the next beat's
(rule 183; a spend has at most about 10 symbols, and each beat's best plan
for a rest of the pool is worked out once); what the open beat leaves, the
later beats hold as progress (rule 28, `holdable`, a small max flow from the
symbols to the steps' room). `endTurnSpend` applies the plan left to right and
re-plans after each step that fills, since rule 138 lets its on-fill effect
Rewrite or summon before the remaining symbols move on; what is left is held in
`CaseProgress.held` or lost, and `steps.ts fillStep` places the held symbols as
the next beat opens (`spend.ts placeHeld`). The Floor counts Both cards toward
"2 or more", needs only 1 at a spend limit of 1, and does not come when
symbols were held (rule 29). Must pass
`mechanics/test/place.test.ts`; add tests for the Floor, Hunch with Both
cards, Grease Palm on the spend limit, optional steps, Rewrites
(44, 45, 142), Survive (36, 53), the rival meter (60-62) and on-fill order
(138, 140).

### U4. Zones, scry, pairs and drink

Owns `core/src/engine/{zones,scry,pairs}.ts`,
`mechanics/src/drink/{drunk.ts,ops/drink.ts,ops/setDrunk.ts,ops/addDrunk.ts}`,
and new tests `core/test/{zones,scry,pairs}.test.ts`, `mechanics/test/drink.test.ts`.

Rules 8, 14, 18-20, 25, 63, 80-94, 143, 144. Fill every function in those
files. Shuffles go through `rng.rollShuffle` with `rngKeys.shuffle(enc.key,
enc.shuffles + 1)`. `drawCards` checks pairs before the `cardDrawn` hook.
Scry follows rule 87 (a later scry places among the earlier window) and rule
90 (no shuffle). Hip Flask's first Drink adds no Drunk but rule 81 still
applies. Add tests for every rule listed, including a full hand (18), both
piles empty (20), Pocket (8), stacked scry (87) and Master Plan with Matchbook.

### U5. The run layer

Owns `core/src/run/*.ts` and `core/test/hint.test.ts` plus new tests under
`core/test/run/`.

Rules 96, 98, 100-137, 145, 147-150. Fill every function in those files:
`initialRun`, `newRun`, the calendar, leads (going cold, arrivals with eviction,
the midpoint, elites, follow-ups, split leads), `hintSymbol`, `closeCase` and
the reward queue with rare pity and upgraded offers, the Fence, Rest, Study,
flags, and every Hard change. Every roll uses an `rngKeys` key. Must pass
`core/test/hint.test.ts`; add tests for rules 114-118 and 120-121 (a scripted
12-day act on a small inline content), 123-125 offer odds and pity, 126-127
prices, and 131-137.

### U6. Noir content

Owns `content-noir/src/**` and `content-noir/test/content.test.ts`.

Section 6: the starter deck, the 25 reward cards and the 10 relics are already
written; check them against the tables. Write the Mugger, Pickpocket, Goon,
Big Sal, the Butler and the Chorister (6.4); Ninth Street Shakedown, Smoke
Over Tar Street, Big Sal's Back Office and the Ashworth Study (6.5) with their
leads and flags; the split lead A1-2 (Her Employer's Letter) with the docks
route from `docs/yard/noir/bible/02-story.md`, and set it as the cellar's
follow-up; and a provisional Act 1 skeleton (a cold open, a midpoint, a
street lead and a boss, each marked provisional) so a whole run plays. Extend
`content.test.ts` with lints 2, 4, 6 and 9, operations per slot, and
section 6.5's stated incoming damage for turns 1 to 3. Must pass
`content.test.ts`, and `text.test.ts` once U2 lands. Do not change the checks in
`src/examples/wine-cellar.ts`.

### U7. Protocol, view and examples

Owns `core/src/observe.ts`, `core/src/view.ts`, `core/src/examples/run.ts`,
`protocol/src/**`, `protocol/bin/play.ts`, `content-noir/test/examples.test.ts`
and new tests under `protocol/test/`.

Rules 47 (intent numbers via `computeHit`) and 85. Fill `observe` (with
computed incoming damage after Block), `projectView`, `foldEvents`,
`buildExampleState`, `runExample` (both check kinds; `afterEnemyTurn` folds
the last action's events up to its last `turnStart` block), the text
renderer, action names, command parsing and the text game. Must pass
`content-noir/test/examples.test.ts` once U1-U6 land. Add protocol tests for
naming, parsing and rendering a fixed state.

### Integration

The integrator merges the seven, runs `pnpm typecheck` and `pnpm test`, and
owns the two end-to-end gates: the wine cellar example and
`sim/test/tier0.test.ts` (replay, save and load, card conservation, a legal
action in every live state, the event fold, HP bounds, events off).

`pnpm sim` runs the same checks on every step of 2,000 random encounters
(any case, random decks, relics and flags) and 400 whole runs (random and
greedy policies), and prints each mechanic's counter. The integration notes
are in `notes/integrate.notes.md`.

**Part 4 integration (2026-12-03).** Ten parallel authors wrote part 4's
cards and relics, Act 1, the bots and the wiki; `notes/integrate-4a.notes.md`
records how they were joined. Part 1's samples now live in the part 4 file of
their group, so every item is defined once. `content-noir/test/content-plan.test.ts`
reads part 4's tables from the bible and checks every card's and relic's data
and text against the engine, and counts the content plan.
`content-noir/test/lints.test.ts` runs lint 8 over every case and its flag
versions, and lints 3 and 11; lint 1 runs in the Act 1 author tests, lints 2,
4, 6 and 9 in `content.test.ts`, and lint 10 is the wiki's ratchet (64 of 158
rules). `pnpm sim:coverage` is the fire gate: every card, relic, enemy action,
lead, case and flag must fire under the bots with Tier 0 checks on.
