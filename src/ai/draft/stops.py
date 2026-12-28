"""When a person at the table is asked in the middle of things: where an answer now is better than the same answer later.

The core stops a seat at every moment that one of its cards is for (``draft_core.worth_asking``), which is right for a bot.
A person who is asked that often clicks and does not play, so for their seat the port waves the rest on (``port.go_on``).
They are asked

    stack    when they can counter it, when it is aimed at something of theirs, and when what they hold would do less
             once it has happened: then it is played out both ways (``better_now``)
    attack   always
    blocks   of their own attack, unless it wins as it stands; of the other side's when a card does more now than after the blows, but not
             again when nobody blocks and the attack is still what they let through (``scene``)
    end      always: their mana comes back next

and, with "Ask me" (``Game.wary``), whenever they could answer, before an attack of the other side too. Magic's own sense
for this (``src/ai/mtg/stops.py``) reads the words on the cards, because a copy of its engine is slow; a copy of this core
is not, so here nothing is guessed."""
from __future__ import annotations

import random
from typing import Optional

from src.ai.draft.bot import LEVELS, Mind, sensible
from src.ai.draft.value import value
from src.engine import draft_core as D

WORTH = 0.5     # points (``value``): what an answer has to lose by waiting


def asks(g: D.Game, waved: tuple = ()) -> bool:
    """Whether the seat that could answer now is asked. ``waved``: the attack it last let through."""
    seat, window = g.ask.seat, g.ask.window
    if g.wary >> seat & 1 or window in ("attack", "end") or window == "blocks" and seat == g.active and not _won(g):
        return True
    if window == "blocks" and seat == g.active:
        return False
    moves = D.priority_moves(g, seat, window)
    if window == "stack":
        top = g.stack[-1]
        if any(top.id in m[3] for m in moves) or any(t is not None and _owned(g, t[0], seat) for t in top.tg):
            return True
    elif waved == scene(g) and not any(g.blk.values()):
        return False
    return better_now(g, seat, moves)


def scene(g: D.Game) -> tuple:
    """An attack that nobody blocks, as the one it is aimed at sees it: who comes, how big, and the life it leaves. The
    first strikes change nothing in that."""
    vw = D.view(g)
    come = [(i, vw[i].p, vw[i].t, vw[i].kw) for i in g.att if i in vw]
    left = g.life[1 - g.active] - sum(max(0, p) * (("double strike" in kw) + (i not in g.fs)) for i, p, _, kw in come)
    return g.turn, left, tuple(come)


def _won(g: D.Game) -> bool:
    """Whether the attack wins as it stands, with nobody doing anything more. Whatever the other side still does puts it to its attacker again."""
    h, seat = D.clone(g), g.active
    while h.over is None and h.ask is not None and h.ask.kind == "respond":
        D.apply(h, D.PASS)
    return h.over == seat


def _owned(g: D.Game, ref: str, seat: int) -> bool:
    """A card or a spell of this seat's; not the player: what an answer is worth to them is played out."""
    if D.is_player(ref):
        return False
    return any(it.id == ref and it.ctl == seat for it in g.stack) or ref in g.obj and g.obj[ref].ctl == seat


def better_now(g: D.Game, seat: int, moves: list[tuple]) -> bool:
    """Whether one of these answers leaves more when it is given now than when it is given once this has happened. Where two block one and the
    attacker has yet to say whom it hits first, each of them may be the one."""
    hit = [b for a in g.att for b in D.unsorted(g, a)] if seat != g.active else []
    return any(_better_now(g, seat, moves, first) for first in hit or [None])


def _better_now(g: D.Game, seat: int, moves: list[tuple], first: Optional[str]) -> bool:
    mind = Mind(g, seat, LEVELS["regular"], random.Random(f"{g.turn}:{g.count}"))    # it sees what the seat sees

    def rest(h: D.Game, asked: bool = False) -> D.Game:
        """``h`` played on in place to somebody's next decision (``asked``: or the seat's next chance to answer)."""
        while (a := h.ask) is not None and a.kind not in ("main", "attack", "block") and not (asked and a.kind == "respond"):
            D.apply(h, D.PASS if a.kind == "respond" else ("pick", first if a.window == "order" and first in a.options else mind.quick(h, a)))
        return h

    def worth(h: D.Game) -> float:
        return value(rest(h), seat, mind.known)

    let = rest(mind.after(mind.root, D.PASS), asked=True)
    nothing = worth(D.clone(let))
    if let.ask is not None:
        let.ask = D.Ask(seat, "respond", window="stack")
    still = set() if let.ask is None else set(D.priority_moves(let, seat))
    meant = set(sensible(g, seat, moves))
    for move in moves:
        if move not in still and move in meant:
            return True
        now = worth(mind.after(mind.root, move))
        later = worth(mind.after(let, move)) if move in still else nothing
        if now > max(later, nothing) + WORTH:
            return True
    return False
