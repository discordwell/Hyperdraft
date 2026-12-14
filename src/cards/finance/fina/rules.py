"""Two card questions every FINA card answers the same way.

- ``gain_liquidity_this_turn``: "gain N Liquidity this turn". The gain is not
  capped at the Liquidity maximum; the next Pre-Market refill sets the
  available Liquidity back to the maximum, which ends it.
- ``has_alpha_strike``: "a Trader with Alpha Strike". A Trader has it when its
  text prints it, a Derivative that grants it is attached to it, or a card
  granted it this turn.
"""

from __future__ import annotations

from src.engine.types import GameObject, GameState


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
