"""One price for a Hearthstone card, read the same way on every path.

The human path (``HearthstoneTurnManager._execute_human_card_play``), the
legal list and ``apply_hearthstone_action`` (``hearthstone_legal_actions``)
and the legacy bot (``HearthstoneAIAdapter``) price a card with
``effective_cost``. Each takes ``pricing_modifiers`` before the card resolves
and, once the card is paid for, spends them with ``spend_modifiers``, so a
modifier the card's own effect writes (Preparation's) is not spent by it.

The convention. A cost modifier is a dict on ``player.cost_modifiers``:

- ``card_type``: a ``CardType``. The modifier prices that player's cards of
  this type.
- ``amount``: an int. Positive lowers the cost, negative raises it.
- ``floor`` (optional, default 0): the discounts stop at this cost. A card
  whose own cost is below the floor keeps its own cost.
- ``uses_remaining`` (optional): how many more plays it prices. Each play it
  prices spends one, and at 0 it is removed. Without it, it prices every play.
- ``duration`` (optional): ``this_turn`` modifiers are dropped at the end of
  their player's turn (``HearthstoneTurnManager._run_end_phase``).
- ``id`` and ``source`` (optional): which card wrote it.

Hero powers are not priced here yet: every path reads their printed cost
until ``Game.use_hero_power`` pays through ``effective_cost`` (HS-6).
"""

from __future__ import annotations

import re
from typing import Literal

from src.engine.types import (
    CardType,
    Event,
    EventType,
    GameObject,
    GameState,
    Interceptor,
    InterceptorAction,
    InterceptorPriority,
    InterceptorResult,
    ZoneType,
    new_id,
)

_COST_NUMBER = re.compile(r"\{(\d+)\}")

Seats = Literal["you", "enemies", "all"]


def printed_cost(card: GameObject) -> int:
    """The sum of the ``{n}`` in the card's mana cost; 0 when it has none."""
    return sum(int(n) for n in _COST_NUMBER.findall(card.characteristics.mana_cost or ""))


def pricing_modifiers(card: GameObject, player_id: str, state: GameState) -> list[dict]:
    """The player's modifiers that price this card: each whose type is one of its types."""
    player = state.players.get(player_id)
    if player is None:
        return []
    types = card.characteristics.types
    return [m for m in player.cost_modifiers if m.get("card_type") in types]


def effective_cost(card: GameObject, player_id: str, state: GameState) -> int:
    """What ``player_id`` pays to play ``card`` now.

    The printed cost, or the card's ``dynamic_cost`` when it has one, less the
    ``amount`` of each modifier that prices it. Discounts stop at the highest
    such ``floor`` unless the cost was already below it, and never below 0.
    """
    dynamic_cost = getattr(card.card_def, "dynamic_cost", None)
    base = dynamic_cost(card, state) if dynamic_cost else printed_cost(card)
    modifiers = pricing_modifiers(card, player_id, state)
    cost = base - sum(m["amount"] for m in modifiers)
    floor = max((m.get("floor", 0) for m in modifiers), default=0)
    return max(cost, min(base, floor), 0)


def spend_modifiers(player, modifiers: list[dict]) -> None:
    """Spend one use of each of ``modifiers`` that counts uses; drop those at 0.

    ``modifiers`` is what ``pricing_modifiers`` returned for the card just
    paid for, taken before it resolved.
    """
    spent = [m for m in modifiers if m.get("uses_remaining") is not None]
    for modifier in spent:
        modifier["uses_remaining"] -= 1
    used_up = {id(m) for m in spent if m["uses_remaining"] <= 0}
    if used_up:
        player.cost_modifiers = [m for m in player.cost_modifiers if id(m) not in used_up]


def cost_aura(
    obj: GameObject,
    card_type: CardType,
    amount: int,
    *,
    seats: Seats,
    state: GameState,
    floor: int = 0,
    first_each_turn: bool = False,
) -> list[Interceptor]:
    """Keep a cost modifier on the named seats while ``obj`` is on the battlefield.

    ``seats`` is "you" (``obj``'s controller), "enemies" (every other player)
    or "all". Each seat's modifier has an id fixed by card, type and seat
    (``mana_wraith_<object id>_MINION_<seat>``), so it is never written twice.

    Without ``first_each_turn`` the modifier is written when ``obj`` is on the
    battlefield at setup and whenever it enters the battlefield. With it ("the
    first ... each turn"), it is written for a named seat at that seat's
    ``TURN_START``, with ``uses_remaining`` 1 and duration ``this_turn``.
    Either way it is removed when ``obj`` leaves the battlefield or is destroyed.

    The writers last while ``obj`` is on the battlefield and the remover until
    it leaves, so leaving drops all three. When the card enters again its setup
    runs anew (``pipeline/handlers/zone.py``), with the card's other
    interceptors, as long as the card registers no ``permanent`` one.
    """
    if seats not in ("you", "enemies", "all"):
        raise ValueError(f"seats must be 'you', 'enemies' or 'all', not {seats!r}")

    def seat_ids(s: GameState) -> list[str]:
        if seats == "you":
            return [obj.controller]
        if seats == "enemies":
            return [pid for pid in s.players if pid != obj.controller]
        return list(s.players)

    card_name = re.sub(r"[^a-z0-9]+", "_", obj.name.lower()).strip("_")

    def modifier_id(pid: str) -> str:
        return f"{card_name}_{obj.id}_{card_type.name}_{pid}"

    def write(s: GameState, pid: str) -> None:
        player = s.players.get(pid)
        if player is None:
            return
        mid = modifier_id(pid)
        if first_each_turn:
            player.cost_modifiers = [m for m in player.cost_modifiers if m.get("id") != mid]
        elif any(m.get("id") == mid for m in player.cost_modifiers):
            return
        modifier = {
            "id": mid,
            "card_type": card_type,
            "amount": amount,
            "floor": floor,
            "source": obj.id,
            "duration": "this_turn" if first_each_turn else "while_on_battlefield",
        }
        if first_each_turn:
            modifier["uses_remaining"] = 1
        player.cost_modifiers.append(modifier)

    def enter_filter(event: Event, s: GameState) -> bool:
        return (
            event.type == EventType.ZONE_CHANGE
            and event.payload.get("object_id") == obj.id
            and event.payload.get("to_zone_type") == ZoneType.BATTLEFIELD
        )

    def enter_handler(event: Event, s: GameState) -> InterceptorResult:
        for pid in seat_ids(s):
            write(s, pid)
        return InterceptorResult(action=InterceptorAction.PASS)

    def turn_start_filter(event: Event, s: GameState) -> bool:
        return event.type == EventType.TURN_START and event.payload.get("player") in seat_ids(s)

    def turn_start_handler(event: Event, s: GameState) -> InterceptorResult:
        write(s, event.payload["player"])
        return InterceptorResult(action=InterceptorAction.PASS)

    def leave_filter(event: Event, s: GameState) -> bool:
        if event.payload.get("object_id") != obj.id:
            return False
        if event.type == EventType.OBJECT_DESTROYED:
            return True
        return (
            event.type == EventType.ZONE_CHANGE
            and event.payload.get("from_zone_type") == ZoneType.BATTLEFIELD
            and event.payload.get("to_zone_type") != ZoneType.BATTLEFIELD
        )

    def leave_handler(event: Event, s: GameState) -> InterceptorResult:
        for pid, player in s.players.items():
            mid = modifier_id(pid)
            player.cost_modifiers = [m for m in player.cost_modifiers if m.get("id") != mid]
        return InterceptorResult(action=InterceptorAction.PASS)

    if not first_each_turn and obj.zone == ZoneType.BATTLEFIELD:
        for pid in seat_ids(state):
            write(state, pid)

    if first_each_turn:
        writer_filter, writer_handler = turn_start_filter, turn_start_handler
    else:
        writer_filter, writer_handler = enter_filter, enter_handler
    return [
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=writer_filter,
            handler=writer_handler,
            duration="while_on_battlefield",
        ),
        Interceptor(
            id=new_id(),
            source=obj.id,
            controller=obj.controller,
            priority=InterceptorPriority.REACT,
            filter=leave_filter,
            handler=leave_handler,
            duration="until_leaves",
        ),
    ]
