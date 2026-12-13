"""A two-card game on the shared engine, for the wiki shell's own tests.

It has what a game's `src/wiki/<game>.py` has: a card registry, a served deck,
a rules-constants namespace and `build()`. It also has `SHORT_JAB`, the planted
fault: Ember Jab's printed text with an effect that deals 2, not 3.

Import it as `tests.wiki.wiki_shell_fixture`: card keys name that module.
"""

from __future__ import annotations

from src.engine import (
    ActionType,
    Color,
    Event,
    EventType,
    Game,
    GameState,
    ManaType,
    PlayerAction,
    ZoneType,
    make_instant,
)
from src.engine.turn import Phase
from src.wiki import schema

MODULE = "tests.wiki.wiki_shell_fixture"


class RULES:
    """The fixture's rules constants: the engine's own defaults."""

    STARTING_LIFE = GameState().starting_life


def _deal(amount: int):
    def resolve(targets, state):
        return [Event(type=EventType.DAMAGE, payload={"target": targets[0][0], "amount": amount})]

    return resolve


def _quick_study(event, state):
    me = event.controller
    them = next(pid for pid in state.players if pid != me)
    return [
        Event(type=EventType.DRAW, payload={"player": me, "count": 2}),
        Event(type=EventType.LIFE_CHANGE, payload={"player": them, "amount": -1}),
    ]


JAB_TEXT = "Deal 3 damage to target player."
STUDY_TEXT = "Draw two cards. Each opponent loses 1 life."

EMBER_JAB = make_instant(name="Ember Jab", mana_cost="{R}", colors={Color.RED}, text=JAB_TEXT, resolve=_deal(3))
SHORT_JAB = make_instant(name="Ember Jab", mana_cost="{R}", colors={Color.RED}, text=JAB_TEXT, resolve=_deal(2))
QUICK_STUDY = make_instant(name="Quick Study", mana_cost="{U}", colors={Color.BLUE}, text=STUDY_TEXT, resolve=_quick_study)

CARDS = {"Ember Jab": EMBER_JAB, "Quick Study": QUICK_STUDY}
DECK = ("Fixture Deck", {"Ember Jab": 4, "Quick Study": 2})
FLAVOR = {"Ember Jab": "Small, quick and rude."}


def _card(card_def) -> schema.WikiCard:
    return schema.WikiCard(
        key=schema.CardKey(module=MODULE, name=card_def.name),
        face=schema.CardFace(name=card_def.name, cost=card_def.mana_cost, type_line="Instant", stats=[], icons=[]),
        rules_text=card_def.text,
        flavor=FLAVOR.get(card_def.name, ""),
        stats=[schema.Stat(label="Mana value", value=1)],
        text_sha=schema.text_sha(card_def.text),
    )


def build() -> schema.WikiPayload:
    name, counts = DECK
    return schema.WikiPayload(
        game="fixture",
        title="Fixture",
        rules_version="fixture-1",
        manual=[
            schema.ManualSection(
                id="start",
                heading="Start",
                paragraphs=[f"Each player starts at {RULES.STARTING_LIFE} life."],
                proof="tests/wiki/test_wiki_checks.py::test_fixture_manual_holds",
            )
        ],
        glossary=[
            schema.GlossaryEntry(
                term="Damage",
                icon=None,
                sentence="Damage to a player lowers their life by that much.",
                proof="tests/wiki/test_wiki_checks.py::test_ember_jab_deals_its_damage",
            )
        ],
        cards=[_card(CARDS[n]) for n in counts],
        decks=[
            schema.WikiDeck(
                name=name,
                cards=[schema.DeckEntry(key=schema.CardKey(module=MODULE, name=n), count=c) for n, c in counts.items()],
            )
        ],
    )


# ── The play path: the real cast (cost paid, card to the stack), then resolution ──


def new_game():
    game = Game()
    p1 = game.add_player("P1")
    p2 = game.add_player("P2")
    game.turn_manager.turn_state.active_player_id = p1.id
    game.turn_manager.turn_state.phase = Phase.PRECOMBAT_MAIN
    game.priority_system.priority_player = p1.id
    for _ in range(5):
        for pid in (p1.id, p2.id):
            game.add_card_to_library(pid, QUICK_STUDY)
    return game, p1, p2


def cast(game, player, card_def, targets=()):
    """Put `card_def` in `player`'s hand, pay its cost and cast it. Returns the card."""
    card = game.create_object(
        name=card_def.name, owner_id=player.id, zone=ZoneType.HAND,
        characteristics=card_def.characteristics, card_def=card_def,
    )
    color = ManaType.RED if Color.RED in card_def.characteristics.colors else ManaType.BLUE
    game.add_mana(player.id, color, 1)
    game.priority_system._handle_cast_spell_sync(
        PlayerAction(type=ActionType.CAST_SPELL, player_id=player.id, card_id=card.id, targets=[list(targets)])
    )
    assert card.zone == ZoneType.STACK, f"{card_def.name} was not cast"
    return card


def resolve(game):
    """Resolve the top of the stack as the priority loop does, then check state-based actions."""
    for event in game.stack.resolve_top():
        game.priority_system._emit_event(event)
    game.check_state_based_actions()
