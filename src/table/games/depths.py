"""Depths on the table: four fleets, and the sea as one side sees it."""
from __future__ import annotations

from typing import Any, Optional

from src.ai.depths import registry
from src.ai.depths.port import HAND, PORT, SIDE, DepthsGame, named, price_of
from src.cards.depths.fleets import FLEETS, KEYWORDS
from src.engine import depths_core as C
from src.engine.depths_core import DEPTH_NAMES, Boat, Card, Sea
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from


def _printed(card: Card) -> dict[str, Any]:
    keys = [k for k in KEYWORDS if k in card.keys]
    return {"name": card.name, "kind": card.kind, "torpedoes": card.torpedoes, "sonar": card.sonar, "power": card.power,
            "hull": card.hull, "top": card.top, "floor": card.floor, "keys": [KEYWORDS[k][0] for k in keys],
            "text": card.text, "art": card.art}


def _aims(sea: Sea, boat: Boat, me: int) -> dict[str, Any]:
    """What this boat of mine would do to each enemy I can see, and which of theirs lie in the torpedo's way."""
    power, aims = sea.power(boat), {}
    quiet = sea.sides[me].unanswerable
    for other in sea.boats.values():
        if other.side == me or not sea.seen(other):
            continue
        low, high = sorted((boat.depth, other.depth))
        n = sea.reach(boat, other.depth, power)
        aims[other.id] = {"damage": n, "sinks": n >= other.left, "loss": power - n,
                          "guards": [] if quiet else [b.id for b in sea.boats.values() if b.side != me and b.loaded and low <= b.depth <= high]}
    return aims


def _shot(sea: Sea, me: int) -> Optional[dict[str, Any]]:
    """The torpedo under way, and what each boat that lies in its way would take and give back."""
    if sea.shot is None:
        return None
    shooter, target = sea.boats[sea.shot.shooter], sea.boats[sea.shot.target]
    n = sea.shot_reach(target.depth)
    guards = {}
    if shooter.side != me:
        for b in sea.guards():
            takes, back = sea.shot_reach(b.depth), sea.reach(b, shooter.depth)
            guards[b.id] = {"takes": takes, "sinks": takes >= b.left, "back": back, "sinks_it": back >= shooter.left}
    return {"from": shooter.id, "to": target.id, "power": sea.shot.power, "damage": n, "sinks": n >= target.left,
            "seen": sea.seen(shooter), "look": sea.price(shooter), "guards": guards}


def board(game: DepthsGame, seat: str) -> dict[str, Any]:
    sea, me = game.sea, SIDE[seat]
    cards: dict[str, Any] = {}

    def held(h: C.Held) -> str:
        cards[h.id] = {**_printed(h.card), "price": [h.card.torpedoes, h.card.sonar]}
        return h.id

    def floating(b: Boat) -> str:
        known, seen = b.side == me or b.known, sea.seen(b)
        shown: dict[str, Any] = {"depth": b.depth, "seen": seen, "known": known, "contact": b.contact, "damage": b.damage,
                                 "loaded": b.loaded, "paid": [b.card.torpedoes, b.card.sonar], "look": 0 if seen else sea.price(b),
                                 "flagship": b.is_flag}
        if known:
            shown = {**_printed(b.card), **shown, "power": sea.power(b), "left": b.left, "fresh": b.fresh, "moved": b.moved}
        else:
            shown.update(name=f"Contact {b.contact}", kind="dark")
        if b.side == me and b.card.kind == C.BOAT:
            shown["aims"] = _aims(sea, b, me)
        cards[b.id] = shown
        return b.id

    def side(i: int) -> dict[str, Any]:
        s, flag = sea.sides[i], sea.flagship(i)
        return {"flagship": flag.id, "hull": max(0, flag.left), "hull_max": flag.card.hull, "torpedoes": s.torpedoes,
                "sonar": s.sonar, "torpedoes_a_turn": C.TORPEDOES + C.DAWN_TORPEDOES * sea.light, "sonar_a_turn": C.SONAR,
                "hand": [held(h) for h in s.hand] if i == me else [], "hand_size": len(s.hand), "library": len(s.library),
                "boats": [floating(b) for b in sea.of(i)], "standing": [held(h) for h in s.standing],
                "wreck": [held(h) for h in s.wreck], "shots": s.shots, "unguarded": s.unanswerable}

    flares = {depth for depth, _ in sea.flares}
    depths = [{"name": DEPTH_NAMES[d], "lit": sea.lit[d], "look": 0 if sea.lit[d] else max(1, d - sea.light),
               "cold": d in sea.dark_layers, "flare": d in flares} for d in C.DEPTHS]
    return {"turn": sea.turn, "round": sea.round, "active": "you" if sea.active == me else "foe", "depths": depths,
            "light": sea.light, "light_sinks_in": C.LIGHT_EVERY - (sea.round - 1) % C.LIGHT_EVERY if sea.light < C.CRUSH else None,
            "room": C.ROOM, "cap": C.CAP, "you": side(me), "foe": side(1 - me), "shot": _shot(sea, me), "cards": cards}


def tell(game: DepthsGame, seat: str) -> str:
    """The position in words, for somebody who sees no board."""
    sea, me = game.sea, SIDE[seat]
    foe = 1 - me

    def boat(b: Boat) -> str:
        name = named(sea, b, me)
        if b.side != me and not b.known:
            return f"{name}: a dark shape, {price_of(b.card)} paid, {sea.price(b)} Sonar to look at" + (f", {b.damage} damage" if b.damage else "")
        keys = [KEYWORDS[k][0] for k in KEYWORDS if k in b.card.keys]
        marks = [", ".join(keys)] if keys else []
        marks += ["seen" if sea.seen(b) else "dark"]
        marks += ["loaded" if b.loaded else "no torpedo"]
        marks += ["launched this turn"] if b.fresh else []
        text = f" {b.card.text}" if b.card.text else ""
        return f"{name} {sea.power(b)}/{b.left} ({'; '.join(marks)}).{text}"

    def water(side: int) -> list[str]:
        return [f"  {DEPTH_NAMES[d]}{' (lit)' if sea.lit[d] else ''}: " + " | ".join(boat(b) for b in sea.of(side) if b.depth == d)
                for d in C.DEPTHS if any(b.depth == d for b in sea.of(side))]

    def purse(side: int) -> str:
        s = sea.sides[side]
        orders = f" Standing orders: {', '.join(h.card.name + ' (' + h.card.text + ')' for h in s.standing)}." if s.standing else ""
        return f"{s.torpedoes} Torpedoes, {s.sonar} Sonar, {len(s.hand)} cards in hand, {len(s.library)} left to draw.{orders}"

    lines = [f"Round {sea.round}, {'your' if sea.active == me else 'their'} turn. The light has reached {DEPTH_NAMES[sea.light]}"
             + (f" and sinks again in {C.LIGHT_EVERY - (sea.round - 1) % C.LIGHT_EVERY} rounds." if sea.light < C.CRUSH else "."),
             f"You: {purse(me)}", *water(me), f"Enemy: {purse(foe)}", *water(foe)]
    if sea.shot is not None:
        shooter, target = sea.boats[sea.shot.shooter], sea.boats[sea.shot.target]
        lines.append(f"A torpedo from {named(sea, shooter, me)} is on its way to {named(sea, target, me)}: "
                     f"{sea.shot_reach(target.depth)} damage.")
    lines.append("Your hand:")
    for h in sea.sides[me].hand:
        c = h.card
        body = f" {c.power}/{c.hull}, {DEPTH_NAMES[c.top]} to {DEPTH_NAMES[c.floor]}" if c.kind == C.BOAT else ""
        keys = [KEYWORDS[k][0] for k in KEYWORDS if k in c.keys]
        lines.append(f"  {c.name} ({price_of(c)}){body}. {' '.join([', '.join(keys) + '.'] * bool(keys) + [c.text])}".rstrip())
    return "\n".join(lines)


class Depths(TableGame):
    id, name, port, hand = "depths", "Depths", PORT, HAND

    def decks(self) -> list[Deck]:
        return [Deck(f.id, f.name, f.line, f.art) for f in FLEETS.values()]

    def first_match(self) -> tuple[str, str]:
        return "wolfpack", "silent"

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def board(self, game: DepthsGame, seat: str) -> dict[str, Any]:
        return board(game, seat)

    def tell(self, game: DepthsGame, seat: str) -> str:
        return tell(game, seat)

    def beats(self, before: DepthsGame, after: DepthsGame, action: Any, seat: str) -> list[dict[str, Any]]:
        """What happened inside the move, in order. A card's name is told only where the seat can know it."""
        me, hidden = SIDE[seat], []
        for event in after.last:
            e = dict(event)
            if e["kind"] == "draw":
                e = {"kind": "draw", "who": "you" if e["side"] == me else "foe"}
            elif "side" in e:
                e["who"] = "you" if e.pop("side") == me else "foe"
            hidden.append(e)
        return hidden


GAME = Depths()
