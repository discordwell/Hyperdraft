# Hyperdraft

AI-powered deckbuilder with an event-driven MTG rules engine.

## Codex Preferences

- When spawning >5 agents in a single command, ask user if they want to use `model: "sonnet"` instead of opus to reduce cost/latency.
- When following a skill and a turn uncovers bugs, gaps, or errors, instead of moving on to the next step first fix those bugs then move on.

## Architecture

**Core Philosophy**: Everything is an Event, everything else is an Interceptor.

### Event Pipeline
```
Event → TRANSFORM → PREVENT → RESOLVE → REACT
```

### Key Directories
- `src/engine/` - Core rules engine (events, interceptors, combat, mana, stack)
- `src/cards/` - Card definitions and interceptor implementations
- `src/ai/` - AI strategies (aggro, control, midrange)
- `src/server/` - FastAPI game server
- `frontend/` - React + TypeScript game client
- `tests/` - Test suites

## Implementing Cards

See `.codex/skills/implement-mtg-cards/SKILL.md` for the complete guide.
For power/design passes over a set, use `.codex/skills/spice-pass/SKILL.md`.

### Quick Reference

```python
# Setup function pattern
def card_name_setup(obj: GameObject, state: GameState) -> list[Interceptor]:
    def effect_fn(event: Event, state: GameState) -> list[Event]:
        return [Event(type=EventType.LIFE_CHANGE,
                      payload={'player': obj.controller, 'amount': 3},
                      source=obj.id)]
    return [make_etb_trigger(obj, effect_fn)]

# Card definition
CARD_NAME = make_creature(
    name="Card Name",
    power=3, toughness=3,
    mana_cost="{2}{W}",
    colors={Color.WHITE},
    subtypes={"Human"},
    text="When Card Name enters, you gain 3 life.",
    setup_interceptors=card_name_setup
)
```

### Available Helpers (interceptor_helpers.py)
- `make_etb_trigger` - Enter the battlefield
- `make_death_trigger` - When dies
- `make_attack_trigger` - When attacks
- `make_damage_trigger` - When deals damage
- `make_static_pt_boost` - Lord effects (+X/+Y)
- `make_keyword_grant` - Grant keywords
- `make_upkeep_trigger` - Upkeep triggers
- `make_spell_cast_trigger` - Spell cast triggers

### Filter Factories
- `other_creatures_you_control(obj)`
- `other_creatures_with_subtype(obj, "Elf")`
- `creatures_you_control(obj)`

## Card Sets

### Magic
Located in `src/cards/mtg/`: the 110 cards the eight served decks (`src/decks/served.py`) play, one file a colour
(`white.py` ... `green.py`, `gold.py`, `colorless.py`, `lands.py`), with `shared.py` for what several use. A new card is a
definition in its colour's file; `src.cards.ALL_CARDS` has it by name. Small cards that only tests use are in
`tests/mtg_small_cards.py`.

The printed sets (WOE to FIN) and the fan-made ones (`src/cards/custom/`), about 8,000 cards nobody could play, were taken
out on 2026-12-22 with their tests and tools. They are kept whole under the tag `card-library-2026-12-22`:
`git show card-library-2026-12-22:src/cards/bloomburrow.py`.

## Running Tests
```bash
pytest -q tests/cards/mtg tests/table -k mtg
pytest -q tests/test_layer_nightmares.py tests/test_degenerate.py
```

## Running the Server

Port **8030** (see `~/Projects/PORTS.md` for registry).

```bash
pip install -r requirements-server.txt
uvicorn src.server.main:socket_app --host 0.0.0.0 --port 8030
```

## Running the Frontend
```bash
cd frontend
npm install
npm run dev
```
