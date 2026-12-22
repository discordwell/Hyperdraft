# Hyperdraft Architecture

This document orients a new contributor to the overall shape of Hyperdraft. It is intentionally high-level; for card-implementation mechanics see [`CLAUDE.md`](./CLAUDE.md) and the deeper design notes in [`docs/hyperdraft-architecture.md`](./docs/hyperdraft-architecture.md).

## A. System Overview

Hyperdraft is a digital TCG platform with ten games behind its Draft door: Magic: The Gathering, Hearthstone, Pokemon TCG, Yu-Gi-Oh!, Cats, Clankers, Depths, Finance, Minecraft and SCP. Each has a server mode in `src/server/modes/`. The backend is a Python rules engine paired with a FastAPI + Socket.IO server (`src/server/main.py`, port 8030). The frontend is a React + TypeScript + Vite client (`frontend/`). Nine of the games share one event-driven engine core and specialize it with their own turn managers, combat managers and resource systems; Cats plays on its own pure data core, `src/engine/cats_core.py`, with no events or interceptors.

## B. Core Philosophy

> "Everything is an Event. Everything else is an Interceptor on that event."

Every state change in the game — a creature dying, a card being drawn, a player gaining life — is emitted as an `Event` through the `EventPipeline` (`src/engine/pipeline/core.py`). Cards, keywords, replacement effects, static auras, and even state-based actions are expressed as `Interceptor`s that watch the stream and intervene.

### Pipeline phases

Each event flows through `EventPipeline._process_single` (`pipeline/core.py:52`) in this order:

1. **TRANSFORM** — interceptors can rewrite the event (e.g. "damage doubled," "if you would draw, draw two instead"). Runs in timestamp order.
2. **PREVENT** — interceptors can cancel the event (e.g. Divine Shield, "prevent all damage"). May emit side-effect events such as `DIVINE_SHIELD_BREAK`.
3. **RESOLVE** — the event actually mutates state (`_resolve_event`). Produces follow-on events (e.g. `ZONE_CHANGE` producing an `ETB` arrival).
4. **REACT** — triggered abilities fire here (ETBs, death triggers, "whenever you cast..."). These queue new events onto the same emit loop.
5. **CLEANUP** — `_cleanup_departed_interceptors` removes `while_on_battlefield` interceptors for objects that just left the battlefield.

**REACT runs before CLEANUP on purpose.** Death triggers need the dying object's interceptors to still be alive when they fire. Only the timestamp of an interceptor registration determines fire order — there is no layer system. The pipeline guards against runaway chains via `max_iterations` (default 1000).

## C. Directory Map

| Path | Purpose |
|---|---|
| `src/engine/` | The rules engine: events, interceptors, pipeline, turn managers, combat, mana/energy, stack, priority, targeting, queries. |
| `src/cards/` | Card catalog. Real MTG sets from Scryfall at top level; fan-made interceptor-bearing sets under `custom/`; mode-specific catalogs under `hearthstone/`, `pokemon/`, `yugioh/`. |
| `src/cards/interceptor_helpers.py` | The card-building DSL (`make_etb_trigger`, `make_static_pt_boost`, etc.). |
| `src/cards/ability_bundles.py` | Reusable trigger + effect bundles (e.g. ETB token, death deal-damage) composed from interceptor helpers. |
| `src/cards/text_render.py` | Rules-text rendering used alongside the bundle helpers. |
| `src/ai/` | AI decision-making. Shared `engine.py`/`evaluator.py`/`heuristics.py` plus MTG `strategies/` and per-mode adapters. |
| `src/server/` | FastAPI + Socket.IO server. `main.py` is the ASGI entry; `session.py` is the per-game orchestrator; `routes/` exposes REST endpoints; `services/` holds cross-cutting helpers. |
| `frontend/` | React + TypeScript + Vite + Tailwind client. `src/components/game/` holds per-mode boards; `src/stores/` holds Zustand stores; `src/hooks/` holds reusable game-state hooks. |
| `tests/` | Python test suites, run under pytest: `PYTHONPATH=. pytest -q`. A few files are still `__main__` scripts that pytest collects nothing from; `scripts/safety/direct_run_files.txt` lists them. |
| `scripts/` | Utility scripts — Scryfall importer, Pokemon TCG importer, YGOProDeck art fetcher, stress tests. |
| `data/` | Cached card data (Scryfall JSON, images, generated card registries). |
| `docs/` | Design notes — architecture drafts, per-feature plans. |

## D. The Event Pipeline in Practice

### Key event types

Defined in `src/engine/types.py:EventType`. The most common:

- `ZONE_CHANGE` — any movement between LIBRARY, HAND, BATTLEFIELD, GRAVEYARD, EXILE, STACK, COMMAND. Carries `object_id`, `from_zone`, `to_zone`.
- `DAMAGE` — `target` (object_id or player_id), `amount`, optional `source`, `is_combat`.
- `LIFE_CHANGE` — `player`, `amount` (negative = loss).
- `DRAW` — `player`, `amount` (preferred) or `count` (legacy).
- `PT_MODIFICATION` — `object_id`, `power_mod`, `toughness_mod`, `duration`.
- `OBJECT_DESTROYED` — `object_id`. Key for Hearthstone deathrattles.
- `CAST` / `SPELL_CAST` — spell-cast triggers.
- `ADD_TO_HAND` — Hearthstone-specific; payload expects `card_def`.
- Hearthstone extras: `WEAPON_EQUIP`, `DIVINE_SHIELD_BREAK`, `FREEZE_TARGET`, `SILENCE_TARGET`, `ARMOR_GAIN`, `FATIGUE_DAMAGE`.
- Query events: `QUERY_POWER`, `QUERY_TOUGHNESS`, `QUERY_TYPES`, `QUERY_COST` — interceptors on these modify *reads*, taking the place of MTG's layer system.

### Registering interceptors

Cards expose a `setup_interceptors(obj, state) -> list[Interceptor]` callback in their `CardDefinition`. The pipeline's `_handle_zone_change` runs this callback when an object enters BATTLEFIELD (or COMMAND). `create_object()` in `game.py` also runs it, but only for battlefield/command zones — a guard added to avoid registering interceptors for cards sitting in libraries.

Most interceptors use `duration='while_on_battlefield'`. These are auto-removed when their source leaves the battlefield (CLEANUP phase). Use `'until_leaves'` when the interceptor must survive one final event (to fire a death trigger) before removal. See `src/cards/interceptor_helpers.py` for the helper library and `CLAUDE.md` for the card-authoring quick reference.

## E. Per-Mode Architecture

### MTG (full engine)

MTG exercises every subsystem. `src/engine/turn.py:TurnManager` walks Beginning → Pre-combat Main → Combat → Post-combat Main → Ending with full MTG step granularity. `src/engine/stack.py` holds the spell/ability stack; `src/engine/priority.py` passes priority between players; `src/engine/combat.py` handles declarers/blockers/damage. State-based actions live in `game.py:_check_state_based_actions`. Power/toughness, types, and controller are all read through `QUERY_*` interceptors in `src/engine/queries.py`.

AI strategies: `src/ai/strategies/{aggro,control,midrange,ultra}.py`, dispatched via `src/ai/engine.py` and scored by `evaluator.py`.

### Hearthstone

`src/engine/hearthstone_turn.py:HearthstoneTurnManager` collapses MTG's structure to Draw → Main → End — no priority, no stack, no combat phase. `hearthstone_mana.py` tracks auto-refilling mana crystals and overload. `hearthstone_combat.py` handles minion-on-minion and hero attacks.

Hearthstone leans heavily on interceptors for buffs, auras, and keywords. Battlecries run immediately (invoked as the `battlecry=` callback on `make_minion`). Deathrattles register as REACT interceptors filtering on `OBJECT_DESTROYED`. Silence, transform, freeze, and divine shield are implemented as dedicated events (`SILENCE_TARGET`, `TRANSFORM`, `FREEZE_TARGET`, `DIVINE_SHIELD_BREAK`) with pipeline handlers. Dynamic costs (Sea Giant, Molten Giant) are computed by assigning `card_def.dynamic_cost` to a function; `effective_cost` in `src/engine/hearthstone_cost.py` uses it in place of the printed cost before the cost modifiers apply.

### Pokemon TCG

`src/engine/pokemon_turn.py:PokemonTurnManager` runs Draw → Main → Attack → Checkup. `PokemonEnergySystem` (`pokemon_energy.py`) validates attach costs; `PokemonCombatManager` (`pokemon_combat.py`) applies weakness/resistance and KO resolution; `PokemonStatusSystem` (`pokemon_status.py`) handles Poison, Burn, Sleep, Paralysis, Confusion with mutual exclusivity.

**Architectural note**: Pokemon's turn manager manipulates zones directly instead of emitting `ZONE_CHANGE` events through the pipeline. Zones store object IDs as strings (not `GameObject` references) and the session layer uses a `_resolve_obj` helper. `check_win_conditions` sets `has_lost=True` on the loser for compatibility with `game.is_game_over()`. This is known technical debt — see Section H.

AI: `src/ai/pokemon_adapter.py:PokemonAIAdapter(difficulty=str)` — planning-style AI with per-turn `TurnContext`, energy commitment plans, trainer scorer registry, and lethal detection.

### Yu-Gi-Oh!

`src/engine/yugioh_turn.py:YugiohTurnManager` runs Draw → Standby → Main 1 → Battle → Main 2 → End. First turn's Battle Phase is skipped. `yugioh_combat.py` does ATK/DEF calculation. The turn manager performs summons, sets and spell and trap activations itself, in `_do_normal_summon`, `_do_activate_spell` and the other `_do_*` methods.

Zone shapes differ by zone: **slotted** zones (`monster_zone`, `spell_trap_zone`) are fixed-size lists with `None` in empty slots; **list** zones (`hand`, `graveyard`, `banished`) hold no `None`s. Code that mutates zones must respect this distinction. Because `YugiohTurnManager` subclasses `TurnManager`, the active player ID must be synced to both `ygo_turn_state.active_player_id` and the base class `turn_state.active_player_id` — see Section H.

AI: `src/ai/yugioh_adapter.py:YugiohAIAdapter(difficulty=str)` — four tiers, per-deck `AI_STRATEGY` dicts (priorities, summon priority, set priority) for the optimized decks in `ygo_optimized.py`.

### SCP — Secure / Contain / Subvert (asymmetric)

`src/engine/scp.py` is the only **asymmetric** engine, modeled on Netrunner. One player is the **Foundation** (build & contain — owns the primary win/lose-con); the other is the **Chaos Insurgency** (infiltrate & subvert — wins through conflict). There is **no self-inflicted loss** — each faction's win is the other's loss, arbitrated by the single `check_scp_win`. The Foundation installs anomalies **face-down** and advances them over turns (a telegraphed "heat" counter) to lock them for **Containment** points (win at 6), defended by face-down **layer** stacks on its cells + central servers (HQ/Research/Archives). The Insurgency builds a **rig** of breakers and runs those sites (rez → break subroutine → access) to **free** anomalies for **Liberation** points (win at 7) or push **Total Breach** to catastrophe (win at 24) — or win by **Foundation collapse** if it looses so many anomalies that the Foundation can no longer reach Containment 6 (a decisive resolution of the old mutual-exhaustion stall; guarded by an Insurgency-hand≥2 check so a live soft-kill window isn't preempted). `src/engine/scp_turn.py:SCPTurnManager` is strict alternation, both draw 1, **no breach tick** (the old engine's self-damage is gone).

Three pillars of the asymmetry that were dead/autopilot in the first cut are now live (each gated by a self-play *fire* test, not just an effect test): **central access** (HQ trashes a Foundation hand card · Research mills 2 · Archives draws 1; the InsurgencyAI grinds an undefended central only when genuinely *walled* — `SCP_SABOTAGE` event); the **rez/break mini-game** (the engine's `infiltrate` keeps greedy *defaults* and asks policies for each rez, break and sentry choice; served play answers each rez, break and sentry choice through `scp_actions`, a bot seat through its bot, a person's seat by request); and the **burnout** soft-kill (Foundation op *Enhanced Interrogation* deals damage = the Insurgency's `exposed` count, a live minority win). Each of the four decks now runs its own **archetype-aligned identity** (passive on the player record): Site-19 Command (max hand) / **Overseer Council** (`damage_bonus` +1 vs an exposed Insurgency) for Foundation; Black Queen Cell (steal) / **Sarkic Cult** (`breach_event_bonus` +1 — makes the breach axis a *real* primary win, not a borrowed liberation engine) / **Black Lodge Cell** (`mill_bonus` +1 — the *denial* archetype: mill the Foundation's deck + free anomalies until it can't reach Containment 6 and loses by **collapse**, the third Insurgency deck) for Insurgency. The Foundation answers the breach clock with **Containment Sweep** (−5 Total Breach; `reduce_breach`), and answers *denial* with **Containment Recovery** (`recover_anomaly` — re-secure a milled/freed anomaly from the discard onto a cell **1 advance from locking**, so it locks ahead of the re-free; re-securing part-way just donates a re-free — measured 22% vs 49% near-locked; **cost 3** so the premium effect is a *choice* not a +5pt auto-include staple — it taxes a lean splash but not the funded build-around). That card is the engine of the **third Foundation archetype "Reliquary Recontainment"** (grind/control; hard-counters Black Lodge denial ~57-62%, loses to pure steal-tempo — a clean RPS; reuses Site-19). It's also a **freely splashable** answer (+~3pt situational tech in any Foundation deck vs mill/steal). Total Breach catastrophe is **24** (10→14→16→24 — raised once the Sarkic engine made breach genuinely explosive). The **burnout** axis later got a dedicated deck — **"Black-Site Interrogation"** (Overseer Council): it ignores the containment race and wins by flatlining the Insurgency's hand (Mobile Task Force *proactive* expose + sensors stacking non-resetting exposure + damage-traps → *Enhanced Interrogation* deals damage = total exposure). Because hand-starvation also trips below the **hand≥2 gate** that the `foundation_collapse` win requires, it is near-immune to collapse — and is the only Foundation build to beat the **Discordwell's Gambit** boss in fog-honest LLM-pilot play (every *containment* Foundation, incl. the Dr. Light boss, loses to the Gambit's hand-lock+mill collapse under skilled play). **Six** Foundation × four Insurgency archetypes balance to **~50% Foundation** (within the 35-65% guard), all five win axes live (containment / liberation / collapse / burnout / breach), 0 stalls. AI difficulty is a real ladder on the Insurgency seat (easy only takes undefended anomalies; hard strikes earlier + pushes breach proactively); medium is the tuned-balanced bot.

Fog of war lives with the engine: `scp.public_board(state, viewer_id)` redacts face-down anomaly/layer identities to `[FACE-DOWN]` for the non-owner while keeping advancement heat public; the SCP server mode's `client_fields` (`src/server/modes/scp.py`) reuses it, and a spectator or a replay frame gets the public view (no hand, every face-down card `[FACE-DOWN]`). A person plays either faction, the faction of the deck they pick. AI: the server seats `src/ai/scp_adapter.py:SCPAIAdapter`, which branches by faction (FoundationAI build/advance/defend/bluff; InsurgencyAI rig-build/target-under-fog/infiltrate/bank); the new bot (`src/ai/scp/bot.py`: the planner, the deck belief, both factions) plays on the ladder and replaces it once it passes PLAN §1.10's bar. The server mode (`src/server/modes/scp.py`) is **transactional** like cats/clankers. Full ruleset: `docs/design/scp_rules.md`. (This replaced the retired symmetric "SCP Containment TCG" on 2026-05-31; the old engine + its FBN/MNR/SZB card sets were removed wholesale.)

## F. AI Layer

- **MTG**: shared `src/ai/engine.py` dispatches to `strategies/`. `evaluator.py` scores board states; `heuristics.py` supplies cheap game-state proxies. Strategies: Aggro, Control, Midrange, Ultra.
- **Hearthstone / Pokemon / Yu-Gi-Oh**: per-mode adapters (`hearthstone_adapter.py`, `pokemon_adapter.py`, `yugioh_adapter.py`), each accepting a `difficulty` string.
- Four difficulty tiers are shared vocabulary across modes: `easy`, `medium`, `hard`, `ultra`.
- Experimental LLM-backed decision-making lives under `src/ai/llm/`; reactive/layered helpers are in `src/ai/reactive.py` and `src/ai/layers/`.

## G. Frontend

- **Stack**: React 18 + TypeScript + Vite, Tailwind CSS for styling, Zustand for state stores, framer-motion for animations.
- **Mode dispatch**: `GameView.tsx` switches on game mode and renders the matching board: `MTGGameBoard`, `HSGameBoard`, `PKMGameBoard`, `YGOGameBoard`. Mode-specific hooks (`usePokemonGame`, etc.) wrap REST + socket transport.
- **Drag-and-drop**: unified across all four modes via `hooks/useDraggable.ts` (source) and `hooks/useDropTarget.ts` (target), backed by the `useDragDrop.ts` Zustand store. `DragHintOverlay.tsx` and per-mode choice popups handle intent disambiguation (e.g. YGO summon vs set). Click-based interactions are preserved everywhere — drag is additive. Safety: a global `dragend`/`blur` listener clears stuck drag state.
- **Transport**: Socket.IO preferred; REST fallback is always available. The Socket connection occasionally reports "Disconnected" behind some proxy configurations; REST keeps games playable through that.

## H. Known Architectural Debt

These are documented here so contributors know what *not* to reach for as a clean example. None are broken — they are all load-bearing — but they bound how far the current design scales.

1. ~~**`game_mode == "..."` string branching**~~ **Partially resolved.** The majority of scattered mode checks in the engine and server layers now route through `src/engine/mode_adapter.py:GameModeAdapter` and its concrete subclasses (`MTGModeAdapter`, `HearthstoneModeAdapter`, `PokemonModeAdapter`, `YugiohModeAdapter`), dispatched via `get_mode_adapter(game_mode)`. Every behavioral hook (hand-size cap, board cap, armor/hero damage routing, fatigue/mill, weapon cleanup, zone-leave reset, Divine Shield/Immune registration, subsystem factories, zone creation, starting-hand setup, AI-player registration, battlefield-serialization filtering, game-log surfacing) maps to an explicit adapter method. Remaining checks are: mode-dispatched match-setup paths in `src/server/routes/match.py` (deck selection wizards), per-mode main loops in `src/server/session.py` (`_run_{hs,pkm,ygo,mtg}_game_loop`), per-mode zone-serialization blocks in `session.py.get_client_state` (PKM active/bench/stadium, YGO monster/spell-trap/field zones — each is a distinct code path, not a condition on otherwise-generic logic), a turn-limit literal in `src/server/routes/bot_game.py`, and defensive HS-only `game_mode == "hearthstone"` guards in `src/cards/hearthstone/*` card scripts that only ever load in HS mode. These are all cases where the branch corresponds to an entire subpath, not a pluggable behavior.
2. **Pokemon and Yu-Gi-Oh bypass the event pipeline for zone movement.** Their turn managers mutate zone lists directly. This means interceptors on `ZONE_CHANGE` cannot observe, transform, or react to most zone transitions in those modes.
3. ~~**Two parallel effect DSLs.**~~ **Resolved.** The declarative `src/engine/abilities/` package has been retired. All card code now goes through the single path: `src/cards/interceptor_helpers.py` + `src/cards/ability_bundles.py` + `src/cards/text_render.py`. `CardDefinition.abilities` remains as a list of keyword-ability dicts (e.g. `[{'keyword': 'taunt'}]`) used by the Hearthstone catalog and legacy keyword-substring assertions; it no longer triggers any auto-generated interceptor logic.
4. **`TurnManager` inheritance forces dual-state syncing.** `PokemonTurnManager` and `YugiohTurnManager` maintain their own `*_turn_state` dataclasses but must also keep the base class's `turn_state.active_player_id` and `turn_state.turn_number` in lockstep, or frontend checks like `isMyTurn` silently break.
5. **One pipeline dispatches for every game.** The pipeline is the package `src/engine/pipeline/` (17 files, 4,320 lines). `core.py` runs the phases, and `handlers/` holds one module per family of event types, registered in the single `EVENT_HANDLERS` dict (`handlers/__init__.py`). Game-specific handlers, such as `handlers/yugioh_zone.py`, sit beside the shared ones.
6. **`session.py` is a 2,700+ line god-object.** Per-mode branches for action handling, logging, serialization, and AI orchestration all live side-by-side.

Addressing any of these is out of scope for this document — flagging only.

## I. Asset Storage (Git LFS on R2)

Hyperdraft tracks ~2.7 GB of card-art PNGs (`assets/card_art/**`, `frontend/public/scp-art/**`). To keep the GitHub repo cloneable for new contributors and avoid GitHub LFS pricing, these files live in a self-hosted Git LFS stack:

- **Client**: stock `git-lfs`. `.lfsconfig` points at the LFS endpoint; `.gitattributes` declares the tracked paths so smudge/clean filters trigger automatically.
- **Server**: `giftless` (Python/Flask), deployed to a single Fly.io `shared-cpu-1x` machine that auto-stops when idle (`infra/giftless/`). It only signs URLs — never sees the binary bytes.
- **Storage**: a Cloudflare R2 bucket. Free egress; giftless exchanges client `batch` requests for S3-signed download/upload URLs that the client uses against R2 directly.
- **Auth**: HS256 JWTs (2 h lifetime) gate writes; reads are anonymous so a fresh `git clone` of the public repo Just Works. The token issuer is `infra/giftless/scripts/issue-token.sh`.

The one-time history rewrite that moved historical commits' art blobs into LFS is recorded in `docs/safety/lfs_migration_runbook.md`. Full ops, costs, and failure modes are in `infra/giftless/README.md`.

Cost (as of 2026-05): $0 — well inside R2 (10 GB storage / 10 M Class B ops / 0¢ egress) and Fly (3 small machines) free tiers. Headroom for ~2,000 fresh clones per month before any tier limit binds.
