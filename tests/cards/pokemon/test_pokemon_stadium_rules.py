"""A Stadium's rules are live while it is in play and gone once another Stadium replaces it.

No Scarlet & Violet or Beyond Ravnica Stadium registers interceptors today
(Beyond Ravnica's ten use ``resolve`` only), so the test makes its own.
"""

from __future__ import annotations

from pokemon_card_rig import Table
from src.engine.game import make_trainer_stadium
from src.engine.types import Event, EventType, Interceptor, InterceptorAction, InterceptorPriority, InterceptorResult, ZoneType

SEEN: list[str] = []


def _arena_rules(obj, state):
    def handler(event, _state):
        SEEN.append(obj.id)
        return InterceptorResult(action=InterceptorAction.PASS)

    return [Interceptor(id=f"arena-{obj.id}", source=obj.id, controller=obj.controller,
                        priority=InterceptorPriority.REACT, filter=lambda event, _state: event.type == EventType.DRAW,
                        handler=handler, duration="forever")]


TEST_ARENA = make_trainer_stadium(name="Test Arena", text="Whenever a player draws, this Stadium sees it.",
                                  setup_interceptors=_arena_rules)
OTHER_ARENA = make_trainer_stadium(name="Other Arena", text="")


def _draw(table: Table) -> None:
    table.game.emit(Event(type=EventType.DRAW, payload={"player": table.me, "count": 0}))


def test_a_stadiums_rules_are_live_in_play_and_gone_once_replaced():
    SEEN.clear()
    table = Table()
    table.card("Lapras", ZoneType.ACTIVE_SPOT)
    arena = table.card(TEST_ARENA, ZoneType.HAND)

    table.play(arena, "PKM_PLAY_STADIUM")

    assert table.state.zones["stadium_zone"].objects == [arena.id]
    assert arena.interceptor_ids and all(i in table.state.interceptors for i in arena.interceptor_ids)
    _draw(table)
    assert SEEN == [arena.id]

    table.state.players[table.me].stadium_played_this_turn = False  # a turn later
    other = table.card(OTHER_ARENA, ZoneType.HAND)
    table.play(other, "PKM_PLAY_STADIUM")

    assert table.state.zones["stadium_zone"].objects == [other.id]
    assert arena.zone == ZoneType.GRAVEYARD
    assert not any(i.source == arena.id for i in table.state.interceptors.values())
    _draw(table)
    assert SEEN == [arena.id]
