"""Minecraft for the table and the bots: ``GamePort`` over the pure core ``src.engine.minecraft_core``.

The game is a ``MinecraftGame``: a holder whose ``world`` the core changes in place, with a digest of the moves and
the cards each seat played. Seats are ``"p1"`` (core seat 0) and ``"p2"`` (core seat 1); the same words are the ids of
the two players' figures on the board.

A move's id is the core's act with colons: ``strike:a07:base``. How a hand makes it:

| Kind        | Source                         | Where it is put (``placement``) or on what (``targets``)        |
|-------------|--------------------------------|-----------------------------------------------------------------|
| ``mine``    | your figure                    | ``ground0..2``: that lane's ground                              |
| ``hit``     | your figure                    | ``base0..2`` (that column), ``torch0..2``, a mob, or the other figure ``p1``/``p2`` where it can be reached |
| ``strike``  | a mob                          | the same                                                        |
| ``work``    | a worker                       | ``ground0..2``                                                  |
| ``step``    | a mob                          | ``lane0..2``                                                    |
| ``play``    | a card in hand                 | ``lane0..2``, ``sq0..8`` (own base), ``foe0..8`` (the other base), a piece, or nothing |
| ``craft``   | ``torch``, ``wall``, ``sword`` | ``lane0..2``, ``sq0..8``, nothing for the sword                 |
| ``choose``  | the card that asks             | a piece, or ``sq0..8``                                          |
| ``end``     |                                |                                                                 |

``sq`` and ``foe`` are as the mover sees them. A monster refused for the light of torches names them as its ``targets``.
What a mob or you cannot strike now is there as a refused ``strike`` or ``hit``, aimed as a real one would be, with the reason.
"""
from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field
from typing import Any, Iterable, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.cards.minecraft import world as cards  # fills the core's cards
from src.engine import minecraft_core as C

SEATS = ("p1", "p2")
CAUSE = {"killed": "no health left and no Bed to wake in", "compleated": f"{C.OIL} oil: compleated"}


@dataclass
class MinecraftGame:
    world: C.World
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""
    _core_world_seat: Optional[str] = None  # ``core/fork.py``: the seat this copy was dealt again for

    def copied(self) -> "MinecraftGame":
        return MinecraftGame(self.world.copy(), [dict(p) for p in self.plays], self.digest, self._core_world_seat)


def new_game(decks: tuple[Iterable[str], Iterable[str]], seed: int) -> MinecraftGame:
    return MinecraftGame(C.new_world(decks, seed))


def act_id(act: tuple) -> str:
    return ":".join(str(part) for part in act if part is not None)


# ── words ───────────────────────────────────────────────────────────────────

def materials(amounts: Iterable[int]) -> str:
    return ", ".join(f"{n} {name}" for name, n in zip(C.MATERIALS, amounts) if n) or "nothing"


ROW = ("front", "middle", "back")


def title(w: C.World, pid: str) -> str:
    """A piece's name; with where it stands when its side has several of that name, and a number if that is not enough."""
    if pid not in w.pieces:
        return w.names.get(pid, pid)
    p = w.pieces[pid]
    name = p.card.name
    same = [q for q in w.pieces.values() if q.card.name == name and q.owner == p.owner]
    if len(same) == 1:
        return name
    if p.sq is not None:
        return f"{ROW[p.sq // 3]} {C.LANES[p.sq % 3]} {name}"
    near = sorted(q.id for q in same if q.lane == p.lane)
    return f"{C.LANES[p.lane]} {name}" + (f" {near.index(pid) + 1}" if len(near) > 1 else "")


def spot(place: str, whose: tuple[str, str]) -> str:
    """Where a place is: "in the cave", "on the front hills square of your base". ``whose``: the mover's, the other's."""
    n = int(place[-1])
    if place.startswith("lane"):
        return f"in the {C.LANES[n]}"
    return f"on the {ROW[n // 3]} {C.LANES[n % 3]} square of {whose[place.startswith('foe')]} base"


def _changes(w: C.World, after: C.World, me: int, aim: Optional[str] = None) -> str:
    """What an act did to health, in numbers, for ``me`` to read: what it was aimed at, then the other side, then your own.
    A semicolon stands between two of them: names have commas in them (Glissa, the Traitor)."""
    out = []
    for p in w.pieces.values():
        now = after.pieces.get(p.id)
        left = 0 if now is None else now.hp
        woke = "bed" in p.card.keys and after.seats[p.owner].deaths > w.seats[p.owner].deaths
        if left != p.hp and not woke:
            rank = 0 if p.id == aim else 1 if p.owner != me else 3
            comes_to = "back to hand" if now is None and p.id in after.seats[p.owner].hand else f"{p.hp} → {left}"
            out.append((rank, f"{'your ' if p.owner == me else ''}{title(w, p.id)} {comes_to}"))
    for seat in (1 - me, me):
        mine = seat == me
        a, b = w.seats[seat], after.seats[seat]
        if b.deaths > a.deaths:
            out.append((4 if mine else 2, f"{'you wake' if mine else 'they wake'} in the Bed at {b.hp}"))
        elif a.hp != b.hp:
            out.append((4 if mine else 2, f"{'your' if mine else 'their'} health {a.hp} → {max(0, b.hp)}"))
        if b.oil != a.oil:
            out.append((4 if mine else 2, f"{'your' if mine else 'their'} oil {a.oil} → {b.oil}"))
    unlit = [name for n, name in enumerate(C.LANES) if w.torch[n] and not after.torch[n]] if aim != "torch" else []
    if unlit:
        torches = f"torch in the {unlit[0]} goes" if len(unlit) == 1 else f"torches in {'all lanes' if unlit[2:] else f'the {unlit[0]} and the {unlit[1]}'} go"
        out.append((0, f"the {torches} out"))
    if after.over is not None:
        out.append((5, "you win" if after.over == me else "nobody wins" if after.over == 2 else "they win"))
    said = "; ".join(words for _, words in sorted(out, key=lambda x: x[0]))
    return f" ({said})" if said else ""


def label(w: C.World, act: tuple, after: C.World, reader: Optional[int] = None) -> str:
    """The act in words, for the seat that makes it or, with ``reader``, for the other one."""
    seat, kind = w.ask.seat if w.ask else w.me, act[0]
    me = seat if reader is None else reader
    own = me == seat
    whose = ("your", "their") if own else ("their", "your")
    words = _words_for(w, act, after, seat, me, own, whose, kind)
    return words[0].upper() + words[1:]


def _words_for(w: C.World, act: tuple, after: C.World, seat: int, me: int, own: bool, whose: tuple[str, str], kind: str) -> str:
    if kind == "end":
        return "End turn"
    got = tuple(max(0, now - was) for now, was in zip(after.seats[seat].mats, w.seats[seat].mats))  # with what a card adds to the ground's
    if kind == "mine":
        return f"Mine the {C.LANES[act[1]]}{' yourself' if own else ''}: {materials(got)}"
    if kind == "work":
        m = w.pieces[act[1]]
        return f"{title(w, m.id)} mines the {C.LANES[m.lane]}: {materials(got)}"
    if kind == "step":
        return f"{title(w, act[1])} steps from the {C.LANES[w.pieces[act[1]].lane]} to the {C.LANES[act[2]]}"
    if kind in ("strike", "hit"):
        lane, target = (act[1] if kind == "hit" else w.pieces[act[1]].lane), act[2]
        who = f"{'you' if own else 'they'} strike" if kind == "hit" else f"{title(w, act[1])} strikes"
        if target == "base":
            at = f"{whose[1]} base down the {C.LANES[lane]}"
        elif target == "torch":
            at = f"out the torch in the {C.LANES[lane]}"
        elif target == "you":
            at = ("the other player" if own else "you") + (f" in the {C.LANES[lane]}" if lane is not None else "")
        else:
            at = f"{whose[1]} {title(w, target)}"
            if kind == "hit" and w.pieces[target].lane is not None and w.pieces[target].lane != lane:
                at += f" in the {C.LANES[lane]}"
        return f"{who} {at}{_changes(w, after, me, target)}"
    if kind == "craft":
        made, cost = C.MADE[act[1]], materials(C.recipe_cost(w, seat, act[1]))
        return f"Craft a {made} {spot(act[2], whose)} for {cost}" if act[2] else f"Craft an {made} for {cost}: {whose[0]} strike deals {C.fist(after, seat)}"
    if kind == "play":
        name, at = w.names[act[1]], act[2]
        if at is None:
            return f"Play {name}{_changes(w, after, me)}"
        if at in w.pieces:
            return f"Play {name} on {whose[w.pieces[at].owner != seat]} {title(w, at)}{_changes(w, after, me, at)}"
        return f"Play {name} {spot(at, whose)}{_changes(w, after, me)}"
    source = w.names[w.ask.source]
    if act[1] == w.ask.source:
        return f"{source}: stay what it is"
    if act[1] in w.pieces:
        return f"{source}: choose {whose[w.pieces[act[1]].owner != seat]} {title(w, act[1])}"
    return f"{source}: a Wall {spot(act[1], whose)}"


def _hand_ground(act: tuple, w: C.World, seat: str) -> dict[str, Any]:
    """Source, placement and targets of an act, for a hand to make it."""
    kind = act[0]
    if kind == "end":
        return {}
    if kind == "mine":
        return {"source": seat, "placement": f"ground{act[1]}"}
    if kind == "work":
        return {"source": act[1], "placement": f"ground{w.pieces[act[1]].lane}"}
    if kind == "step":
        return {"source": act[1], "placement": f"lane{act[2]}"}
    if kind == "craft":
        return {"source": act[1], "placement": act[2]} if act[2] else {"source": act[1]}
    if kind in ("strike", "hit"):
        lane, source = (act[1], seat) if kind == "hit" else (w.pieces[act[1]].lane, act[1])
        if act[2] in ("base", "torch"):
            return {"source": source, "placement": f"{act[2]}{lane}"}
        return {"source": source, "targets": (SEATS[1 - SEATS.index(seat)] if act[2] == "you" else act[2],)}
    if kind == "choose":  # nothing to pick up: the places and mobs asked for are lit themselves
        if w.ask.source == act[1]:
            return {}
        return {"targets": (act[1],)} if act[1] in w.names else {"placement": act[1]}
    source, at = act[1], act[2]
    if at is None:
        return {"source": source}
    return {"source": source, "targets": (at,)} if at in w.names else {"source": source, "placement": at}


def turns_up(w: C.World, seat: int, e: dict[str, Any]) -> bool:
    """Whether what the core logged shows ``seat`` a card it did not know: one drawn, or one the other side loses unseen."""
    return e["is"] == "draw" or e["is"] == "discard" and e["seat"] != seat and e["id"] not in w.seats[e["seat"]].shown


class MinecraftPort:
    def heard(self, game: MinecraftGame, a: Action) -> str:
        """``a`` in words for the side that did not make it."""
        w = game.world
        act = next((x for x in C.legal(w, every=True) if act_id(x) == a.id), None)
        if act is None:
            return a.label
        after = w.copy()
        C.apply(after, act)
        return label(w, act, after, 1 - C.to_move(w))

    def decision(self, game: MinecraftGame) -> Optional[Decision]:
        w = game.world
        seat = C.to_move(w)
        return None if seat is None else Decision(SEATS[seat], "choice" if w.ask else "main")

    def legal(self, game: MinecraftGame, d: Decision) -> list[Action]:
        w = game.world
        seat = C.to_move(w)
        if seat is None or SEATS[seat] != d.seat:
            return []
        out, said = [], set()
        for act in C.legal(w, every=True):
            after = w.copy()
            if act[0] != "end":
                after.log = []
                C.apply(after, act)
            words = label(w, act, after)
            if words in said:  # a second copy of a card in hand
                words += f" (copy {sum(x.startswith(words) for x in said) + 1})"
            said.add(words)
            shows = any(turns_up(w, seat, e) for e in after.log or ())
            out.append(Action(act_id(act), words, "end_turn" if act[0] == "end" else act[0], chance=shows,
                              **_hand_ground(act, w, d.seat)))
        if not w.ask:
            out += self._refused(w, seat)
        return out

    def _refused(self, w: C.World, seat: int) -> list[Action]:
        """What the seat may want and cannot do now, with the reason."""
        out, s = [], w.seats[seat]
        able = {a[1] for a in C.legal(w, every=True) if a[0] in ("play", "strike", "work", "step", "craft")}
        for cid in s.hand:
            spec = w.card(cid)
            if cid in able:
                may = C.places(w, seat, spec) if spec.mob else ()
                out += [Action(f"no:{cid}:lane{n}", f"Play {spec.name} in the {name}", "play", source=cid, placement=f"lane{n}", disabled_reason=_why_not(s, spec))
                        for n, name in enumerate(C.LANES) if spec.mob and f"lane{n}" not in may and C.room(w, seat, n)]
                continue
            why, torches = why_not(w, seat, spec)
            out.append(Action(f"no:{cid}", f"Play {spec.name}", "play", source=cid, targets=torches, disabled_reason=why))
        for m in C.mobs(w, seat):
            if m.id not in able:
                why = "It came this turn" if m.fresh else "It is tired" if m.tired else "It has stepped this turn" if m.moved else not_mined(w, m) or "Nothing to do here"
                out.append(Action(f"no:{m.id}", f"{title(w, m.id)} acts", "strike", source=m.id, disabled_reason=why))
            else:
                out += self._cannot_strike(w, seat, m)
                if why := not_mined(w, m):
                    out.append(Action(f"no:work:{m.id}", f"{title(w, m.id)} mines the {C.LANES[m.lane]}", "work", source=m.id, placement=f"ground{m.lane}", disabled_reason=why))
        if s.acted:
            out.append(Action(f"no:{SEATS[seat]}", "You act", "hit", source=SEATS[seat], disabled_reason="You have acted this turn"))
        else:
            out += self._cannot_strike(w, seat, None)
            out += [Action(f"no:mine:{n}", f"Mine the {name}", "mine", source=SEATS[seat], placement=f"ground{n}", disabled_reason="It was mined this turn")
                    for n, name in enumerate(C.LANES) if s.mined[n]]
        for name in C.RECIPES:
            if name not in able:
                need = C.recipe_cost(w, seat, name)
                why = f"It costs {materials(need)}" if not C.affords(s, need) else "Your weapon is as good" if name == "sword" else "There is no place for it"
                out.append(Action(f"no:{name}", f"Craft {C.MADE[name]}", "craft", source=name, disabled_reason=why))
        return out

    def _cannot_strike(self, w: C.World, seat: int, m: Optional[C.Piece]) -> list[Action]:
        """What this mob, or without one you yourself, cannot strike now, made as a hand would make it, each with the reason."""
        out = []
        for what, why in out_of_reach(w, seat, m):
            lane = int(what[-1]) if what[:-1] in ("base", "torch") else None
            act = (("hit", lane) if m is None else ("strike", m.id)) + (what if lane is None else what[:-1],)
            aimed = _hand_ground(act, w, SEATS[seat]) | ({} if lane is None else {"placement": what})
            whom = "the other player" if what == "you" else what if lane is not None else title(w, what)
            out.append(Action(f"no:{act_id(act)}:{what}", f"{'You strike' if m is None else f'{title(w, m.id)} strikes'} {whom}", act[0],
                              **aimed, disabled_reason=why))
        return out

    def apply(self, game: MinecraftGame, a: Action) -> Result:
        w = game.world
        act = next((x for x in C.legal(w, every=True) if act_id(x) == a.id), None)
        if act is None:
            return Result(False, a.disabled_reason or "That is not a move now")
        if act[0] == "play":
            plays = game.plays[w.me]
            plays[w.names[act[1]]] = plays.get(w.names[act[1]], 0) + 1
        w.log = []
        C.apply(w, act)
        game.digest = hashlib.sha256(f"{game.digest}{a.id}".encode()).hexdigest()
        return Result(True, events=tuple(e["is"] for e in w.log))

    def view(self, game: MinecraftGame, seat: str) -> View:
        facts = self.facts(game)
        me = SEATS.index(seat)
        for i, s in enumerate(facts["seats"]):
            s["library"] = len(s["library"])
            if i != me:
                s["hand"] = [c if c in s["shown"] else "?" for c in s["hand"]]
        facts.pop("seed"), facts.pop("rolls")
        return View.of(seat, facts)

    def outcome(self, game: MinecraftGame) -> Optional[Outcome]:
        w = game.world
        if w.over is None:
            return None
        return Outcome(None if w.over == 2 else SEATS[w.over], CAUSE[w.cause], w.turn + 1)

    def known_lists(self, game: MinecraftGame) -> dict[str, list[str]]:
        names = game.world.names
        return {SEATS[s]: [n for c, n in names.items() if c[0] == "ab"[s]] for s in (0, 1)}

    def redeal(self, fork: MinecraftGame, seat: str, rng: random.Random) -> None:
        C.deal_hidden(fork.world, SEATS.index(seat), rng)

    def facts(self, game: MinecraftGame) -> dict[str, Any]:
        from src.table.keep import names_of  # a compiled class has no __slots__

        w = game.world
        return {
            "turn": w.turn, "me": w.me, "torch": list(w.torch), "grid": [list(g) for g in w.grid], "shift": w.shift, "fog": w.fog, "rush": w.rush,
            "ask": [w.ask.seat, w.ask.source, list(w.ask.options)] if w.ask else None, "over": w.over, "seed": w.seed, "rolls": w.rolls,
            "names": dict(w.names),
            "seats": [{k: sorted(v) if isinstance(v, frozenset) else list(v) if isinstance(v, (list, tuple)) else v
                       for k in sorted(names_of(C.Seat)) for v in (getattr(s, k),)} for s in w.seats],
            "pieces": [[p.id, p.card.name, p.owner, p.lane, p.sq, p.atk, p.hp, p.top, p.tired, p.moved, p.fresh, p.pump, p.frozen]
                       for p in w.pieces.values()],
        }


def guards_of(w: C.World, seat: int, lane: int, keys: frozenset = frozenset()) -> list[C.Piece]:
    """Who has to be struck before anything else down this lane."""
    return [w.pieces[t] for t in C.lane_targets(w, seat, lane, keys) if t in w.pieces and C.can_guard(w.pieces[t], keys)]


def out_of_reach(w: C.World, seat: int, m: Optional[C.Piece]) -> list[tuple[str, str]]:
    """What of the other side stands there and cannot be struck now by ``m``, or without it by the player's own hand, and why.
    Called as a strike calls it: ``base0..2``, ``torch0..2``, a piece, ``you``; every one of them is this or a legal move."""
    foe, them = 1 - seat, w.seats[1 - seat]
    bases, torches = [f"base{n}" for n in range(3)], [f"torch{n}" for n in range(3) if w.torch[n]]
    theirs = [p for p in w.pieces.values() if p.owner == foe and (p.lane is not None or p.sq is not None and w.grid[seat][p.sq] == p.id)]
    if m is not None and (C.power(w, m) <= 0 or m.lane is None):
        own = C.targets_of(w, m)
        why = "It has 0 attack and cannot strike" if C.power(w, m) <= 0 else "Inside their base it strikes only what stands beside it, or the player"
        near = [p for p in w.grid[foe] if p and w.pieces[p].owner == foe] if m.lane is None else []
        return [(x, why) for x in (*bases, *torches, *(p.id for p in theirs), *near, "you") if x not in own]
    keys = m.card.keys if m else frozenset()
    free = m is not None and "stalks" in keys and not C.lane_lit(w, m.lane)
    lanes = [m.lane] if m else [0, 1, 2]
    may = {n: C.lane_targets(w, seat, n, keys, free) for n in lanes}
    inside = C.intruders(w, seat, m.lane if m else None)

    def guarded(n: int) -> str:
        guards = guards_of(w, seat, n, keys)
        if guards[1:]:
            return f"Their mobs guard the {C.LANES[n]}. Strike them first."
        return f"{guards[0].card.name} guards {'every lane' if guards[0].lane != n else f'the {C.LANES[n]}'}. Strike it first."

    def bars(n: Optional[int]) -> str:
        return guarded(n) if n in may else f"It strikes only down its own lane, the {C.LANES[m.lane]}"

    out = [(f"base{n}", bars(n)) for n in range(3) if "base" not in may.get(n, ())]
    out += [(f"torch{n}", bars(n)) for n in range(3) if w.torch[n] and "torch" not in may.get(n, ())]
    for p in theirs:
        if p.id not in inside and not any(p.id in t for t in may.values()):
            out.append((p.id, "Nothing can strike it while it stands in the dark" if C.hidden(w, p) else bars(p.lane)))
    if not any("you" in t for t in may.values()):
        first = {n: C.column(w, foe, n, "climbs" in keys)[:1] for n in lanes if "base" in may[n]}  # what a strike at the base meets there
        bare = next((n for n in (1, 0, 2) if first.get(n) == []), None)
        if bare is not None:
            why = f"Strike their open base down the {C.LANES[bare]}: that hits them wherever they stand"
        elif them.out is not None:
            why = bars(them.out)
        elif first:
            why = f"Their {first.get(1, next(iter(first.values())))[0].card.name} stands in the way. Strike that first."
        else:
            why = guarded(1 if 1 in may else m.lane)
        out.append(("you", why))
    return out


def not_mined(w: C.World, m: C.Piece) -> Optional[str]:
    """Why this worker, which could act, cannot mine the ground it stands on now."""
    if "worker" not in m.card.keys or m.lane is None or m.fresh or m.tired or C.can_work(w, m):
        return None
    return "It was mined this turn" if w.seats[m.owner].mined[m.lane] else "It has stepped this turn" if m.moved else "Folk mine only where it is lit"


def why_not(w: C.World, seat: int, spec: C.Card) -> tuple[str, tuple[str, ...]]:
    """Why this card cannot be played now, and the torches (``torch0..2``) that alone keep it out."""
    s = w.seats[seat]
    if spec.kind == C.MONSTER and C.affords(s, spec.cost):
        torches = [n for n in range(3) if C.torchlit(w, n) and C.room(w, seat, n)]
        if torches:
            guards, many = [guards_of(w, seat, n) for n in torches], len(torches) > 1
            lit = f"torches light {'all lanes' if torches[2:] else ' and '.join(f'the {C.LANES[n]}' for n in torches)}" if many else f"a torch lights the {C.LANES[torches[0]]}"
            if not all(guards):
                do = "Strike one of them out first" if many else "Strike it out first"
            elif many:
                do = "Destroy who guards one of them, then strike it out"
            else:
                do = f"Destroy {'its guards' if guards[0][1:] else f'its guard, {guards[0][0].card.name}'}, then strike it out"
            return f"Monsters come only into the dark, and {lit}. {do}.", tuple(f"torch{n}" for n in torches)
    return _why_not(s, spec), ()


def _why_not(s: C.Seat, spec: C.Card) -> str:
    if not C.affords(s, spec.cost):
        short = [max(0, n - have) for n, have in zip(spec.cost, s.mats)]
        return f"You need {materials(short)} more"
    if spec.kind == C.EVENT:
        return "There is nothing to play it on"
    if spec.kind in (C.BLOCK, C.BUILDING):
        return "Your base is full"
    if spec.kind == C.FOLK:
        return "Folk come only where it is lit"
    return "Monsters come only where it is dark"


PORT = MinecraftPort()
