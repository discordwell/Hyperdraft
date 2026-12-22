"""The win on the table. Before the bot weighs a turn it looks for a line of it that wins whatever they block with, the
other side's hand and every card still to be drawn being blanks (``line``).

Its own judgement does not reach such a line by itself: a burn spell at a player with nine life is worth less than the
same spell at a creature until the last one is cast, a card that can wait for their end step is not looked at, and a
beam of three keeps what is good and not what is deadly. Here only one thing counts: how much damage is missing when
everything attacks into their best blocks (``short``). The line with the least missing is carried on first."""
from __future__ import annotations

import heapq
import re
from dataclasses import replace
from functools import lru_cache
from itertools import count
from typing import Any, Callable, Iterator, Optional

from src.ai.core.fork import Mold
from src.ai.core.port import Action
from src.ai.mtg import combat
from src.ai.mtg import port as P
from src.ai.mtg import worth as W
from src.cards.interceptor_helpers import is_door_unlocked
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.steady import steady
from src.engine.turn import Phase
from src.engine.types import CardType, ZoneType

PASS = Action("pass", "Pass", "pass")
A_STEP = 0.3            # the damage a further step has to bring to be looked at before a shorter line
FAR = 1000
FOUND, ANSWERS = 5, 3   # tried on the way for a search of the library, and for any other choice
HALFWAY = 30            # positions after which half of the damage for a win has to be found
HALF_DEAD = 0.2         # a point of toughness left on what could kill the seat, beside a point of damage
_AT_THEM = re.compile(r"deals? (\d+) damage|loses? (\d+) life|[Ee]arthbend (\d+)")
_GROWS = (              # the first that a text speaks of, and what it brings with these powers on the table
    (re.compile(r"gets? \+X|for a creature card with mana value X"), lambda powers: 5 + (len(powers) + 1) ** 2),
    (re.compile(r"[Dd]ouble the"), lambda powers: 3 * max(4, *powers) + sum(powers)),
    (re.compile(r"counters? on each creature|creatures you control get"), lambda powers: 2 * (len(powers) + 1)),
    (re.compile(r"\+\d/\+\d|prowess|speed|copy of target|Demon"), lambda powers: 3),
)
_CLEARS = re.compile(r"[Tt]arget (?:[\w-]+ )*(?:creature|permanent)|ach creature|ther creatures|ther target")
_HASTE = re.compile(r"\bhaste\b", re.I)
_AGAIN = re.compile(r"(?:Warp|Harmonize) ((?:\{[^}]*\})+)|[Ff]rom your graveyard")


class _Life:
    """A combat for whoever only wants to know whether the defender lives."""
    strikes_back, thin = False, 0.0

    def __call__(self, outcome: Any, seat: str) -> float:
        defender = outcome.snapshot.defender
        left = dict(outcome.life)[defender]
        if defender in outcome.lost:
            left = min(0, left) - FAR
        return left if seat == defender else -left


LIFE = _Life()


def short(world: Any, seat: str) -> tuple[int, combat.Attack]:
    """(the damage missing for a win this turn, the attack that deals the rest): 0 or less wins. The lands they can wake
    now may block."""
    state, foe = world.state, P._other(world, seat)
    if world.is_game_over():
        return (-FAR if world.get_winner() == seat else FAR), ()
    life = state.players[foe].life - _at_the_end(state, seat)
    if life <= 0 or world.turn_manager.phase not in (Phase.PRECOMBAT_MAIN, Phase.COMBAT):
        return life, ()
    snapshot = W.grown(combat.snapshot_of(world, seat), state, world.turn_manager.phase == Phase.PRECOMBAT_MAIN)
    woken = dict(W.asleep(state, foe, now=True))
    units = [u for u in snapshot.units if u.id not in woken]
    units += [combat.Unit(oid, foe, power, toughness, 0, keywords, False, True, W.ASLEEP)
              for oid, (_, power, toughness, keywords) in woken.items()]
    snapshot = replace(snapshot, units=tuple(units), life=tuple((p, life if p == foe else n) for p, n in snapshot.life))
    attacks = tuple((u.id, foe) for u in units if u.seat == seat and u.can_attack and u.power > 0)
    if not attacks:
        return life, ()
    outcome = combat._BlockSolver(snapshot, LIFE).plan(attacks, value_only=True).outcome
    left = dict(outcome.life)[foe]
    # The solver looks at six blockers: each further one is taken to stop one of the strongest attackers whole.
    more = sum(u.seat == foe and u.can_block for u in units) - combat.MAX_BLOCK_SIDE
    if more > 0:
        return left + sum(sorted((snapshot.by_id[a].power for a, _ in attacks), reverse=True)[:more]), attacks
    return (min(0, left) if foe in outcome.lost else left), attacks


def _at_the_end(state: Any, seat: str) -> int:
    """What the seat's end step takes from the other side: each Unholy Annex 2, beside a Demon."""
    own = [o for o in map(state.objects.get, state.zones["battlefield"].objects) if o.controller == seat]
    return 2 * sum(is_door_unlocked(o, "Unholy Annex") for o in own) if any("Demon" in o.characteristics.subtypes for o in own) else 0


def _hope(world: Any, eye: W.Eye) -> float:
    """At most about how much damage more this turn the seat's cards and mana could make of it, from what the cards say."""
    state, seat = world.state, eye.seat
    own = [o for o in map(state.objects.get, state.zones["battlefield"].objects) if o.controller == seat]
    powers = [max(0, get_power(o, state)) for o in own if is_creature(o, state)]
    held = [state.objects[i] for zone in ("hand", "graveyard", "exile") for i in _zone(state, zone, seat) if i in eye.known]
    held = [o for o in held if o.zone == ZoneType.HAND or _AGAIN.search(_text(o))]
    lands = sum(1 for o in state.zones["battlefield"].objects if CardType.LAND in state.objects[o].characteristics.types and state.objects[o].controller != seat)
    mana = sum(source.most for source in world.mana_system.get_untapped_mana_sources(seat))
    mana += any(CardType.LAND in o.characteristics.types for o in held) and world.priority_system._can_play_land(seat)
    worth = [(_brings(o, powers, lands), 0 if o.zone == ZoneType.BATTLEFIELD else _least_cost(o)) for o in own + held]
    total = float(sum(damage for damage, cost in worth if not cost))
    for damage, cost in sorted((w for w in worth if w[1]), key=lambda w: -w[0] / w[1]):
        share = min(1.0, mana / cost)
        total, mana = total + damage * share, mana - cost * share
    return total


def _zone(state: Any, zone: str, seat: str) -> list[str]:
    if zone == "exile":
        return [i for i in state.zones[zone].objects if state.objects[i].owner == seat]
    return list(state.zones[f"{zone}_{seat}"].objects)


def _text(obj: Any) -> str:
    """What it says, without the reminders; a token's keywords."""
    if obj.card_def is None or not obj.card_def.text:
        return " ".join(a.get("keyword", "") for a in obj.characteristics.abilities)
    return re.sub(r"\([^)]*\)", "", obj.card_def.text)


def _least_cost(obj: Any) -> int:
    """Its cost, or a cheaper way its text names (warp)."""
    return min([W.mana_value(obj.characteristics.mana_cost), *(W.mana_value(c) for c in _AGAIN.findall(_text(obj)) if c)])


def _brings(obj: Any, powers: list[int], lands: int) -> int:
    """The damage a card speaks of, on the high side: what it deals, what it grows, the attacker it gets past a blocker."""
    text, body = _text(obj), max(powers, default=0)
    damage = max((int(a or b or c) for a, b, c in _AT_THEM.findall(text)), default=0)
    if "to each player equal" in text:
        damage = lands
    if obj.zone != ZoneType.BATTLEFIELD:
        if CardType.CREATURE in obj.characteristics.types and _HASTE.search(text):
            damage += obj.characteristics.power or 0
        if _CLEARS.search(text):
            damage = max(damage, sum(powers) if "ach creature" in text or "ther creatures" in text else 2 * body)
    elif "can't be blocked this turn" in text:
        damage = body
    woken = W._wakes(text)
    if woken is not None:
        damage = max(damage, woken[1])
    return damage + next((grows([0, *powers]) for said, grows in _GROWS if said.search(text)), 0)


def exposed(world: Any, seat: str) -> tuple[float, combat.Attack]:
    """(the damage too much, their attack): what they have in plain sight strikes with all of it on their next turn, the seat
    leaves its turn as it is now and blocks as best it can. 0 or less and it lives. An attacker half dead is some progress."""
    if world.is_game_over():
        return (-FAR if world.get_winner() == seat else FAR), ()
    now = W.grown(combat.snapshot_of(world, seat), world.state, False)
    then = combat._next_turn(now, (), combat.resolve(now, (), ()))
    attacks = tuple((u.id, seat) for u in then.units if u.seat != seat and u.can_attack and u.power > 0)
    if not attacks:
        return 0, ()
    outcome = combat._BlockSolver(then, LIFE).plan(attacks, value_only=True).outcome
    if seat not in outcome.lost:
        return 0, attacks
    standing = sum(u.toughness - u.damage for u in now.units if u.seat != seat)
    return 1 - min(0, dict(outcome.life)[seat]) + HALF_DEAD * standing, attacks


def line(world: Any, eye: W.Eye, nodes: int, depth: int, selections: Callable, shape: Callable, tired: Callable[[], bool],
         lacks: Callable = short, hope: Callable = _hope) -> list[tuple[Any, Action]]:
    """A line of this turn after which nothing is lacking (a win, or with ``exposed`` that it lives), as (the ``shape`` before
    it, the step) pairs up to the pass that ends it, or nothing: ``nodes`` positions looked at, ``depth`` actions at most.
    ``selections(world, choice, eye)`` are the answers worth trying to a choice."""
    seat, order, looked = eye.seat, count(), 0
    seen = {_mark(world, seat)}
    with steady(world.state):
        first = least = lacks(world, seat)[0]
        if first > hope(world, eye):
            return []
    front = [(0.0, next(order), world, eye, (), 0)]
    while front:
        _, _, world, eye, way, size = heapq.heappop(front)
        choice = world.state.pending_choice
        if choice is None and size >= depth:
            continue
        mold, here = Mold(world), shape(world, seat)
        with steady(world.state):
            tries = list(_answers(world, choice, eye, selections) if choice is not None else ((a, eye) for a in _steps(world, eye)))
        for action, known in tries:
            if looked >= nodes or tired() or lacks is short and looked >= HALFWAY and least > first / 2:
                return []
            looked += 1
            child = mold.cast()
            if not P.PORT.apply(child, action).ok:
                continue
            P.let_it_happen(child)
            with steady(child.state):
                waiting = child.state.pending_choice is not None and not child.is_game_over()
                if not waiting:     # what a waiting spell is aimed at is not in the mark
                    mark = _mark(child, seat)
                    if mark in seen:
                        continue
                    seen.add(mark)
                steps, long = (*way, (here, action)), size + (choice is None)
                missing, _ = lacks(child, seat)
                hopeless = not waiting and missing > hope(child, known)
            least = min(least, missing)
            if missing <= 0 and not waiting:
                return [*steps, (shape(child, seat), PASS)]
            d = P.PORT.decision(child)
            if d is not None and d.seat == seat and (waiting or d.kind == "main" and not hopeless):
                # What a choice will bring is not on the table yet: it is made at once.
                heapq.heappush(front, (missing + A_STEP * long - (FAR if waiting else 0), next(order), child, known, steps, long))
    return []


def _answers(world: Any, choice: Any, eye: W.Eye, selections: Callable) -> Iterator[tuple[Action, W.Eye]]:
    ids = [i for i in map(P.option_id, choice.options or []) if isinstance(i, str) and i in world.state.objects]
    hidden = [i for i in ids if world.state.objects[i].zone == ZoneType.LIBRARY]
    if hidden and choice.choice_type == "library_search":
        eye = eye.finds(hidden)
    options = selections(world, choice, eye)
    if hidden and choice.choice_type == "library_search":
        options.sort(key=lambda a: -sum(_brings(world.state.objects[i], [1], 0) for i in P.selection(a.id)))
    elif hidden:
        options = options[:1]       # blanks are all one
    for action in options[:FOUND if hidden else ANSWERS]:
        yield action, eye


def _steps(world: Any, eye: W.Eye) -> list[Action]:
    """Everything the seat could do now that is not plainly against itself, one of several alike, what speaks of the most
    damage first."""
    state, seat = world.state, eye.seat
    alike: dict[Any, Action] = {}
    for a in P.priority_actions(world, seat):
        obj = state.objects.get(a.source or "")
        if a.id == "pass" or a.disabled_reason or obj is None or (a.source not in eye.known and obj.zone != ZoneType.BATTLEFIELD):
            continue
        ability = P._decode(a.id)[2].get("ab", "")
        if ability.startswith("mana:") or W.note(obj.name).when == "answer" or obj.name.startswith("Map") or not _sensible(state, seat, obj, a):
            continue
        key = (a.kind, obj.name, ability, a.modes, _lies(state, obj), tuple(_lies(state, state.objects[t]) if t in state.objects else t for t in a.targets))
        if key not in alike or (a.x or 0) > (alike[key].x or 0):
            alike[key] = a
    return sorted(alike.values(), key=lambda a: -_brings(state.objects[a.source], [2, 2], 2))


def _sensible(state: Any, seat: str, source: Any, a: Action) -> bool:
    """Its harm goes at them and its help to the seat itself."""
    from src.ai.mtg.bot import _intent

    helps, reach = _intent(source)
    for t in a.targets:
        if t in state.players:
            own = t == seat
            if own and (reach or _AT_THEM.search(source.card_def.text or "")) or not own and helps and not reach:
                return False
        elif state.objects[t].zone == ZoneType.BATTLEFIELD and (state.objects[t].controller == seat) != helps:
            return False
    return True


def _lies(state: Any, obj: Any) -> tuple:
    """A card as it lies, but for its id."""
    body = (get_power(obj, state), get_toughness(obj, state), obj.state.damage, obj.state.summoning_sickness) if is_creature(obj, state) else ()
    return (obj.zone.name, obj.controller, obj.name, bool(obj.state.tapped), tuple(sorted(obj.state.counters.items())), body)


def _mark(world: Any, seat: str) -> tuple:
    """Two orders of the same plays come to one position."""
    state = world.state
    return (tuple(sorted(_lies(state, state.objects[o]) for o in state.zones["battlefield"].objects)),
            tuple(sorted(state.objects[o].name for o in state.zones[f"hand_{seat}"].objects)),
            tuple(sorted(state.objects[o].name for o in state.zones[f"graveyard_{seat}"].objects)),
            tuple(p.life for p in state.players.values()), world.priority_system._can_play_land(seat))
