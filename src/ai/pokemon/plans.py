"""Scripted lines the search cannot see (PLAN §1.7): Pokémon's opening Active and Bench.

The opening is placed in ``setup_game`` before any turn, so no plan reaches it. ``opening`` picks the Active that
survives longest against the other deck's opening attackers and can attack soonest, and benches the rest of the
Basics while the Bench has room. The other deck is public (both decklists are: the door deals Fire and Water).
"""
from __future__ import annotations

from typing import Any

from src.ai.pokemon.features import usable_attacks
from src.engine.types import CardType

BENCH = 5
EARLY_ENERGY = 2  # the Energy an opening attacker holds by the other seat's second turn
NEVER = 9  # turns, or Energy, for a Pokémon that cannot do it


def _damage(attack: dict, attacker: Any, defender: Any) -> int:
    """An attack's printed damage against ``defender``'s card, with Weakness (x2) and Resistance."""
    damage = attack.get("damage", 0)
    if damage <= 0:
        return 0
    kind = attacker.pokemon_type
    if kind and defender.weakness_type == kind and defender.weakness_modifier == "x2":
        damage *= 2
    if kind and defender.resistance_type == kind:
        damage += defender.resistance_modifier
    return max(0, damage)


def _deck(game: Any, seat: str) -> tuple[list[Any], set[str]]:
    """The seat's Basic Pokémon definitions, once per name, and its Energy types."""
    basics, types = {}, set()
    for obj in game.state.objects.values():
        if obj.owner != seat or not obj.card_def:
            continue
        if CardType.ENERGY in obj.characteristics.types and obj.card_def.pokemon_type:
            types.add(obj.card_def.pokemon_type)
        elif CardType.POKEMON in obj.characteristics.types and obj.card_def.evolution_stage == "Basic":
            basics.setdefault(obj.name, obj.card_def)
    return list(basics.values()), types


class _Shape:
    """A card definition read as a Pokémon in play for ``usable_attacks``."""

    def __init__(self, card_def: Any):
        self.card_def = card_def


def opening(game: Any, seat: str, basics: list[str]) -> tuple[str, list[str]]:
    """``(Active, Bench)`` among the object ids ``basics``, the seat's Basics in hand, in hand order.

    The Active survives the most turns against the other deck's Basics, each attacking with what
    ``EARLY_ENERGY`` of its own Energy pays, then needs the fewest Energy to attack with its own deck's Energy,
    then has the most HP; on a full tie, the first in hand order. The Bench is the rest, in hand order, up to five.
    """
    other = next(pid for pid in game.state.players if pid != seat)
    their_basics, their_types = _deck(game, other)
    _mine, my_types = _deck(game, seat)
    attackers = [(card, a) for card in their_basics for a in usable_attacks(_Shape(card), their_types)
                 if sum(r.get("count", 0) for r in a.get("cost", [])) <= EARLY_ENERGY]

    def key(oid: str) -> tuple:
        card = game.state.objects[oid].card_def
        hit = max((_damage(a, attacker, card) for attacker, a in attackers), default=0)
        survives = -(-(card.hp or 0) // hit) if hit else NEVER
        costs = [sum(r.get("count", 0) for r in a.get("cost", [])) for a in usable_attacks(_Shape(card), my_types)]
        return survives, -min(costs, default=NEVER), card.hp or 0

    active = max(basics, key=key)  # max keeps the first of equal keys
    return active, [oid for oid in basics if oid != active][:BENCH]
