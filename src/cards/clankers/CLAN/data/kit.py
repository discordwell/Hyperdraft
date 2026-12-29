"""Short ways to write a card, and the questions more than one card asks."""
from __future__ import annotations

from typing import Callable, Optional

from src.engine import clankers_core as C

Card = C.Card


def maker(ai: str) -> dict[str, Callable[..., Card]]:
    def chassis(name: str, cost: int, power: int, body: int, mounts: int, text: str = "", **more) -> Card:
        return Card(name, C.CHASSIS, ai, cost, power, body, mounts, text=text, **more)

    def part(kind: str) -> Callable[..., Card]:
        def make(name: str, cost: int, power: int, body: int, text: str = "", **more) -> Card:
            return Card(name, kind, ai, cost, power, body, text=text, **more)
        return make

    def program(name: str, cost: int, text: str, run: Callable, needs: Optional[Callable] = None, lacks: str = "", **on) -> Card:
        """``lacks``: why it cannot be run while ``needs`` finds nothing. ``whose`` robot it is for ("mine", "theirs", or "yard" for a part that lies there), and what one that it does nothing to is
        ``without``: that is said over it."""
        if needs in (my_robots, my_parts):
            on = {"whose": "mine", **on}
        if needs is my_parts:
            on = {"without": "It has no part", **on}
        return Card(name, C.PROGRAM, ai, cost, text=text, needs=needs, lacks=lacks or LACKS.get(needs, ""), on={"run": run, **on})

    def machine(name: str, cost: int, text: str, acts: tuple = (), **on) -> Card:
        return Card(name, C.MACHINE, ai, cost, text=text, acts=acts, on=on)

    return {"chassis": chassis, "weapon": part(C.WEAPON), "armour": part(C.ARMOUR), "gadget": part(C.GADGET),
            "program": program, "machine": machine}


# ---------------------------------------------------------------- what a card may be used on
def my_robots(s, i, r=None, p=None):
    return [o.id for o in s.seats[i].floor]


def my_parts(s, i, r=None, p=None):
    return [x.id for o in s.seats[i].floor for x in o.parts]


def their_robots(s, i, r=None, p=None):
    return [o.id for o in s.seats[1 - i].floor]


def sealed(r):
    """Its owner's opponent cannot get at it with a program."""
    return C.flag_on(r, "sealed")


def in_reach(s, i, r=None, p=None):
    """What a program of this seat may be used on: every robot but those of theirs that are sealed."""
    return [o.id for j, o in C.robots(s) if j == i or not sealed(o)]


def in_yard(s, i, r=None, p=None):
    return [o.id for o in s.yard]


LACKS = {my_robots: "You have no robot", my_parts: "No robot of yours has a part", in_reach: "There is no robot to use it on",
         in_yard: "No part lies in the yard"}


# ---------------------------------------------------------------- questions
def _room(s, i, p, rid=None):
    return [r for _, r in C.weld_targets(s, i, p.card) if rid is None or r.id == rid]


def _yard_options(s, q):
    """ctx: a robot's id, or nothing for any robot of yours."""
    rid = q.ctx[0] if q.ctx else None
    out = []
    for p in s.yard:
        for r in _room(s, q.seat, p, rid):
            out.append((f"{p.id}>{r.id}", f"{q.by}: weld {C.named(s, p.id)} from the yard on {C.named(s, r.id, q.seat)}"))
    return out + [("no", f"{q.by}: weld nothing")] if out else []


def _yard_do(s, q, pick):
    if pick == "no":
        return
    pid, rid = pick.split(">")
    p = next(p for p in s.yard if p.id == pid)
    s.yard.remove(p)
    C.weld(s, q.seat, C.find(s, rid)[1], p)


C.ASKS["from the yard"] = C.Asking("Weld a part from the yard, for nothing", _yard_options, _yard_do)


def weld_from_yard(s, i, by, *ctx):
    C.ask(s, i, "from the yard", by, *ctx)
