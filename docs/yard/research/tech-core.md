# A deterministic TypeScript game core

Research brief for HYPERDRAFT YARD, 2026-12-02. Scope: one pure core run by
the browser and a headless simulator, with seeded randomness, serializable
state, legal actions and a text protocol. Tags: **[S]** sourced (URL inline),
**[I]** inferred from sources, **[J]** my own judgment, **[M]** measured by me.
Working notes: `docs/yard/research/notes/tech-core.notes.md`. Pairing RNG
streams and bot tiers are in `auto-balance.md`; the model-player protocol is in
`llm-players.md`. This brief does not repeat them.

## Findings

### 1. boardgame.io has the reducer shape but no event stream

- [S] State is `G` plus framework `ctx`. `G` "must be a JSON-serializable object; in particular, it must not contain classes or functions". Moves "must not depend on external state or have any side-effects", and Immer lets them mutate a draft ([concepts](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/concepts.md), [immutability](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/immutability.md)). "The library is built using Redux ... each move is a reducer" ([random](https://github.com/boardgameio/boardgame.io/blob/main/docs/documentation/random.md)).
- [S] Randomness uses Alea, and the generator state lives in `ctx` "so that moves can stay pure" ([random.ts](https://github.com/boardgameio/boardgame.io/blob/main/src/plugins/random/random.ts)). Bots call `ai.enumerate` for legal moves. `MCTSBot` defaults to 1,000 iterations and playout depth 50 ([mcts-bot.ts](https://github.com/boardgameio/boardgame.io/blob/main/src/ai/mcts-bot.ts)).
- [S] The last npm release is 0.50.2 from 2022-11-10. Commits continue, the latest on 2026-10-26, with no release since ([npm](https://registry.npmjs.org/boardgame.io)).
- [I] The log records moves, not their consequences, so a client cannot see the order of effects inside a move; there is one RNG stream and multiplayer server weight. Borrow the ideas, not the package.

### 2. Slay the Spire: a queue, a pause state, many RNG streams

- [S] Effects run through `AbstractDungeon.actionManager`, with `addToTop()` and `addToBottom()` ([BaseMod wiki](https://github.com/daviscook477/BaseMod/wiki/Base-Game-Information)).
- [S] The C++ reimplementation sts_lightspeed keeps a fixed-capacity deque of `std::function` actions ([ActionQueue.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/combat/ActionQueue.h)), sized at 50 slots by `ActionQueue<50>` in [BattleContext.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/combat/BattleContext.h). Its `InputState` enum (`CARD_SELECT`, `SCRY`, ...) stops resolution mid-queue for a choice ([InputState.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/combat/InputState.h)).
- [S] sts_lightspeed's `GameContext` holds 14 named generators, among them `cardRng`, `monsterRng`, `shuffleRng`, `aiRng`, `relicRng`, `eventRng` and `merchantRng` ([GameContext.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/game/GameContext.h)). Map generation builds its own `mapRng` from the seed plus an act offset ([Map.cpp](https://github.com/gamerpuppy/sts_lightspeed/blob/master/src/game/Map.cpp)). Save files store counters for only eight run-level streams: card, card-random, event, merchant, monster, potion, relic and treasure ([SaveFile.h](https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/game/SaveFile.h)). The combat streams are re-derived, not saved: each battle reseeds `aiRng`, `shuffleRng`, `monsterHpRng` and `cardRandomRng` from `seed + floorNum` ([BattleContext.cpp](https://github.com/gamerpuppy/sts_lightspeed/blob/master/src/combat/BattleContext.cpp)), and entering a floor reseeds `miscRng`, `shuffleRng` and `cardRandomRng` the same way ([GameContext.cpp](https://github.com/gamerpuppy/sts_lightspeed/blob/master/src/game/GameContext.cpp)). [I] Long-lived streams keep a position; per-scope streams are rebuilt from seed and scope.
- [S] Card damage runs in fixed phases: relic flat adds, then player powers (Strength adds, then Weak ×0.75), then stance, then target powers (Vulnerable ×1.5), then final modifiers (Flight ×0.5). The result is floored once at the end. The math is `float` (`calculateCardDamage`, same file).
- [S] sts_lightspeed claims "1M random playouts in 5s with 16 threads" and implements one character: all Ironclad and colorless cards, plus all enemies and relics ([README](https://github.com/gamerpuppy/sts_lightspeed)). [I] That is 12,500 playouts per second per thread. The README does not define a playout.

### 3. Card engines put the vocabulary in code and the composition in data

- [S] Metastone's Knife Juggler is JSON: an `AfterMinionSummonedTrigger` fires a `MissilesSpell` (`value: 1, randomTarget: true`) beside a hand-written `description` ([card](https://github.com/demilich1/metastone/blob/master/cards/src/main/resources/cards/classic/neutral/minion_knife_juggler.json)).
- [M] Its successor Spellsource, on `develop` as of 2026-12-02, has 3,324 card JSON files, 296 `*Spell` classes (295 in the game module) and 81 `*Trigger` classes. Of the spell classes, 112 sit in `spells/custom` ([repo](https://github.com/hiddenswitch/Spellsource)). A grep of a sparse clone finds 113 card files (3.4%) whose `"class"` names a custom spell; 101 of them use the `"custom.` prefix, which GitHub code search counts as about 102. Only 59 of the 112 custom classes are named in any card file. The game module's README says, under "Card-specific spells": "Some spells require a code implementation to deal with complicated behaviour" ([spellsource-game/README.md](https://github.com/hiddenswitch/Spellsource/blob/develop/spellsource-game/README.md)).
- [S] Spellsource compiles its card data objects (`SpellDesc`, `ConditionDesc`, ...) "into hidden JVM classes", inlining nested expression trees "without intermediate interface dispatch or map lookups" ([DescBytecodeCompiler.java](https://github.com/hiddenswitch/Spellsource/blob/develop/spellsource-game/src/main/java/net/demilich/metastone/game/cards/desc/compiler/DescBytecodeCompiler.java)). [I, unverified] A plain interpreter for data-defined effects was slow enough to justify a compiler. The javadoc names the mechanism but reports no measured speedup, and I found none.
- [M] Forge holds 34,485 files in its card-script folder (34,482 `.txt` scripts). `ApiType.java` lists 208 effect types, 3 of them `Internal*`. Lightning Bolt is `A:SP$ DealDamage | ValidTgts$ Any | NumDmg$ 3 | SpellDescription$ CARDNAME deals 3 damage to any target.` ([Forge](https://github.com/Card-Forge/forge)).
- [S] Monster Train effects name a class (`CardEffectDamage`) plus untyped slots `param_int`, `param_int_2` and `param_int_3`. Triggers such as `on_hit` and `on_death` reference effects by id, and descriptions are hand-written ([Trainworks wiki](https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Monster-Cards)).
- [S] Slay the Web, a JavaScript Spire clone, uses Immer, hand-written descriptions and a `Math.random()` shuffle ([repo](https://github.com/oskarrough/slaytheweb)).
- [I] No engine I read generates card text from its effect data. Card-specific code is rare per card (about 3.4%) but a large share of the vocabulary (38% of Spellsource spell classes, though only 59 of those 112 are named by any card, so the share in live use is smaller).

### 4. Hearthstone's protocol drives animation with nested blocks

- [S] HearthSim's protocol documentation: state is a flat set of entities with integer tags. `TAG_CHANGE` changes one tag. `BLOCK_START` and `BLOCK_END` group packets by cause, typed by `BlockType`: `PLAY`, `POWER`, `TRIGGER`, `ATTACK` and `DEATHS`, plus `JOUST`, `FATIGUE` and `RITUAL`. Blocks "may be nested, in cases where actions trigger other actions", so that "animations play in the correct order, with the correct targets". `META_DATA` exists "to guide animations". "Options are not part of what we call the game state" ([gamestate protocol](https://hearthsim.info/docs/gamestate-protocol/)).
- [S] Nystrom separates an event (already happened) from a message (a request for the future); with a queue, "ephemeral details must be captured when the event is sent" ([Event Queue](https://gameprogrammingpatterns.com/event-queue.html)).

### 5. CommunicationMod is the reference agent protocol, with known gaps

- [S] Messages are newline-delimited JSON on stdin and stdout. The mod sends state when it is "stable (no longer changing without external input)": `available_commands`, `ready_for_command`, `screen_type`, `choice_list`, and `combat_state` with the piles, monsters and player. Commands include `PLAY CardIndex [TargetIndex]`, `END`, `CHOOSE`, `POTION`, `PROCEED`, `RETURN` and `STATE`, plus `START`, `KEY`, `CLICK` and `WAIT`. Card indices count from 1. Targets count from 0: the README says so for `POTION`, and [CommandExecutor.java](https://github.com/ForgottenArbiter/CommunicationMod/blob/master/src/main/java/communicationmod/CommandExecutor.java) indexes the monster array the same way for `PLAY`. Errors return `{"error": ..., "ready_for_command": true}` ([README](https://github.com/ForgottenArbiter/CommunicationMod)).
- [S] Card JSON has `id`, `uuid`, `cost`, `is_playable` and `has_target`, but no rules text. Monsters carry the intent enum, `move_adjusted_damage` and `move_hits` ([GameStateConverter.java](https://github.com/ForgottenArbiter/CommunicationMod/blob/master/src/main/java/communicationmod/GameStateConverter.java)). The mod "has not been tested without fast mode on". Last commit: 2023-01-20.
- [S] A 2026 Slay the Spire 2 mod adds description text and an event log to each response ([sts2-ai-mod](https://github.com/ndwang/sts2-ai-mod); 1 star, low authority).

### 6. Determinism in JavaScript, and replays across changes

- [S] "Many `Math` functions have a precision that's implementation-dependent", across browsers and even across operating systems for one engine ([MDN Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)). `sort` has been stable since ES2019, but with an inconsistent comparator V8 and SpiderMonkey return different orders ([MDN sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)).
- [S] "Many game designers have chosen to break backwards compatibility of replays when game is updated" ([Raiha](https://gamedeveloper.com/design/things-that-can-muddle-your-replay-feature)). Llopis stores the build version in each recording; even a moved trigger volume diverges ([Games from Within](https://gamesfromwithin.com/back-to-the-future-part-2/)).
- [S] pure-rand recommends xoroshiro128+, whose `getState()` returns four integers; it warns that `min + floor(r * n)` is biased ([README](https://github.com/dubzzz/pure-rand), [source](https://github.com/dubzzz/pure-rand/blob/main/src/generator/xoroshiro128plus.ts)). A uniform shuffle of a million items took 53.5 ms on Node 16 ([COMPARISON.md](https://github.com/dubzzz/pure-rand/blob/main/COMPARISON.md)).
- [S] Counter-based generators turn a key and a counter into a number, "require little or no memory for state", pass BigCrush and give at least 2^64 streams ([Salmon et al., SC11](https://users.cs.utah.edu/~hari/teaching/bigdata/random123sc11.pdf)).

### 7. Copying state is the cost that matters for search

- [S] Mutative's benchmark reports µs per update (M1 Max, Node 24, against Immer 11.1.18). Updating one field of a small object costs 0.51 for Mutative, 0.69 for Immer, 0.95 for Immer with auto-freeze, and 0.02 for a hand-written reducer ([Mutative](https://github.com/unadlib/mutative)).
- [M] I measured a combat-sized state on Node 25.8.1 and an M4 Max: 40 cards, 3 enemies, statuses, a case track and 3 RNG streams, 3,048 bytes of JSON. `structuredClone` took 19.8 µs and a JSON round trip 10.2 µs. A typed hand-written deep clone took 0.39 µs, and 0.10 µs when the immutable card array was shared. A toy combat (build a fresh state, clone, shuffle, random plays, no effect interpreter, no events) took 3.9 µs for about 20 actions, or 5.2 million toy actions per second on one thread. Two runs agreed within 1%. A verifier's rerun matched within 1%; keeping every copy alive in an array, so V8 cannot drop unused allocations, raised the times by at most 11% and left the `structuredClone` ratio near 50×.

### 8. Workers and property tests

- [S] Node says to pool workers, or "the overhead of creating Workers would likely exceed their benefit"; messages are structured-cloned, so class instances arrive as plain objects ([worker_threads](https://nodejs.org/api/worker_threads.html)).
- [S] Piscina 5.3.2 shuts idle workers down at once unless `idleTimeout` is set, and needs "Node.js 24.x and higher" ([Piscina](https://github.com/piscinajs/piscina)).
- [S] fast-check model-based testing runs commands with `check(model)` and `run(model, real)`. `fc.commands` shrinks to the commands that ran, and each failure prints `{ seed, path }` plus a `replayPath` to replay it ([docs](https://fast-check.dev/docs/advanced/model-based-testing/)). `numRuns` defaults to 100 ([QualifiedParameters.ts](https://github.com/dubzzz/fast-check/blob/main/packages/fast-check/src/check/runner/configuration/QualifiedParameters.ts)).

### 9. Current versions (npm registry, 2026-12-02)

| Package | Latest | Published |
|---|---|---|
| typescript | 7.0.2 (7.1.0-beta tagged) | 2026-07-08 |
| vite | 8.4.1 | 2026-12-02 |
| vitest, @vitest/browser | 5.1.2 | 2026-11-25 |
| fast-check | 4.11.0 (5.0.0-beta tagged) | 2026-11-21 |
| pure-rand | 8.4.2 | 2026-07-10 |
| pixi.js | 8.23.0 | 2026-11-11 |
| phaser | 4.2.1 | 2026-07-09 |
| react | 19.3.1 | 2026-10-14 |
| mutative / immer | 2.0.2 / 11.2.14 | 2026-11 |
| piscina | 5.3.2 (6.0.0-rc.5 tagged) | 2026-08-28 |

- [S] TypeScript 7.0 is the Go port: full builds 7.7× to 11.9× faster on five projects at the default 4 checkers, no programmatic API, and a `@typescript/typescript6` package, installed under the `typescript` name by npm alias, that keeps the 6.0 API for tools such as typescript-eslint ([announcement](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/)). 7.1.0-beta (2026-10-20) ships a new API that differs from 6.0's. Its post expected an RC "in about a month", but npm shows no 7.1 RC as of 2026-12-02 ([7.1 beta](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-beta/)).
- [S] PixiJS v8 has WebGL and WebGPU backends. 8.1.0 made WebGL the auto-detected default after "inconsistent behavior with WebGPU across various browsers" ([v8 launch](https://pixijs.com/blog/pixi-v8-launches), [8.1.0](https://github.com/pixijs/pixijs/releases/tag/v8.1.0)). Phaser 4.0.0, released 2026-04-10, replaced the v3 renderer and deprecated Canvas ([changelog](https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md)).

## What this means for YARD

1. **The core contract.** [J, from §1, §2, §4] Three pure functions over plain data, with content passed in:

   ```ts
   step(content, state, action): { state: GameState; events: EventBlock[] } | { rejected: Reason; legal: LegalAction[] }
   legalActions(content, state): LegalAction[]   // stable ids, never hand positions
   observe(content, state): Observation          // JSON plus generated text, per llm-players.md
   type GameState = { schema: number; contentHash: string; rng: Record<StreamId, RngState>;
     run: RunState; screen: Screen; pending: PendingChoice | null; nextUid: number }
   type Screen = LeadBoard | Encounter | Reward | Shop | Upgrade | Rest | Event | GameOver
   type Action = { t: 'play'; card: CardUid; use: 'effect' | 'symbols'; target?: UnitId }
     | { t: 'endTurn' } | { t: 'choose'; option: OptionId } | { t: 'followLead'; lead: LeadId } | ...
   ```

   `pending` holds a paused resolution as data (the remaining effect queue plus the open choice), in the role of Spire's `InputState`. No closures: sts_lightspeed's `std::function` queue cannot be saved mid-effect.

2. **Effects are a closed, typed vocabulary.** [J, from §3] An effect is a discriminated union of ops (`damage`, `block`, `draw`, `applyStatus`, `scry`, `addSymbol`, `drink`) with typed selectors and value expressions, never Monster Train's `param_int_2`. A trigger is a hook, a filter and ops. A status declares modifiers at named hooks with a phase (add, multiply, final), as Spire's damage pipeline does, so one function computes damage and the wiki states the order. Text is rendered from the ops. A `custom` op carries hand-written text and a required executable example; keep it under 5% of cards, near Spellsource's 3.4%. A mechanic module such as the case track registers op kinds, hooks, statuses, screens, text renderers and examples, so a new mechanic costs one module and no engine change. Start with a plain interpreter over the ops, and compile ops to closures at content load, as Spellsource compiles to bytecode, only if the phase-3 benchmark shows interpretation dominating a step; Spellsource published no speedup that proves the compiler pays. Either way the data stays the source of text.

3. **Two queues, kept apart.** [J, from §2, §4] Inside the core sits a pending-op queue with top and bottom insertion, Spire style. Out of `step` comes the event log. Events are notifications that record their values at the time (amount, before, after, source, target), nested in blocks typed `play`, `trigger`, `enemyTurn`, `deaths` or `caseStep`, as in Hearthstone.

4. **Events drive the client.** [J, from §4] The client holds the new state but draws a presented state that a timeline advances one event at a time. Each event kind maps to a tween, a sprite frame or a number pop; skipping applies the rest at once. Tier 0 checks that folding the events over the old presented state equals the new state's view. The simulator may turn event building off, and a test proves the state is identical either way.

5. **Determinism rules,** enforced by lint and Tier 0. [J, from §2, §6]
   - Integer math only. Percentages are integer basis points, floored once at the end of the modifier pipeline.
   - No `Math.random`, `Date`, transcendental `Math` functions, floats, or sorts without a total comparator with an id tiebreak.
   - Named RNG streams, each keyed by hashing run seed, stream name and scope (act, day, encounter id), each storing its own state, as auto-balance proposes. sts_lightspeed rebuilds its combat streams from seed and floor; YARD stores them too, because its saves are full snapshots that may fall mid-combat.
   - A replay is `{ engineVersion, contentHash, seed, actions, stateHashPerStep }`. With the same content hash it must reproduce exactly. With a different hash the harness reports the first divergence and does not expect a match. Saves are full state snapshots with schema migrations.

6. **Copying.** [I, from §7] Each `step` makes one generated typed clone, then mutates its private copy. Content is referenced by id and never copied. `Object.freeze` runs only in tests. Use no Immer or Mutative in the hot path, and no `structuredClone`, which measured 50× a typed clone.

7. **Throughput target.** [J, from §2, §7] One player action, with triggers and events, should take at most 10 µs median on one thread of an M-class laptop. At my estimate of about 600 actions per run, a random-policy run costs about 6 ms. 14 workers on a 16-core machine give roughly 2,000 runs per second: 10,000 random runs in under 10 s, and 10,000 one-ply greedy runs (about 10 candidate actions per decision) in under 2 minutes. That covers auto-balance's 1,251 runs per arm with room for search bots. The toy loop ran about 50× faster than the target, and sts_lightspeed's 12,500 playouts per second per thread is the C++ reference. CI benchmarks fixed seeds and fails on a 20% regression.

8. **Tests.** [J, from §8] fast-check commands are indices into `legalActions(state)`, so shrunk sequences stay legal. Properties: replay determinism; a JSON round trip of the state is deep-equal; cards are conserved across zones; HP never exceeds max; legal actions are non-empty until the run ends; every legal action steps without throwing; the event fold matches the state. Failing `{ seed, path }` pairs become fixtures, and nightly runs raise `numRuns` far above 100.

9. **Package layout** (pnpm workspace). [J]
   - `core`: zero dependencies, no DOM or Node imports; lint keeps it that way.
   - `mechanics/case-track`, `mechanics/drink`: mechanic modules.
   - `content-noir`: content data and theme tokens.
   - `protocol`: `observe`, the text renderer, a JSONL stdio driver.
   - `sim`: the Piscina pool and bots; a task is about 100 seeds returning compact stats, with content loaded once per worker.
   - `wiki`: page generator and executable examples.
   - `apps/client`: Vite, React and Pixi.

10. **Versions and rendering.** [J, from §9]
    - TypeScript 7.0.x for type checking, plus the 6.0 alias for typescript-eslint. Codegen that needs a compiler API should wait for 7.1 stable or stay small, because the 7.1 API differs from 6.0's and code written against 6.0 will need porting.
    - Vitest 5.1 and fast-check 4.11 (5.0 is beta). Vite 8.4.1 is a day old; adopt 8.4.x after a week.
    - React 19 DOM for cards, hand, case track and tooltips, where text and hover matter. Pixi 8.23 on WebGL for paper-doll sprites and effects.
    - Skip Phaser: its scene loop would own state that belongs to the core.

## Risks and unknowns

- [M] The 10 µs target rests on a toy loop with no interpreter, triggers or events. Measure the real cost in phase 3's first week and reset the target if needed.
- [J] The 600 actions per run is my estimate from the brief's size targets.
- I found no published throughput for any JavaScript or TypeScript deckbuilder simulator. Mazocarta reports none, and sts_lightspeed does not define a playout.
- [I] A paused choice stored as data is the hardest part of the core; stacked scry will test it first.
- [S] TypeScript 7.0 has no compiler API. 7.1 has a new one in beta since 2026-10-20, and its stable date is unknown.
- [I] Typed ops can sprawl toward Forge's 208 effect types. Review each new op against the existing ones.
- I found no game that keeps action-log replays valid across balance changes, so the plan assumes they break.
- I read Spire's internals only through sts_lightspeed, not the decompiled game. The Hearthstone protocol page is undated.

## Verification

Checked 2026-12-02 against the cited sources: raw files fetched from GitHub, the npm registry queried directly, and the benchmark rerun on the same Node 25.8.1 / M4 Max machine.

| Claim | Outcome |
|---|---|
| 1. Hearthstone blocks, nesting, "animations play in the correct order", META_DATA "to guide animations", options outside state | Confirmed, quotes match. The five block types named are a subset; the page also lists JOUST, FATIGUE and RITUAL (added). Page is undated. |
| 2. sts_lightspeed RNG and damage pipeline | Partly corrected. 14 named generators in `GameContext.h` confirmed, but "the game's 14" is not shown by the source, and `mapRng` lives outside them. "Saves store a counter per stream" was wrong: `SaveFile.h` stores counters for 8 streams; combat streams are re-derived. Battle reseed of aiRng, shuffleRng, monsterHpRng, cardRandomRng from `seed + floorNum` confirmed (`BattleContext.cpp` l.28-32). Damage phases, float math and a single truncation at the end confirmed in `calculateCardDamage`. The 50-slot capacity is set in `BattleContext.h`, not `ActionQueue.h` (citation fixed). "Ironclad only" narrowed to what the README lists. |
| 3. Spellsource counts and compiler | Counts confirmed from the `develop` tree: 3,324 card JSON, 296 `*Spell.java` (one is a server class, so 295 game spells), 112 in `spells/custom`, 81 `*Trigger.java`. Custom references undercounted: 101 card files use the `custom.` prefix (brief said about 102), but 12 more name a custom class without it, so 113 files, 3.4% (fixed). New: only 59 of the 112 custom classes are named by any card. README quote is in `spellsource-game/README.md` (fixed). Compiler javadoc quote confirmed; the inference that interpretation was too slow is unverified (marked), and recommendation 2 now compiles only if measured. |
| 4. Clone and toy-loop benchmark | Confirmed by rerun: 19.95 / 10.28 / 0.39 / 0.10 µs, 3.89 µs per toy combat, 5.25M actions/s. JSON is 3,048 bytes, not 3,049 (fixed). With every copy kept alive the numbers rose at most 11%. The timed toy combat also builds a fresh state (noted). |
| 5. Mutative vs Immer | Confirmed: 0.51 / 0.69 / 0.95 / 0.02 µs, M1 Max, Node 24.16.0, Immer 11.1.18, medians of three runs. |
| 6. CommunicationMod | Confirmed: stable-state JSON, `available_commands`, `choice_list`, 1-based cards, 0-based targets, no rules text in card JSON, "not been tested without fast mode on", last commit 2023-01-20. The README states 0-based targets only for POTION; `CommandExecutor.java` confirms it for PLAY (cited). The command list was incomplete (now "include"). |
| 7. MDN Math precision and sort comparator | Confirmed, quotes match. |
| 8. TypeScript 7.0 and npm versions | Confirmed: post dated 2026-07-08, 7.7×-11.9× full-build speedups, `@typescript/typescript6` for typescript-eslint; every npm version and date in the table matches (Piscina's 6.0 RC tag added). Outdated: 7.1.0-beta shipped a new, different API on 2026-10-20 (added; Risks and recommendation 10 adjusted). |

Other numbers spot-checked: boardgame.io quotes, MCTSBot defaults 1,000 / 50, npm 0.50.2 and last commit 2026-10-26 confirmed. BaseMod `addToTop`/`addToBottom`, Metastone Knife Juggler JSON, Monster Train `param_int` slots, Slay the Web's Immer, `Math.random` shuffle and hand-written descriptions confirmed. Forge has 34,485 files in `cardsfolder` (34,482 scripts), and `ApiType.java` has 208 entries, not 207 (fixed). pure-rand's recommendation, bias warning and 53.5 ms uniform shuffle confirmed. Piscina's immediate idle shutdown and Node 24 requirement, the Node worker-pool quote, fast-check's `numRuns` of 100 and `{ seed, path }` plus `replayPath`, Raiha, Llopis, Salmon et al., PixiJS 8.1.0's WebGL default and Phaser 4.0.0 of 2026-04-10 confirmed. auto-balance's 1,251 runs per arm recomputes correctly, and recommendation 7's arithmetic holds (14 workers / 6 ms ≈ 2,300 runs per second; the toy loop is 52× under the 10 µs target).

Still unverified: that the real game (not sts_lightspeed) has exactly these 14 generators; that Spellsource's compiler was built for speed; the throughput target's 600 actions per run; the negative findings (no JS deckbuilder throughput published, no game keeping replays valid across balance changes).
