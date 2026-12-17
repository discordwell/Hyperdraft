"""Finance's card hints and effect table (PLAN §1.8; ``src/ai/finance/hints.json``, ``effects.json``).

- Every served card (each card of the 11 ``FINANCE_DECKS``) has an effect entry whose ``card_key`` is current,
  and a changed text or stat makes its entry stale until it is measured again.
- ``python3 -m src.ai.finance.effects`` run again gives the committed ``effects.json``.
- Every hint names a served card with a current key, and its ``role`` is what the card does on a probe board,
  read from the events it emits there.
- No served card has ``bot_can_play: false`` (a served deck may hold none).
"""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from src.ai.core.fork import fork
from src.ai.finance import effects as E
from src.cards.finance import FINANCE_CARDS
from src.engine import finance_actions as A
from src.engine.types import CardType, EventType, ZoneType

HINTS = json.loads(Path(E.__file__).with_name("hints.json").read_text())["hints"]


def stale(table: dict) -> list[str]:
    """The served cards with no entry, or one whose key is not the card's now."""
    return [name for name in E.served_names() if table.get(name, {}).get("card_key") != E.card_key(name)]


def test_every_served_card_has_a_current_entry():
    table = E.load()
    assert not stale(table)
    assert set(table) == set(E.served_names())


def test_a_changed_text_or_stat_makes_its_entry_stale(monkeypatch):
    table = E.load()
    card = FINANCE_CARDS["Risk Manager"]
    monkeypatch.setattr(card, "text", card.text + " Draw a card.")
    assert stale(table) == ["Risk Manager"]
    monkeypatch.undo()
    monkeypatch.setattr(card.characteristics, "toughness", card.characteristics.toughness + 1)
    assert stale(table) == ["Risk Manager"]


def test_the_generator_gives_the_committed_table():
    assert E.table() == E.load()


def test_every_hint_is_a_served_card_with_a_current_key_and_none_is_kept_from_bots():
    served = set(E.served_names())
    for name, hint in HINTS.items():
        assert name in served and hint["card_key"] == E.card_key(name), name
        assert hint["timing"] in ("hold", "main2", "opp_end") and hint["bot_can_play"] is True


def _events_of(name: str, *, kind: str = "lead") -> tuple[list, object, str]:
    """The events ``name`` emits on probe board ``kind``: a play, or a response (a counter, to the first seat's
    Buyback Closing Dinner, with that seat left 0 Liquidity so it cannot pay), played on through the next full
    round for a Dark Pool Order. Returns (events, the game, the seat)."""
    cd = FINANCE_CARDS[name]
    board, me = E.probe_board(kind, staged=bool(getattr(cd, "_dark_pool_consumer", False)))
    them = next(pid for pid in board.state.players if pid != me)
    game = fork(board)
    card = E._put(game, me, name, ZoneType.HAND)
    begin = len(game.state.event_log)
    play = next(a for a in A.legal_actions(game, me) if a.kind == "play" and a.card == card)
    if play.disabled_reason is None:
        if name == "Liquidity Provision":
            game.state.players[me].mana_crystals_available = 2  # 2 of 10: room to gain
        assert A.apply(game, play).ok
        seat = me
    else:
        E._hand_to(game, card, them)
        opener = E._put(game, me, E.OPENER, ZoneType.HAND)
        game.state.players[me].mana_crystals_available = 3
        assert A.apply(game, A.FinAction("play", me, card=opener)).ok
        response = next(a for a in A.legal_actions(game, them) if a.kind == "respond" and a.card == card)
        assert response.disabled_reason is None, response
        assert A.apply(game, response).ok
        seat = them
    if getattr(cd, "_dark_pool", False):
        E._play_on(game, me, past_turn=True)  # to the other seat's first main step
        E._play_on(game, them, past_turn=True)  # and back to the stager's
    else:
        E._play_on(game, me, past_turn=False)
    return game.state.event_log[begin:], game, seat


def _is_trader_of(game, oid, seat, *, mine: bool) -> bool:
    obj = game.state.objects.get(oid)
    return (obj is not None and CardType.FIN_TRADER in obj.characteristics.types
            and (obj.controller == seat) == mine)


ROLE_CHECKS = {
    "counter": lambda events, game, seat: any(e.type == EventType.FIN_CARD_COUNTERED for e in events),
    "removal": lambda events, game, seat: any(e.type == EventType.OBJECT_DESTROYED and _is_trader_of(
        game, e.payload.get("object_id"), seat, mine=False) for e in events),
    "damage": lambda events, game, seat: any(e.type == EventType.DAMAGE and _is_trader_of(
        game, e.payload.get("target"), seat, mine=False) for e in events),
    "pump": lambda events, game, seat: any(e.type == EventType.PT_MODIFICATION and e.payload.get("power_mod", 0) > 0
                                           and _is_trader_of(game, e.payload.get("object_id"), seat, mine=True)
                                           for e in events),
    "shrink": lambda events, game, seat: any(e.type == EventType.PT_MODIFICATION and e.payload.get("power_mod", 0) < 0
                                             and _is_trader_of(game, e.payload.get("object_id"), seat, mine=False)
                                             for e in events),
    "lock": lambda events, game, seat: any(
        key.startswith("fin_cant_block_") and _is_trader_of(game, key[len("fin_cant_block_"):], seat, mine=False)
        for key, value in game.state.turn_data.items() if value),
    # Liquidity Provision is played at 2 of 10, so it leaves 3 or 4 after its cost of 1; a Dark Pool Order's gain
    # lands at its owner's own Trading Session, above the refilled maximum.
    "liquidity": lambda events, game, seat: (
        game.state.players[seat].mana_crystals_available > game.state.players[seat].mana_crystals
        or 3 <= game.state.players[seat].mana_crystals_available <= 4),
}


@pytest.mark.parametrize("name", sorted(HINTS))
def test_a_hints_role_is_what_its_card_does_on_a_probe_board(name):
    events, game, seat = _events_of(name)
    assert ROLE_CHECKS[HINTS[name]["role"]](events, game, seat), [e.type.name for e in events]
