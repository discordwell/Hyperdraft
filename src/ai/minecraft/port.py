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
| ``choose``  | the card that asks             | a piece, a card of the other hand, or ``sq0..8``                |
| ``end``     |                                |                                                                 |

``sq`` and ``foe`` are as the mover sees them.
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
SHOWS = ("draw", "look")  # what the core logs when a seat turns something up
CAUSE = {"killed": "no health left and no Bed to wake in", "compleated": f"{C.OIL} oil: compleated"}


@dataclass
class MinecraftGame:
    world: C.World
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""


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


def spot(place: str) -> str:
    """Where a place is: "in the cave", "on the front hills square of your base"."""
    n = int(place[-1])
    if place.startswith("lane"):
        return f"in the {C.LANES[n]}"
    return f"on the {ROW[n // 3]} {C.LANES[n % 3]} square of {'their' if place.startswith('foe') else 'your'} base"


def _changes(w: C.World, after: C.World, me: int, aim: Optional[str] = None) -> str:
    """What an act did to health, in numbers: what it was aimed at, then the other side, then your own."""
    out = []
    for p in w.pieces.values():
        now = after.pieces.get(p.id)
        left = 0 if now is None else now.hp
        if left != p.hp:
            rank = 0 if p.id == aim else 1 if p.owner != me else 3
            out.append((rank, f"{'your ' if p.owner == me else ''}{title(w, p.id)} {p.hp} → {left}"))
    for seat in (1 - me, me):
        mine = seat == me
        a, b = w.seats[seat], after.seats[seat]
        if b.deaths > a.deaths:
            out.append((4 if mine else 2, f"{'you wake' if mine else 'they wake'} in the Bed at {b.hp}"))
        elif a.hp != b.hp:
            out.append((4 if mine else 2, f"{'your' if mine else 'their'} health {a.hp} → {max(0, b.hp)}"))
        if b.oil != a.oil:
            out.append((4 if mine else 2, f"{'your' if mine else 'their'} oil {a.oil} → {b.oil}"))
    if after.over is not None:
        out.append((5, "you win" if after.over == me else "nobody wins" if after.over == 2 else "you lose"))
    return ", ".join(words for _, words in sorted(out, key=lambda x: x[0]))


def label(w: C.World, act: tuple, after: C.World) -> str:
    me, kind = w.ask.seat if w.ask else w.me, act[0]
    if kind == "end":
        return "End turn"
    if kind == "mine":
        return f"Mine the {C.LANES[act[1]]} yourself: {materials(C.yields(w, me, act[1]))}"
    if kind == "work":
        m = w.pieces[act[1]]
        return f"{title(w, m.id)} mines the {C.LANES[m.lane]}: {materials(C.yields(w, me, m.lane, m))}"
    if kind == "step":
        return f"{title(w, act[1])} steps from the {C.LANES[w.pieces[act[1]].lane]} to the {C.LANES[act[2]]}"
    if kind in ("strike", "hit"):
        who, lane, target = ("You", act[1], act[2]) if kind == "hit" else (title(w, act[1]), w.pieces[act[1]].lane, act[2])
        verb = "strike" if kind == "hit" else "strikes"
        if target == "base":
            at = f"their base down the {C.LANES[lane]}"
        elif target == "torch":
            at = f"out the torch in the {C.LANES[lane]}"
        elif target == "you":
            at = "the other player" + (f" in the {C.LANES[lane]}" if lane is not None else "")
        else:
            at = f"their {title(w, target)}"
            if kind == "hit" and w.pieces[target].lane is not None and w.pieces[target].lane != lane:
                at += f" in the {C.LANES[lane]}"
        did = _changes(w, after, me, target)
        return f"{who} {verb} {at}" + (f" ({did})" if did else "")
    if kind == "craft":
        cost = materials(C.recipe_cost(w, me, act[1]))
        made = C.MADE[act[1]]
        return f"Craft a {made} {spot(act[2])} for {cost}" if act[2] else f"Craft an {made} for {cost}: your strike deals {C.card(made).atk}"
    if kind == "play":
        name, at = w.names[act[1]], act[2]
        if at is None:
            did = _changes(w, after, me)
            return f"Play {name}" + (f" ({did})" if did else "")
        if at in w.pieces:
            did = _changes(w, after, me, at)
            return f"Play {name} on {'your' if w.pieces[at].owner == me else 'their'} {title(w, at)}" + (f" ({did})" if did else "")
        return f"Play {name} {spot(at)}"
    source = w.names[w.ask.source]
    if act[1] in w.pieces:
        return f"{source}: choose {'your' if w.pieces[act[1]].owner == me else 'their'} {title(w, act[1])}"
    if act[1] in w.names:
        return f"{source}: choose {w.names[act[1]]} from their hand"
    return f"{source}: a Wall {spot(act[1])}"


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
    source, at = (act[1], act[2]) if kind == "play" else (w.ask.source, act[1])
    if at is None:
        return {"source": source}
    return {"source": source, "targets": (at,)} if at in w.names else {"source": source, "placement": at}


class MinecraftPort:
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
            words = words[0].upper() + words[1:]
            if words in said:  # a second copy of a card in hand
                words += f" (copy {sum(x.startswith(words) for x in said) + 1})"
            said.add(words)
            shows = any(e["is"] in SHOWS for e in after.log or ())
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
                continue
            out.append(Action(f"no:{cid}", f"Play {spec.name}", "play", source=cid, disabled_reason=why_not(w, seat, spec)))
        for m in C.mobs(w, seat):
            if m.id not in able:
                why = "It came this turn" if m.fresh else "It is tired" if m.tired else "It has stepped this turn" if m.moved else "Nothing to do here"
                out.append(Action(f"no:{m.id}", f"{title(w, m.id)} acts", "strike", source=m.id, disabled_reason=why))
        if s.acted:
            out.append(Action(f"no:{SEATS[seat]}", "You act", "hit", source=SEATS[seat], disabled_reason="You have acted this turn"))
        for name in C.RECIPES:
            if name not in able:
                need = C.recipe_cost(w, seat, name)
                why = f"It costs {materials(need)}" if not C.affords(s, need) else "Your weapon is as good" if name == "sword" else "There is no place for it"
                out.append(Action(f"no:{name}", f"Craft {C.MADE[name]}", "craft", source=name, disabled_reason=why))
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
        w = game.world
        return {
            "turn": w.turn, "me": w.me, "torch": list(w.torch), "grid": [list(g) for g in w.grid], "shift": w.shift, "fog": w.fog,
            "ask": [w.ask.seat, w.ask.source, list(w.ask.options)] if w.ask else None, "over": w.over, "seed": w.seed, "rolls": w.rolls,
            "names": dict(w.names),
            "seats": [{k: sorted(v) if isinstance(v, frozenset) else list(v) if isinstance(v, (list, tuple)) else v
                       for k in C.Seat.__slots__ for v in (getattr(s, k),)} for s in w.seats],
            "pieces": [[p.id, p.card.name, p.owner, p.lane, p.sq, p.atk, p.hp, p.top, p.tired, p.moved, p.fresh, p.pump, p.frozen]
                       for p in w.pieces.values()],
        }


def why_not(w: C.World, seat: int, spec: C.Card) -> str:
    """Why this card cannot be played now."""
    s = w.seats[seat]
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
