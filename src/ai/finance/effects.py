"""What playing each served Finance card does, measured on probe boards (PLAN §1.8; ``finance.md`` §7 unit 13).

``python3 -m src.ai.finance.effects --write`` plays every card of the 11 served decks on two fixed probe boards
and writes ``effects.json``; ``tests/ai/finance/test_hints.py`` runs it again and fails when the committed file
differs, or when a card's text or stats changed since it was measured (each entry carries ``card_key``).

The probe boards are one dealt High Frequency game against Quant at the first seat's first main step, with
Liquidity 10 of 10 and Capital 20 a side:

- ``lead``: the seat with three Traders (2/1, 2/2, 3/3) against two small ones (1/2, 1/4), so a condition on
  leading on Traders holds and every opposing Trader has Defence 4 or less;
- ``trail``: the seat with one 2/2 against three walls (2/5, 3/6, 3/5), so it trails and no opposing Trader has
  Defence 3 or less.

A card is measured as a difference of two forks of the board with the card in the seat's hand: one plays it,
answers the seat's own choices with the first option offered (the engine's pick), and plays on to the seat's
next main decision; the other does not play it. A counter is held by the other seat instead, which answers
the Buyback Closing Dinner (Gain 3 Capital) the first seat casts in both forks, and is measured for that seat. A
Dark Pool Order is staged from an empty slot (a consumer's slot holds the other seat's Crossed Market) and both
forks play the turn out with no attack to the other seat's first main decision, so its firing is in the
difference; ``staged`` 1 there means it staged itself again (Payment for Order Flow and Crossed Market fire at
their owner's own session). Fields, each the played fork's less the other's:

    capital, capital_opp       each seat's Capital
    liquidity                  the seat's available Liquidity, its cost added back
    cards                      the seat's hand size, the played card added back (so a draw is +1)
    traders, traders_opp       Traders on the board
    power, power_opp           the sum of the Traders' power
    toughness, toughness_opp   the sum of the Traders' toughness left (toughness less damage)
    leverage, leverage_opp     Leverage counters on the board
    portfolio                  Portfolio Value counters the seat has
    structures, derivatives    the seat's Structures in play and Derivatives (attached or on its Desk)
    staged                     1 when the play left an Order of the seat in the Dark Pool
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
from typing import Any, Optional

from src.ai.core.fork import fork
from src.engine import finance
from src.engine import finance_actions as A
from src.engine.queries import get_power, get_toughness
from src.engine.types import CardType, ZoneType

PATH = Path(__file__).with_name("effects.json")
BOARDS = {
    "lead": (("Spoofing Algo", "Market Maker", "Underlying Asset Runner"), ("Statistical Arb Clerk", "Risk Manager")),
    "trail": (("Market Maker",), ("Covenant Partner", "Hedge Architect", "Coupon Architect")),
}
FIELDS = ("capital", "capital_opp", "liquidity", "cards", "traders", "traders_opp", "power", "power_opp",
          "toughness", "toughness_opp", "leverage", "leverage_opp", "portfolio", "structures", "derivatives",
          "staged")
OPENER = "Buyback Closing Dinner"  # a Strategy that draws nothing: what a counter is measured against


def served_names() -> list[str]:
    from src.cards.finance import FINANCE_DECKS

    return sorted({cd.name for deck in FINANCE_DECKS.values() for cd in deck()})


def card_key(name: str) -> str:
    """sha256 of the card's rules text and stats: a changed card needs measuring again."""
    from src.cards.finance import FINANCE_CARDS

    cd = FINANCE_CARDS[name]
    c = cd.characteristics
    stats = [name, cd.text or "", c.mana_cost or "", sorted(t.name for t in c.types), c.power, c.toughness,
             bool(getattr(cd, "_dark_pool", False))]
    return hashlib.sha256(json.dumps(stats, sort_keys=True).encode()).hexdigest()


def _put(game: Any, seat: str, name: str, zone: ZoneType) -> str:
    from src.cards.finance import FINANCE_CARDS

    cd = FINANCE_CARDS[name]
    obj = game.create_object(name=name, owner_id=seat, zone=zone, characteristics=cd.characteristics, card_def=cd)
    obj.state.summoning_sickness = False
    return obj.id


def probe_board(kind: str, *, staged: bool = False) -> tuple[Any, str]:
    """Probe board ``kind`` at the first seat's main step. With ``staged``, the other seat's Crossed Market waits in
    the Dark Pool (so a Dark Pool consumer may be played; it locks one Trader and moves no number measured)."""
    from src.ai.finance import registry

    seat_bot = registry.BOTS["random"](0, "")
    game = registry.build_match(11, "FINA_high_frequency", "FINA_quant", seat_bot, seat_bot).game
    me, them = game.turn_manager.turn_order
    mine, theirs = BOARDS[kind]
    for seat, names in ((me, mine), (them, theirs)):
        for name in names:
            _put(game, seat, name, ZoneType.BATTLEFIELD)
    if staged:
        order = _put(game, them, "Crossed Market", ZoneType.HAND)
        game.state.zones[f"hand_{them}"].objects.remove(order)
        game.state.objects[order].zone = ZoneType.EXILE
        finance.set_dark_pool(game.state, order)
    for pid in game.state.players:
        player = game.state.players[pid]
        player.mana_crystals = player.mana_crystals_available = 10
        player.life = 20  # below the 30 maximum, so a gain of Capital shows
    return game, me


def _traders(state: Any, seat: str) -> list[Any]:
    zone = state.zones["battlefield"]
    return [state.objects[o] for o in zone.objects if state.objects[o].controller == seat
            and CardType.FIN_TRADER in state.objects[o].characteristics.types]


def _reading(game: Any, me: str) -> dict[str, float]:
    state = game.state
    them = next(pid for pid in state.players if pid != me)
    out: dict[str, float] = {}
    for suffix, seat in (("", me), ("_opp", them)):
        traders = _traders(state, seat)
        out["capital" + suffix] = state.players[seat].life
        out["traders" + suffix] = len(traders)
        out["power" + suffix] = sum(int(get_power(t, state) or 0) for t in traders)
        out["toughness" + suffix] = sum(max(0, int(get_toughness(t, state) or 0) - t.state.damage) for t in traders)
        out["leverage" + suffix] = sum(int(t.state.counters.get("leverage", 0) or 0) for t in traders)
    out["liquidity"] = state.players[me].mana_crystals_available
    out["cards"] = len(state.zones[f"hand_{me}"].objects)
    out["portfolio"] = sum(int(state.objects[o].state.counters.get("portfolio_value", 0) or 0)
                           for o in state.zones["battlefield"].objects if state.objects[o].controller == me)
    out["structures"] = finance.get_structure_count(state, me)
    out["derivatives"] = sum(1 for o in state.zones["battlefield"].objects if state.objects[o].controller == me
                             and CardType.FIN_DERIVATIVE in state.objects[o].characteristics.types)
    staged = finance.get_dark_pool(state)
    out["staged"] = 1 if staged is not None and state.objects[staged].controller == me else 0
    return out


def _answer(game: Any, d: Any) -> A.FinAction:
    legal = A.legal_actions(game, d.seat)
    if d.kind == "respond":
        return next(a for a in legal if a.kind == "pass")
    if d.kind in ("attack", "block"):
        return legal[0]  # no attack, no blocks
    return next(a for a in legal if a.disabled_reason is None)


def _play_on(game: Any, me: str, *, past_turn: bool) -> None:
    """Answer every decision to ``me``'s next main decision, or (``past_turn``) through ``me``'s turn's end to the
    other seat's first main decision, ending each main step with no play."""
    them = next(pid for pid in game.state.players if pid != me)
    for _ in range(60):
        d = A.decision(game)
        if d is None or (d.kind == "main" and d.seat == (them if past_turn else me)):
            return
        action = A.FinAction("end", d.seat) if d.kind == "main" else _answer(game, d)
        assert A.apply(game, action).ok


def _hand_to(game: Any, card: str, seat: str) -> None:
    obj = game.state.objects[card]
    game.state.zones[f"hand_{obj.owner}"].objects.remove(card)
    obj.owner = obj.controller = seat
    game.state.zones[f"hand_{seat}"].objects.append(card)


def measure(name: str, kind: str) -> Optional[dict[str, float]]:
    """``name``'s effect on probe board ``kind``, or None when it cannot be played there (module docstring)."""
    from src.cards.finance import FINANCE_CARDS

    cd = FINANCE_CARDS[name]
    dark_pool = bool(getattr(cd, "_dark_pool", False))
    board, me = probe_board(kind, staged=bool(getattr(cd, "_dark_pool_consumer", False)))
    them = next(pid for pid in board.state.players if pid != me)
    card = _put(board, me, name, ZoneType.HAND)
    play = next(a for a in A.legal_actions(board, me) if a.kind == "play" and a.card == card)
    seat, game, other = me, fork(board), fork(board)
    if play.disabled_reason is None:
        cost, _ = game.turn_manager._play_cost(me, card)
        assert A.apply(game, play).ok
    else:  # a counter: the other seat holds it and answers a Strategy the first seat casts
        seat = them
        for copy in (game, other):
            _hand_to(copy, card, them)
            opener = _put(copy, me, OPENER, ZoneType.HAND)
            assert A.apply(copy, A.FinAction("play", me, card=opener)).ok
        response = next((a for a in A.legal_actions(game, them) if a.kind == "respond" and a.card == card
                         and a.disabled_reason is None), None)
        if response is None:
            return None
        cost, _ = game.turn_manager._response_cost(them, card)
        assert A.apply(game, response).ok
    for copy in (game, other):
        _play_on(copy, me, past_turn=dark_pool)
    after, before = _reading(game, seat), _reading(other, seat)
    out = {f: after[f] - before[f] for f in FIELDS}
    out["liquidity"] += cost
    out["cards"] += 1
    return {f: round(v, 3) for f, v in out.items()}


def table() -> dict[str, Any]:
    return {name: {"card_key": card_key(name), "boards": {kind: measure(name, kind) for kind in BOARDS}}
            for name in served_names()}


def load() -> dict[str, Any]:
    return json.loads(PATH.read_text())


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--write", action="store_true", help=f"write {PATH.name}")
    args = parser.parse_args()
    text = json.dumps(table(), indent=1, sort_keys=True) + "\n"
    if args.write:
        PATH.write_text(text)
    else:
        print(text)


if __name__ == "__main__":
    main()
