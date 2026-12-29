"""Depths on the table: four fleets, and the sea as one side sees it."""
from __future__ import annotations

import random
import re
import time
from collections import Counter
from typing import Any, Optional, Sequence

from src.ai.core.fork import as_world
from src.ai.core.port import Action, Decision, Result
from src.ai.core.seeds import bot_rng
from src.ai.depths import registry
from src.ai.depths.port import PORT, SIDE, DepthsGame, guessed, heard, hull_left, in_the_way, landed, move_id, torpedo_damage, turned_up
from src.ai.depths.think import END, Effort, Thinker, answered, carry_on, is_now, play_out, quick_move, redeal, shapes_of
from src.ai.depths.win import Win, can_guard, could_be, doomed
from src.cards.depths.fleets import FLEETS, KEYWORDS
from src.cards.depths.fleets.cards import CARDS
from src.engine import depths_core as C
from src.engine.depths_core import DEPTH_NAMES, Boat, Card, Held, Move, Sea
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.sides import across
from src.table.telling import short, value

LOOK = Effort(beam=10, ends=20, worlds=3, steps=12, rolls=120, wins=1500)  # for the lines that a guest's four seconds are spent on
#: Turns that a line is played on for, and judged there. Of the chances that 0 to 8 turns tell for 480 positions of Hard against Hard,
#: one turn's come nearest to who won (mean square .160; three .164, eight .199), and it is the cheapest.
AHEAD = 1
SIGHT = 1000  # positions looked into for a win that a turn would leave them
REPLY = 40  # the same for a win they may have after a line, in one deal
BLOW = 20  # hull that one turn may cost a Flagship: in lost matches 8 to 19 went in one
GUESSES = 200  # deals from which a guest is told what a dark shape may be


def _printed(card: Card, mine: bool) -> dict[str, Any]:
    """What is printed. One of the other side's brings ``across`` as well: its words with "you" for whoever reads them."""
    keys = [k for k in KEYWORDS if k in card.keys]
    face = {"name": card.name, "kind": card.kind, "torpedoes": card.torpedoes, "sonar": card.sonar, "power": card.power,
            "hull": card.hull, "top": card.top, "floor": card.floor, "keys": [KEYWORDS[k][0] for k in keys],
            "text": card.text, "art": card.art}
    return face if mine or not (turned := card.across or across(card.text)) else face | {"across": turned}


def _there(sea: Sea, held: Held, me: int) -> list[Optional[dict[str, Any]]]:
    """What a boat of my hand will be at each depth once it is launched there, by all that I know: its power, its hull,
    whether its torpedo lies ready, and whether the other side sees it. None where it cannot go. A shape that I do not know tells nothing."""
    there: list[Optional[dict[str, Any]]] = []
    for depth in C.DEPTHS:
        if not held.card.top <= depth <= held.card.floor or not sea.has_room(me, depth):
            there.append(None)
            continue
        after, boat = sea, Boat(held.id, held.card, me, depth)
        if any(b.side != me and b.known and b.depth == depth and "visitor" in b.card.on for b in sea.boats.values()):
            after = sea.copy()
            after.boats = {i: b for i, b in after.boats.items() if b.side == me or b.known}
            boat = after.put(me, held.card, depth, held.id)
        gone = after is not sea and boat.id not in after.boats
        there.append({"power": after.power(boat), "left": 0 if gone else max(0, boat.left), "loaded": boat.loaded, "seen": after.seen(boat)})
    return there


def _waits(sea: Sea, boat: Boat) -> bool:
    """Whether its torpedo lies ready and may not be fired yet: it was launched this turn. On the other side's turn it may guard."""
    return boat.card.kind == C.BOAT and boat.loaded and sea.active == boat.side and boat.fresh and not boat.has("quick")


def _steps_in(sea: Sea, id_: str) -> bool:
    """Whether this boat can guard on the other side's turn as it lies now: one that has fired cannot, nor one that is gone."""
    boat = sea.boats.get(id_)
    return boat is not None and boat.loaded and can_guard(boat.card)


def _next(sea: Sea, me: int, side: int, card: Card, boat: Optional[Boat] = None) -> Optional[dict[str, Any]]:
    """What a card that lies there will do by itself when its moment comes next (the start or the end of its side's turn), if nothing
    changes until then: made by doing it on a copy. ``hits``: damage to the Flagship across, ``most`` of it where a dark shape may be a
    boat or a mine; ``power`` it gains; ``boats`` it launches, 0 where its depth is full. A mine: the damage it does to whoever lies at its depth then. None: nothing
    with a number."""
    effect = card.on.get("start") or card.on.get("end")
    if effect is None or card.kind == C.MINE:
        return {"mine": card.n} if effect is not None else None
    doubt = [(shape.id, kinds) for shape in shapes_of(sea, side) if len(kinds := {c.kind: c for c in could_be(sea, shape)}) > 1] if side != me else []
    found = []
    for kind in (C.MINE, C.BOAT) if doubt else (None,):
        then = sea.copy()
        for id_, kinds in doubt:
            is_now(then.boats[id_], kinds[kind], sea.turn)
        flag = then.flagship(1 - side)
        was, power, boats = flag.left, then.power(then.boats[boat.id]) if boat else 0, len(then.of(side))
        effect(then, then.boats[boat.id] if boat else side)
        found.append({"hits": was - flag.left, "power": then.power(then.boats[boat.id]) - power if boat else 0, "boats": len(then.of(side)) - boats})
    does = {what: n for what, n in found[0].items() if n or (what == "hits" and boat is None)}
    if found[-1]["hits"] > found[0]["hits"]:
        does["most"] = found[-1]["hits"]
    if boat and not does:  # it would launch one, had it room: its sign went away without a word (F8, 2026-12-29)
        alone = sea.copy()
        for other in alone.of(side):
            if other.id != boat.id and not other.is_flag:
                del alone.boats[other.id]
        has = len(alone.of(side))
        effect(alone, alone.boats[boat.id])
        if len(alone.of(side)) > has:
            does["boats"] = 0
    return does or None


def _aims(sea: Sea, boat: Boat, me: int) -> dict[str, Any]:
    """What this boat of mine would do to each enemy it can fire at if nobody steps in, and what comes of it when one of theirs in the
    torpedo's way does: None for a dark shape, which may be anything."""
    power, aims = sea.power(boat), {}
    if sea.active != me or sea.shot is not None or not boat.loaded or _waits(sea, boat):
        return aims
    for other in sea.boats.values():
        if other.side == me or not sea.seen(other):
            continue
        n = sea.reach(boat, other.depth, power)
        if not n:
            continue
        fire = Move("fire", boat.id, (other.id,))
        fired = sea.copy()  # firing may do something of its own before anybody answers
        C.do(fired, fire)
        aims[other.id] = {"damage": n, "loss": power - n, "hull_left": hull_left(sea, landed(sea, fire), me),
                          "guards": {**{b.id: None for b in in_the_way(sea, boat, other) if not b.known}, **_answers(sea, fired, me)}}
    return aims


def _answers(before: Sea, fired: Sea, me: int) -> dict[str, Any]:
    """What comes of the torpedo under way in ``fired`` for each boat that I know and that can step in: what it takes, what
    it fires back, and the hull that every boat is then left with whose hull is another than ``before``."""
    if fired.shot is None:
        return {}
    shooter, guards = fired.shot.shooter, {}
    for b in fired.guards():
        if b.side == me or before.boats[b.id].known:
            after = landed(fired, Move("guard", b.id, (shooter,)))
            guards[b.id] = {"takes": torpedo_damage(after, b.id), "back": torpedo_damage(after, shooter), "hull_left": hull_left(before, after, me)}
    return guards


def _shot(sea: Sea, me: int) -> Optional[dict[str, Any]]:
    """The torpedo under way: what comes of it if nobody steps in, and if one of my boats that can does."""
    if sea.shot is None:
        return None
    shooter, target = sea.boats[sea.shot.shooter], sea.boats[sea.shot.target]
    return {"from": shooter.id, "to": target.id, "power": sea.shot.power, "damage": sea.shot_reach(target.depth),
            "hull_left": hull_left(sea, landed(sea, Move("let")), me), "seen": sea.seen(shooter), "look": sea.price(shooter),
            "guards": _answers(sea, sea, me) if shooter.side != me else {}}


def board(game: DepthsGame, seat: str) -> dict[str, Any]:
    sea, me = game.sea, SIDE[seat]
    cards: dict[str, Any] = {}

    def held(h: C.Held, mine: bool) -> str:
        cards[h.id] = {**_printed(h.card, mine), "price": [h.card.torpedoes, h.card.sonar], "waits": h.card.kind == C.BOAT and "quick" not in h.card.keys}
        return h.id

    def in_hand(h: C.Held) -> str:
        held(h, True)
        if h.card.kind == C.BOAT:
            cards[h.id]["there"] = _there(sea, h, me)
        return h.id

    def floating(b: Boat) -> str:
        known, seen = b.side == me or b.known, sea.seen(b)
        shown: dict[str, Any] = {"depth": b.depth, "seen": seen, "known": known, "contact": b.contact, "damage": b.damage,
                                 "loaded": b.loaded, "paid": [b.card.torpedoes, b.card.sonar], "look": 0 if seen else sea.price(b),
                                 "flagship": b.is_flag}
        if known and "visitor" in b.card.on:
            shown["finds_visitors"] = True
        if known:
            printed = _printed(b.card, b.side == me)
            if not b.fresh:  # used up
                printed["keys"] = [k for k in printed["keys"] if k != KEYWORDS["quick"][0]]
            shown = {**printed, **shown, "power": sea.power(b), "left": b.left, "fresh": b.fresh, "moved": b.moved, "waits": _waits(sea, b)}
            if does := _next(sea, me, b.side, b.card, b):
                shown["next"] = does
        else:
            shown.update(name=f"Contact {b.contact}", kind="dark")
        if b.side == me and b.card.kind == C.BOAT:
            shown["aims"], shown["dive"], shown["they_know_it"] = _aims(sea, b, me), sea.dive_price(me), b.known
            shown["steps_in"] = _steps_in(sea, b.id)
        cards[b.id] = shown
        return b.id

    def standing(h: C.Held, i: int) -> str:
        held(h, i == me)
        if does := _next(sea, me, i, h.card):
            cards[h.id]["next"] = does
        if "all pack" in h.card.keys:  # what was laid this turn counts from the next one on
            alike = [x.id for x in sea.sides[i].standing if "all pack" in x.card.keys]
            cards[h.id]["waits"] = alike.index(h.id) >= len(alike) - sea.sides[i].pending
        if h.card.aim == "depth":  # it lies there, and says so where it asked for a depth
            nth = [x.id for x in sea.sides[i].standing if x.card.aim == "depth"].index(h.id)
            at = [depth for depth, whose in sea.cold if whose == i][nth]
            there = f"It lies at {'the ' if at == C.SURFACE else ''}{DEPTH_NAMES[at]}."
            shown = cards[h.id]
            shown.update({"at": at}, **{key: re.sub(r"^(Choose|They choose) a depth\.", there, shown[key]) for key in ("text", "across") if key in shown})
        return h.id

    def side(i: int) -> dict[str, Any]:
        s, flag = sea.sides[i], sea.flagship(i)
        return {"flagship": flag.id, "flagship_at": f"depth_{flag.depth}", "hull": max(0, flag.left), "hull_max": flag.card.hull, "torpedoes": s.torpedoes,
                "sonar": s.sonar, "torpedoes_a_turn": C.TORPEDOES, "sonar_a_turn": C.SONAR,
                "hand": [in_hand(h) for h in s.hand] if i == me else [], "hand_size": len(s.hand), "library": len(s.library),
                "boats": [floating(b) for b in sea.of(i)], "standing": [standing(h, i) for h in s.standing],
                "wreck": [held(h, i == me) for h in s.wreck], "shots": s.shots, "unguarded": s.unanswerable}

    you, home = side(me), sea.flagship(me).depth
    # For the tutorial: the boats of this hand that could take a hit for the Flagship once they lie as deep as it does.
    you["stand_ins"] = [h for h in you["hand"] if (there := cards[h].get("there")) and there[home] and there[home]["loaded"]]
    flares = {depth for depth, _ in sea.flares}
    cold = [["you" if side == me else "foe" for depth, side in sea.cold if depth == d] for d in C.DEPTHS]
    depths = [{"name": DEPTH_NAMES[d], "lit": d <= sea.light or d in flares, "look": 0 if sea.lit[1 - me][d] else max(1, d - sea.light) + 2 * cold[d].count("foe"),
               "cold": cold[d], "flare": d in flares} for d in C.DEPTHS]
    by_cards = sea.light - min(C.CRUSH, (sea.round - 1) // C.LIGHT_EVERY)
    return {"turn": sea.turn, "round": sea.round, "active": "you" if sea.active == me else "foe", "depths": depths,
            "light": sea.light, "light_sinks_in": sea.sinks_in(), **({"light_by_cards": by_cards} if by_cards else {}),
            "room": C.ROOM, "cap": C.CAP, "you": you, "foe": side(1 - me), "shot": _shot(sea, me), "cards": cards}


def _boat_in_words(b: dict[str, Any], mine: bool) -> str:
    said = value(b.get("name", "?"))
    if b.get("kind") == "dark":
        return f"{said}, a dark shape: {_paid(b.get('paid'))} paid, looking costs {value(b.get('look'))} Sonar"
    said += f" {value(b.get('power'))}/{value(b.get('left'))}"
    marks = [*(b.get("keys") if isinstance(b.get("keys"), list) else []), "seen" if b.get("seen") is True else "dark"]
    if b.get("kind") == "boat":
        marks.append("loaded" if b.get("loaded") is True else "torpedo spent")
        marks.append(f"reaches {_reaches(b)}")
    if mine and b.get("fresh") is True:
        marks.append("launched this turn")
    if mine and b.get("moved") is True:
        marks.append("has moved")
    if mine and b.get("seen") is not True and b.get("they_know_it") is True:
        marks.append("they know which boat it is")
    if not mine and b.get("seen") is not True:
        marks.append(f"looking costs {value(b.get('look'))} Sonar")
    return f"{said} ({', '.join(value(m) for m in marks)})"


def _paid(price: Any) -> str:
    if not isinstance(price, list) or len(price) != 2:
        return "?"
    return " and ".join(_count(n, what) for n, what in zip(price, ("Torpedo", "Sonar")) if n != 0) or "nothing"


def _count(n: Any, what: str) -> str:
    return f"{value(n)} {'Torpedoes' if what == 'Torpedo' and n != 1 else what}"


def _reaches(b: dict[str, Any]) -> str:
    top, floor = b.get("top"), b.get("floor")
    if not isinstance(top, int) or not isinstance(floor, int):
        return "?"
    return f"{DEPTH_NAMES[top]} to {DEPTH_NAMES[floor]}" if top < floor else f"{DEPTH_NAMES[top]} only"


def tell(board: dict[str, Any]) -> str:
    """The sea in words, from the light down: both sides' boats depth by depth, as power/hull left."""
    cards, you, foe = board["cards"], board["you"], board["foe"]

    def purse(who: str, side: dict[str, Any]) -> str:
        orders = ", ".join(value(cards.get(i, {}).get("name", "?")) for i in side["standing"] if isinstance(i, str)) if isinstance(side.get("standing"), list) else ""
        return (f"{who}: Flagship {value(side['hull'])}/{value(side['hull_max'])}, {_count(side['torpedoes'], 'Torpedo')} "
                f"(+{value(side['torpedoes_a_turn'])} a turn), {value(side['sonar'])} Sonar (+{value(side['sonar_a_turn'])}), "
                f"{value(side['hand_size'])} card{'' if side['hand_size'] == 1 else 's'} in hand, {value(side['library'])} to draw"
                + (f"; standing orders: {orders}" if orders else ""))

    def there(side: dict[str, Any], depth: Any, mine: bool) -> list[str]:
        ids = side["boats"] if isinstance(side.get("boats"), list) else []
        found = [(i, cards[i]) for i in ids if isinstance(i, str) and isinstance(cards.get(i), dict)]
        return [f"[{short(i)}] {_boat_in_words(b, mine)}" for i, b in found
                if (b.get("depth") == depth if depth is not None else not isinstance(b.get("depth"), int))]

    sinks = board.get("light_sinks_in")
    lines = [f"Round {value(board['round'])}, {'your' if board['active'] == 'you' else 'their'} turn. "
             + (f"The light sinks one depth in {value(sinks)} round(s)." if sinks is not None else "Everything is lit."),
             purse("You", you), purse("They", foe)]
    for depth, name in [*enumerate(DEPTH_NAMES), (None, "Depth unsure")]:
        mine, theirs = there(you, depth, True), there(foe, depth, False)
        water = board["depths"][depth] if depth is not None else {}
        lit = ", lit" if isinstance(water, dict) and water.get("lit") is True else ""
        if mine or theirs:
            lines.append(f"{name}{lit}")
            lines += [f"  yours {b}" for b in mine] + [f"  theirs {b}" for b in theirs]
    shot = board.get("shot")
    if isinstance(shot, dict) and "from" in shot:
        ends = [value(cards.get(shot[k], {}).get("name", "?")) if isinstance(shot[k], str) else "?" for k in ("from", "to")]
        lines.append(f"A torpedo is under way: {ends[0]} at {ends[1]}, {value(shot['damage'])} damage")
    if isinstance(you.get("hand"), list):
        lines.append("Your hand")
        for i in you["hand"]:
            c = cards.get(i, {}) if isinstance(i, str) else {}
            body = f", {value(c.get('power'))}/{value(c.get('hull'))}, {_reaches(c)}" if c.get("kind") == "boat" else ""
            keys = f", {', '.join(value(k) for k in c['keys'])}" if c.get("keys") and isinstance(c["keys"], list) else ""
            lines.append(f"  [{short(i) if isinstance(i, str) else '?'}] {value(c.get('name', '?'))}: {_paid(c.get('price'))}{body}{keys}")
    return "\n".join(lines)


def _may_be_names(sea: Sea, id_: str) -> list[str]:
    """Every card that this dark shape may be."""
    return sorted(c.name for c in could_be(sea, sea.boats[id_]))


def _make_it(sea: Sea, shape: Boat, name: str) -> None:
    """In this deal the dark ``shape`` is the card ``name``, if a copy lies in hand or library: what it was goes there."""
    if shape.card.name == name:
        return
    side = sea.sides[shape.side]
    for zone in (side.library, side.hand):
        for i, held in enumerate(zone):
            if held.card.name == name:
                zone[i] = Held(held.id, shape.card)
                is_now(shape, held.card, sea.turn)
                sea._gather_auras()
                return


def changes(before: dict[str, Any], after: dict[str, Any]) -> list[str]:
    """What is different between two boards of one side: the purses and Flagships, then each boat that came, went or changed."""
    said = []
    for key, who in (("you", "you"), ("foe", "they")):
        was, now = before[key], after[key]
        found = [f"{what} {value(was[k])} -> {value(now[k])}" for k, what in
                 (("hull", "Flagship"), ("torpedoes", "Torpedoes"), ("sonar", "Sonar"), ("hand_size", "cards in hand")) if was[k] != now[k]]
        said += [f"{who}: {', '.join(found)}"] if found else []
    boats = lambda board: [i for key in ("you", "foe") for i in _listed(board[key].get("boats"))]
    were, are = boats(before), boats(after)
    mine = set(_listed(before["you"].get("boats")) + _listed(after["you"].get("boats")))
    told = {key: isinstance(after[key].get("boats"), list) and len(_listed(after[key]["boats"])) == len(after[key]["boats"]) for key in ("you", "foe")}
    for i in dict.fromkeys(were + are):
        a, b = before["cards"].get(i), after["cards"].get(i)
        name = f"[{short(i)}] {'your ' if i in mine else 'their '}{value((b if i in are else a or {}).get('name', '?'))}"
        if i not in are:
            said.append(f"{name}: {'gone' if told['you' if i in mine else 'foe'] else 'may be gone'}")
        elif i not in were:
            said.append(f"{name}: comes in at {_depth(b.get('depth'))}")
        elif diffs := _boat_changes(a, b):
            said.append(f"{name}: {', '.join(diffs)}")
    drawn = [after["cards"].get(i, {}) for i in _listed(after["you"].get("hand")) if i not in before["cards"]]
    if drawn:
        said.append("you draw " + ", ".join(value(c.get("name", "?")) for c in drawn))
    return said


def _listed(zone: Any) -> list[str]:
    """What surely lies there: a card the deals do not agree on is ``{"unsure": True}``, and so is a whole zone when they count it differently."""
    return [i for i in zone if isinstance(i, str)] if isinstance(zone, list) else []


def _depth(d: Any) -> str:
    return DEPTH_NAMES[d] if isinstance(d, int) else "?"


def _boat_changes(a: dict[str, Any], b: dict[str, Any]) -> list[str]:
    said = []
    if a.get("known") is not True and b.get("known") is True:
        said.append(f"it is {value(b.get('power'))}/{value(b.get('left'))}")
    elif a.get("left") != b.get("left"):
        said.append(f"hull {value(a.get('left'))} -> {value(b.get('left'))}")
    if a.get("damage") != b.get("damage") and b.get("known") is not True:
        said.append(f"has taken {value(b.get('damage'))}")
    if a.get("depth") != b.get("depth"):
        said.append(f"now at {_depth(b.get('depth'))}")
    if a.get("seen") != b.get("seen"):
        said.append({"True": "seen", "False": "dark"}.get(str(b.get("seen")), "seen ?"))
    if a.get("loaded") != b.get("loaded"):
        said.append({"True": "loaded", "False": "torpedo spent"}.get(str(b.get("loaded")), "loaded ?"))
    return said


class Depths(TableGame):
    id, name, port = "depths", "Depths", PORT
    lets = frozenset({"let"})
    tells = True
    passing = {"Sea.events": None, "DepthsGame.last": []}

    def decks(self) -> list[Deck]:
        return [Deck(f.id, f.name, f.line, art=f.art, across=f.across) for f in FLEETS.values()]

    def first_match(self) -> tuple[str, str]:
        return "wolfpack", "silent"

    def printed(self) -> dict[str, Any]:
        return CARDS

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def board(self, game: DepthsGame, seat: str) -> dict[str, Any]:
        return board(game, seat)

    def at_end(self, game: DepthsGame, seat: str) -> dict[str, Any]:
        """The light goes down to the bottom, and every shape that lies there is seen for what it is."""
        sea = game.sea.copy()
        sea.light, sea.lit = C.CRUSH, ((True,) * len(C.DEPTHS),) * 2
        for boat in sea.boats.values():
            boat.found = boat.known = True
        return board(DepthsGame(sea), seat)

    def tell(self, board: dict[str, Any]) -> str:
        return tell(board)

    def heard(self, game: DepthsGame, action: Action) -> str:
        return heard(game.sea, action)

    def no_undo(self, game: DepthsGame, action: Action) -> str:
        return turned_up(game.sea, next(m for m in C.moves(game.sea) if move_id(m) == action.id))

    def forced(self, game: DepthsGame, decision: Decision, moves: list[Action]) -> Optional[Action]:
        """A shot that everybody would answer in the same way: nobody would step in, or a boat that sinks of it all the same fires back."""
        only = _only_answer(game.sea) if decision.kind == "block" else None
        return next(m for m in moves if m.kind == only) if only else None

    def library(self, game: DepthsGame, seat: str) -> list[str]:
        return [h.card.name for h in game.sea.sides[SIDE[seat]].library]

    def play_out(self, game: DepthsGame, seat: str, seed: int) -> float:
        return play_out(game.sea, SIDE[seat])

    def try_line(self, game: DepthsGame, seat: str, line: Sequence[Action], seed: int) -> float:
        """On the core, and with the other side's answer to each shot: the port's way ends a line at its first shot that somebody
        may guard."""
        until = game.sea.turn + (2 if game.sea.shot is None else 1)  # when its next turn begins, also for a line that does not end this one
        sea = self._after(game, seat, line, seed)
        return carry_on(sea, SIDE[seat], until - sea.turn)

    def at_risk(self, game: DepthsGame, seat: str) -> bool:
        return game.sea.boats[C.FLAG_IDS[SIDE[seat]]].left <= BLOW

    def refuted(self, game: DepthsGame, seat: str, line: Sequence[Action], seed: int) -> Optional[bool]:
        """Whether the other side sinks the Flagship right after ``line``, in a deal where the quick player does not see it. Of 100
        Flagships lost next turn the quick player foresaw 50, the two together 70; but this look takes ten times as long."""
        sea, me = self._after(game, seat, line, seed), SIDE[seat]
        while sea.winner is None and sea.active == me:
            C.do(sea, quick_move(sea))
        if sea.winner is not None or carry_on(sea.copy(), me, 1) == 0:
            return None
        return sea.shot is None and Win(sea, True).found(sea, REPLY, lambda: False)

    def _after(self, game: DepthsGame, seat: str, line: Sequence[Action], seed: int) -> Sea:
        sea, me = game.sea.copy(), SIDE[seat]
        redeal(sea, me, random.Random(seed))
        for action in line:
            if C.to_move(sea) != me:
                sea = answered(sea)
            move = next((m for m in C.moves(sea) if move_id(m) == action.id), None)
            if move is None:
                break
            C.do(sea, move)
        return sea

    def sure(self, game: DepthsGame, seat: str, seconds: float, seed: int) -> tuple[Action, ...]:
        """Up to the first card that it turns up, and as if nobody stepped in: where somebody does, the win goes another way, and is
        looked for again."""
        if game.sea.shot is not None or game.sea.boats[C.FLAG_IDS[1 - SIDE[seat]]].left > BLOW:
            return ()
        end = time.monotonic() + seconds
        thinker, world, said = Thinker(SIDE[seat], LOOK, bot_rng(seed)), game.copied(), []
        thinker.deal(world.sea)
        while world.sea.winner is None and (move := thinker.sure(world.sea, lambda: time.monotonic() > end)):
            said.append(PORT.action(world.sea, move))
            if not self.foresee(world, said[-1], seat)[0].ok or said[-1].chance and self.news(world):
                break
        return tuple(said)

    def lines(self, game: DepthsGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """Whole turns, each up to the first card that it turns up. What a shot does is said as if nobody stepped in."""
        end = time.monotonic() + seconds
        late = lambda: time.monotonic() > end
        thinker, found, lost = Thinker(SIDE[seat], LOOK, bot_rng(seed)), [], []
        for line in thinker.lines(game.sea, LOOK.ends, late):
            world, said, dead = game.copied(), [], False
            thinker.deal(world.sea)
            for move in line:
                if move not in C.moves(world.sea):
                    break
                said.append(PORT.action(world.sea, move))
                dead = move == END and doomed(world.sea, SIGHT, late)
                if not self.foresee(world, said[-1], seat)[0].ok or world.sea.winner is not None or said[-1].chance and self.news(world):
                    break
            if said and tuple(said) not in found + lost:
                (lost if dead else found).append(tuple(said))
        return found or lost  # a turn that leaves them a win they can see is none, as long as there is another

    def news(self, game: DepthsGame) -> bool:
        return any(e["kind"] in ("draw", "found", "mine") for e in game.last)

    def line(self, moves: Sequence[Action]) -> list[str]:
        """After a move that shows what a dark shape is, a label names what it was in one deal: the handle stands for it."""
        said, open_ = [], False
        for m in moves:
            said.append(short(m.id) if open_ and m.kind != "end" else m.label)
            open_ = open_ or m.chance and (m.kind == "play" or m.kind in ("look", "launch") and bool(m.targets))
        return said

    def listed(self, moves: Sequence[Action]) -> str:
        """A launch on one line with its depths, and a shot that stays dark on the line of the plain one."""
        able = [m for m in moves if not m.disabled_reason]
        ids, said = {m.id for m in able}, {}
        for m in able:
            up = " (turns something up)" if m.chance and m.kind not in ("fire", "end") else ""
            if m.kind == "launch":
                name, _, rest = m.label.partition(" at ")
                line = said.setdefault((m.source, m.targets), [name + "".join(rest.partition(" and find ")[1:])])
                line.append(f"{short(m.id)} {DEPTH_NAMES[int(m.placement[-1])]}{up}")
            elif not (m.id.endswith(":dark") and m.id.removesuffix(":dark") in ids):
                dark = f"; {short(m.id)}:dark does it and stays dark (1 Sonar)" if f"{m.id}:dark" in ids else ""
                said[m.id] = [f"{short(m.id)}  {m.label}{up}{dark}"]
        return "\n".join(line[0] + (": " + ", ".join(line[1:]) if line[1:] else "") for line in said.values())

    def guessed(self, game: DepthsGame, action: Action) -> str:
        return guessed(game.sea, action)

    def worlds(self, game: DepthsGame, seat: str) -> list[DepthsGame]:
        """Deals that between them make every dark shape each card that it may be, with other cards next to be drawn."""
        me, n, worlds = SIDE[seat], 0, []
        most = 2
        while n < most:
            world = as_world(game.copied(), seat)
            sea = world.sea
            redeal(sea, me, random.Random(n))
            for shape in shapes_of(sea, 1 - me):
                names = _may_be_names(game.sea, shape.id)
                most = max(most, len(names))
                if names:
                    _make_it(sea, shape, names[n % len(names)])
            worlds.append(world)
            n += 1
        return worlds

    def hidden(self, game: DepthsGame, seat: str, foe: str) -> str:
        """What each dark shape may be, and what they may hold: by the prices paid, the depths and the cards not seen yet."""
        me, theirs = SIDE[seat], SIDE[foe]
        shapes, held = shapes_of(game.sea, theirs), Counter()
        may = {shape.id: Counter() for shape in shapes}
        for n in range(GUESSES):
            sea = game.sea.copy()
            redeal(sea, me, random.Random(n))
            for id_, names in may.items():
                names[sea.boats[id_].card.name] += 1
            held.update({h.card.name for h in sea.sides[theirs].hand})
        odds = lambda names, most: ", ".join(f"{name} {max(1, round(100 * n / GUESSES))}%" for name, n in
                                             sorted(names.items(), key=lambda x: (-x[1], x[0]))[:most])
        said = [f"[{short(shape.id)}] Contact {shape.contact} " + (f"can only be {next(iter(names))}" if len(names := may[shape.id]) == 1 else
                                                                   f"may be: {odds(names, 9)}") for shape in shapes]
        if held:
            said.append(f"They hold {len(game.sea.sides[theirs].hand)} cards you have not seen. Likeliest to be in hand: {odds(held, 8)}")
        return "\n".join(said) or "They hold no card."

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return changes(before, after)

    def foresee(self, game: DepthsGame, action: Action, seat: str) -> tuple[Result, bool]:
        """A shot the other side may answer is shown as if nobody stepped in; whether somebody does is theirs to say."""
        result = PORT.apply(game, action)
        if not result.ok or game.sea.shot is None or C.to_move(game.sea) == SIDE[seat]:
            return result, True
        said = game.last
        PORT.apply(game, PORT.action(game.sea, C.Move("let")))
        game.last = said + game.last
        return result, False

    def beats(self, before: DepthsGame, after: DepthsGame, action: Action, seat: str) -> list[dict[str, Any]]:
        """What happened inside the move, in order. A card's name is told only where the seat can know it."""
        me, hidden = SIDE[seat], []
        cards = {x.id: x.card for sea in (before.sea, after.sea) for x in (*sea.boats.values(), *(h for s in sea.sides for h in s.wreck))}
        for event in _strikes(before.sea, _under_way(before.sea, after)):
            e = dict(event)
            if e["kind"] == "draw":
                e = {"kind": "draw", "who": "you" if e["side"] == me else "foe"}
            elif "side" in e:
                e["who"] = "you" if e.pop("side") == me else "foe"
            if e["kind"] == "found" and e["target"] in cards and "found" in cards[e["target"]].on:
                e["does"] = True  # being found sets something off: its card says what
            if e["kind"] == "mine" and (mine := before.sea.boats.get(e["target"])):  # she has shown what she is, and is in no pile afterwards: her card comes with the news
                e["printed"] = _printed(mine.card, mine.side == me) | {"price": [mine.card.torpedoes, mine.card.sonar]}
            hidden.append(e)
        return _together(hidden)


def _together(said: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """The boats that one order sends down go down together: what comes of it for each of them is told when all are on their way."""
    down = [e for e in said if e["kind"] == "moves"]
    if len(down) < 2:
        return said
    first = said.index(down[0])
    return [*said[:first], *down, *(e for e in said[first:] if e["kind"] != "moves")]


def _under_way(before: Sea, after: DepthsGame) -> list[dict[str, Any]]:
    """What happened, with a "run" where a torpedo that nobody stopped goes home: the rules only tell of the damage."""
    events, way = list(after.last), None
    if before.shot is not None:
        way = before.shot.shooter, before.shot.target
    for i, e in enumerate(events):
        if e["kind"] == "fire":
            way = e["source"], e["target"]
        elif e["kind"] == "guard":
            way = None
        elif way and e["kind"] == "hurt" and e["target"] == way[1]:
            return [*events[:i], {"kind": "run", "source": way[0], "target": way[1]}, *events[i:]]
    return events


def _only_answer(sea: Sea) -> Optional[str]:
    """The kind of the one answer to the shot under way that makes sense, where there is no more than one. A boat that nobody can save fires
    back as it sinks. And nobody steps in who does no damage back and has less hull than the boat that it would save from a shot which that
    boat survives; but who covers the Flagship, or keeps its torpedo by it, has a reason."""
    shooter, target, guards = sea.boats[sea.shot.shooter], sea.boats[sea.shot.target], sea.guards()
    if len(guards) != 1 or not sea.seen(shooter):
        return None
    guard, sinks = guards[0], sea.shot_reach(target.depth) >= target.left
    if guard is target:
        return "guard" if sinks else None
    thrown_away = not guard.has("escort") and sea.reach(guard, shooter.depth) == 0 and guard.left < target.left
    return "let" if thrown_away and not sinks and not target.is_flag else None


def _strikes(before: Sea, events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """What happened, with a "strike" ahead of the damage that a card did without a torpedo: which card, out of which boats, at
    whom. What strikes one boat after another is one strike; the same boat again, or another boat's blow, is the next."""
    out: list[dict[str, Any]] = []
    for event in events:
        e = dict(event)
        by, out_of = (e.pop("by", None), e.pop("out_of", None)) if e["kind"] == "hurt" else (None, None)
        if by is not None:
            sources = [out_of] if out_of else _all_dark(before, 1 - before.boats[e["target"]].side) if by == "Black Sea Doctrine" else []
            last = next((o for o in reversed(out) if o["kind"] not in ("hurt", "sunk", "draw")), {})
            if last.get("kind") == "strike" and (last["card"], last["sources"]) == (by, sources) and e["target"] not in last["targets"]:
                last["targets"].append(e["target"])
            else:
                out.append({"kind": "strike", "card": by, "sources": sources, "targets": [e["target"]]})
        out.append(e)
    return out


def _all_dark(sea: Sea, side: int) -> list[str]:
    return [b.id for b in sea.of(side) if b.card.kind == C.BOAT and not sea.seen(b)]


GAME = Depths()
