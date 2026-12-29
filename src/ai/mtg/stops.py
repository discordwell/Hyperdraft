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
    scene    the creatures as they stood when the attack was confirmed; if they stand worse for the attacker by the
             time it is declared (``holds``), they are asked again with their attackers still placed
    picked   the options chosen so far of a choice of several
    divide   the attacker whose damage they are dividing: {"attacker": id, "order": [blocker, ...]}

They are always asked in both their main phases, so that their turn ends when they say so and not by itself; when the
other seat's spell or ability is on top of the stack or a step they stop in is reached, and something they could do would
change something now, and not as well later (``answers.py``); and for every attack, block and choice that is theirs.
"""
from __future__ import annotations

from typing import Any, Optional

from src.ai.mtg.answers import declared, matters
from src.engine.turn import Phase, Step

STEPS = {
    Step.UPKEEP: "upkeep", Step.DRAW: "draw", Step.BEGINNING_OF_COMBAT: "begin", Step.DECLARE_ATTACKERS: "attackers",
    Step.DECLARE_BLOCKERS: "blockers", Step.FIRST_STRIKE_DAMAGE: "damage", Step.COMBAT_DAMAGE: "damage",
    Step.END_OF_COMBAT: "end_combat", Step.END_STEP: "end", Step.CLEANUP: "cleanup", Step.UNTAP: "upkeep",
}
# The steps a stop may be set in, by whose turn it is, and those set to begin with.
MAY_STOP = {"you": ("upkeep", "begin", "attackers", "blockers", "damage", "end"),
            "foe": ("upkeep", "draw", "main1", "begin", "attackers", "blockers", "damage", "main2", "end")}
AT_FIRST = {"you": ("blockers",), "foe": ("attackers", "blockers", "end")}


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
        return bool(offers) and (person["hold"] or controller_of(stack.top()) != seat and _worth_a_stop(game, person, step, own, offers))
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
    return step in person["stops"]["you" if own else "foe"] and _worth_a_stop(game, person, step, own, offers)


def _worth_a_stop(game: Any, person: dict, step: str, own: bool, offers: list) -> bool:
    """Whether anything they could do now could change anything now (``answers.py``)."""
    if own and step == "blockers" and game.stack.is_empty() and _won(game):
        return False
    waits = "blockers" in person["stops"]["foe"]
    return any(matters(game, person["seat"], la, _text(game, la), step, waits) for la in offers)


def _won(game: Any) -> bool:
    """Whether this attack, as it stands, takes the other side's last life: then nothing its attacker could add to it matters, and they were asked all
    the same, with "Go on" and "Not here again" to choose from (2026-12-24). Whatever the other side still does puts it to them again."""
    from src.ai.mtg.combat import resolve

    lost = resolve(*declared(game)).lost
    return bool(lost) and game.turn_manager.active_player not in lost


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


def holds(was: Optional[list], now: list, seat: str) -> bool:
    """Whether an attack that was confirmed over ``was`` is at least as good over ``now``: nobody of the attacker's has gone, shrunk or been tapped, and
    nobody of the other side's has come, grown or stood up. Ouroboroid makes all of its side larger as combat begins, and "Attack" stood there again as if
    it had not been pressed (a new player, 2026-12-29)."""
    if was is None:
        return False
    before, after = {row[0]: row for row in was}, {row[0]: row for row in now}

    def no_worse(better: Optional[list], worse: Optional[list]) -> bool:
        return worse is None or (better is not None and better[1] >= worse[1] and better[2] >= worse[2] and better[3] <= worse[3]
                                  and better[4] == worse[4])

    return (all(no_worse(after.get(row[0]), row) for row in was if row[4] == seat)
            and all(no_worse(before.get(row[0]), row) for row in now if row[4] != seat))


def forget(person: dict) -> None:
    """Combat is over: nothing is placed any more."""
    person.update(placed=[], going=None, scene=None, divide=None)
