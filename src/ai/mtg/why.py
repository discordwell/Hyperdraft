"""Why a card in a person's hand cannot be played now: one move for each such card, refused (``Action.disabled_reason``),
so that the table shows the reason at the card and a visiting AI reads the same when it tries it (``src/ai/core/needs.py``
has the words).

A card is asked for all the ways it can be cast. Of several the one that the least stands in the way of is told, the card
as printed before any other; of what stands in its way, the first that a person would name: when, then the mana, then what
else it costs, then what it would be aimed at. What the engine offers is never looked at here, and a test holds the two
against each other (``tests/table/test_why_not.py``)."""
from __future__ import annotations

import re
from typing import Any, Iterable, Iterator, Optional

from src.ai.core import needs as N
from src.ai.core.port import Action
from src.engine.casting_costs import CastCostContext
from src.engine.cost_query import get_effective_activation_cost, get_effective_mana_cost
from src.engine.mana import ManaCost, ManaType, summoning_sick
from src.engine.priority import _ability_identity
from src.engine.queries import has_ability, is_creature
from src.engine.rooms import second_door
from src.engine.spree import get_spree_minmax, get_spree_modes, is_spree_card, spree_mode_targets, total_with_modes
from src.engine.turn import Phase
from src.engine.types import CardType, ZoneType
from src.engine.warp import get_warp_cost, is_warp_castable_from_hand

_MAIN = (Phase.PRECOMBAT_MAIN, Phase.POSTCOMBAT_MAIN)
_PER_LAND = re.compile(r"costs \{1\} less to cast for each (Plains|Island|Swamp|Mountain|Forest) you control")
_MAKES = {"Plains": "W", "Island": "U", "Swamp": "B", "Mountain": "R", "Forest": "G"}


def refused(game: Any, seat: str, kind: str, made: Iterable[Action]) -> list[Action]:
    """The cards in ``seat``'s hand that none of the moves ``made`` starts from, at a decision of this ``kind``."""
    usable, out = {a.source for a in made}, []
    sight = _Sight(game, seat)
    for oid in game.state.zones[f"hand_{seat}"].objects:
        card = game.state.objects[oid]
        if oid in usable:
            continue
        land = CardType.LAND in card.characteristics.types
        why = _no_land(game, seat) if land else _no_cast(game, seat, kind, card, sight)
        out.append(Action(f"{'land' if land else 'cast'}:{oid}", f"{'Play' if land else 'Cast'} {card.name}", "land" if land else "cast",
                          source=oid, disabled_reason=why or "Not now"))
    return out


def kept_home(game: Any, seat: str) -> list[Action]:
    """The creatures of ``seat`` that cannot attack now, where it could be said who does: each with the reason that stays the longest. One that
    is kept from it by a card is not listed: its reason is not known here."""
    state, able, out = game.state, set(game.combat_manager._get_legal_attackers(seat)), []
    for oid in state.zones["battlefield"].objects:
        o = state.objects[oid]
        if o.controller != seat or oid in able or not is_creature(o, state):
            continue
        stays = has_ability(o, "defender", state) and not getattr(o.state, "can_attack_despite_defender", False)
        why = N.DEFENDS if stays else N.TAPPED if o.state.tapped else N.CAME if summoning_sick(o, state) else None
        if why is not None:
            out.append(Action(f"send:{oid}", f"Attack with {o.name}", "send", source=oid, placement="front", disabled_reason=why))
    return out


class _Sight:
    """The mana ``seat`` has: how much at the most, whether some of it is spent, and what each land it sees makes."""

    def __init__(self, game: Any, seat: str):
        ms, state = game.mana_system, game.state
        own = [o for i in state.zones["battlefield"].objects if (o := state.objects[i]).controller == seat]
        held = [o for i in state.zones[f"hand_{seat}"].objects if CardType.LAND in (o := state.objects[i]).characteristics.types]
        self.most = sum(s.most for s in ms.get_untapped_mana_sources(seat)) + ms.get_pool(seat).total()
        self.fresh = not any(o.state.tapped and ms._auto_pay_abilities(o, seat) for o in own)
        lands = [o for o in own if CardType.LAND in o.characteristics.types] + held
        self.lands = [{m.value for m in ms._get_land_mana_production(o)} for o in lands]


def _when(game: Any, seat: str, kind: str, slow: bool) -> Optional[str]:
    """Why nothing of this speed can be played at this moment."""
    tm = game.turn_manager
    if slow and tm.active_player != seat:
        return N.THEIR_TURN
    if slow and tm.phase not in _MAIN:
        return N.FIGHT if tm.phase == Phase.COMBAT else N.MAIN
    if slow and not game.stack.is_empty():
        return N.WAITS
    return {"attack": N.ATTACK_FIRST, "block": N.BLOCK_FIRST}.get(kind)


def _no_land(game: Any, seat: str) -> Optional[str]:
    state = game.state
    return _when(game, seat, "main", True) or (
        N.lands_a_turn(state.lands_allowed_this_turn) if state.lands_played_this_turn >= state.lands_allowed_this_turn else None)


def _no_cast(game: Any, seat: str, kind: str, card: Any, sight: _Sight) -> Optional[str]:
    ways = []
    for when, short, dear, aim in _ways(game, seat, kind, card, sight):
        n, mana = short or (0, None)
        there = [why for why in (when, mana, dear, aim) if why]
        ways.append((len(there), n, there))
    return next(iter(min(ways, key=lambda way: way[:2])[2]), None) if ways else None


_Way = tuple[Optional[str], Optional[tuple[int, str]], Optional[str], Optional[str]]


def _ways(game: Any, seat: str, kind: str, card: Any, sight: _Sight) -> Iterator[_Way]:
    """What stands in the way of each way to cast ``card``: the moment, the mana (how much, and the words), what else it
    costs, and what it is aimed at."""
    ps, state = game.priority_system, game.state
    slow = CardType.INSTANT not in card.characteristics.types and not ps._has_flash(card)
    when = _when(game, seat, kind, slow)
    plan = ps._get_standard_additional_cost_plan(card)

    def way(cost: ManaCost, aimed: bool) -> _Way:
        ctx = CastCostContext(state=state, mana_system=game.mana_system, player_id=seat, casting_card_id=card.id,
                              casting_card_name=card.name, casting_zone=card.zone, base_mana_cost=ManaCost(), x_value=0)
        dear = None if ps._can_pay_cost_plan(plan, ctx) else "Nothing to pay its other cost with"
        return when, _short(game, seat, card, cost, sight), dear, None if aimed else N.NO_AIM

    def reduced(base: ManaCost) -> ManaCost:
        return get_effective_mana_cost(card, seat, state, base_cost=base)

    if card.characteristics.mana_cost:
        cost = reduced(ManaCost.parse(card.characteristics.mana_cost))
        cost = ps._reduce_generic_cost(cost, ps._delve_discount(card, seat, cost))
        aimed = ps._required_targets_exist(card, seat)
        if is_spree_card(card):
            can = [m for m in get_spree_modes(card) if len(spree_mode_targets(card, state, m)) >= m.targets_required]
            least = get_spree_minmax(card)[0]
            can.sort(key=lambda m: m.resolved_extra_cost().mana_value)
            aimed = aimed and len(can) >= least
            cost = total_with_modes(cost, can[:least])
        yield way(cost, aimed)
        if is_warp_castable_from_hand(card, state, seat) and (warp := get_warp_cost(card)) is not None:
            yield way(warp, aimed)
        if (door := second_door(card)) is not None:
            yield way(reduced(ManaCost.parse(door.cost)), aimed)
    if card.card_def is not None and card.card_def.adventure:
        written = ps._abilities_written_for_zone(card, ZoneType.HAND)
        for ability in card.state.activated_abilities:
            if _ability_identity(ability) in written and ability.mana_cost is not None:
                yield (_when(game, seat, kind, ability.sorcery_speed),
                       _short(game, seat, None, get_effective_activation_cost(ability, card, seat, state), sight), None,
                       None if ps._targets_can_be_chosen(ability.target_requirements, card, seat) else N.NO_AIM)


def _short(game: Any, seat: str, card: Any, cost: ManaCost, sight: _Sight) -> Optional[tuple[int, str]]:
    """How much mana is missing for ``cost``, and in words; None when it can be paid."""
    ms = game.mana_system
    if cost.is_free() or ms.can_cast(seat, cost, for_card=card):
        return None
    wants = {c for c in cost.to_string() if c in N.COLOURS}
    plain = ManaType(next(c for c in "CWUBRG" if c not in wants))       # pays what any mana pays, and nothing else

    def pays(some: tuple[str, ...], of: ManaCost = cost) -> bool:
        return ms.can_cast(seat, of, for_card=card, beside=[plain if c == "*" else ManaType(c) for c in some])

    land = _PER_LAND.search(getattr(card and card.card_def, "text", None) or "")
    if land and sight.fresh:        # each such land pays for one and takes one off
        name = land.group(1)
        for n in range(1, 20):
            if pays((_MAKES[name],) * n, game.priority_system._reduce_generic_cost(cost, n)):
                return n, f"Needs {n} more {name}{'s' if n > 1 and name != 'Plains' else ''}"
    least = cost.mana_value - sight.most
    short = N.missing(pays, wants, least)
    return len(short[0]), N.needs(short, least > 0, sight.lands, sight.fresh)
