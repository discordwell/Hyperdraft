"""Each FINA Dark Pool Order stages face-down and fires through the real turn loop.

A Dark Pool Order is not cast onto the stack: its owner pays its cost and it
waits face-down in the one shared Dark Pool slot. At the start of the next
Trading Session the slot empties, FIN_MARKET_EVENT names the card, and the
card's trigger runs its effect.

Every game here is two bot seats on ``FinanceTurnManager.run_turn``. The Order
starts in its owner's library and is drawn at Research. The owner's seat
plays it from ``choose_play_action``; the opponent's next turn fires it. Each
seat records the board at its first ``choose_play_action`` of a turn, which is
inside the Trading Session, after the Dark Pool has fired and before Market
Close ends "until Market Close" effects.

Libraries hold only Traders with no static query interceptor (Tick Sniper),
so no card in a library changes a number on the board.
"""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from typing import Callable, Optional

import pytest

from src.cards.finance.fina import FINA_CARDS
from src.engine.finance import get_dark_pool, setup_finance_player
from src.engine.finance_combat import FinanceCombatManager
from src.engine.finance_turn import FinanceTurnManager
from src.engine.game import Game
from src.engine.queries import get_power
from src.engine.types import CardType, EventType, GameObject, ZoneType

FILLER = "Tick Sniper"  # "Alpha Strike." 2/1, no static query interceptor


# ---------------------------------------------------------------------------
# The game
# ---------------------------------------------------------------------------

class _Seat:
    """A bot seat: plays ``plays`` (card ids, in order), then ends the phase.

    Never attacks, blocks or responds. Choices fall back to each card's
    heuristic pick. At every ``choose_play_action`` it records the board.
    """

    def __init__(self, record: Callable[[], dict], plays=()):
        self.record = record
        self.plays = list(plays)
        self.seen: list[dict] = []

    def choose_play_action(self, state, player_id):
        self.seen.append(self.record())
        if self.plays:
            return {"type": "play_card", "card_id": self.plays.pop(0)}
        return {"type": "end_phase"}

    def choose_attackers(self, state, player_id):
        return []

    def choose_blockers(self, state, attackers, player_id):
        return {}

    def choose_discard(self, state, player_id, hand):
        return hand[-1]

    def choose_response_action(self, state, player_id, top):
        return None


@dataclass
class _Table:
    game: Game
    tm: FinanceTurnManager
    owner: object
    opp: object
    owner_seat: _Seat = None
    opp_seat: _Seat = None

    @property
    def state(self):
        return self.game.state

    def card(self, player, name: str, zone: ZoneType) -> GameObject:
        cd = FINA_CARDS[name]
        return self.game.create_object(
            name=cd.name, owner_id=player.id, zone=zone,
            characteristics=cd.characteristics, card_def=cd,
        )

    def zone_ids(self, kind: str, player) -> list[str]:
        return list(self.state.zones[f"{kind}_{player.id}"].objects)

    def board(self) -> dict:
        state = self.state
        traders = [
            o for oid in state.zones["battlefield"].objects
            if (o := state.objects.get(oid)) is not None
            and CardType.FIN_TRADER in o.characteristics.types
        ]
        cm = self.tm.finance_combat_manager
        return {
            "liquidity": {p.id: p.mana_crystals_available for p in (self.owner, self.opp)},
            "max_liquidity": {p.id: p.mana_crystals for p in (self.owner, self.opp)},
            "capital": {p.id: p.life for p in (self.owner, self.opp)},
            "hand": {p.id: self.zone_ids("hand", p) for p in (self.owner, self.opp)},
            "battlefield": list(state.zones["battlefield"].objects),
            "power": {o.id: get_power(o, state) for o in traders},
            "damage": {o.id: o.state.damage for o in traders},
            "tapped": {o.id: o.state.tapped for o in traders},
            "blockers": {p.id: cm.get_legal_blockers(p.id, []) for p in (self.owner, self.opp)},
        }

    def turn(self, player) -> list:
        """Run one whole turn; return the events it logged."""
        start = len(self.state.event_log)
        for seat in (self.owner_seat, self.opp_seat):
            seat.seen.clear()
        asyncio.run(self.tm.run_turn(player.id))
        return self.state.event_log[start:]


def _table(*, order: str, owner_plays_first: tuple[str, ...] = (),
           owner_hand: tuple[str, ...] = (), owner_floor: tuple[str, ...] = (),
           opp_floor: tuple[str, ...] = ()):
    """Two bot seats. The owner's library is the opening-hand cards, then
    ``order``, then fillers; the opening hand is drawn now and ``order`` at
    the owner's Research. The owner plays the opening hand, then ``order``."""
    game = Game(mode="finance")
    owner = game.add_player("Owner")
    opp = game.add_player("Opponent")
    for p in (owner, opp):
        setup_finance_player(game, p)
    game.mode_adapter.register_system_interceptors(game)
    tm = FinanceTurnManager(game.state)
    game.turn_manager = tm
    tm.pipeline = game.pipeline
    tm.set_turn_order([owner.id, opp.id])
    tm.finance_combat_manager = FinanceCombatManager(game.state, game.pipeline)
    t = _Table(game, tm, owner, opp)

    opening = [t.card(owner, n, ZoneType.LIBRARY) for n in owner_plays_first]
    drawn = t.card(owner, order, ZoneType.LIBRARY)
    for p in (owner, opp):
        for _ in range(5):
            t.card(p, FILLER, ZoneType.LIBRARY)
    if opening:
        game.draw_cards(owner.id, len(opening))
    in_hand = [t.card(owner, n, ZoneType.HAND) for n in owner_hand]
    floors = {}
    for player, names in ((owner, owner_floor), (opp, opp_floor)):
        floors[player.id] = []
        for n in names:
            o = t.card(player, n, ZoneType.BATTLEFIELD)
            o.state.summoning_sickness = False
            floors[player.id].append(o)

    plays = [o.id for o in opening + in_hand + [drawn]]
    t.owner_seat = _Seat(t.board, plays)
    t.opp_seat = _Seat(t.board)
    tm.set_ai_handler(owner.id, t.owner_seat)
    tm.set_ai_handler(opp.id, t.opp_seat)
    # Five Liquidity on the owner's turn: the refill adds 1 to the maximum.
    owner.mana_crystals = 4
    return t, drawn, floors


def _printed_cost(name: str) -> int:
    return int(FINA_CARDS[name].mana_cost.strip("{}"))


# ---------------------------------------------------------------------------
# The twelve Orders
# ---------------------------------------------------------------------------

@dataclass
class _Run:
    t: _Table
    order: GameObject
    owner_floor: list
    opp_floor: list
    spent: int                 # Liquidity the stage cost
    after_stage: dict          # the board when the owner's turn ended
    fires_at_opponent: int     # FIN_MARKET_EVENTs naming the Order in the opponent's turn
    landing: dict              # the board at the first play decision of the landing session
    staged_after_stage: Optional[str] = None


@dataclass(frozen=True)
class _Case:
    name: str
    effect: Callable[[_Run], None]
    owner_floor: tuple[str, ...] = ()
    opp_floor: tuple[str, ...] = ()
    owner_plays_first: tuple[str, ...] = ()
    # Payment for Order Flow and Crossed Market re-stage on the opponent's
    # session and fire on their controller's own (bug #29 in dark_arbitrage.py).
    lands_on_owners_next_turn: bool = False
    unapplied: Optional[str] = None  # the strict-xfail reason for the effect


def _play(case: _Case) -> _Run:
    t, order, floors = _table(order=case.name, owner_plays_first=case.owner_plays_first,
                              owner_floor=case.owner_floor, opp_floor=case.opp_floor)
    assert order.zone == ZoneType.LIBRARY

    t.turn(t.owner)
    k = len(case.owner_plays_first)  # the Order's play index
    seen = t.owner_seat.seen
    spent = seen[k]["liquidity"][t.owner.id] - seen[k + 1]["liquidity"][t.owner.id]
    after_stage = t.board()
    after_stage["graveyard"] = t.zone_ids("graveyard", t.owner)
    staged = get_dark_pool(t.state)

    events = t.turn(t.opp)
    fires = sum(1 for e in events
                if e.type == EventType.FIN_MARKET_EVENT and e.payload.get("obj_id") == order.id)
    landing = t.opp_seat.seen[0]
    if case.lands_on_owners_next_turn:
        t.turn(t.owner)
        landing = t.owner_seat.seen[0]
    return _Run(t, order, floors[t.owner.id], floors[t.opp.id], spent, after_stage,
                fires, landing, staged_after_stage=staged)


def _damage(n: int, *, each: bool = False):
    def check(r: _Run):
        targets = r.opp_floor if each else r.opp_floor[:1]
        assert [r.landing["damage"][o.id] for o in targets] == [n] * len(targets)
    return check


def _owner_drew(r: _Run):
    before = len(r.after_stage["hand"][r.t.owner.id])
    assert len(r.landing["hand"][r.t.owner.id]) == before + 1


def _both(*checks):
    def check(r: _Run):
        for c in checks:
            c(r)
    return check


def _opp_trader_power(n: int):
    def check(r: _Run):
        assert r.landing["power"][r.opp_floor[0].id] == n
    return check


def _opp_trader_tapped(r: _Run):
    assert r.landing["tapped"][r.opp_floor[0].id] is True


def _opp_trader_destroyed(r: _Run):
    trader = r.opp_floor[0]
    assert trader.id not in r.landing["battlefield"]
    assert trader.zone == ZoneType.GRAVEYARD


def _owner_trader_power(n: int):
    def check(r: _Run):
        assert r.landing["power"][r.owner_floor[0].id] == n
    return check


def _opp_capital_lost(n: int):
    def check(r: _Run):
        before = r.after_stage["capital"][r.t.opp.id]
        assert r.landing["capital"][r.t.opp.id] == before - n
    return check


def _owner_gained_liquidity(n: int):
    def check(r: _Run):
        owner = r.t.owner.id
        assert r.landing["liquidity"][owner] == r.landing["max_liquidity"][owner] + n
    return check


def _opp_trader_cannot_block(r: _Run):
    assert r.opp_floor[0].id not in r.landing["blockers"][r.t.opp.id]


WALL = "Order Router"           # 2/4: survives 3 damage
HITTER = "Speed Advantage Desk"  # 3/3 "Alpha Strike."
SMALL = "Tick Sniper"           # 2/1

CASES = [
    # High Frequency
    _Case("Dark Pool Flash Order", _damage(2), opp_floor=(WALL,)),
    _Case("Spoofed Bid", _opp_trader_power(0), opp_floor=(HITTER,)),
    _Case("Regulatory Halt", _opp_trader_tapped, opp_floor=(HITTER,)),
    # Dark Arbitrage
    _Case("Iceberg Order", _both(_damage(1), _owner_drew), opp_floor=(WALL,)),
    _Case("Off-Exchange Position", _opp_trader_power(0), opp_floor=(HITTER,),
          owner_plays_first=("Iceberg Order",)),
    _Case("Block Trade Sweep", _opp_trader_destroyed, opp_floor=(SMALL,)),
    _Case("Crossed Market", _opp_trader_cannot_block, opp_floor=(WALL,),
          lands_on_owners_next_turn=True,
          unapplied="FIN-6: Crossed Market writes fin_cant_block_<id> and "
                    "fin_cant_attack_<id>, and nothing reads them"),
    _Case("Hidden Aggression", _owner_trader_power(3 + 2), owner_floor=(HITTER,)),
    _Case("Internalization Order", _damage(3), opp_floor=(WALL,)),
    _Case("Payment for Order Flow", _owner_gained_liquidity(3),
          lands_on_owners_next_turn=True,
          unapplied="FIN-6: Payment for Order Flow adds 1 Liquidity capped at the "
                    "turn's maximum, which the refill already reached; its text "
                    "says gain 3"),
    _Case("Pre-Positioned Strike", _opp_capital_lost(2)),
    _Case("Coordinated Block Strategy", _both(_damage(1, each=True), _owner_drew),
          opp_floor=(WALL, WALL)),
]


def _ids(cases):
    return [c.name for c in cases]


def test_the_cases_are_every_dark_pool_order():
    staged = {name for name, cd in FINA_CARDS.items() if getattr(cd, "_dark_pool", False)}
    assert staged == {c.name for c in CASES}
    assert len(CASES) == 12


@pytest.mark.parametrize("case", CASES, ids=_ids(CASES))
def test_dark_pool_order_stages_then_fires_once(case: _Case):
    r = _play(case)

    # After the stage.
    assert r.spent == _printed_cost(case.name)
    assert r.order.id not in r.after_stage["hand"][r.t.owner.id]
    assert r.order.id not in r.after_stage["graveyard"]
    assert r.staged_after_stage == r.order.id

    # At the opponent's next Trading Session.
    assert r.fires_at_opponent == 1


@pytest.mark.parametrize("case", [
    pytest.param(c, marks=pytest.mark.xfail(strict=True, reason=c.unapplied))
    if c.unapplied else c
    for c in CASES
], ids=_ids(CASES))
def test_dark_pool_order_effect_as_printed(case: _Case):
    case.effect(_play(case))


@pytest.mark.xfail(strict=True, reason="FIN-6: a fired Dark Pool Order is in no zone")
def test_fired_dark_pool_order_goes_to_its_owners_graveyard():
    r = _play(CASES[0])
    assert r.fires_at_opponent == 1
    assert r.order.id in r.t.zone_ids("graveyard", r.t.owner)


# ---------------------------------------------------------------------------
# The two cost reducers
# ---------------------------------------------------------------------------

def _stage_cost(t: _Table, order: GameObject) -> int:
    t.turn(t.owner)
    seen = t.owner_seat.seen
    k = next(i for i, s in enumerate(seen[:-1])
             if order.id in s["hand"][t.owner.id]
             and order.id not in seen[i + 1]["hand"][t.owner.id])
    assert get_dark_pool(t.state) == order.id
    return seen[k]["liquidity"][t.owner.id] - seen[k + 1]["liquidity"][t.owner.id]


def test_dark_flow_engine_makes_a_dark_pool_order_cost_one_less():
    """Dark Flow Engine: "Dark Pool Orders you control cost {1} less to stage." """
    t, order, _ = _table(order="Internalization Order")
    t.card(t.owner, "Dark Flow Engine", ZoneType.BATTLEFIELD)
    assert _stage_cost(t, order) == _printed_cost("Internalization Order") - 1 == 2


def test_shadow_protocol_module_makes_a_dark_pool_order_cost_one_less():
    """Shadow Protocol Module: "Attach to a Trader: Dark Pool Orders you stage
    while this Trader is on the field cost {1} less." It is played, and the
    engine attaches it to the Trader on its controller's floor."""
    t, order, floors = _table(order="Internalization Order",
                              owner_hand=("Shadow Protocol Module",),
                              owner_floor=("Market Maker",))
    module = next(t.state.objects[oid] for oid in t.zone_ids("hand", t.owner)
                  if t.state.objects[oid].name == "Shadow Protocol Module")
    cost = _stage_cost(t, order)
    assert module.zone == ZoneType.BATTLEFIELD
    assert module.state.attached_to == floors[t.owner.id][0].id
    assert cost == _printed_cost("Internalization Order") - 1 == 2
