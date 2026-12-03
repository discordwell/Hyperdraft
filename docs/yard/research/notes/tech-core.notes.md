# Notes: deterministic TypeScript game core (2026-12-02)

Brief target: docs/yard/research/tech-core.md
Tag convention (from sibling briefs): [S] sourced, [I] inferred, [J] judgment, [U] unverified.
Sibling auto-balance.md already covers: sts_lightspeed 1M playouts/5s/16 threads, Mazocarta (shared Rust engine), bottled_ai. Reference, do not repeat at length.

## Plan
Q1 boardgame.io: architecture (moves, phases, events, ctx, plugins: random/immer), random plugin PRNG (alea), version, maintenance status.
Q2 reducer/event-sourced engines: Redux pure reducers, event sourcing; game-specific: ? (Forge, XMage, Hearthbreaker, Sabberstone, Fireplace, Metastone), StS action queue (AbstractGameAction, addToBot/addToTop), StS2 (Godot C#?).
Q3 effect languages: data vs code; Hearthstone CardDefs, Sabberstone task system, Fireplace DSL, MTG Forge script; Monster Train? Cobalt Core?
Q4 seeded RNG in JS: pure-rand, seedrandom, mulberry32/sfc32/xoshiro; StS multiple RNG streams (cardRng, monsterRng, etc.) to keep replays stable.
Q5 immutable vs copy-on-write: Immer perf, structuredClone, mutative; search speed.
Q6 worker threads: node:worker_threads, piscina, tinypool.
Q7 fast-check: model-based testing, commands, version.
Q8 CommunicationMod protocol: state JSON shape, commands (play, end, choose, potion, proceed, return, key, click, wait, state).
Q9 versions: TypeScript, Vite, Vitest, fast-check, PixiJS, Phaser, React, Three?
Q10 throughput target: sts_lightspeed numbers, other sims.

## Progress log

### boardgame.io (read docs from repo docs/documentation/*.md, src)
- [S] State = G (game, JSON-serializable, "must not contain classes or functions") + ctx (framework metadata: turn, currentPlayer, numPlayers, phases). docs/documentation/concepts.md
- [S] Moves "must not depend on external state or have any side-effects (except modifying G)"; Immer under the hood lets moves mutate G draft; INVALID_MOVE constant. immutability.md. "The library is built using Redux ... each move is a reducer" random.md
- [S] Random plugin: seed on game object (string|number); Alea PRNG; PRNG state persisted in ctx ("persists the PRNG state in ctx so that moves can stay pure") src/plugins/random/random.ts. Single stream. Server keeps RNG state secret from clients.
- [S] AI: game.ai.enumerate(G, ctx, playerID) returns legal actions; MCTSBot defaults iterations 1000, playoutDepth 50, objectives. src/ai/mcts-bot.ts
- [S] Phases, turns, stages (per-player sub-turn). Events (endTurn, setPhase) mutate ctx.
- [S] npm latest 0.50.2 published 2022-11-10 (registry.npmjs.org). GitHub commits continue (2026-10-26 fix(server) #1336) but no release in 4 years. 12.5k stars.
- [J] Good model for: G/ctx split, enumerate, pure moves, PRNG state in state. Poor fit: multiplayer server baggage, Immer overhead, single RNG stream, no event stream output (moves mutate, no emitted events for animation).

### Slay the Spire structure (via BaseMod wiki + sts_lightspeed reimplementation)
- [S] BaseMod wiki Base-Game-Information: actions run "through an action queue, specifically AbstractDungeon.actionManager"; addToTop() front, addToBottom() end; all actions inherit AbstractGameAction. https://github.com/daviscook477/BaseMod/wiki/Base-Game-Information
- [S] sts_lightspeed include/combat/ActionQueue.h: ActionQueue<50> fixed-capacity deque of std::function<void(BattleContext&)>, pushFront/pushBack, clearOnCombatVictory flag bit. Separate CardQueue. https://github.com/gamerpuppy/sts_lightspeed/blob/master/include/combat/ActionQueue.h
- [S] InputState enum (include/combat/InputState.h): EXECUTING_ACTIONS, PLAYER_NORMAL, CARD_SELECT, SCRY, CHOOSE_DISCARD_CARDS... plus "random actions" states. => engine pauses mid-queue for a player choice; choice is an input state.
- [S] RNG streams in GameContext.h: aiRng, cardRandomRng, cardRng, eventRng, mathUtilRng, merchantRng, miscRng, monsterHpRng, monsterRng, neowRng, potionRng, relicRng, shuffleRng, treasureRng (14). Save file stores per-stream counters (card_seed_count etc.), state restored as Random(seed, counter). 
- [S] BattleContext.cpp line 28: startRandom = Random(gc.seed + gc.floorNum); aiRng, monsterHpRng, shuffleRng, cardRandomRng all start from it per battle. miscRng = Random(seed+floorNum) on load. => per-floor reseeding.
- [S] Random.h: xorshift128+ (libGDX RandomXS128 style) with murmurHash3 seed scramble and a counter field.
- [I] Per-stream + per-floor reseed is what keeps a seed's map/cards stable even when combat play differs; a combat that draws more shuffles does not change card rewards (cardRng separate). Known in community as seeds being "shareable".

### CommunicationMod (README + GameStateConverter.java; last commit 2023-01-20)
- [S] stdin/stdout, newline-terminated JSON. Process sends "ready"; mod sends state "whenever the state of the game is determined to be stable (no longer changing without external input)". Fields: available_commands (e.g. ["play","end","key","click","wait","state"]), ready_for_command, in_game, game_state{screen_type, screen_state, choice_list, room_phase, action_phase, combat_state{hand, draw_pile, discard_pile, exhaust_pile, monsters[], player{energy, block, powers, orbs}}, deck, relics, potions, map nodes{symbol,x,y,children}}. https://github.com/ForgottenArbiter/CommunicationMod
- [S] Commands: START class [asc] [seed]; POTION Use|Discard slot [target]; PLAY CardIndex [TargetIndex] (card 1-indexed "to match up with the card numbers in game", target 0-indexed); END; CHOOSE index|name (choice_list); PROCEED/CONFIRM; RETURN/SKIP/CANCEL/LEAVE; KEY; CLICK x y; WAIT frames; STATE. Errors: {"error": "...", "ready_for_command": true}.
- [S] Card JSON: name, uuid, misc, is_playable, cost (costForTurn), upgrades, id, type, rarity, has_target, exhausts, ethereal. NO card description text. Monster JSON: intent enum name, move_id, move_base_damage, move_adjusted_damage, move_hits, last_move_id, second_last_move_id, powers.
- [S] Known issues: Match and Keep state not transmitted; no feedback when buying potion with full slots; several manual actions don't register state change; "not been tested without fast mode on".
- [J] Lessons: (1) available_commands + choice_list = legal-action surface, good; (2) mixed 1/0 indexing and positional indices are a footgun -> use stable ids; (3) no rules text -> model must know the game; YARD should embed generated text; (4) "stable state" detection from an animating game is fragile -> YARD core emits state after each action deterministically, no frame-timing.

### Hearthstone sims: Metastone / Spellsource / Fireplace
- [S] Metastone card JSON (demilich1/metastone, last commit 2018-08-17), e.g. cards/src/main/resources/cards/classic/neutral/minion_knife_juggler.json: "trigger": {"eventTrigger": {"class": "AfterMinionSummonedTrigger", "targetPlayer": "SELF"}, "spell": {"class": "MissilesSpell", "target": "ENEMY_CHARACTERS", "value": 1, "howMany": 1, "randomTarget": true}}, plus hand-written "description". Acolyte: DamageReceivedTrigger + DrawCardSpell value 1. => vocabulary in code (named classes), composition in data, text separate.
- [S] Spellsource (hiddenswitch/Spellsource, Metastone successor, last commit 2026-11-24): MEASURED from git tree on develop: 3,324 card JSON files in spellsource-cards-git; 296 *Spell.java classes, of which 112 in spells/custom (card-specific); 81 *Trigger.java. README: "Some spells require a code implementation to deal with complicated behaviour." Also a desc/compiler package (DescBytecodeCompiler) that compiles card JSON descs to bytecode.
- [I] ~11 cards per primitive; ~38% of spell classes are card-specific escapes. Card-specific code is a minority of cards but a big share of primitives.
- [S] Fireplace (jleclanche/fireplace) README: "A Hearthstone simulator and implementation, written in Python"; 25 sets 100% implemented, 2,540 cards at patch 17.6. Docs on wiki.

### Slay the Web (oskarrough/slaytheweb, JS, 323 stars, pushed 2026-11-23, v0.25.0)
- [S] src/game/action-manager.js: future queue of {type, ...args} actions; dequeue runs actions[action.type](state, action) -> new state, pushes {action, state} to past for undo/redo. src/game/actions.js: "We don't mutate the state directly, instead we run 'action functions' on it"; each uses immer produce. https://github.com/oskarrough/slaytheweb
- [S] Cards are JS objects: Bash {energy 2, damage 8, powers {vulnerable 2}, description 'Deal 8 damage. Apply 2 Vulnerable.'}, upgrade fn returns new object with hand-written description. Body Slam: actions: [{type: 'dealDamageEqualToBlock'}].
- [S] utils.js shuffle uses Math.random() -> not seeded, so not replayable.
- [I] Shows the shape (named action types + data) and two failure modes YARD must avoid: hand-written descriptions next to numbers, and unseeded RNG.

### Versions (npm registry, fetched 2026-12-02)
- typescript 7.0.2 (2026-07-08; next 7.1.0-beta). vite 8.4.1 (2026-12-02, released today). vitest 5.1.2 (2026-11-25); @vitest/browser 5.1.2. fast-check 4.11.0 (2026-11-21; 5.0.0-beta tagged). pure-rand 8.4.2 (2026-07-10). pixi.js 8.23.0 (2026-11-11). phaser 4.2.1 (2026-07-09). react 19.3.1 (2026-10-14). immer 11.2.14 (2026-11-29). mutative 2.0.2 (2026-11-01). piscina 5.3.2 (2026-08-28). tinypool 2.2.0 (2026-09-13). motion 14.14.0, gsap 3.15.1. seedrandom 3.0.5 (2019, stale). boardgame.io 0.50.2 (2022-11-10).
- [S] TS 7.0 (https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/, 2026-07-08): Go native port; full builds 7.7x-11.9x faster (vscode 125.7s->10.6s); no programmatic API in 7.0 (7.1 brings new API); LS plugins (Vue, MDX, Astro, Svelte, Angular) not yet; target es5 hard error; strict default true, module esnext default. Side-by-side: typescript@npm:@typescript/typescript6 provides tsc6 + 6.0 API (typescript-eslint needs it).
- [I] For YARD: tsc 7 for typecheck; any tool needing TS API (typescript-eslint typed lint, ts-morph codegen of wiki) needs the 6.0 alias until 7.1.

### pure-rand (README + COMPARISON.md + src)
- [S] 4 PRNGs: congruential32, mersenne, xorshift128plus, xoroshiro128plus; recommends xoroshiro128plus. Pure mode via purify -> [value, nextRng]; in-place mode for speed. jump() moves 2^64 steps ahead for independent simulations (sequence 2^128). Distributions uniformInt etc. Warns naive min+floor(r*(n)) is biased. https://github.com/dubzzz/pure-rand
- [S] src/generator/xoroshiro128plus.ts: getState(): readonly number[] and xoroshiro128plusFromState(state) -> state serializable as 4 int32.
- [S] COMPARISON.md: shuffling 1,000,000 items; pure-rand 6.0.0 xoroshiro128+ 24.5 ms non-uniform, 53.5 ms uniform; native Math.random 33.3 ms; seedrandom Alea 28.1 ms (node 16, Xeon 2.6GHz). Old numbers (v6, node 16).
- [I] => ~50 ns per uniform int; RNG not the bottleneck at YARD scale.

### Determinism and replay
- [S] Llopis, Games From Within "Back to the future part 2": record inputs + determinism; level content changes (a moved trigger volume) cause divergence; store build version at start of recording; record async completions as inputs; "Reading data from uninitialized memory is probably the number one cause of non-determinism". https://gamesfromwithin.com/back-to-the-future-part-2/
- [S] Raiha, Game Developer 2016-09-30: replay breakers = RNG, floating point, script execution order, serialization, physics plugins, game updates (logic or values), hacked files. "Many game designers have chosen to break backwards compatibility of replays when game is updated." Option: save config values in replay. https://gamedeveloper.com/design/things-that-can-muddle-your-replay-feature
- [S] MDN Math: "Many Math functions have a precision that's implementation-dependent ... different browsers can give a different result. Even the same JavaScript engine on a different OS or architecture". https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math
- [S] MDN Array.sort: stable since ES2019; inconsistent comparator -> V8/JSC vs SpiderMonkey give different results (example [3,1,4,1,5,9] with (a>b?1:0)). https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort
- [J] Rules: integer math only (HP, damage, percentages as integer basis points with explicit floor), no Math.sin/exp/pow in core, no Date/Math.random, total-order comparators with id tiebreak, no Map/Set iteration over objects keyed by insertion that differs... (Map iteration is insertion-ordered, deterministic if insertion order is). Lint rule bans.

### Immutability / copying
- [S] Immer perf page (https://immerjs.github.io/immer/performance/): proxies "roughly twice to three times slower as a handwritten reducer" (50k todos, 5k updated, Node 10.16.3 — old); "pull produce up"; loop of produce is "exponentially slower".
- [S] Mutative README benchmark (https://github.com/unadlib/mutative): Apple M1 Max, Node 24.16.0, vs Immer 11.1.18, µs per update: update one field of small object Mutative 0.51 / Immer 0.69 / Immer autofreeze 0.95 / hand-written 0.02; update every row of 10k: 6,462 / 12,570 / 15,607 / 211. Mutative ~3.6x faster than Immer same settings over 97 workloads. Mutative autoFreeze off by default.
- [I] For many tiny updates per step, draft libs cost 25-48x a direct write. Simulator should mutate a working copy.
- [S] web.dev structuredClone article: recommends structuredClone for robustness; benchmarks not re-run since 2018 (JSON fastest for small objects). https://web.dev/articles/structured-clone

### Hearthstone gamestate protocol (https://hearthsim.info/docs/gamestate-protocol/)
- [S] State = flat bucket of entities; each entity a map of integer tags; ZONE tag. Packets: CREATE_GAME, FULL_ENTITY, SHOW_ENTITY, HIDE_ENTITY, TAG_CHANGE (one tag at a time), BLOCK_START/BLOCK_END (nestable: ATTACK, POWER, TRIGGER, DEATHS, PLAY, FATIGUE...), META_DATA (targets, damage amounts "to guide animations"). "This block system allows clients to keep track of what causes what ... important in order to ensure animations play in the correct order, with the correct targets." Options (legal plays) sent separately: "Options are not part of what we call the game state."
- [I] Exact precedent for YARD: step returns state + nested event blocks; client animates blocks; legal actions separate from state.

### fast-check
- [S] Model-based testing (https://fast-check.dev/docs/advanced/model-based-testing/): ICommand check(model)/run(model, real)/toString(); fc.commands(allCommands, {size, replayPath}); fc.modelRun / asyncModelRun / scheduledModelRun; shrinks on commands actually executed ([A,B,C,A,A,C] ran [A,-,C,A,-,-] -> [A,C,A]). Model should be "a simplified representation", not a copy.
- [S] Failure report gives { seed, path, endOnFailure } to replay; shrunk counterexample. https://fast-check.dev/docs/tutorials/quick-start/read-test-reports/
- [S] Source QualifiedParameters.ts: numRuns default 100; default RNG xorshift128plus (Parameters.ts); seed default Date.now() ^ Math.random(). https://github.com/dubzzz/fast-check/blob/main/packages/fast-check/src/check/runner/configuration/QualifiedParameters.ts
- [J] For YARD: commands = legal actions picked from legalActions(state) by index (generator of indices, not of actions) so shrinking stays valid; properties: replay determinism, serialize roundtrip, invariants (hp<=max, card conservation across zones, energy>=0), legalActions never empty unless terminal, every legal action applies without throw.

### Workers
- [S] Node worker_threads docs: "useful for performing CPU-intensive JavaScript operations"; "use a pool of Workers ... Otherwise, the overhead of creating Workers would likely exceed their benefit"; postMessage uses HTML structured clone (class instances arrive as plain objects, prototypes lost); transferList moves ArrayBuffers; SharedArrayBuffer shared. https://nodejs.org/api/worker_threads.html
- [S] Piscina (https://github.com/piscinajs/piscina) v5.3.2: minThreads = floor(availableParallelism/2), maxThreads = availableParallelism*1.5; idleTimeout default immediate shutdown (set it); FixedQueue up to 6x faster with 100k queued tasks; Atomics on by default; README says "For Node.js 24.x and higher".
- [J] Batch tasks: one task = N seeds (e.g. 100 runs) returning compact stats, not per-run messages; content pack loaded once per worker. Plain-data state means postMessage cloning works with no class rehydration.

### Forge (MTG) script DSL
- [S] MEASURED 2026-12-02: forge-gui/res/cardsfolder holds 34,485 card script files; forge-game/.../ability/ApiType.java enumerates 207 effect types (Abandon, ActivateAbility, AddOrRemoveCounter...). https://github.com/Card-Forge/forge
- [S] lightning_bolt.txt: "A:SP$ DealDamage | ValidTgts$ Any | NumDmg$ 3 | SpellDescription$ CARDNAME deals 3 damage to any target." plus "Oracle:" line. Text hand-written alongside params.
- [I] ~167 cards per effect type in a mature data DSL; vocabulary of ~200 parameterized primitives covers a 34k-card game.

### Throughput grounding
- [S] sts_lightspeed README: "Speed: 1M random playouts in 5s with 16 threads" (C++17), "Designed to be 100% RNG accurate", Ironclad only. => 200k playouts/s total, 12.5k/s/thread. "playout" unit not defined in README. https://github.com/gamerpuppy/sts_lightspeed
- [S] Mazocarta (arxiv 2605.08319): Rust->WASM for browser + native CLI actor, "reproducible from explicit seeds and serialized state"; 466 rule tests, 25 save/load tests, 23 browser E2E; heuristic actor 1000 runs 36.1%. No throughput reported, no PRNG named.
- MEASURED (own toy, scratchpad/bench/clone_bench.mjs; Node v25.8.1, Apple M4 Max, 16 cores; 2 runs agree within 1%): combat-sized plain state (40 cards, 3 enemies, statuses, case track, 3 RNG streams; 3,049 bytes JSON): structuredClone 19.8 us; JSON roundtrip 10.2 us; hand-written clone sharing card array 0.10 us; hand-written deep clone 0.39 us. Toy combat loop (clone + shuffle + random plays, no effect interpreter, no events) 3.9 us per combat, ~5.2M toy actions/s/thread.
- [I] Toy omits effect interpretation, trigger dispatch, event emission, legal-action enumeration; real engine likely 10-50x slower per action (judgment). Generic deep clone is 50-200x a typed clone; typed clone matters for search.

### Rendering candidates
- [S] PixiJS v8 launch (2024-03-05, https://pixijs.com/blog/pixi-v8-launches): WebGPU + WebGL backends, single 'pixi.js' package; Bunnymark 100k sprites v7->v8 CPU ~50ms->~15ms moving, ~21->~0.12ms static; "WebGPU does not automatically guarantee improved performance over WebGL". v8.1.0 switched autoDetectRenderer default to WebGL due to "inconsistent behavior with WebGPU across various browsers" (https://github.com/pixijs/pixijs/releases/tag/v8.1.0). Current npm 8.23.0 (2026-11-11).
- [S] Phaser 4.0.0 changelog dated 2026-04-10; WebGL renderer replaced by render-node architecture; WebGL2; Canvas renderer "should be considered deprecated" (search summary of https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md, https://phaser.io/news/2026/04/phaser-4-renderer-faster-cleaner-and-built-for-modern-games). npm 4.2.1 (2026-07-09). Read changelog directly: 'Version 4.0.0 - Caladan - 10th April 2026', 'entire rendering pipeline from Phaser v3 has been replaced with a modern render node architecture', Canvas Renderer Deprecated section.
- [J] Card UI is DOM-friendly (text, tooltips, accessibility, hover); board/sprites/VFX suit Pixi. Recommend React 19 DOM for cards/UI + Pixi 8 canvas layer for characters/VFX, both driven by one animation timeline consuming core events. Phaser brings its own scene/game loop that competes with an external pure core.

### Monster Train data format (Trainworks Reloaded wiki)
- [S] https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Monster-Cards : effects array with "name": effect class (CardEffectDamage, CardEffectAddStatusEffect, CardEffectSpawnMonster...), target_mode (self, room, front_in_room), generic param slots param_int, param_int_2, param_int_3, param_bool, param_status_effects; triggers array (on_hit, on_spawn, on_death, card_exhausted...) with trigger_at_threshold, language-keyed descriptions ("Gain [damageshield]"), effects referenced by @id.
- [I] Same pattern as Metastone/Forge: named code primitive + params + hand text. Generic param_int slots are untyped.

### Game Programming Patterns (Nystrom)
- [S] Event Queue: "You only need a queue when you want to decouple something in time."; "A common rule to avoid this is to avoid sending events from within code that's handling one."; "ephemeral details must be captured when the event is sent"; event = already happened, message = request for the future. https://gameprogrammingpatterns.com/event-queue.html
- [S] Command: "A command is a reified method call."; same command interface between AI and actors; undo via command list; "many games record the set of commands every entity performed each frame". https://gameprogrammingpatterns.com/command.html
- [J] YARD has two queues with different jobs: the pending-effect queue inside the core (messages/requests, like StS actionManager) and the emitted event log (notifications, like HS PowerHistory) consumed by the client. Don't conflate.

### StS2 agent API (ndwang/sts2-ai-mod, 1 star, pushed 2026-03-27; low authority)
- [S] HTTP on localhost: GET /state, GET /state/wait (long-poll until decision point), POST /action {type, params}; responses carry "events": [{type, message, details?}] accumulated since last call; cards/relics/potions/rest options include "description" text. https://github.com/ndwang/sts2-ai-mod (API.md)
- [I] Practice moved from CommunicationMod (no text) to including description text + event log in agent state.

### Counter-based RNG
- [S] Salmon, Moraes, Dror, Shaw, SC11 "Parallel Random Numbers: As Easy as 1, 2, 3" (read p.1 PDF): "independent, keyed transformations of counters produce a large alternative class of PRNGs with excellent statistical properties"; "require little or no memory for state"; pass TestU01 BigCrush; at least 2^64 unique parallel streams each period 2^128 or more; Philox new. https://users.cs.utah.edu/~hari/teaching/bigdata/random123sc11.pdf
- [J] For YARD: derive each stream key by hashing (runSeed, streamName, scope id e.g. encounterId/day) so streams are addressable; adding a card to the pool changes only draws in the cardReward stream for that scope, not combat shuffles. Either counter-based (key+counter) or xoroshiro seeded from hash. Store (key, counter) per stream in state: 2 numbers, serializable.

### Progress
- Done: boardgame.io, StS queue+RNG, CommunicationMod, HS sims (Metastone/Spellsource/Fireplace), Forge, Monster Train, Slay the Web, pure-rand, fast-check, workers/piscina, Immer/Mutative, HS gamestate protocol, determinism/replay, versions, rendering, toy benchmark, counter-based RNG.
- Next: write brief. Maybe check fast-check version notes; boardgame.io 'Notable projects'? skip.

### StS damage pipeline (sts_lightspeed BattleContext.cpp calculateCardDamage, l.2671-2742)
- [S] Order: float damage = base; relic AtDamageModify (Strike Dummy +3, Wrist Blade +4 on 0-cost); player powers AtDamageGive (Strength +, Vigor +, Double Damage x2, Pen Nib x2, Weak x0.75); stance (Wrath x2, Divinity x3); enemy AtDamageReceive (Slow x(1+0.1n), Vulnerable x1.5 or x1.75 with Paper Phrog); final receive (Flight x0.5, Intangible); return max(0, int(damage)). calculateCardBlock: Dexterity +, Frail *3/4 integer.
- [I] Modifiers apply in named phases (flat adds -> multipliers -> target-side -> final), floor once at end. Uses float; YARD should use integer math (basis points) and floor once, so JS double vs Java float rounding never matters.
- [J] YARD statuses: data declaring {hook: 'damageDealt', phase: 'add'|'mul'|'final', amount: perStack} so the pipeline is one generic function and wiki text for status math is generated.
- [S] Spellsource DescBytecodeCompiler.java (3,442 lines) javadoc l.125-132: "Compiles SpellDesc, ValueProviderDesc, EntityFilterDesc, ConditionDesc, and EventTriggerDesc instances into hidden JVM classes ... Performs deep recursive AST bytecode inlining ... without intermediate interface dispatch or map lookups." => interpreting data effects cost enough to justify a compiler. JS analog: compile effect data to closures once at content load.
- [S] Spellsource code search: ~102 JSON files contain "custom." (GitHub code search count; card_json ~3,124 by search, 3,324 by tree) => ~3% of cards use a card-specific spell class.

### Writing brief now (2026-12-02).
- DONE 2026-12-02: brief written to docs/yard/research/tech-core.md (~2,490 words excl. URLs and code). Fixed toy ratio (target is ~50x toy, not 25x). Bench script lives in session scratchpad only.
