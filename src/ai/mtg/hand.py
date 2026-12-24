"""The person's port at a Magic table: the bots' rules (``port.py``), one decision at a time.

A move here is the smallest thing a person can want and take back. Attackers and blockers are placed one by one and
then confirmed; attackers may be put forward straight from the first main phase, and blockers in the same window in
which an instant may still be cast before blocks. A choice of several cards is picked card by card. ``stops.py`` says
when the person is asked at all; what is placed, picked and set lives in the cursor's ``people``, so it forks, previews
and undoes with the game. Every rule still runs in ``MTGPort.apply``.
A card of the hand that is no move is listed too, with the reason (``why.py``).

Kinds of move, beside the port's own (land, cast, act, ...):

    send, home, send_all    put an attacker forward, take it back, put every one forward
    attack                  the attack as placed; combat: go to combat with nobody placed; end: end the turn
    guard, unguard, block   put a blocker before an attacker, take it back; the blocks as placed
    pass                    let what is waiting happen, or the step go by
    choose                  the one thing chosen; pick, drop, done: several, one at a time
    first                   which of several blockers the damage goes to next
    mana                    tap a land by hand; the mana is there until the step ends
    stop, hold              where to be asked, and whether to keep priority after one's own spells
"""
from __future__ import annotations

import json
import re
from dataclasses import replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Result
from src.ai.mtg import port as P
from src.ai.mtg import stops
from src.ai.mtg import why
from src.ai.mtg.words import Words, apart, listed
from src.engine.combat import BlockDeclaration
from src.engine.priority import ActionType

PLACING = ("send", "home", "send_all", "guard", "unguard", "pick", "drop", "stop", "hold")
LANDS = {"surveil": "grave", "scry": "bottom"}      # where the card looked at goes when it is chosen; else it stays on "top"
_STEP_WORDS = {"upkeep": "upkeep", "draw": "draw step", "main1": "main phase", "begin": "beginning of combat",
               "attackers": "attack", "blockers": "blocks", "damage": "combat damage", "main2": "second main phase",
               "end": "end step"}


def sit(game: Any, seat: str) -> None:
    """A person plays ``seat``: from here on the driver asks it as a person."""
    P._cursor(game)["people"][seat] = stops.new_person(seat)


def person(game: Any, seat: str) -> Optional[dict[str, Any]]:
    """What the driver goes by for ``seat``; None when a bot plays it."""
    return stops.person_of(P._cursor(game), seat)


def guarding(game: Any, seat: str) -> bool:
    """The window after an attack on ``seat`` was declared, in which it may already place its blockers."""
    return (game.turn_manager.active_player != seat and game.stack.is_empty()
            and stops.step_name(game) == "attackers" and bool(P._block_pairs(game, seat)))


class HandPort(P.MTGPort):
    """``MTGPort`` as the person at the table meets it (module docstring)."""

    def decision(self, game: Any) -> Optional[Decision]:
        d = super().decision(game)
        if d is not None and d.kind == "respond" and guarding(game, d.seat):
            return Decision(d.seat, "block")
        return d

    # -- listing -------------------------------------------------------------

    def legal(self, game: Any, d: Decision) -> list[Action]:
        me, seat, words = person(game, d.seat), d.seat, Words(game, d.seat)
        base = P.MTGPort.decision(self, game)
        moves: list[Action] = []
        if base.kind == "mulligan":
            return words.moves(super().legal(game, base), seat)
        if base.kind in ("choice", "target"):
            return _dividing(game, words, me) if me["divide"] else apart(_choosing(game, words, seat, me))
        if base.kind in ("main", "respond"):
            legal = game.priority_system.get_legal_actions(seat)
            moves += [replace(a, label=words.move(a, seat)) for a in P.priority_actions(game, seat, legal) if a.id != "pass"]
        if base.kind == "main":
            if stops.step_name(game) == "main1":
                moves += _sending(game, words, seat)
                if _combat_matters(game, seat, me):
                    moves.append(Action("go:combat", "Go to combat without attacking yet", "combat"))
            moves.append(Action("go:end", "End turn", "end"))
        elif base.kind == "attack":
            moves += _sending(game, words, seat)
            if not P.placed(game, seat):
                moves.append(Action("go:attack", "No attack", "attack"))
        elif d.kind == "block":
            moves += _guarding(game, words, seat)
        else:
            moves.append(_passing(game, words, seat))
        if base.kind in ("main", "respond"):
            moves += _by_hand(game, words, legal)
        moves += [replace(a, label=words.move(a, seat)) for a in why.refused(game, seat, base.kind, moves)]
        return apart(_side_by_side(moves)) + _settings(me)

    # -- applying ------------------------------------------------------------

    def apply(self, game: Any, a: Action) -> Result:
        base = P.MTGPort.decision(self, game)
        if base is None:
            return Result(False, "The game is over")
        me = person(game, base.seat)
        me["placed"] = P.placed(game, base.seat)
        kind, _, rest = a.id.partition(":")
        if kind in PLACING:
            return self._place(game, base, me, kind, rest)
        if kind == "first":
            return self._strike_first(game, me, rest)
        if kind == "done":
            result = super().apply(game, Action("choose:" + json.dumps(me["picked"], separators=(",", ":")), "", "choose"))
            if result.ok:
                me["picked"] = []
            return result
        if kind != "go":
            return super().apply(game, a)
        if rest == "block":
            if base.kind == "block":
                return super().apply(game, Action("block:" + _pairs(me["placed"]), "", "block"))
            me["going"] = "block"
        elif rest == "attack" and base.kind == "attack":
            return super().apply(game, Action("attack:" + _pairs(me["placed"]), "", "attack"))
        elif rest == "attack":
            me.update(going="attack", scene=stops.scene(game))
        elif rest == "end":
            me.update(done=game.turn_manager.turn_number, placed=[])
        elif rest == "combat":
            me["placed"] = []
        else:
            return Result(False, f"Unknown move {a.id!r}")
        return super().apply(game, Action("pass", "", "pass"))

    def _place(self, game: Any, base: Decision, me: dict, kind: str, rest: str) -> Result:
        if kind in ("send", "guard"):
            who, at = rest.split(">")
            me["placed"] = [p for p in me["placed"] if p[0] != who] + [[who, at]]
        elif kind in ("home", "unguard"):
            me["placed"] = [p for p in me["placed"] if p[0] != rest]
        elif kind == "send_all":
            out = {p[0] for p in me["placed"]}
            foe = P._other(game, base.seat)
            me["placed"] += [[c, foe] for c in game.combat_manager._get_legal_attackers(base.seat) if c not in out]
        elif kind == "pick":
            me["picked"] = me["picked"] + [json.loads(rest)]
        elif kind == "drop":
            me["picked"] = [p for p in me["picked"] if p != json.loads(rest)]
        elif kind == "hold":
            me["hold"] = not me["hold"]
        else:
            who, step = rest.split(":")
            at = me["stops"][who]
            me["stops"][who] = [s for s in stops.MAY_STOP[who] if (s in at) != (s == step)]
        return Result(True)

    def _strike_first(self, game: Any, me: dict, blocker: str) -> Result:
        """The blocker struck next; once the rest of the order can change nothing, the damage is dealt."""
        divide = me["divide"]
        if blocker not in P.standing_blockers(game, divide["attacker"]) or blocker in divide["order"]:
            return Result(False, "That creature is not blocking it")
        divide["order"] = divide["order"] + [blocker]
        if len(_still_to_order(game, divide)) > 1:
            return Result(True)
        game.combat_manager.combat_state.damage_order[divide["attacker"]] = divide["order"]
        me["divide"] = None
        P._decided(game)
        P._did(game)
        before = len(game.state.event_log)
        P._advance(game)
        return Result(True, "", tuple(e.type.name for e in game.state.event_log[before:]))


def _side_by_side(moves: list[Action]) -> list[Action]:
    """Where a card can be cast in two ways that are aimed at nothing, the table is the plain one, and the other (its warp, its
    kicker, its Adventure) has a place of its own beside the card, "use:warp": the hand says which is meant, and what that one
    costs and leaves there is seen before it is let go (2026-12-24)."""
    ways: dict[str, list[Action]] = {}
    for a in moves:
        if a.source and a.kind in ("cast", "act") and a.disabled_reason is None:
            ways.setdefault(a.source, []).append(a)
    beside = {}
    for some in ways.values():
        if len(some) == 2 and some[0].kind == "cast" and not any(a.targets or a.modes or a.x is not None or a.placement for a in some):
            plain, other = sorted(some, key=lambda a: "|ab:" in a.id)
            if "|ab:" not in plain.id:
                beside[other.id] = "use:" + (other.id.rpartition(":")[2] if other.kind == "cast" else "other")
    return [replace(a, placement=beside[a.id]) if a.id in beside else a for a in moves]


def _pairs(placed: list) -> str:
    return ",".join(f"{a}>{b}" for a, b in placed)


# ---------------------------------------------------------------------------
# Mana, and letting things happen
# ---------------------------------------------------------------------------

def _by_hand(game: Any, words: Words, legal: list) -> list[Action]:
    """The mana abilities a payment would use by itself, to tap by hand; one for each thing a source can make."""
    out = []
    for la in legal:
        if la.type != ActionType.ACTIVATE_ABILITY or not (la.ability_id or "").startswith("mana:") or P._offerable(game, la):
            continue
        source = la.source_id or la.card_id
        makes = "".join(re.findall(r"\{([WUBRGC])\}", la.description.partition("Add")[2])) or "mana"
        out.append(Action(P._encode("act", la.source_id, [("c", la.card_id), ("ab", la.ability_id)]),
                          f"Tap {words.card(source)} for {makes}", "mana", source=source, placement=makes))
    return out


def _passing(game: Any, words: Words, seat: str) -> Action:
    top = None if game.stack.is_empty() else P._source_of(game.stack.top())
    return Action("pass", words.passing(), "pass", source=top, chance=P._pass_is_chance(game, seat))


# ---------------------------------------------------------------------------
# Attackers and blockers
# ---------------------------------------------------------------------------

def _combat_matters(game: Any, seat: str, me: dict) -> bool:
    """Whether going to combat is anything else than ending the turn: somebody may attack, or something waits for it."""
    state = game.state
    if game.combat_manager._get_legal_attackers(seat) or "begin" in me["stops"]["you"]:
        return True
    return any("beginning of combat" in (getattr(o.card_def, "text", None) or "") for i in state.zones["battlefield"].objects
               if (o := state.objects[i]).controller == seat)


def _sending(game: Any, words: Words, seat: str) -> list[Action]:
    can = game.combat_manager._get_legal_attackers(seat)
    aims = P._defenders_of(game, seat) if can else []
    at = dict(P.placed(game, seat))
    out = [_send(game, words, c, t) for c in can for t in aims if at.get(c) != t]
    out += [Action(f"home:{c}", f"Keep {words.card(c)} home", "home", source=c, placement="home") for c in at]
    out += why.kept_home(game, seat)
    if len(can) - len(at) > 1:
        out.append(Action("send_all", "Attack with everything", "send_all"))
    if at:
        out.append(Action("go:attack", f"Declare the attack: {listed([words.card(c) for c in at])}", "attack", attackers=tuple(at)))
    return out


def _send(game: Any, words: Words, creature: str, at: str) -> Action:
    """An attacker put forward: at a planeswalker it is aimed, at the player it only steps to the front."""
    where = {"placement": "front"} if at in game.state.players else {"targets": (at,)}
    return Action(f"send:{creature}>{at}", f"Attack {words.thing(at)} with {words.card(creature)}", "send", source=creature, **where)


def _guarding(game: Any, words: Words, seat: str) -> list[Action]:
    pairs = P.placed(game, seat)
    at = {b: a for b, a in pairs}
    out = [Action(f"guard:{b}>{a}", f"{words.card(b)} blocks {words.card(a)}", "guard", source=b, targets=(a,))
           for b, a in P._block_pairs(game, seat) if at.get(b) != a]
    out += [Action(f"unguard:{b}", f"{words.card(b)} does not block", "unguard", source=b, placement="home") for b in at]
    refused = game.combat_manager.check_blocks(seat, [BlockDeclaration(b, a) for b, a in pairs])[1]
    out.append(Action("go:block", f"Declare the blocks: {listed([words.card(b) for b in at])}" if at else "No blocks", "block",
                      blocks=tuple((b, a) for b, a in at.items()), disabled_reason=refused[0][1] if refused else None))
    return out


def _still_to_order(game: Any, divide: dict) -> list[str]:
    """The blockers whose place in the order still matters: those left while there is damage to kill one."""
    from src.engine.queries import get_power

    cm, objects = game.combat_manager, game.state.objects
    attacker = objects[divide["attacker"]]
    need = {b: cm.lethal_damage(attacker, objects[b]) for b in P.standing_blockers(game, attacker.id)}
    left = get_power(attacker, game.state) - sum(need[b] for b in divide["order"])
    rest = [b for b in need if b not in divide["order"]]
    return rest if left > 0 and any(need[b] <= left for b in rest) else []


def _dividing(game: Any, words: Words, me: dict) -> list[Action]:
    divide = me["divide"]
    return [Action(f"first:{b}", f"{words.card(divide['attacker'])} strikes {words.card(b)}"
                                 + (" next" if divide["order"] else " first"), "first", targets=(b,))
            for b in _still_to_order(game, divide)]


# ---------------------------------------------------------------------------
# Choices
# ---------------------------------------------------------------------------

def open_choice(game: Any, seat: str) -> tuple[list, int, int, Any]:
    """The options, the fewest and the most of the choice ``seat`` owes, and the engine's choice (None: the cards a
    mulligan puts on the bottom)."""
    mull = P._cursor(game)["mull"]
    if mull is not None and mull["bottom"]:
        return list(game.state.zones[f"hand_{seat}"].objects), mull["bottom"], mull["bottom"], None
    choice = game.state.pending_choice
    return list(choice.options or []), max(choice.min_choices, 0), min(choice.max_choices, len(choice.options or [])), choice


def _choosing(game: Any, words: Words, seat: str, me: dict) -> list[Action]:
    options, least, most, choice = open_choice(game, seat)
    if most <= 1:
        return [_with_target(game, words, a) for a in P.choice_actions(game, seat)]
    picked, out = me["picked"], []
    for option in options:
        ident = P.option_id(option)
        text = json.dumps(ident, separators=(",", ":"))
        on = (ident,) if isinstance(ident, str) and ident in game.state.objects else ()
        label = words.option(option)
        if ident in picked:
            out.append(Action(f"drop:{text}", f"Do not choose {label}", "mark", targets=on))
        else:
            out.append(Action(f"pick:{text}", f"Choose {label}", "mark", targets=on, disabled_reason=None if len(picked) < most else f"Only {most}"))
    ok, why = (len(picked) >= least, f"Choose {least}") if choice is None else choice.validate_selection(picked)
    if len(picked) < least:
        ok, why = False, f"Choose {least if least == most else f'at least {least}'}"
    out.append(Action("done", f"Done: {words.all(picked)}" if picked else words.nothing(), "done", disabled_reason=None if ok else why))
    return out


def _with_target(game: Any, words: Words, a: Action) -> Action:
    """A choice of one thing, with what it is on: the client lights it up on the board. Of the one card looked at on top of a
    library, with where it comes to lie."""
    choice = game.state.pending_choice
    if choice is not None and choice.choice_type in LANDS and len(choice.options) == 1:
        return replace(a, label=words.choosing(a), targets=(P.option_id(choice.options[0]),), placement=LANDS[choice.choice_type] if P.selection(a.id) else "top")
    ids = tuple(i for i in P.selection(a.id) if isinstance(i, str) and (i in game.state.objects or i in game.state.players))
    return replace(a, label=words.choosing(a), targets=ids)


# ---------------------------------------------------------------------------
# Settings
# ---------------------------------------------------------------------------

def _settings(me: dict) -> list[Action]:
    out = [Action("hold", "Let your own spells happen at once" if me["hold"] else "Stop after your own spells too",
                  "hold")]
    for who, steps in stops.MAY_STOP.items():
        whose = "your" if who == "you" else "their"
        out += [Action(f"stop:{who}:{s}", f"{'Do not stop' if s in me['stops'][who] else 'Stop'} at {whose} {_STEP_WORDS[s]}",
                       "stop", placement=f"{who}:{s}") for s in steps]
    return out


HAND = HandPort()
