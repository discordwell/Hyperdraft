# HYPERDRAFT

The game-cabinet sleepover, on demand. Pull a TCG off the shelf — one nobody in the room has played — and figure it out as you go. HYPERDRAFT runs **Magic: The Gathering**, **Hearthstone**, **Pokemon TCG**, **Yu-Gi-Oh!**, and a growing shelf of custom engines on a single event-driven rules core, with AI opponents that are happy to play unfamiliar games against you.

## Overview

HYPERDRAFT started as an MTG rules engine and has since grown into a cross-format sandbox for first-time play, theorycrafting, AI playtesting, and novel mechanic exploration. Every game action — playing a card, attacking, activating an ability, resolving a trigger — flows through the same event pipeline, and each game mode layers its own rules and turn structure on top.

## Quick Start

### Backend (Python)

```bash
pip install -r requirements-server.txt
uvicorn src.server.main:socket_app --host 0.0.0.0 --port 8030
```

The server runs on port **8030** (see `~/Projects/PORTS.md`). Note the ASGI app is `socket_app` (Socket.IO wrapped), not `app`.

### Frontend (React + TypeScript)

```bash
cd frontend
npm install
npm run dev
```

### Running Tests

The main test suite runs under pytest:

```bash
pytest tests/
```

Every test runs under pytest. `scripts/ci_quick.sh <game>` runs one game's tests, the files the table in `tests/conftest.py` gives that game, or the whole suite when shared code changed since `origin/main`. `pytest -m <game>` selects the same tests:

```bash
scripts/ci_quick.sh pokemon
pytest -m yugioh
pytest tests/test_layer_nightmares.py
```

There is also a wet-test harness that exercises all four game modes through the live API:

```bash
python scripts/wet/wet_test.py
```

Random matches between Magic's eight decks run with `scripts/stress/stress_netdecks_random.py`.

## Architecture

**Core Philosophy**: Everything is an Event, everything else is an Interceptor.

```
Event -> TRANSFORM -> PREVENT -> RESOLVE -> REACT
```

Events travel through a four-stage pipeline. Interceptors can rewrite an event (TRANSFORM), cancel it (PREVENT), produce its effects (RESOLVE), or spawn follow-up events in reaction (REACT). Triggered abilities, replacement effects, static modifiers, and state-based actions are all expressed as interceptors — there is no special case.

The same pipeline backs every game mode; mode-specific turn managers (`PokemonTurnManager`, `YugiohTurnManager`, etc.) sit on top and orchestrate phase flow.

For deeper design docs see `docs/hyperdraft-architecture.md`, `docs/mtg-rules-engine-spec.md`, and the arena planning notes under `docs/`.

### Key Directories

| Directory | Purpose |
|-----------|---------|
| `src/engine/` | Core rules engine (events, interceptors, combat, mana, stack, mode turn managers) |
| `src/cards/` | Card definitions per game/set (`mtg/`, `hearthstone/`, `pokemon/`, `yugioh/`) |
| `src/ai/` | AI strategies and per-mode adapters (aggro, control, midrange, Ultra LLM, Pokemon/Yu-Gi-Oh! adapters) |
| `src/server/` | FastAPI + Socket.IO game server |
| `src/decks/` | Pre-built decks, including tournament netdecks |
| `frontend/` | React + TypeScript client with unified drag-and-drop across modes |
| `tests/` | Test suites (pytest + direct-run scripts) |
| `docs/` | Architecture and spec documents |

## Game Modes

### Magic: The Gathering

The oldest and most complete mode. Full priority + stack, combat (first strike, trample, blockers), mana with color requirements, targeting with legality checks, modal spells, scry/surveil, and replacement effects. Four AI difficulties (easy / medium / hard / ultra), with Ultra optionally driven by a local LLM.

### Hearthstone

Board-based combat with mana crystals, battlecries, deathrattles, taunt, and dynamic-cost cards. Uses the same interceptor model (battlecries as setup functions returning events, auras as interceptors). AI has lethal awareness and an Ultra tier.

### Pokemon TCG

Bench + active zones, energy attachment, weakness/resistance, status conditions (5 conditions with mutual exclusivity and checkup resolution), prize cards, and evolution. AI is a planning opponent with multi-turn energy commitment, trainer-specific scoring for 12 named trainers, lethal detection, and prize-aware strategy.

### Yu-Gi-Oh!

Monster / spell / trap zones, normal and tribute summons, flip summons, position changes, and chain resolution. ~51 unique cards with working spell/trap/flip effects implemented (Pot of Greed, Raigeki, Heavy Storm, Torrential Tribute, Bottomless Trap Hole, etc.), 4 competitive decks (Goat Control, Monarch Control, Chain Burn, Dragon Beatdown), and an AI with per-deck strategy tables.

All four modes share a unified drag-and-drop UX in the frontend (hand -> play, attackers, energy attachment, zone placement) with click-based interactions preserved as a fallback.

## Card Sets

### Magic

The eight decks of `src/decks/served.py` and the 110 cards they play, in `src/cards/mtg/`: one file a colour, with `lands.py`, `gold.py` for cards of several colours and `shared.py` for what they have in common. A new card is a definition in its colour's file; `src.cards.ALL_CARDS` finds it by its name.

Until 2026-12-22 this folder also held the printed sets (Wilds of Eldraine to Final Fantasy) and the fan-made ones (`src/cards/custom/`), some 8,000 cards nobody could play. They are kept whole, with their tests and tools, under the tag `card-library-2026-12-22`:

```bash
git show card-library-2026-12-22:src/cards/bloomburrow.py
```

### Other game modes

Hearthstone, Pokemon TCG, and Yu-Gi-Oh! card definitions live under `src/cards/hearthstone/`, `src/cards/pokemon/`, and `src/cards/yugioh/` respectively, each with working interceptors / battlecries / effects for the implemented cards.

## Implementing Cards

The setup-function + interceptor pattern:

```python
def card_name_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.LIFE_CHANGE,
                      payload={'player': obj.controller, 'amount': 3},
                      source=obj.id)]
    return [make_etb_trigger(obj, effect_fn)]

CARD_NAME = make_creature(
    name="Card Name",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human"},
    text="When Card Name enters, you gain 3 life.",
    setup_interceptors=card_name_setup,
)
```

Common helpers in `src/cards/interceptor_helpers.py`:

| Helper | Purpose |
|--------|---------|
| `make_etb_trigger` | Enter-the-battlefield triggers |
| `make_death_trigger` | Dies triggers |
| `make_attack_trigger` | When attacks |
| `make_damage_trigger` | When deals damage |
| `make_static_pt_boost` | Lord effects (+X/+Y) |
| `make_keyword_grant` | Grant keywords |
| `make_upkeep_trigger` | Upkeep triggers |
| `make_spell_cast_trigger` | Spell cast triggers |

See `.claude/skills/implement-mtg-cards.md` for the full MTG card guide. HS / PKM / YGO card patterns are captured in `CLAUDE.md`.

## API Endpoints

Selected REST + Socket.IO endpoints (see `src/server/` for the full surface):

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Liveness check |
| `/match/create` | POST | Create a new game (all modes) |
| `/match/{id}/start` | POST | Start the game |
| `/match/{id}/state` | GET | Get current game state |
| `/match/{id}/action` | POST | Submit a player action |
| `/match/{id}/choice` | POST | Submit a pending choice |
| `/match/decks` | GET | List MTG decks |
| `/match/ygo-decks` | GET | List Yu-Gi-Oh! decks (starter + optimized) |

## Ultra AI (optional)

For LLM-guided MTG / HS decisions, install Ollama and pull a small model:

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama pull qwen2.5:3b
```

## Development

Contributor and agent-specific guidance — coding style, card-implementation patterns, testing conventions, and the session-memory convention (`claudepad.md`) — lives in `CLAUDE.md` at the repo root.

`deploy.sh` deploys the server and the card games (rsync and docker compose, behind Caddy). `scripts/roguelike/publish.sh <id>` publishes a roguelike in seconds, with no deploy and no restart. The production service is `hyperdraft.discordwell.com`.

## License

MIT
