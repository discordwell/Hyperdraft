---
description: Build a complete new game engine + frame + first card set, fully tested. Fire-and-forget — auto-picks defaults and runs without asking.
argument-hint: <theme> [--engine NAME] [--code XXXX] [--cards 150] [--max-cycles 10]
---

# /new-game — pipeline for a new game engine + first set

You drive a multi-stage pipeline that produces a new game (rules engine + AI adapter + frontend frame) and a first card set ready to play. **Fire-and-forget mode**: pick reasonable defaults, announce them, run for 4–12 hours without blocking on user input.

## Arguments

The user invoked this with: `$ARGUMENTS`

- **`theme`** (required, free-form): drives mechanics, aesthetic, and engine philosophy. e.g. `"submarine fleet"`, `"haunted carnival"`, `"trains and steam"`.
- **`--engine NAME`** (optional): override the auto-picked engine name (snake_case).
- **`--code XXXX`** (optional): override the auto-picked first-set code (3–4 uppercase letters).
- **`--cards N`** (optional, default 150): target card count for the first set.
- **`--max-cycles N`** (optional, default 10): balance-loop revision cap.
- **`--games-per-pairing N`** (optional, default 50): tournament games per archetype matchup.

If `theme` is missing, ask once for it. Otherwise **never block on user input** — auto-pick everything else.

## Operating mode: fire-and-forget

**This command does NOT call AskUserQuestion. Ever.** It does not ask "OK to start?", does not ask for clarification mid-pipeline, does not ask for permission to commit. It announces decisions in plain text and proceeds. The user can interrupt at any time by typing a message — the orchestrator notices the interruption on its next thinking step.

If a stage hits a genuine blocker (e.g. ChatGPT not logged in for stage 5), the orchestrator picks the documented fallback (e.g. `--mode local` placeholder art) and logs that it did so. Halting and waiting is reserved for cases where every fallback also fails.

Use `TaskCreate` to track every stage. Mark `in_progress` when starting and `completed` when done. Spawn subagents in parallel where independent.

## Pre-flight (auto-pick defaults, ANNOUNCE, do NOT ask)

Pick all of the following deterministically. Print one 5-line status block, then immediately start stage 0.

| Decision | Auto-pick rule |
|---|---|
| **Engine name** (`<engine>`) | If `--engine` provided, use it. Else: take the first noun in the theme, lowercase, snake_case (drop articles, common adjectives). e.g. `"submarine fleet"` → `submarine`; `"haunted carnival"` → `carnival`; `"trains and steam"` → `trains`. If the theme is too abstract for a clean noun, take a 1-word evocative descriptor. |
| **Set code** (`<CODE>`) | If `--code` provided, use it. Else: first 4 letters of the engine name, uppercased. Verify no collision against `src/cards/set_registry.py`'s `SETS` dict. On collision, append digit (e.g. `SUBM` → `SUB2`). |
| **File layout** | New engines always use the split-file layout: `src/cards/<engine>/<set_module>/<archetype>.py` per archetype + aggregating `__init__.py`. (`mtg-custom` is the only single-file engine, and `/new-game` never targets it.) |
| **Card count** | `--cards` flag value, default 150. |
| **Cycles cap** | `--max-cycles` flag value, default 10. |
| **Subagent model** | All Opus by default. The user's CLAUDE.md notes Sonnet is acceptable for >5-parallel runs but defaults to Opus for quality. |

Engine name is reused as paths:
- `src/engine/<engine>.py`, `<engine>_combat.py`, `<engine>_turn.py`
- `src/ai/<engine>/port.py`, `bot.py`, `registry.py` (the bot on `src/ai/core`, with `src/ai/cats/` as the template)
- `src/cards/<engine>/`
- `frontend/src/games/<engine>.tsx`
- `frontend/src/hooks/use<Engine>Game.ts` (PascalCase for the hook name)
- `assets/card_art/<engine>/`
- `mode="<engine>"` in `Game()` constructor

Status announcement format (one block, no questions, no waiting):
```
=== /new-game pre-flight ===
theme:       <theme>
engine:      <engine>
first set:   <CODE>
cards:       <N>
max cycles:  <K>
estimated:   4–12h, fully unattended
==> starting stage 0...
```

Then create tasks and begin.

## Stages

### Stage 0 — Engine plan

Spawn one Plan agent. Brief:

> Design a brand-new card-game engine themed `<theme>`. Output a markdown design doc at `docs/games/<engine>.md` containing:
>
> 1. **Win condition**: how a player wins/loses. Be concrete (life total, deck-out, objective control, etc.).
> 2. **Turn structure**: phases in order, what each phase allows. Default to MTG-style (untap → upkeep → draw → main → combat → main → end) or a deliberate departure with rationale.
> 3. **Resource model**: how players pay for cards. (Mana? Energy attachment? Material accumulation? Per-turn currency? Multi-resource?)
> 4. **Zones**: hand, library/deck, battlefield/board, graveyard/discard, exile/banished, plus any engine-specific zones (e.g. minecraft's "column" combat lanes, pokemon's "active" / "bench").
> 5. **Combat math**: damage flow, attack/block model, special combat rules (overflow? lanes? simultaneous?). If non-MTG, give a worked example showing a turn of combat resolving step-by-step.
> 6. **Card types**: the canonical card-type taxonomy (creature/spell/structure/etc.).
> 7. **Engine capabilities**: what kinds of effects the engine must natively support so cards can express interesting rules. (ETB triggers? Static effects? Activated abilities? Replacement effects? Stack? List explicitly.)
> 8. **AI difficulty model**: how the AI's "easy / medium / hard" levels differ behaviorally.
> 9. **Comparison with existing engines**: 3–5 lines on how this differs from MTG / Pokemon / YGO / Hearthstone / Minecraft engines already in the repo, and which one it most resembles.
>
> Read `src/engine/__init__.py`, `src/engine/types.py`, and one existing per-engine module (e.g. `src/engine/minecraft.py`) to understand engine-shape conventions before designing.

After it returns, verify `docs/games/<engine>.md` exists and the win condition is unambiguous.

### Stage 1 — Engine scaffold (Agent 1 first, then 2-4 parallel)

**Dependency ordering** (cats run lesson): Agent 1 owns the core engine module and is what Agents 2-4 depend on. Run Agent 1 alone first. When Agent 1 ships (or when ~30 minutes pass and it's clearly on track), spawn 2-4 in parallel. Reasons:

1. If Agent 1 drops mid-run (socket close, model error), Agents 2-4 will already be racing against a contract that doesn't exist. They produce defensive stubs that the reconciliation stage then has to undo.
2. Agent 1's choices (sub-namespace vs flat-attribute state, helper signatures) materially shape what 2-4 import. Letting Agent 1 commit those choices first removes ambiguity from the others' briefs.
3. Empirically: cats run had Agent 1 socket-close at 70min after which the human orchestrator had to write cats.py from scratch. Agent 1's work was already lost; Agents 2-4 had to defensively try/except their imports of Agent 1's API. The reconciliation cleanup took 2x longer than if Agent 1 had been gated.

**Agent-failure recovery**: if any agent drops or returns "API Error: socket closed" mid-task:
- Check what files the agent partially shipped via `git status` and `ls`
- If <50% complete, restart the agent (`SendMessage` with the original brief)
- If >50% complete, the orchestrator should write the rest directly (Stage 1.5 reconciliation will clean it up anyway)
- NEVER let a partial Agent 1 ship — the contract drift it causes downstream is worse than the time to redo it

#### Agent 1 — `src/engine/<engine>.py`
Brief:
> Implement the core game-state module for the `<engine>` engine following `docs/games/<engine>.md`. Patterns to mirror from `src/engine/minecraft.py`:
> - Define `<Engine>State` extending GameState if needed, or extend the existing `GameState` with engine-specific fields.
> - Implement zone setup, draw, basic mulligan if applicable.
> - Provide a `setup_<engine>_player(game, player, deck)` entry point.
> - Define a `<Engine>ModeAdapter(GameModeAdapter)` subclass in this file (or import + register one in `src/engine/mode_adapter.py`) that overrides only the hooks where this engine's behavior differs from MTG defaults.
>
> Do not implement combat or turn structure here — those go in their own modules (Agents 2 and 3 are working on them in parallel; do not edit those files).

#### Agent 2 — `src/engine/<engine>_combat.py`
Brief:
> Implement combat for the `<engine>` engine following `docs/games/<engine>.md`. Patterns to mirror from `src/engine/minecraft.py` (column-based: `declare_attackers`, `declare_blockers`, `resolve_combat`, `column_target`) and `src/engine/combat.py` (MTG attacker/blocker). Provide a `<Engine>CombatManager` class with at minimum: `declare_attackers`, `declare_blockers`, `assign_damage`, `resolve_combat`. Export the manager + any helper enums/dataclasses.
>
> Do not edit `<engine>.py` or `<engine>_turn.py`.

#### Agent 3 — `src/engine/<engine>_turn.py`
Brief:
> Implement the turn manager for the `<engine>` engine following `docs/games/<engine>.md`. Patterns to mirror from `src/engine/minecraft_turn.py` and `src/engine/hearthstone_turn.py`. Provide a `<Engine>TurnManager(TurnManager)` class with `setup_game`, `run_turn`, and per-phase helpers. Wire it to call into the combat manager (`<engine>_combat`) at the appropriate phase.
>
> Do not edit `<engine>.py` or `<engine>_combat.py`.

#### Agent 4 — the bot, `src/ai/<engine>/`
Brief:
> Build the `<engine>` engine's bot on `src/ai/core` following `docs/games/<engine>.md`'s AI model, with `src/ai/cats/` as the template (a port, a Regular rule bot, a registry the ladder loads):
> - `src/ai/<engine>/port.py`: the game's `GamePort` (`src/ai/core/port.py`: `decision`, `legal`, `apply`, `view`, `outcome`, `known_lists`, `redeal`, `facts`), as `src/ai/cats/port.py` is Cats'. `apply` is the one rules path the server and the bot both call.
> - `src/ai/<engine>/bot.py`: `Bot(seat, difficulty, rng)` with `decide(game, decision, port) -> Action`: a Regular rule bot that reads only its seat's view and returns an action `port.legal` lists (`src/ai/cats/bot.py` and `plans.py`).
> - `src/ai/<engine>/registry.py`: `GAME`, `CAPS`, `BOTS` (at least `random` and `regular`), `pairings()`, `deck_list`, `build_match`, `play`, `casts`, `in_play` and `digest`, so that `python3 scripts/ladder.py run --game <engine> --a regular --b random` plays it (`src/ai/cats/registry.py`).
>
> No LLM hookups. Regular should make non-trivial value judgements (don't just attack with everything).
>
> Do not edit any engine file directly; if you need a hook the engine doesn't expose yet, comment a `# TODO: needs <hook> from engine` line and skip it.

After all four return, write a smoke test that runs an AI-vs-AI game with placeholder cards (a minimal CardDefinition pool of 6–10 vanilla cards) and asserts:
1. The game completes within 60 turns.
2. Both AIs make at least one non-no-op decision.
3. Some win condition fires (it doesn't end in a 60-turn timeout).

Write this to `tests/test_<engine>_smoke.py`. Run it. **Do not fix it inline — pass it to stage 1.5.**

### Stage 1.5 — Post-parallel reconciliation (LOAD-BEARING)

The 4 parallel agents in stage 1 each wrote one module without seeing each other's code. The depths run discovered the canonical drift case: AI agent returned dataclass actions, turn manager expected dicts. Stage 1's smoke test caught it; without this stage, that's the agent's job under emergency-fix conditions, which is more expensive than catching it deliberately.

Spawn one Agent (general-purpose). Brief:

> You are the post-parallel reconciliation agent for a freshly built game engine. The 4 parallel agents in stage 1 each wrote one of: `src/engine/<engine>.py`, `src/engine/<engine>_combat.py`, `src/engine/<engine>_turn.py`, `src/ai/<engine>/`. None of them saw the others' final code; the smoke test at `tests/test_<engine>_smoke.py` may be failing. Your job: find and fix the contract drift that caused the failure (or proactively fix near-misses if the test passes by luck).
>
> Specifically check:
> 1. **Action contract** — does the AI return the same shape the turn manager dispatches on? (Common drift: dataclass vs dict.)
> 2. **Method-name contract** — does the turn manager call AI methods that the AI actually implements? (Compare `tm.depths_ai_handler.choose_X` vs the AI's actual method names.)
> 3. **Combat manager init signature** — does the turn manager construct the combat manager with the same args the combat module expects?
> 4. **Engine-state field references** — combat / turn / AI all read fields from `state.players[id].<field>` and `obj.state.<field>`. Verify the field names actually exist where Agent 1 declared them.
> 5. **EventType enum coverage** — every event the combat / turn / AI files emit exists in `src/engine/types.py` (Agent 1's responsibility) AND has a handler somewhere.
> 6. **AI-handler dispatch by player_id** — does `set_ai_handler` accept a `player_id=` kwarg? Are different per-player handlers actually consulted?
>
> Goal: get `tests/test_<engine>_smoke.py` passing without weakening assertions. The fix may be on any of the 4 files (or on the smoke test if it made wrong assumptions about an agent's API). Write a brief reconciliation report listing the drifts found and how each was fixed.

After this agent returns, re-run the smoke test. If it still fails, that's a real engine problem (not contract drift) — let the same agent take a second pass at the failing assertion.

This stage is short (~15 minutes) but high-leverage — every drift caught here saves an hour of debugging in the set-side stages 7–8 where the failure would surface as zero-play cards in coverage analysis.

### Stage 2 — Frame (frontend)

Spawn one Agent. Brief:

> Build the React frontend frame for the `<engine>` engine. Output:
>
> - `frontend/src/games/<engine>.tsx` — the main game-board component. Mirror `frontend/src/games/minecraft.tsx` for layout patterns. Render: each player's resources, zones, card area, and any engine-specific UI elements from `docs/games/<engine>.md`. Use the existing styling vocabulary from sibling game components (don't introduce new design systems).
> - `frontend/src/hooks/use<Engine>Game.ts` — the data hook that wraps the game-state socket connection. Mirror `frontend/src/hooks/useMinecraftGame.ts`.
> - Update `frontend/src/games/registry.ts` to include the new engine.
> - **NEW (cats run lesson)**: also add a route mount in `frontend/src/App.tsx` so the page is reachable at `/<engine>-preview`. Even with mock-data, this lets Stage 8 polish wet-tests visually verify the page renders. Without this, the page is only reachable via deckbuilder (cards-only view), not as the game board.
>
> Style: read `CLAUDE.md` and the `frontend-design` skill if it's available. Aesthetic should reflect the theme `<theme>`.
>
> Do not start the dev server; the user will wet-test it manually after the pipeline finishes.

After it returns, run `cd frontend && npm run build` to confirm the build passes. If it fails, fix root causes (likely typecheck errors in the new component).

### Stages 3–9 — Delegate to /new-set

The new engine is now ready. Delegate the rest of the pipeline to `/new-set`'s logic. Read `.claude/commands/new-set.md` and follow stages 3–9 from there, with these substitutions:

- `engine` arg → the new engine name from pre-flight
- `theme` arg → the same theme passed to `/new-game`
- `--cards N` → forwarded
- `--max-cycles N` → forwarded
- `--games-per-pairing N` → forwarded

The set label / set code chosen by the stage-3 planner should be the **first set** of this engine — typically `<ENGINE>` or `<ENGINE>1` or a flavorful one-word code from the theme.

**Stage 7.5 (per-card effect verification)** is critical for first sets — a freshly-built engine + freshly-generated cards have not been wet-tested together, so the "interceptor wired but effect_fn returns []" failure mode is at maximum prevalence. Do NOT skip 7.5 to "save time" on the first set; the tournament loop in Stage 8 produces meaningless balance data when half the cards are silent-failure. Read `/new-set`'s Stage 7.5 spec carefully — including its strict text-vs-events gate (run `/test-interceptors` under `HYPERDRAFT_STRICT=1 HYPERDRAFT_STRICT_STACK=1`, assert TEXT-MATCHING events) and the ⛔ ban on slice-N median-lift / `_<set>_s<N>_*` / thin-bust stubs. **Never wire a card to an effect that doesn't match its printed text, and never emit SCRY/SURVEIL/MILL/LIFE_CHANGE as generic depth filler to inflate a quality metric.** A keyword/stat-only card stays vanilla. This is how ~16 sets shipped broken; a first set must not repeat it. The set is not done until Stage 9c's text-vs-events gate passes. **Also run Stage 7.5c (fire verification)** on the deck's signature/payoff cards — a freshly-built AI adapter is where "the effect works but the AI never uses it" is most likely, and it's invisible to the text-vs-events gate. A first set's marquee cards must be shown to actually fire in self-play (`/card-fire-debug` or instrumented activation event), not just to be in-band.

### Stage 10 — Lab rack + picker registration (NOT OPTIONAL)

A new engine is **invisible in the UI** until it is registered in two TypeScript files. The backend can be fully wired, the route can mount cleanly, the smoke tests can all pass — and the engine still won't appear in EngineRack (Home page) or EnginePicker (⌘E overlay) without these two edits. Do not skip this stage.

Stage 2 may have wired `frontend/src/games/registry.ts` and a route in `App.tsx`, but the brand registry, the Draft page's config and the lab metadata are separate concerns and live in their own files. The orchestrator does this stage directly (no subagent — they are small, deterministic edits).

#### 10a — Append the brand registry entry

Add a `GameModeMeta` entry to `GAME_MODES` in `frontend/src/components/brand/modes.ts`. First extend the `GameModeId` union with the new engine id; then append to the `GAME_MODES` array; then add a new branch to the `gameViewSuffix` union if the engine has a per-mode route suffix.

Exact pattern (using `submarine fleet` → `depths` as the worked example — already in the file, but it shows the shape):

```ts
// In the GameModeId union, add the new id:
export type GameModeId =
  | 'mtg'
  | 'hearthstone'
  // ... existing ids ...
  | '<engine>';

// In the gameViewSuffix union, add the new suffix:
gameViewSuffix: '' | '/hs' | '/pkm' | '/ygo' | '/mc' | '/fin' | '/depths' | '/scp' | '/<suffix>';

// Append to GAME_MODES (at the end of the array):
{
  id: '<engine>',
  code: '<CODE>',                              // 3-4 char uppercase, matches the set code prefix
  name: '<Display Name>',                     // short tile label
  title: '<Long ceremonial title>',           // hero header
  gameViewSuffix: '/<suffix>',                // matches the route added in Stage 2
},
```

If the new engine reuses the same `gameViewSuffix` shape as MTG (i.e. it renders inside the default `/game/:matchId` route with no suffix), set `gameViewSuffix: ''`. Otherwise the suffix should match the route mounted in `App.tsx` during Stage 2.

#### 10b — The Draft page's config and the lab's row number

The engine rack's row and the ⌘E picker card read two files:

1. **`frontend/src/draft/<engine>.ts`** (new), a `DraftGame` (the type in `frontend/src/draft/index.ts`), modeled on `frontend/src/draft/cats.ts`, and registered in `DRAFT_GAMES` in `frontend/src/draft/index.ts`. Its `rack` is a `RackCopy`:

   ```ts
   rack: {
     subtitle: '<4-7-word descriptor>',        // engine-flavor one-liner, e.g. 'trick-taking · pile-building · 9 rounds'
     stat: '<short top-stat>',                 // right-aligned single stat for the rack row, e.g. '6 decks'
     pickerStats: [                            // short {k, v} pairs shown on the picker card
       { k: '<short>', v: '<short>' },
       { k: '<short>', v: '<short>' },
       { k: '<short>', v: '<short>' },
     ],
   },
   ```

   The rest of the `DraftGame` (`blurb`, `rulesSheet`, `difficulties`, `watchBot`, `decks`) follows `cats.ts`.

2. **`frontend/src/components/lab/engineMeta.ts`**: one entry in `META`, keyed by the new `GameModeId`, with only `ix`, `completeness` and `leadEngine` (its type is `Pick<LabEngineMeta, 'ix' | 'completeness' | 'leadEngine'>`; the rack fields come from the Draft config):

   ```ts
   <engine>: { ix: 'E<N>', completeness: 50, leadEngine: false },
   ```

**Default values to use unless the engine clearly warrants a deviation:**

| Field | File | Default | When to deviate |
|---|---|---|---|
| `ix` | `engineMeta.ts` | `E<N>`, one past the highest existing index. Read the file first. | Never — always auto-increment. |
| `completeness` | `engineMeta.ts` | `50`. | Raise to 60–70 if Stage 7.5 verified ≥80% of cards emit **text-matching** events under strict `/test-interceptors` (NOT merely "some event fired" — a set inflated with info-pulse stubs does not qualify) AND the bot has a Regular and a Hard rung on the ladder. Never raise above 75 on a fresh build — even working engines need wet-test miles before they earn the higher tier. |
| `leadEngine` | `engineMeta.ts` | `false`. | Never set to `true`. Only MTG is the lead engine today; the lab is built around a single sodium-accented lead. |
| `rack.subtitle` | `draft/<engine>.ts` | A 4-7-word descriptor that captures the engine's flavor. E.g. `"biomes · mines · raid the End"` for Minecraft, `"chain · spell / trap / flip"` for YGO. | Always custom per engine — there is no generic default. |
| `rack.stat` | `draft/<engine>.ts` | A short engine-flavor top-stat, e.g. `"lethal AI"`, `"12 decks"`, `"silent threat"`. | Always custom. Pick the single most evocative number or phrase that distinguishes this engine. |
| `rack.pickerStats` | `draft/<engine>.ts` | `{k, v}` pairs derived from the engine's identity. Look at the sibling configs in `frontend/src/draft/`. | Always custom — no generic default. |

#### 10c — Verify the registration

After these edits land, run `cd frontend && npm run build` again. If the build passes, the engine will appear in the rack and picker on the next page load. If TypeScript complains about an unhandled `GameModeId` branch in a switch / record literal elsewhere in the frontend, fix those root causes — the union has expanded and any total record over `GameModeId` keys must include the new entry. (`engineMeta.ts`'s `META` and `DRAFT_GAMES` in `frontend/src/draft/index.ts`, both `Record<GameModeId, ...>`, are the usual offenders, but ad-hoc switch statements in other components may also need updates.)

**Why this stage exists:** the brand registry and lab metadata are intentionally hand-curated — they read as a designer's spec sheet, not live telemetry. The `/new-game` pipeline produces all the data needed to populate them (engine name, set code, card count, AI tier count, mechanical highlights from the design doc) but the writes themselves are not auto-derived. This stage is the bridge: the orchestrator has every value at hand by the time stages 0–9 finish; the only missing step is committing them to these two files.

## Final report

After /new-set's stage 9 and stage 10 (lab registration) complete, append a "Pipeline summary" section to `docs/games/<engine>.md` with:

- Engine module paths
- The bot's location (`src/ai/<engine>/`) and its rungs on the ladder
- Frontend frame location
- First-set artifacts (delegated to /new-set's report — link to `docs/sets/<set>.md`)
- Lab registration: the new entries in `frontend/src/components/brand/modes.ts`, `frontend/src/draft/<engine>.ts` and `frontend/src/components/lab/engineMeta.ts` (just the `id` + `ix` is enough — the rest is in the diff).
- One-line "how to play": the user-facing command/route to actually run a game
- Outstanding TODOs in the engine (any `# TODO:` comments left by Agent 4, etc.)

### CI pre-flight

Before the status message, run `scripts/ci_quick.sh` with no domain: a brand-new engine touches shared code, so it runs the whole suite (`pytest -q`). Report `ci_quick: full passed` in the status message, or surface failures and signal `ci_quick: blocked` instead of `ready to commit`. To scope future `/ng-plus` runs, add the game to `GAMES` and its line to `RULES` in `tests/conftest.py` (a rule for each of its test files not named `test_<game>*`). `scripts/ci_quick.sh <game>` then runs exactly those files, escalates to the whole suite when shared code changed since the merge base with `origin/main` (`--base <ref>` sets another ref, for a branch far from it), and runs vitest and the build when `frontend/` changed.

Then a short status message to the user.

## Notes for the orchestrator

- **Engine ↔ set boundary**: keep stage 1 strictly engine-shape and stage 4 strictly card-shape. If a card needs a hook the engine doesn't expose, the right move is to ADD the hook to the engine (a small targeted edit) rather than weaken the card. But don't speculate — only add hooks driven by concrete card needs.
- **Stage-2 wet test**: skipped per project convention. The user will wet-test the frontend after the pipeline. Do NOT prompt them to do so — the final report mentions it once and moves on.
- **No mid-pipeline commits.** Stages produce on-disk artifacts only. The orchestrator does not call `git commit` or prompt the user to commit anywhere in stages 0–10. The final report lists everything that changed (including the lab registration edits from stage 10) and a single "ready to commit" line; the user types `commit` themselves when they're back at the keyboard.
- **No mid-pipeline AskUserQuestion.** If a stage-internal decision arises (planner produces something edge-case, smoke test reveals a bug), the orchestrator picks the documented default and logs the decision in the design doc / stage report. Do not block.
