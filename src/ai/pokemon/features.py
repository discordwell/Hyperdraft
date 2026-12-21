"""Pokémon's evaluation (PLAN §1.5): a position's features for one seat, weighted by ``weights.json``.

The features are ``pokemon.md`` §4's, each read from the seat's side and the other's (the seat's minus the
other's where both sides have it). A world deals the other seat's hand, so a feature reads only counts of it.

- ``prizes``: Prizes the seat has taken less those the other has taken.
- ``race``: how soon each Active knocks out the other with the Energy attached now, Weakness and Resistance
  counted (``calculate_damage``): 1 / turns for the seat's less 1 / turns for the other's, 0 for one that cannot.
- ``ready``: each Pokémon in play that can attack now (1 for the Active, 0.4 benched) or with one more Energy of a
  type its deck holds (0.5, 0.2).
- ``energy``: Energy attached that an attack of its holder can use: per Pokémon up to the most an attack it can
  pay with its deck's Energy costs (Riolu in a deck with no Fighting Energy uses none).
- ``waste``: Energy attached beyond that.
- ``evolution``: Stage 1 (0.5) and Stage 2 (1) Pokémon in play, ex or not; and, for the seat, a Rare Candy with
  a Stage 2 in hand that evolves from a Basic it has had in play a turn (0.5).
- ``bench``: Benched Pokémon up to two: with none, the next knockout of the Active ends the game.
- ``supporters``: Supporters in the seat's hand, up to two.
- ``gust``: a card in the seat's hand that brings the other seat's Benched Pokémon up (Boss's Orders), up to one:
  its worth is the knockout it sets up on a Benched Pokémon, which spending it to stall throws away.
- ``hand``: cards in hand, up to ten each (a count both seats see).
- ``deck``: how near each seat is to drawing from an empty deck (10 cards or fewer left).
- ``damage``: damage on each Pokémon in play as a share of its HP, times the Prizes it gives (an ex gives 2).

A Pokémon the other Active knocks out with an attack its Energy pays now counts no ``ready`` and no ``energy``:
the Energy on a Pokémon about to be knocked out goes with it (``pokemon.md`` §2: "Put it on the Pokémon that
attacks next turn, not on the one about to be knocked out").
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Optional

from src.engine.pokemon_combat import PokemonCombatManager
from src.engine.pokemon_energy import PokemonEnergySystem
from src.engine.types import CardType

WEIGHTS = Path(__file__).with_name("weights.json")
FEATURES = ("prizes", "race", "ready", "energy", "waste", "evolution", "bench", "supporters", "gust", "hand",
            "deck", "damage")
GUST_TEXT = "opponent's benched"  # Boss's Orders: "Switch in 1 of your opponent's Benched Pokemon to the Active Spot."
SLOW_CLOCK = 0.0  # 1 / turns for an Active that cannot attack


@dataclass
class Side:
    """One seat's part of the position, read once per evaluation."""

    seat: str
    active: Optional[Any]
    bench: list[Any]
    hand: list[Any]
    library: int
    prizes_left: int
    energy_types: set[str] = field(default_factory=set)

    @property
    def in_play(self) -> list[Any]:
        return ([self.active] if self.active is not None else []) + self.bench


def _objects(state: Any, key: str) -> list[Any]:
    zone = state.zones.get(key)
    return [state.objects[oid] for oid in (zone.objects if zone else []) if oid in state.objects]


def _energy_type(obj: Any) -> Optional[str]:
    return getattr(obj.card_def, "pokemon_type", None) if obj.card_def else None


def side(game: Any, seat: str) -> Side:
    state = game.state
    active = _objects(state, f"active_spot_{seat}")
    types = {t for obj in state.objects.values()
             if obj.owner == seat and CardType.ENERGY in obj.characteristics.types and (t := _energy_type(obj))}
    return Side(seat, active[0] if active else None, _objects(state, f"bench_{seat}"), _objects(state, f"hand_{seat}"),
                len(state.zones[f"library_{seat}"].objects), state.players[seat].prizes_remaining, types)


def usable_attacks(pokemon: Any, energy_types: set[str]) -> list[dict]:
    """The attacks whose typed costs the deck's Energy can pay."""
    return [a for a in (pokemon.card_def.attacks or []) if pokemon.card_def
            and all(req.get("type", "C") == "C" or req["type"] in energy_types for req in a.get("cost", []))]


def _cost(attack: dict) -> int:
    return sum(req.get("count", 0) for req in attack.get("cost", []))


def hp_left(pokemon: Any) -> int:
    return max(0, (pokemon.card_def.hp or 0) - pokemon.state.damage_counters * 10)


def best_damage(state: Any, attacker: Any, defender: Any, energy: PokemonEnergySystem,
                combat: PokemonCombatManager) -> int:
    """The most damage an attack ``attacker``'s Energy pays now does to ``defender``."""
    best = 0
    for attack in attacker.card_def.attacks or []:
        if energy.can_pay_cost(attacker.id, attack.get("cost", [])):
            best = max(best, combat.calculate_damage(attacker.id, defender.id, attack.get("damage", 0), attack=attack))
    return best


def _clock(damage: int, defender: Any) -> float:
    if damage <= 0:
        return SLOW_CLOCK
    return 1.0 / max(1, -(-hp_left(defender) // damage))


def _ready(pokemon: Any, energy: PokemonEnergySystem, types: set[str]) -> tuple[bool, bool]:
    """Whether it can attack now, and whether it can with one more Energy of its deck's main type."""
    attacks = usable_attacks(pokemon, types)
    if any(energy.can_pay_cost(pokemon.id, a.get("cost", [])) for a in attacks):
        return True, True
    attached = energy.get_attached_energy(pokemon.id)
    for extra in types:
        counts = dict(attached)
        counts[extra] = counts.get(extra, 0) + 1
        for a in attacks:
            if _pays(counts, a.get("cost", [])):
                return False, True
    return False, False


def _pays(counts: dict[str, int], cost: list[dict]) -> bool:
    left = dict(counts)
    for req in cost:
        kind = req.get("type", "C")
        if kind != "C":
            if left.get(kind, 0) < req.get("count", 0):
                return False
            left[kind] -= req.get("count", 0)
    return sum(left.values()) >= sum(req.get("count", 0) for req in cost if req.get("type", "C") == "C")


def _stage(pokemon: Any) -> float:
    return {"Stage 1": 0.5, "Stage 2": 1.0}.get(pokemon.card_def.evolution_stage if pokemon.card_def else None, 0.0)


def _candy_ready(game: Any, s: Side) -> float:
    if not any(card.name == "Rare Candy" for card in s.hand):
        return 0.0
    from src.cards.pokemon.sv_starter import rare_candy_pairs  # the card's own pairing rule
    return 0.5 if rare_candy_pairs(game.state, s.seat) else 0.0


def vector(game: Any, seat: str) -> dict[str, float]:
    """Every feature's value for ``seat``."""
    state = game.state
    other = next(pid for pid in state.players if pid != seat)
    me, them = side(game, seat), side(game, other)
    energy, combat = PokemonEnergySystem(state), PokemonCombatManager(state)
    mine = best_damage(state, me.active, them.active, energy, combat) if me.active and them.active else 0
    theirs = best_damage(state, them.active, me.active, energy, combat) if me.active and them.active else 0
    doomed = {them.active.id if them.active and mine >= hp_left(them.active) > 0 else None,
              me.active.id if me.active and theirs >= hp_left(me.active) > 0 else None}

    def per_side(s: Side) -> dict[str, float]:
        ready = useful = waste = damage = 0.0
        for pokemon in s.in_play:
            if not pokemon.card_def:
                continue
            attached = len(pokemon.state.attached_energy)
            uses = max((_cost(a) for a in usable_attacks(pokemon, s.energy_types)), default=0)
            waste += max(0, attached - uses)
            damage += pokemon.state.damage_counters * 10 / max(1, pokemon.card_def.hp or 1) * \
                (pokemon.card_def.prize_count or 1)
            if pokemon.id in doomed:
                continue
            now, next_turn = _ready(pokemon, energy, s.energy_types)
            front = pokemon is s.active
            ready += (1.0 if front else 0.4) if now else (0.5 if front else 0.2) if next_turn else 0.0
            useful += min(attached, uses)
        return {
            "ready": ready, "energy": useful, "waste": waste, "damage": damage,
            "evolution": sum(_stage(p) for p in s.in_play),
            "bench": float(min(len(s.bench), 2)),
            "hand": float(min(len(s.hand), 10)),
            "deck": max(0, 10 - s.library) / 10.0,
        }

    a, b = per_side(me), per_side(them)
    supporters = sum(1 for card in me.hand if CardType.SUPPORTER in card.characteristics.types)
    gusts = sum(1 for card in me.hand if card.card_def and GUST_TEXT in (card.card_def.text or "").lower())
    return {
        "prizes": float(them.prizes_left - me.prizes_left),
        "race": _clock(mine, them.active) - _clock(theirs, me.active) if me.active and them.active else 0.0,
        "ready": a["ready"] - b["ready"],
        "energy": a["energy"] - b["energy"],
        "waste": a["waste"] - b["waste"],
        "evolution": a["evolution"] - b["evolution"] + _candy_ready(game, me),
        "bench": a["bench"] - b["bench"],
        "supporters": float(min(supporters, 2)),
        "gust": float(min(gusts, 1)),
        "hand": a["hand"] - b["hand"],
        "deck": b["deck"] - a["deck"],
        "damage": b["damage"] - a["damage"],
    }


class Evaluation:
    """``LinearEval``'s sum over ``vector``, which reads the position once for all the features."""

    def __init__(self, weights: dict[str, float]):
        if set(weights) != set(FEATURES):
            raise ValueError(f"weights must name exactly {FEATURES}; got {sorted(weights)}")
        self.weights = {name: float(weights[name]) for name in FEATURES}

    @classmethod
    def load(cls, path: Path = WEIGHTS, plan: str = "default") -> Evaluation:
        data = json.loads(Path(path).read_text())
        return cls(data["weights"][plan])

    def vector(self, game: Any, seat: str) -> dict[str, float]:
        return vector(game, seat)

    def __call__(self, game: Any, seat: str) -> float:
        values = vector(game, seat)
        return sum(self.weights[name] * values[name] for name in FEATURES)
