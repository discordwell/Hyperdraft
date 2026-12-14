"""The card rules every FINA card answers the same way.

- ``gain_liquidity_this_turn``: "gain N Liquidity this turn". The gain is not
  capped at the Liquidity maximum; the next Pre-Market refill sets the
  available Liquidity back to the maximum, which ends it.
- ``has_alpha_strike``: "a Trader with Alpha Strike". A Trader has it when its
  text prints it, a Derivative that grants it is attached to it, or a card
  granted it this turn.
- ``alpha_strike_bonus``: Alpha Strike itself, "+3/+0 when this is your only
  attacker", and Direct Market Access's "+4/+0 instead of +3/+0".
- ``arbitrage``: "Arbitrage N", gain N Liquidity as it enters if you control
  more Traders than your opponent; each payment counts for the game.
"""

from __future__ import annotations

from src.engine.types import CardType, Event, EventType, GameObject, GameState


def gain_liquidity_this_turn(state: GameState, player_id: str, n: int) -> None:
    """Add ``n`` to ``player_id``'s available Liquidity, above the maximum if need be."""
    player = state.players.get(player_id)
    if player is not None and n > 0:
        player.mana_crystals_available += n


def prints_alpha_strike(obj: GameObject) -> bool:
    """True when the card's own text gives it Alpha Strike (``make_trader`` reads it)."""
    return bool(getattr(obj.card_def, "_alpha_strike", False))


def alpha_strike_granted_key(object_id: str) -> str:
    """The turn flag a card sets to give ``object_id`` Alpha Strike until Market Close."""
    return f"fin_alpha_strike_granted_{object_id}"


def has_alpha_strike(obj: GameObject, state: GameState) -> bool:
    """True when ``obj`` has Alpha Strike now: printed, from an attached
    Derivative that grants it, or granted this turn."""
    if prints_alpha_strike(obj):
        return True
    if state.turn_data.get(alpha_strike_granted_key(obj.id)):
        return True
    battlefield = state.zones.get("battlefield")
    for oid in battlefield.objects if battlefield else ():
        other = state.objects.get(oid)
        if (other is not None
                and getattr(other.state, "attached_to", None) == obj.id
                and getattr(other.card_def, "_grants_alpha_strike", False)):
            return True
    return False


def count_attacking_traders(controller: str, state: GameState) -> int:
    """How many of ``controller``'s Traders are attacking now."""
    battlefield = state.zones.get("battlefield")
    return sum(
        1 for oid in (battlefield.objects if battlefield else ())
        if (o := state.objects.get(oid)) is not None
        and o.controller == controller
        and getattr(o.state, "attacking", False)
        and CardType.FIN_TRADER in o.characteristics.types
    )


def _direct_market_access_in_play(controller: str, state: GameState) -> bool:
    battlefield = state.zones.get("battlefield")
    return any(
        (o := state.objects.get(oid)) is not None
        and o.controller == controller
        and getattr(o.card_def, "_raises_alpha_strike_bonus", False)
        for oid in (battlefield.objects if battlefield else ())
    )


def alpha_strike_bonus(obj: GameObject, state: GameState, printed: int = 3) -> list[Event]:
    """The Alpha Strike bonus ``obj`` gets as it attacks: +``printed``/+0 when
    it is its controller's only attacker, else nothing.

    A +3 bonus is +4 while its controller has a Direct Market Access on the
    battlefield, at the time of the attack ("+4/+0 instead of +3/+0"; one or
    more, not +1 each). Attacking alone also marks
    ``fin_alpha_struck_alone_<controller>`` for Tick Data Archive. The
    PT_MODIFICATION is tagged ``alpha_strike`` so the combat manager revokes it
    if a later declaration makes the attacker no longer alone.
    """
    if count_attacking_traders(obj.controller, state) != 1:
        return []
    state.turn_data[f"fin_alpha_struck_alone_{obj.controller}"] = True
    bonus = printed
    if printed == 3 and _direct_market_access_in_play(obj.controller, state):
        bonus = 4
    return [Event(
        type=EventType.PT_MODIFICATION,
        payload={
            "object_id": obj.id,
            "power_mod": bonus,
            "toughness_mod": 0,
            "duration": "end_of_turn",
            "_tag": "alpha_strike",
        },
        source=obj.id,
    )]


def arbitrage(state: GameState, controller: str, n: int) -> bool:
    """Arbitrage N: when ``controller`` controls more Traders than each
    opponent, gain N Liquidity this turn and count the trigger in
    ``fin_arb_triggers_<controller>`` (a game count: Machine Learning
    Optimizer). Returns whether it paid."""
    battlefield = state.zones.get("battlefield")
    counts: dict[str, int] = {pid: 0 for pid in state.players}
    for oid in battlefield.objects if battlefield else ():
        o = state.objects.get(oid)
        if o is not None and CardType.FIN_TRADER in o.characteristics.types and o.controller in counts:
            counts[o.controller] += 1
    if any(c >= counts.get(controller, 0) for pid, c in counts.items() if pid != controller):
        return False
    gain_liquidity_this_turn(state, controller, n)
    key = f"fin_arb_triggers_{controller}"
    state.turn_data[key] = state.turn_data.get(key, 0) + 1
    return True
