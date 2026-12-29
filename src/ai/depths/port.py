"""Depths for the bots and the table: the core's moves as the shared ``Action``, and what a seat may see.

A label speaks to the seat that moves ("Launch Stalker at Mid"). ``heard`` says the same move as the other side may
hear it ("launches a boat at Mid for 2 Torpedoes").

An action's id names the move and nothing hidden: ``launch:a7@2``, ``fire:a7:b3``, ``fire:a7:b3:dark``, ``look:b3``.
A move the seat cannot make now is listed once per card or boat, with the reason.

``chance``: the move turns something up that the seat does not know (``turned_up``): it draws, it shows what a dark shape is, it
brings a boat to a depth where a dark shape may be listening, or it fires past one that may or may not be able to guard.
"""
from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.depths.think import redeal
from src.ai.depths.win import could_be, shapes_of
from src.engine import depths_core as C
from src.engine.depths_core import DEPTH_NAMES, Boat, Move, Sea

SEATS = ("p1", "p2")  # p1 goes first
SIDE = {seat: i for i, seat in enumerate(SEATS)}


@dataclass
class DepthsGame:
    """A match for the port: the position, what the last move did (for the screen), and each seat's cards played."""

    sea: Sea
    last: list[dict[str, Any]] = field(default_factory=list)
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""
    _core_world_seat: Optional[str] = None  # ``core/fork.py``: the seat this copy was dealt again for

    def copied(self) -> "DepthsGame":
        return DepthsGame(self.sea.copy(), self.last, [dict(p) for p in self.plays], self.digest, self._core_world_seat)


def new_game(fleets, seed: int) -> DepthsGame:
    return DepthsGame(C.new_sea(fleets, seed))


# ---------------------------------------------------------------- words
UNLESS = " unless it is guarded"  # a shot's damage, while somebody may step in


def named(sea: Sea, boat: Boat, viewer: int) -> str:
    """What ``viewer`` calls this boat: its card's name, numbered while the side has two of them, or its contact number."""
    mine = boat.side == viewer
    if not mine and not boat.known:
        return f"contact {boat.contact}"
    if boat.is_flag:
        return "your Flagship" if mine else "their Flagship"
    name = boat.card.name.removeprefix("The ")
    if sum(1 for b in sea.boats.values() if b.side == boat.side and b.card is boat.card and (mine or b.known)) > 1:
        name += f" {boat.contact}"
    return f"{'your' if mine else 'their'} {name}"


def _all_loaded(sea: Sea, me: int) -> str:
    """Why nothing can be loaded now. One launched this turn has its torpedo, and looked as if it had none (E1, 2026-12-28)."""
    others = [b for b in sea.of(me) if b.card.kind == C.BOAT and not b.is_flag]
    if not others:
        return "It is not for the Flagship, and you have no other boat"
    waits = any(b.fresh and not b.has("quick") for b in others)
    return "It is not for the Flagship, and your other boats have their torpedoes" + (". One launched this turn waits with its own until your next turn" if waits else "")


def _capital(text: str) -> str:
    return text[:1].upper() + text[1:]


def _at(depth: int) -> str:
    return f"at {'the ' if depth == C.SURFACE else ''}{DEPTH_NAMES[depth]}"


def _to(depth: int) -> str:
    return f"to {'the ' if depth == C.SURFACE else ''}{DEPTH_NAMES[depth]}"


def landed(sea: Sea, move: Move) -> Sea:
    """The sea after this move, played on a copy and with its events; a shot goes home as if nobody stepped in. What is
    said or shown ahead of a shot or a guard is read off this."""
    after = sea.copy()
    after.events = []
    C.do(after, move)
    if after.shot is not None and after.winner is None:
        C.do(after, Move("let"))
    return after


def hull_after(after: Sea, id_: str) -> int:
    return max(0, after.boats[id_].left) if id_ in after.boats else 0


def hull_left(before: Sea, after: Sea, viewer: int) -> dict[str, int]:
    """What every boat is left with whose hull has changed, of those that ``viewer`` knows: 0 for one that is gone."""
    return {b.id: hull_after(after, b.id) for b in before.boats.values()
            if (b.side == viewer or b.known) and hull_after(after, b.id) != b.left}


def torpedo_damage(after: Sea, id_: str) -> int:
    """What a torpedo did to this boat in what has just happened."""
    return sum(e["n"] for e in after.events if e["kind"] == "hurt" and e["target"] == id_ and "by" not in e)


def _toll(sea: Sea, after: Sea, boat: Boat, viewer: int, others: tuple[str, ...] = ()) -> str:
    """What the torpedo does to this boat, and what comes of it for any boat that is not one of the ``others``."""
    left = hull_after(after, boat.id)
    more = [f"; {named(sea, sea.boats[i], viewer)} {_becomes(sea.boats[i], n)}" for i, n in hull_left(sea, after, viewer).items()
            if i != boat.id and i not in others]
    return f"{torpedo_damage(after, boat.id)} damage ({_becomes(boat, left)}{''.join(more)})"


def _becomes(boat: Boat, left: int) -> str:
    return f"{boat.left} → {left}{'' if left else ', sinks'}"


def _count(n: int, what: str) -> str:
    return f"{n} {what}{'' if n == 1 or what == 'Sonar' else 's'}"


def price_of(card: C.Card) -> str:
    parts = [_count(card.torpedoes, "Torpedo")] if card.torpedoes else []
    parts += [_count(card.sonar, "Sonar")] if card.sonar else []
    return " and ".join(parts).replace("Torpedos", "Torpedoes") or "nothing"


def _aimed(sea: Sea, move: Move, viewer: int) -> str:
    said = [f"{DEPTH_NAMES[t]}" if isinstance(t, int) else named(sea, sea.boats[t], viewer) for t in move.targets]
    return " and ".join(said)


def _in_hand(hand: list[C.Held], held: C.Held) -> str:
    """The card's name, numbered from the second copy on."""
    copy = [h.id for h in hand if h.card is held.card].index(held.id) + 1
    return held.card.name + (f" (copy {copy})" if copy > 1 else "")


def words(sea: Sea, move: Move, viewer: int) -> str:
    """The move in a line. To the seat that makes it, what to do; to the other, what is done as far as it can tell."""
    who = C.to_move(sea)
    own = viewer == who
    kind = move.kind
    if kind == "end":
        return "End the turn" if own else "ends the turn"
    if kind == "let":
        target = sea.boats[sea.shot.target]
        said = named(sea, target, viewer)
        return f"Let it hit {said}: {_toll(sea, landed(sea, move), target, viewer)}" if own else f"lets it hit {said}"
    if kind == "look":
        boat = sea.boats[move.targets[0]]
        name = named(sea, boat, viewer)
        if own:
            return f"Look at {name} {_at(boat.depth)} ({sea.price(boat)} Sonar)"
        return f"looks {_at(boat.depth)} and finds {name}"
    if kind in ("launch", "play"):
        hand = sea.sides[who].hand
        held = next(h for h in hand if h.id == move.source)
        name = _in_hand(hand, held) if own else held.card.name
        if not own and kind == "launch" and not sea.lit[who][move.depth]:
            name = "a boat"
        said = f"{'Launch' if own else 'launches'} {name} {_at(move.depth)}" if kind == "launch" else f"{'Play' if own else 'plays'} {name}"
        if not own and kind == "launch":
            said += f" for {price_of(held.card)}"
        if move.targets:
            said += (" and find " if own else " and finds ") if kind == "launch" else (" at " if held.card.aim == "depth" else " on ")
            said += _aimed(sea, move, viewer)
        return said
    boat = sea.boats[move.source]
    name = _capital(named(sea, boat, viewer))
    if boat.side != viewer and not boat.known and kind in ("fire", "guard") and not move.dark:  # it gives itself away
        name = f"{boat.card.name} ({name[:1].lower()}{name[1:]})"
    if kind in ("dive", "rise"):
        price = f" ({sea.dive_price(viewer)} Sonar)" if own and kind == "dive" and sea.dive_price(viewer) else ""
        return f"{name} {kind}s {_to(move.depth)}{price}"
    other, after = sea.boats[move.targets[0]], landed(sea, move)
    if kind == "fire":
        said = f"{name} fires at {named(sea, other, viewer)}: {_toll(sea, after, other, viewer)}"
        if in_the_way(sea, boat, other, move.dark) if own else sea.in_the_way(boat, other) and not (move.dark and sea.sides[viewer].sonar < sea.price(boat)):
            said += UNLESS
        return said + (", and stays dark (1 Sonar)" if own else ", unseen") if move.dark else said
    back = f"{torpedo_damage(after, other.id)} damage ({_becomes(other, hull_after(after, other.id))})"
    return f"{name} guards: it takes {_toll(sea, after, boat, viewer, (other.id,))} and fires back for {back}"


# ---------------------------------------------------------------- moves as actions
def move_id(move: Move) -> str:
    parts = [move.kind]
    if move.source:
        parts.append(move.source + (f"@{move.depth}" if move.kind == "launch" else ""))
    if move.kind != "guard":
        parts += [str(t) for t in move.targets]
    return ":".join(parts + ["dark"] * move.dark)


def _guards(sea: Sea, shape: Boat, shooter: Boat, target: Boat) -> set[bool]:
    """Whether the dark ``shape`` may guard this shot, by every card that it may be."""
    said = set()
    for card in could_be(sea, shape):
        guess = shape.copy()
        guess.card = card
        said.add(sea.can_guard(guess, shooter, target))
    return said


def in_the_way(sea: Sea, shooter: Boat, target: Boat, dark: bool = False) -> list[Boat]:
    """The boats that may guard this shot as far as the shooter's side can tell: a dark shape counts where a card that it may be could
    step in. Nobody does against a ``dark`` shot whose side cannot pay to see who fired."""
    if sea.unanswered(shooter) or dark and sea.sides[target.side].sonar < sea.price(shooter):
        return []
    return [b for b in sea.boats.values() if b.side != shooter.side and
            (sea.can_guard(b, shooter, target) if b.known else True in _guards(sea, b, shooter, target))]


def turned_up(sea: Sea, move: Move) -> str:
    """What the move shows its side that it did not know, in the words with which Undo is refused; "" when that is nothing.
    Whether there is anything hangs on what the side knows, never on what is hidden from it."""
    if move.kind == "end":
        return "Your turn is over"
    if move.kind in ("let", "guard"):
        return ""
    me, after = C.to_move(sea), sea.copy()
    after.events = []
    C.do(after, move)
    if any(e["kind"] == "draw" and e["side"] == me for e in after.events):
        return "You have drawn a card"
    dark = shapes_of(sea, 1 - me)
    if any(b.id not in after.boats or after.boats[b.id].known for b in dark):
        return "You have seen what lay there in the dark"
    if move.kind == "fire":
        shooter, target = sea.boats[move.source], sea.boats[move.targets[0]]
        near = in_the_way(sea, shooter, target, move.dark)
        if near and not any(b.known or _guards(sea, b, shooter, target) == {True} for b in near):
            return f"You have seen that {'nobody' if after.shot is None else 'somebody'} can step in"
    came = {b.depth for b in after.boats.values() if b.side == me and (b.id not in sea.boats or sea.boats[b.id].depth != b.depth)}
    for shape in dark:
        cards = could_be(sea, shape)
        listens = next((c.name for c in cards if shape.depth in came and "visitor" in c.on), None)
        if listens:
            return f"You have seen that no {listens} lies there"
        if after.boats[shape.id].damage > shape.damage and any(c.hull <= after.boats[shape.id].damage for c in cards):
            return "You have seen that it did not sink"
    return ""


def _why_not(sea: Sea, listed: list[Move]) -> list[Action]:
    """For every card, boat and dark shape the seat can do nothing with, one disabled action that says why; and for a boat that can do
    something, the dive it has not the Sonar for."""
    if sea.shot is not None:
        return []
    me, side = sea.active, sea.sides[sea.active]
    able = {m.source for m in listed} | {m.targets[0] for m in listed if m.kind == "look"}
    out = []
    for held in side.hand:
        if held.id in able:
            continue
        card = held.card
        kind = "launch" if card.kind in (C.BOAT, C.MINE) else "play"
        if card.torpedoes > side.torpedoes or card.sonar > side.sonar:
            short = [_count(side.torpedoes, "Torpedo").replace("Torpedos", "Torpedoes")] if card.torpedoes > side.torpedoes else []
            short += [f"{side.sonar} Sonar"] if card.sonar > side.sonar else []
            why = f"Costs {price_of(card)}. You have {' and '.join(short)}"  # what is missing, and not all there is (2026-12-29)
        elif kind == "launch":
            why = "There is no room at its depths"
        elif card.idle is not None and card.idle(sea, me):
            why = card.idle(sea, me)
        else:
            why = {"dark enemy": "The enemy has no dark boat", "seen enemy": "You see no enemy boat",
                   "enemy depth below": "The enemy has no boat below the Surface", "own empty boat": _all_loaded(sea, me),
                   "own boat below or empty": "It is not for the Flagship, and no other boat of yours could rise or load",
                   "own boat at Crush": "You have no boat at Crush" + (" but the Flagship" if sea.flagship(me).depth == C.CRUSH else "")}.get(card.aim, "It needs a boat of yours and an enemy you can see")
        out.append(Action(f"{kind}:{held.id}", _in_hand(side.hand, held), kind, source=held.id, disabled_reason=why))
    dear = f"Diving costs {sea.dive_price(me)} Sonar. You have {side.sonar}" if side.sonar < sea.dive_price(me) else ""
    for boat in sea.boats.values():
        if boat.side == me and boat.moved:  # pulled up after its dive, it was answered with why it could not fire (2026-12-28)
            for kind, depth in (("rise", boat.depth - 1), ("dive", boat.depth + 1)):
                if boat.card.top <= depth <= boat.card.floor:
                    again = Move(kind, boat.id, depth=depth)
                    out.append(Action(move_id(again), words(sea, again, me), kind, source=boat.id, placement=f"depth_{depth}",
                                      disabled_reason="It has moved this turn. A boat goes one depth each turn"))
        dives = (dear and boat.side == me and boat.card.kind == C.BOAT and not boat.fresh and not boat.moved
                 and boat.depth < boat.card.floor and sea.has_room(me, boat.depth + 1))
        if boat.id in able:
            if dives:
                down = Move("dive", boat.id, depth=boat.depth + 1)
                out.append(Action(move_id(down), words(sea, down, me), "dive", source=boat.id, placement=f"depth_{down.depth}", disabled_reason=dear))
            continue
        name = _capital(named(sea, boat, me))
        if boat.side == me and boat.card.kind == C.BOAT:
            if boat.fresh and not (boat.has("quick") and boat.loaded):
                why = "Launched this turn. It fires and moves from your next turn on, and can guard before that"
            elif not boat.loaded:
                why = "Its torpedo is gone until your next turn"
            elif not any(b.side != me and sea.seen(b) for b in sea.boats.values()):
                why = "You see no enemy boat"
            else:
                why = "What you see is out of its reach"
            out.append(Action(f"fire:{boat.id}", name, "fire", source=boat.id, disabled_reason=f"{why}. {dear}" if dives else why))
        elif boat.side != me and not sea.seen(boat):
            why = f"Looking costs {sea.price(boat)} Sonar. You have {side.sonar}"
            out.append(Action(f"look:{boat.id}", f"Look at {named(sea, boat, me)}", "look", targets=(boat.id,), disabled_reason=why))
    aimed = {(m.source, m.targets[0]) for m in listed if m.kind == "fire"}
    for boat in sea.boats.values():  # a boat that can do something, held over one that it cannot fire at
        if boat.id not in able or boat.side != me or boat.card.kind != C.BOAT or not boat.loaded or boat.fresh and not boat.has("quick"):
            continue
        for target in sea.boats.values():
            if target.side == me or (boat.id, target.id) in aimed:
                continue
            power = sea.power(boat)
            why = (f"You cannot fire at what you do not see. Looking costs {sea.price(target)} Sonar" if not sea.seen(target)
                   else f"Too far: each depth on the way takes 1 from its {power} power" if power else "It has no power left to hit with")
            out.append(Action(f"fire:{boat.id}:{target.id}", f"{_capital(named(sea, boat, me))} at {named(sea, target, me)}", "fire",
                              source=boat.id, targets=(target.id,), disabled_reason=why))
    return out


def heard(sea: Sea, a: Action) -> str:
    """What the other side is told of a move about to be made."""
    return words(sea, _move(sea, a.id), 1 - C.to_move(sea))


def guessed(sea: Sea, a: Action) -> str:
    """What the other side is told of a move that this deal would lead to: a dark shape keeps its number, for what it is is a guess."""
    move, viewer = _move(sea, a.id), 1 - C.to_move(sea)
    boat = sea.boats.get(move.source)
    if move.kind in ("fire", "guard") and boat is not None and not boat.known:
        return f"contact {boat.contact} " + ("guards" if move.kind == "guard" else f"fires at {named(sea, sea.boats[move.targets[0]], viewer)}")
    return words(sea, move, viewer)


def _move(sea: Sea, id_: str) -> Optional[Move]:
    return next((m for m in C.moves(sea) if move_id(m) == id_), None)


class DepthsPort:
    def decision(self, game: DepthsGame) -> Optional[Decision]:
        who = C.to_move(game.sea)
        return None if who is None else Decision(SEATS[who], "main" if game.sea.shot is None else "block")

    def action(self, sea: Sea, move: Move) -> Action:
        placement = {"launch": f"depth_{move.depth}", "dive": f"depth_{move.depth}", "rise": f"depth_{move.depth}",
                     "guard": "shot"}.get(move.kind)
        targets = () if move.kind == "guard" else move.targets
        if targets and isinstance(targets[0], int):  # a card that asks for a depth: the depth is a place on the board
            placement, targets = f"depth_{targets[0]}", ()
        return Action(move_id(move), words(sea, move, C.to_move(sea)), move.kind,
                      source=move.source or None, targets=targets, placement=placement,
                      modes=(int(move.dark),) if move.kind == "fire" and sea.silent(sea.boats[move.source]) else (),  # only where one is asked which
                      chance=bool(turned_up(sea, move)))

    def legal(self, game: DepthsGame, d: Decision) -> list[Action]:
        if self.decision(game) != d:
            return []
        listed = C.moves(game.sea)
        return [self.action(game.sea, m) for m in listed] + _why_not(game.sea, listed)

    def apply(self, game: DepthsGame, a: Action) -> Result:
        sea = game.sea
        move = _move(sea, a.id)
        if move is None:
            return Result(False, a.disabled_reason or "That cannot be done now")
        if move.kind in ("launch", "play"):
            who = C.to_move(sea)
            name = next(h.card.name for h in sea.sides[who].hand if h.id == move.source)
            game.plays[who][name] = game.plays[who].get(name, 0) + 1
        sea.events = game.last = []
        try:
            C.do(sea, move)
        finally:
            sea.events = None
        game.digest = hashlib.sha256(f"{game.digest}{a.id}{game.last}".encode()).hexdigest()
        return Result(True, events=tuple(e["kind"] for e in game.last))

    def view(self, game: DepthsGame, seat: str) -> View:
        from src.table.games.depths import board

        return View.of(seat, board(game, seat))

    def outcome(self, game: DepthsGame) -> Optional[Outcome]:
        sea = game.sea
        return None if sea.winner is None else Outcome(SEATS[sea.winner], f"The Flagship was sunk by {sea.cause}", sea.turn)

    def known_lists(self, game: DepthsGame) -> dict[str, list[str]]:
        """Each seat's thirty cards, by name."""
        lists = {}
        for i, seat in enumerate(SEATS):
            side = game.sea.sides[i]
            cards = [h.card for zone in (side.hand, side.library, side.wreck, side.standing) for h in zone]
            cards += [b.card for b in game.sea.of(i) if not b.is_flag and not b.has("token")]
            lists[seat] = sorted(c.name for c in cards)
        return lists

    def redeal(self, game: DepthsGame, seat: str, rng: random.Random) -> None:
        redeal(game.sea, SIDE[seat], rng)

    def facts(self, game: DepthsGame) -> dict[str, Any]:
        return {"p1": self.view(game, "p1").data, "p2": self.view(game, "p2").data,
                "libraries": [[h.card.name for h in s.library] for s in game.sea.sides]}


PORT = DepthsPort()
