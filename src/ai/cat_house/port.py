"""Cats through the ``GamePort``: the rules of ``src/engine/cat_house.py`` with names for its moves.

The game is a ``House``. Seats are "p1" and "p2"; a cat's id is ``p1c07`` (its owner and its place in the deck list).
A move that shows its side something it could not see carries ``chance``: the second hand is dealt, a cat led under
the blanket is uncovered, or Gary Junior lies down and the other hand is open.

A move's label is for the side that makes it. ``heard`` is what the other side is told, which leaves a cat led under
the blanket unnamed; the ids are dealt with the cats (``registry.build_match``) and tell nothing.
"""
from __future__ import annotations

import hashlib
import json
import random
import re
from collections import Counter
from dataclasses import replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine import cat_house as E

SEATS = ("p1", "p2")
KIND = {E.LEAD: "main", E.ANSWER: "respond", E.PLACE: "choice", E.CHOOSE: "choice"}


def cat_id(cat: int) -> str:
    return f"p{cat // E.SIDE + 1}c{cat % E.SIDE:02d}"


def cat_no(cid: str) -> int:
    return (int(cid[1]) - 1) * E.SIDE + int(cid[3:])


def covered(h: E.House, me: int) -> bool:
    """Whether the cat on the floor is under the blanket for this side."""
    t = h.trick
    return (h.phase == E.ANSWER and h.leader != me and t.answer is None and E.unseen(h, t.lead)
            and not h.seen[me] >> t.lead & 1)


def shows_something(h: E.House, move: int) -> bool:
    """Whether the move uncovers something its side cannot see now: the cat under the blanket, a cat from a library, or
    their hand."""
    side = E.to_move(h)
    if h.phase == E.LEAD:
        return False
    if covered(h, side):
        return True
    after = h.copy()
    E.play(after, move)
    in_view = {h.trick.lead, h.trick.answer, after.trick.answer, *(c for s in (0, 1) for c, _ in E.cats_at(h, s))}
    return (len(after.library[0]) + len(after.library[1]) < len(h.library[0]) + len(h.library[1])
            or any(after.seen[side] >> c & 1 and not h.seen[side] >> c & 1 and c not in in_view for c in after.hand[1 - side]))


def heard(h: E.House, a: Action) -> str:
    """What the other side is told of a move taken in ``h``: to it, "their" couch is "your" couch."""
    if a.kind != "lead":
        return re.sub(r"\b(your|their)\b", lambda m: "your" if m[0] == "their" else "their", a.label)
    cat = cat_no(a.source)
    if not E.unseen(h, cat) or h.seen[1 - h.leader] >> cat & 1:
        return a.label
    return "Someone under a blanket" + ("" if h.cats[cat].power.hides_place else f", for the {a.placement}")


def goes(h: E.House, place: int) -> str:
    """Who of the two goes where once the winner has named the place: a cat too heavy to take walks home all the same."""
    after, t, winner = h.copy(), h.trick, h.trick.winner
    after.events = []
    E.play(after, place)
    at = {e["cat"]: e for e in after.events if e["kind"] in ("lies", "returns") or e["kind"] == "leaves" and e["place"] is None}
    to = [(at[c]["kind"], at[c]["side"], at[c].get("place")) for c in (t.best, t.other)]
    there = ("lies", winner, place)
    if to == [there, there]:
        return f"Both cats to the {E.PLACES[place]}"
    says = []
    for cat, (kind, side, where) in sorted(zip((t.best, t.other), to), key=lambda one: one[1][:2] != ("lies", winner)):
        how = ("runs off" if kind == "leaves" else "goes back to the hand" if kind == "returns"
               else f"to the {E.PLACES[where]}" if side == winner
               else "goes home" if where == place else f"goes home to the {E.PLACES[where]}")
        says.append(f"{h.cats[cat].name} {how}")
    return ", ".join(says)


def action(h: E.House, move: int) -> Action:
    phase, chance = h.phase, shows_something(h, move)
    if phase == E.LEAD:
        cat, place = move >> 2, E.PLACES[move & 3]
        return Action(f"lead:{cat_id(cat)}:{place}", f"{h.cats[cat].name} for the {place}", "lead", source=cat_id(cat),
                      placement=place, chance=chance)
    if phase == E.ANSWER:
        cat = move >> 2
        return Action(f"answer:{cat_id(cat)}", f"{h.cats[cat].name} answers", "answer", source=cat_id(cat), chance=chance)
    if phase == E.PLACE:
        place = E.PLACES[move]
        return Action(f"place:{place}", goes(h, move), "place", placement=place, chance=chance)
    best = h.trick.best
    choice, decline = h.cats[best].power.offers
    home = [c for c in (best, h.trick.other) if (h.where(c) or (None,))[0] == h.trick.winner]
    both = "them" if len(home) != 1 else "him" if home[0] == best else h.cats[home[0]].name
    if move == E.PASS:
        return Action("pass", decline.format(both=both), "pass", chance=chance)
    cat, to = move >> 2, E.PLACES[move & 3]
    _, place = h.where(cat)
    moves = "{to}" in choice
    label = choice.format(cat=h.cats[cat].name, place=E.PLACES[place], to=to, both=both if len(home) != 1 else f"only {both}")
    return Action(f"choose:{cat_id(cat)}" + (f":{to}" if moves else ""), label, "choose", source=cat_id(cat),
                  placement=to if moves else None, chance=chance)


def move_of(h: E.House, a: Action) -> Optional[int]:
    """The engine's move for an action id, or None when it names none now."""
    kind, _, rest = a.id.partition(":")
    if kind == "pass":
        move = E.PASS
    elif kind == "place":
        move = E.PLACES.index(rest) if rest in E.PLACES else None
    else:
        cid, _, place = rest.partition(":")
        move = 4 * cat_no(cid) + (E.PLACES.index(place) if place else 0)
    wanted = {"lead": E.LEAD, "answer": E.ANSWER, "place": E.PLACE, "choose": E.CHOOSE, "pass": E.CHOOSE}.get(kind)
    return move if wanted == h.phase and move in E.legal(h) else None


def _told_apart(moves: list[Action], side: int) -> list[Action]:
    """Two cats of one name, one from either deck, say which is which."""
    many = Counter(m.label for m in moves)
    return [m if many[m.label] == 1 else replace(m, label=f"{m.label}, the one from {'your' if cat_no(m.source) // E.SIDE == side else 'their'} deck")
            for m in moves]


class CatsPort:
    def decision(self, game: E.House) -> Optional[Decision]:
        side = E.to_move(game)
        return None if side is None else Decision(SEATS[side], KIND[game.phase])

    def legal(self, game: E.House, d: Decision) -> list[Action]:
        side = E.to_move(game)
        if side is None or SEATS[side] != d.seat:
            return []
        return _told_apart([action(game, m) for m in E.legal(game)], side)

    def apply(self, game: E.House, a: Action) -> Result:
        move = move_of(game, a)
        if move is None:
            return Result(False, "That is not a move now")
        game.events = []
        E.play(game, move)
        return Result(True, events=tuple(e["kind"] for e in game.events))

    def view(self, game: E.House, seat: str) -> View:
        """What the seat may see, as plain values."""
        h, me = game, SEATS.index(seat)
        t = h.trick
        hidden = covered(h, me)
        secret = hidden and h.cats[t.lead].power.hides_place
        ids = lambda cats: [cat_id(c) for c in cats]
        return View.of(seat, {
            "round": h.round, "phase": h.phase, "leader": SEATS[h.leader], "again": h.again,
            "lead": None if t.lead is None or hidden else cat_id(t.lead), "covered": hidden,
            "place": None if t.place is None or secret else E.PLACES[t.place],
            "answer": None if t.answer is None else cat_id(t.answer),
            "hand": ids(sorted(h.hand[me])), "their_hand": len(h.hand[1 - me]),
            "seen": ids(sorted(c for c in h.hand[1 - me] if h.seen[me] >> c & 1)),
            "library": [len(x) for x in h.library], "bonus": list(h.bonus), "next": list(h.next),
            "houses": [[ids(cats) for cats in side] for side in h.lie], "gone": ids(h.gone),
            "scores": [E.score(h, 0), E.score(h, 1)],
        })

    def outcome(self, game: E.House) -> Optional[Outcome]:
        if game.phase != E.OVER:
            return None
        a, b = E.score(game, 0), E.score(game, 1)
        if a == b:
            return Outcome(None, f"{a} points each", E.ROUNDS)
        return Outcome(SEATS[0 if a > b else 1], f"{max(a, b)} points to {min(a, b)}", E.ROUNDS)

    def known_lists(self, game: E.House) -> dict[str, list[str]]:
        return {seat: [c.name for i, c in game.cats.items() if i // E.SIDE == side] for side, seat in enumerate(SEATS)}

    def redeal(self, fork: E.House, seat: str, rng: random.Random) -> None:
        E.redeal(fork, SEATS.index(seat), rng)

    def facts(self, game: E.House) -> dict[str, Any]:
        return {"p1": self.view(game, "p1").facts, "p2": self.view(game, "p2").facts, "library": game.library}


PORT = CatsPort()


def digest(game: E.House) -> str:
    t = game.trick
    return hashlib.sha256(json.dumps([game.round, game.phase, game.leader, t.lead, t.place, t.answer, game.hand,
                                      game.library, game.lie, game.bonus, game.gone]).encode()).hexdigest()
