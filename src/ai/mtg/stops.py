"""When the person at the table is asked: the stops of Magic's driver (``port.py``) for a seat a person plays.

A bot is asked at every priority it could use. A person who is asked that often clicks and does not play, so for
their seat the driver passes where a player would wave it on, and the cursor's ``people`` holds, by seat, what it goes by:

    seat     the person's player id
    hold     keep priority: they are asked at every priority they could use, their own spells on the stack included
    stops    {"you": [step, ...], "foe": [step, ...]}: the steps they stop in with an empty stack, in their own
             turn and in the other's
    done     the turn they have ended: nothing more is asked in it unless the other seat acts
    placed   creatures put forward and not yet confirmed: [[attacker, defender], ...] or [[blocker, attacker], ...]
    going    "attack" or "block" once confirmed ahead of the step that declares it
    scene    the creatures as they stood when the attack was confirmed; if that has changed by the time it is
             declared, they are asked again with their attackers still placed
    picked   the options chosen so far of a choice of several
    divide   the attacker whose damage they are dividing: {"attacker": id, "order": [blocker, ...]}

They are always asked in both their main phases, so that their turn ends when they say so and not by itself; when the
other seat's spell or ability is on top of the stack and answering it now, not later, could matter (``_bears_on``); and
for every attack, block and choice that is theirs.
"""
from __future__ import annotations

import re
from typing import Any, Optional

from src.engine.turn import Phase, Step
from src.engine.types import CardType

STEPS = {
    Step.UPKEEP: "upkeep", Step.DRAW: "draw", Step.BEGINNING_OF_COMBAT: "begin", Step.DECLARE_ATTACKERS: "attackers",
    Step.DECLARE_BLOCKERS: "blockers", Step.FIRST_STRIKE_DAMAGE: "damage", Step.COMBAT_DAMAGE: "damage",
    Step.END_OF_COMBAT: "end_combat", Step.END_STEP: "end", Step.CLEANUP: "cleanup", Step.UNTAP: "upkeep",
}
# The steps a stop may be set in, by whose turn it is, and those set to begin with.
MAY_STOP = {"you": ("upkeep", "begin", "attackers", "blockers", "damage", "end"),
            "foe": ("upkeep", "draw", "main1", "begin", "attackers", "blockers", "damage", "main2", "end")}
AT_FIRST = {"you": ("blockers",), "foe": ("attackers", "blockers", "end")}

# An ability that does nothing worth having once blocks and damage are over: at an end step it is not asked about.
_THIS_TURN = re.compile(r"until end of turn|this turn", re.I)
_PUMP = re.compile(r"gets? [+x]|double|can't be blocked|gains? ", re.I)
# What is worth saying in answer to a spell or ability: a counterspell or a shield to any of them; damage to one that
# makes a creature larger; and anything the person holds to one that is aimed, sweeps or takes cards from the hand.
_ANSWERS = re.compile(r"\b(counter|copy) target|new targets|phases? out|hexproof|indestructible|protection from", re.I)
_WOUNDS = re.compile(r"\bdamage\b|gets? -", re.I)
_GROWS = re.compile(r"counters? on|gets? \+|double", re.I)
_SWEEPS = re.compile(r"\b(destroy|exile|return|sacrifice)s? (all|each)|(to )?each creature|(?<!to )each (opponent|player)(?! (loses?|gains?) \w+ life)|all creatures|discard", re.I)


def new_person(seat: str) -> dict[str, Any]:
    return {"seat": seat, "hold": False, "stops": {who: list(steps) for who, steps in AT_FIRST.items()}, "done": None,
            "placed": [], "going": None, "scene": None, "picked": [], "divide": None}


def person_of(cur: dict, seat: Optional[str]) -> Optional[dict[str, Any]]:
    """The person's part of the cursor when ``seat`` is a person's."""
    return cur["people"].get(seat)


def step_name(game: Any) -> str:
    tm = game.turn_manager
    if tm.phase == Phase.PRECOMBAT_MAIN:
        return "main1"
    if tm.phase == Phase.POSTCOMBAT_MAIN:
        return "main2"
    return STEPS.get(tm.step, "upkeep")


def asks(game: Any, person: dict, offers: list) -> bool:
    """Whether the person is asked at this priority, with ``offers`` what they could do beside passing."""
    tm, stack, seat = game.turn_manager, game.stack, person["seat"]
    own = tm.active_player == seat
    step = step_name(game)
    if not stack.is_empty():
        return bool(offers) and (person["hold"] or controller_of(stack.top()) != seat and _bears_on(game, stack.top(), offers))
    if own and person["done"] == tm.turn_number:
        return False
    if own and person["going"] == "attack":
        return False
    if own and step in ("main1", "main2"):
        return True
    if not offers:
        return False
    if person["hold"]:
        return True
    return step in person["stops"]["you" if own else "foe"] and _worth_a_stop(game, step, own, offers)


def _bears_on(game: Any, item: Any, offers: list) -> bool:
    """Whether what the person could do now is an answer to the other seat's ``item``. Everything else they may do as
    well when it has happened: at the attack or the end step, where they are asked again."""
    from src.ai.mtg.words import item_text

    held = [_text(game, la) for la in offers]
    if any(item.chosen_targets or ()) or any(map(_ANSWERS.search, held)):
        return True
    card = game.state.objects.get(getattr(item, "card_id", None) or "")
    if card is not None and not card.characteristics.types & {CardType.INSTANT, CardType.SORCERY}:
        return False  # what it does once it is there comes as an ability of its own
    said = item_text(game, item)
    return bool(_SWEEPS.search(said) or _GROWS.search(said) and any(map(_WOUNDS.search, held)))


def _worth_a_stop(game: Any, step: str, own: bool, offers: list) -> bool:
    combat = game.combat_manager.combat_state
    if step == "blockers":
        # A land that wakes now fights in nobody's way; and with no block there is nothing to turn but the damage of an
        # attacker of theirs.
        said = [text for text in (_text(game, la) for la in offers) if "this land becomes" not in text.lower()]
        return bool(said) and (bool(combat.blockers) or own and any(map(_PUMP.search, said))) and not (own and _won(game, combat))
    if step == "end":
        return any(not _THIS_TURN.search(_text(game, la)) for la in offers)
    return True


def _won(game: Any, combat: Any) -> bool:
    """Whether this attack, as it stands, takes the other side's last life: then nothing its attacker could add to it matters, and they were asked all
    the same, with "Go on" and "Not here again" to choose from (2026-12-24). Whatever the other side still does puts it to them again."""
    from src.ai.mtg.combat import resolve, snapshot_of

    active, there = game.turn_manager.active_player, set(game.state.zones["battlefield"].objects)
    gone = {b.blocking_attacker_id for b in combat.blockers if b.blocker_id not in there}    # still blocked, and by nobody: it strikes no one
    attacks = tuple((a.attacker_id, a.defending_player_id) for a in combat.attackers if a.attacker_id in there - gone)
    blocks = tuple((b.blocker_id, b.blocking_attacker_id) for b in combat.blockers if b.blocker_id in there)
    lost = resolve(snapshot_of(game, active), attacks, blocks).lost
    return bool(lost) and active not in lost


def _text(game: Any, la: Any) -> str:
    """What the offered thing says: an ability's own words, a card's text."""
    if la.source_id and la.description:
        return la.description
    obj = game.state.objects.get(la.card_id or la.source_id or "")
    return (getattr(obj.card_def, "text", None) or "") if obj is not None else ""


def controller_of(item: Any) -> Optional[str]:
    """Whose a stack item is (a triggered ability names it ``controller``)."""
    return getattr(item, "controller_id", None) or getattr(item, "controller", None)


def scene(game: Any) -> list:
    """The creatures as an attack is judged by them: who is there, how big, tapped or not."""
    from src.engine.queries import get_power, get_toughness, is_creature

    state = game.state
    return [[oid, get_power(obj, state), get_toughness(obj, state), bool(obj.state.tapped), obj.controller]
            for oid in state.zones["battlefield"].objects if is_creature(obj := state.objects[oid], state)]


def forget(person: dict) -> None:
    """Combat is over: nothing is placed any more."""
    person.update(placed=[], going=None, scene=None, divide=None)
