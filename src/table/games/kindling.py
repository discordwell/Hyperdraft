"""Kindling on the table: six decks, and the two rows of creatures as one side sees them."""
from __future__ import annotations

import random
import time
from dataclasses import replace
from typing import Any, Iterable, Optional

from src.ai.core.fork import as_world
from src.ai.core.port import Action, Decision
from src.ai.core.seeds import bot_rng
from src.ai.kindling import registry
from src.ai.kindling.port import HAND, PORT, SIDE, KindlingGame, deals, heard, move_id
from src.ai.kindling.quick import play_on
from src.cards.kindling import BOOK, DECKS, words
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, State
from src.table import telling
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.telling import short, value

LINES = 10  # for an AI at the table to choose from
AHEAD = 2  # turns a line is played on: the quick player defends badly, and after six it calls a match won that one in four still loses
KIND = {C.KIN: "creature", C.CHARM: "charm", C.PLACE: "place"}
MARKS = ("asleep", "held", "burns", "guard", "damage_up")  # what a round mark at a creature stands for


def _haunt(id: str, mine: bool = True, on: Optional[tuple[State, Being]] = None) -> dict[str, str]:
    """``on``: who carries it."""
    h = BOOK.haunts[id]
    adds = [d for p in h.powers if p.when == "always" and on for d in p.does if d.op != "free step"]
    has = sum(C.own(*on, d.op) for d in adds) if on else 0
    return {"name": h.name, "text": words.haunt(h, mine, has if has > sum(d.n for d in adds) else 0)}


def _printed_attack(a: C.Attack) -> dict[str, Any]:
    return {"name": a.name, "cost": a.cost, "damage": a.hit if isinstance(a.hit, int) else None, "times": a.times,
            "text": words.attack_more(a)}


def printed(card: Card, mine: bool = True) -> dict[str, Any]:
    """A card as it is printed: in a hand, in the used pile, or as a form that could be grown into. One of the other side's (not
    ``mine``) brings ``across`` as well: its words for the one who reads it from here."""
    out = {"name": card.name, "form": card.id, "kind": KIND[card.kind], "art": card.art, "text": words.text(card)}
    if not mine and (turned := words.across(card)):
        out["across"] = turned
    if card.lights:
        out["gives"] = list(card.lights)
    if card.kind == C.KIN:
        out |= {"size": words.size(card), "health": card.health, "attacks": [_printed_attack(a) for a in card.attacks],
                "powers": [words.power(p) for p in card.powers], "haunt": _haunt(card.haunt, mine), "family": card.family,
                "grows_into": [f.id for f in BOOK.grows.get(card.id, ())]}
        if card.needs:
            out["needs"] = list(card.needs)
    return out


def _counted(st: State, side: int, b: Being, a: C.Attack) -> int:
    """What of a blow is the attack's own: printed, or counted now."""
    return C.mirrored(st, side) if a.hit == C.MIRROR else C.amount(st, side, b, a.hit)


def _elsewhere(st: State, side: int, b: Being, a: C.Attack) -> Optional[tuple[int, Optional[Being], int]]:
    """What an attack takes from somebody it picks, where it does nothing to the one in front (Collect the Hurt): the most it can, from whom, and what that one takes off;
    0 while there is nobody. None: it is no such attack."""
    does = next((d.n for d in a.does if d.op == "hurt" and d.who == "target"), None) if a.hit == 0 else None
    if does is None:
        return None
    able = [st.find(id)[1] for id in C.reached(st, side, a.does, C.aimed(st, side, a.aim, b))]
    on = min(able, key=lambda x: C.spared(st, 1 - side, x), default=None)
    less = min(does + C.added(st, side, b), C.spared(st, 1 - side, on)) if on is not None else 0
    return (does + C.added(st, side, b) - less if on is not None else 0), on, less


def _hands_over(does: Iterable[C.Do]) -> int:
    """So many of the newest lights of the first one picked go to the second."""
    return next((d.n for d in does if d.op == "give" and d.who == "second"), 0)


def _in_hand(st: State, side: int, id: str, card: Card) -> dict[str, Any]:
    """A card one could lay now: an attack that counts something has counted it already. ``acts_on``: whom of one's own a charm does
    something to that is let go anywhere on the table; over those the page keeps playing it apart from feeding it."""
    out, b = printed(card), Being(id, card, st.turn)
    if mine := C.speaks_of(st, side, card):
        out["acts_on"] = mine
    if gives := [d.light for p in card.powers if p.when == "laid" for d in p.does if d.op == "light" and d.who == "target" for _ in range(d.n)]:
        out["hands_on"] = gives  # as it is laid, to another one picks: a cup waits for it there
    if n := _hands_over(card.does):
        out["hands_over"] = n
    if any(d.op == "fall" and d.who == "target" for d in card.does):
        out["fells_own"] = True  # it is never one slip away: the page has a skull where it is let go (a new player lost two candles by it, 2026-12-29)
    for a, said in zip(card.attacks, out.get("attacks", ())):
        there = _elsewhere(st, side, b, a)
        said["damage"] = max(0, _counted(st, side, b, a)) if there is None else there[0]
    return out


def _more(st: State, side: int, b: Being, a: C.Attack) -> list[tuple[str, int]]:
    """What adds to an attack's own damage, each by the name of what gives it: the same that ``C.force`` adds up."""
    s, new = st.sides[side], b.stood == st.turn
    out: dict[str, int] = {}
    for d in a.does:
        if d.op == "harder" and C.holds(st, side, b, d.when):
            out[d.when if d.n != C.ALL else "falls"] = C.amount(st, side, b, d.n)
    own = {"claws", *["claws when hurt"] * bool(b.hurt), *["claws when new"] * new}
    all_of = {"all claws", *["small claws"] * (b.form.size == 1), *["all claws when new"] * new}
    gives = [(b.form.name, b.form.powers, own), *((BOOK.haunts[g].name, BOOK.haunts[g].powers, own) for g in b.gifts),
             *((x.form.name, x.form.powers, all_of) for x in s.beings())]
    if st.place is not None:
        gives.append((st.place[1].name, st.place[1].powers, all_of))
    for name, powers, ways in gives:
        n = sum(d.n if isinstance(d.n, int) and d.n else 1 for p in powers if p.when == "always" for d in p.does if d.op in ways)
        if n:
            out[name] = out.get(name, 0) + n
    if b.rage:
        out["Temper"] = b.rage
    return list(out.items())


def _attack(st: State, side: int, b: Being, a: C.Attack, mine: bool, grown: Optional[Being] = None) -> dict[str, Any]:
    """An attack as it would strike now, whoever's it is; ``says``: that number in words, and what it is made of; ``also``: whom it hurts besides the one
    in front without asking. ``grown``: who would become ``b`` to strike so."""
    foe, holds, cost = st.sides[1 - side].front, len((grown or b).lights), C.cost(st, side, a)
    there, own, more = _elsewhere(st, side, b, a), _counted(st, side, b, a), _more(st, side, b, a)
    blows = C.blows(st, side, b, a) if there is None else (there[0],)
    less = there[2] if there is not None else C.spared(st, 1 - side, foe) if foe is not None and own > 0 else 0
    count = C.count(st, side, b, a.hit.what) if isinstance(a.hit, C.Per) and a.hit != C.MIRROR else 0
    also = C.hits_too(st, side, b, a)
    return {"name": a.name, "cost": cost, "lights_short": max(0, cost - holds), "damage": sum(blows), "times": a.times, **({"also": also} if also else {}),
            "fells": foe is not None and there is None and sum(blows) >= C.left(st, foe), "text": words.attack_more(a),
            "says": words.strikes(a, blows, own, count, more, foe.form.name if foe else "", less, cost, holds, mine, grown is not None,
                                  there[1].form.name if there is not None and there[1] is not None else "")}


def _ghost_gives(st: State, form: Card) -> tuple[str, ...]:
    """The lights of this form's ghost, with what the place adds."""
    return form.ghost_lights + form.ghost_lights[:1] * C.aura(st, st.active, "ghost light")


def _being(st: State, side: int, b: Being, mine: bool, usable: set[tuple[str, int]]) -> dict[str, Any]:
    """A creature in play. ``usable``: the powers that can be used now, by who has them and which."""
    form = b.form
    out: dict[str, Any] = {
        "name": form.name, "form": form.id, "kind": "creature", "size": words.size(form), "art": form.art, "family": form.family,
        "health": C.left(st, b), "full_health": C.health(st, b), "lights": list(b.lights),
        "attacks": [_attack(st, side, b, a, mine) for a in form.attacks],
        "powers": [words.power(p) for p in form.powers], "haunts": [_haunt(g, mine, (st, b)) for g in b.gifts],
        "candles_if_it_falls": max(1, form.size - C.own(st, b, "dim")),
        "ghost": {"gives": list(_ghost_gives(st, form)), "haunt": BOOK.haunts[form.haunt].name},
        "text": words.text(form),
    }
    if not mine and (turned := words.across(form)):
        out["across"] = turned
    if n := _hands_over(d for p in form.powers for d in p.does):
        out["hands_over"] = n
    if any(d.op == "swallow" for p in form.powers for d in p.does):
        out["swallows"] = True
    if grows := [_grows(st, side, b, f, mine) for f in C.forms(st, b)]:
        out["can_become"] = grows
    state = {"asleep": b.asleep, "held": b.stuck, "burns": b.burn, "guard": b.guard, "damage_up": b.rage,
             "came_this_turn": b.came == st.turn, "grew_this_turn": b.grew == st.turn}
    marks = {k: words.mark(k, int(v), side == st.active) for k, v in state.items() if v and k in MARKS}
    if can := sorted(n for id, n in usable if id == b.id):
        out["powers_left"] = len(can)
        marks["power"] = " ".join(f"{words.power(C.traits(st, b).once[n])} It still can this turn." for n in can)
    return out | {k: v for k, v in state.items() if v} | ({"marks": marks} if marks else {})


def _looms(b: Being, cards: dict[str, Any], mine: bool) -> dict[str, Any]:
    """The cards of what it may become, where they are not as printed: an attack that counts something has counted it for this creature, and
    one of theirs is read from here. ``look`` in ``can_become`` names them."""
    out = {}
    for f in cards[b.id].get("can_become", ()):
        form = BOOK.cards[f["form"]]
        card = printed(form, mine)
        counted = [a for a in card["attacks"] if a["damage"] is None]
        if counted and "attack" in f:
            card["attacks"][-1]["damage"] = f["attack"]["damage"]
        if counted or "across" in card:
            f["look"] = f"{b.id}_{form.id}"
            out[f["look"]] = card
    return out


def _grows(st: State, side: int, b: Being, form: Card, mine: bool) -> dict[str, Any]:
    """A form it may become, with what it would have left there and how its best attack would strike."""
    then, x = C.grown(st, side, b, form)
    out = {"form": form.id, "name": form.name, "short_of": list(C.lacking(b.lights, form.needs)), "ready": not C.why_not_grow(st, b, form),
           "health": C.left(then, x)}
    if form.attacks:
        out["attack"] = _attack(then, side, x, form.attacks[-1], mine, b)
    return out


def _half(st: State, i: int) -> dict[str, Any]:
    s = st.sides[i]
    out: dict[str, Any] = {
        "candles": s.candles, "front": s.front.id if s.front else None, "bench": [b.id for b in s.bench],
        "ghosts": [g[0] for g in s.ghosts], "hand_size": len(s.hand), "deck": len(s.deck), "used": [h[0] for h in s.pile]}
    if i == st.active and st.phase != "open":
        out["cards_to_feed"] = max(0, C.feeds(st, i))
        out["can_step_back"] = s.front is not None and not C.why_not_step(st, i) and bool(s.bench)
    if s.front is not None:
        out["lights_to_step_back"] = C.step_cost(st, i)
    if s.estate:
        out["lights_waiting"] = list(s.estate)
    return out


def _offspring(cards: Iterable[Card]) -> dict[str, Any]:
    """Every form these could still become, by its own id: what ``can_become`` and ``grows_into`` name."""
    out: dict[str, Any] = {}
    todo = list(cards)
    while todo:
        for f in BOOK.grows.get(todo.pop().id, ()):
            if f.id not in out:
                out[f.id] = printed(f)
                todo.append(f)
    return out


def board(game: KindlingGame, seat: str) -> dict[str, Any]:
    st, me = game.st, SIDE[seat]
    you, foe = _half(st, me), _half(st, 1 - me)
    you["hand"] = [h[0] for h in st.sides[me].hand]
    turn = C.to_move(st)
    if turn == (me, "main"):  # nobody is told of the other side's hand
        you["can_lay"] = any(m.kind == "lay" for m in C.moves(st))  # the tutorial asks
    cards: dict[str, Any] = {}
    seen: list[Card] = []
    usable = {(m.source, m.n) for m in C.moves(st) if m.kind == "power"} if turn == (me, "main") else set()
    for i, s in enumerate(st.sides):
        for b in s.beings():
            cards[b.id] = _being(st, i, b, i == me, usable)
            seen.append(b.form)
            cards |= _looms(b, cards, i == me)
        for id, form, _ in s.ghosts:
            gives = _ghost_gives(st, form)
            cards[id] = {"name": f"Ghost of {form.name}", "form": form.id, "kind": "ghost", "size": words.size(form), "art": form.art,
                         "gives": list(gives), "haunt": _haunt(form.haunt),
                         "text": f"Fed to a creature, it gives {words.lights(gives)}. {words.ghost(BOOK.haunts[form.haunt])}"}
        for id, card in s.pile:
            cards[id] = printed(card, i == me)
    for id, card in st.sides[me].hand:
        cards[id] = _in_hand(st, me, id, card)
        seen.append(card)
    if you["front"] and (grows := cards[you["front"]].get("can_become")):
        you["lacks"] = min(len(form["short_of"]) for form in grows)  # so many lights to the nearest of its forms, for the tutorial
    out = {
        "turn": (st.turn + 1) // 2, "whose": "over" if turn is None else "you" if turn[0] == me else "foe",
        "deciding": None if turn is None else turn[1], "no_attack_yet": st.turn == 1 and st.phase != "open", "you": you, "foe": foe,
    }
    if turn is not None and turn[1] != "open":  # whose front falls says who comes, also in the other's turn
        out |= {"turn_of": "you" if st.active == me else "foe", "attack_may_come": st.turn > 1 and not st.ending}
    if st.place is not None:
        id, card, owner = st.place
        cards[id] = printed(card, owner == me)
        out["place"], out["place_laid_by"] = id, "you" if owner == me else "foe"
    if st.looking and turn == (me, "take"):
        out["looking"] = [h[0] for h in st.looking]
        for id, card in st.looking:
            cards[id] = _in_hand(st, me, id, card)
            seen.append(card)
    return out | {"cards": cards | _offspring(seen)}


# ---------------------------------------------------------------- in words
def _said_attack(a: Any) -> str:
    if not isinstance(a, dict) or "name" not in a:
        return "?"
    lacks = a.get("lights_short")
    text = f"{value(a['name'])} {value(a.get('damage'))}"
    if lacks == 0:
        return text + (" and fells" if a.get("fells") is True else "")
    return text + f" ({value(lacks)} light{'' if lacks == 1 else 's'} short)"


def _said_growth(c: dict[str, Any]) -> list[str]:
    """Whom it may become, and what that waits for."""
    return [f"{value(g['name'])}: " + ("can grow now" if g.get("ready") is True else f"short of {_said_lights(g['short_of'])}" if g.get("short_of") else "next turn")
            for g in c.get("can_become") or [] if isinstance(g, dict) and "name" in g]


def _said_being(cards: dict[str, Any], id: Any) -> str:
    c = cards.get(id) if isinstance(id, str) else None
    if not isinstance(c, dict) or "full_health" not in c:
        return "?" if id is not None else "no creature"
    said = [f"[{short(id)}] {value(c['name'])}, {value(c['size'])}, health {value(c['health'])} of {value(c['full_health'])}",
            f"holds {_said_lights(c['lights'])}"]
    if isinstance(c.get("attacks"), list) and c["attacks"]:
        said.append("; ".join(map(_said_attack, c["attacks"])))
    said += _said_growth(c)
    if isinstance(c.get("haunts"), list) and c["haunts"]:
        said.append("haunts " + ", ".join(value(h.get("name", "?")) if isinstance(h, dict) else "?" for h in c["haunts"]))
    said += [f"{k.replace('_', ' ')}{'' if c[k] is True else ' ' + value(c[k])}"
             for k in ("asleep", "held", "burns", "guard", "damage_up", "came_this_turn", "grew_this_turn", "powers_left") if c.get(k)]
    return ", ".join(said)


def _said_lights(xs: Any) -> str:
    if not isinstance(xs, (list, tuple)):
        return "?"
    if any(not isinstance(x, str) for x in xs):
        return "+".join(value(x) for x in xs)
    return words.lights(tuple(xs)) if xs else "no light"


def tell(board: dict[str, Any]) -> str:
    """The position in lines, for an AI. It is also given previews, where a value may be ``{"unsure": true}``."""
    cards = board["cards"]
    lines = [f"Turn {value(board['turn'])}. " + ("The side that begins cannot attack yet." if board.get("no_attack_yet") is True else "")]
    if board.get("deciding") == "promote" and board.get("turn_of") in ("you", "foe"):
        who, whose = ("You", "Your") if board["turn_of"] == "you" else ("They", "Their")
        lines.append((f"{whose} turn. {who} have not attacked yet, " if board.get("attack_may_come") is True else f"{whose} turn ends, ")
                     + ("and you say who comes to your front." if board.get("whose") == "you" else "and they say who comes to their front."))
    if "place" in board:
        c = cards.get(board["place"], {}) if isinstance(board["place"], str) else {}
        lines.append(f"Place, for both: {value(c.get('name', '?'))}")
    for key, whose in (("you", "You"), ("foe", "They")):
        s = board[key]
        used = s.get("used")
        lines.append(f"{whose}: {value(s['candles'])} candles, {value(s['hand_size'])} in hand, {value(s['deck'])} in the deck, "
                     f"{len(used) if isinstance(used, list) else '?'} used"
                     + (f", may feed {value(s['cards_to_feed'])} more" if "cards_to_feed" in s else "")
                     + (f", stepping back costs {value(s['lights_to_step_back'])}" if "lights_to_step_back" in s else ""))
        lines.append(f"  in front: {_said_being(cards, s.get('front'))}")
        lines += [f"  bench: {_said_being(cards, b)}" for b in (s["bench"] if isinstance(s.get("bench"), list) else ["?"])]
        for g in s["ghosts"] if isinstance(s.get("ghosts"), list) else []:
            c = cards.get(g, {}) if isinstance(g, str) else {}
            haunt = c.get("haunt")
            lines.append(f"  {f'[{short(g)}] ' if isinstance(g, str) else ''}{value(c.get('name', '?'))}: gives {_said_lights(c.get('gives'))}, "
                         f"haunt {value(haunt.get('name', '?')) if isinstance(haunt, dict) else '?'}")
    if isinstance(board["you"].get("hand"), list):
        lines.append("Your hand")
        for h in board["you"]["hand"]:
            c = cards.get(h, {}) if isinstance(h, str) else {}
            lines.append(f"  [{short(h) if isinstance(h, str) else '?'}] {value(c.get('name', '?'))}, {value(c.get('kind', '?'))}, fed gives {_said_lights(c.get('gives'))}")
    return "\n".join(lines)


#: Of a creature, what is said in words of its own below, or stands in its text already; of a side, what its moves say.
UNSAID = frozenset({"can_step_back", "can_lay", "lacks", "lights_to_step_back", "attacks", "can_become", "form", "size", "marks", "powers", "ghost", "haunts", "family", "candles_if_it_falls", "hands_over", "swallows"})


def changes(before: dict[str, Any], after: dict[str, Any]) -> list[str]:
    """What a move did, a line for each card: a creature's numbers, how it strikes now and whom it may become now."""
    said = telling.changes(before, after, UNSAID)
    for id, now in after["cards"].items():
        was = before["cards"].get(id)
        if not (isinstance(was, dict) and isinstance(now, dict) and "full_health" in was and "full_health" in now) or was == now:
            continue
        more = [f"now {value(now['name'])}, {value(now['size'])}"] if was["name"] != now["name"] else []
        for says in (lambda c: list(map(_said_attack, c["attacks"])) if isinstance(c.get("attacks"), list) else ["?"], _said_growth,
                     lambda c: ["haunts " + value(h.get("name", "?")) if isinstance(h, dict) else "haunts ?" for h in c.get("haunts") or [] if isinstance(c["haunts"], list)]):
            old = says(was)
            more += [x for x in says(now) if x not in old]
        if not more:
            continue
        head = f"[{short(id)}] "
        i = next((i for i, line in enumerate(said) if line.startswith(head)), None)
        if i is None:
            said.append(f"{head}{value(now['name'])}: " + ", ".join(more))
        else:
            said[i] += ", " + ", ".join(more)
    return said


class Kindling(TableGame):
    id, name, port, hand = "kindling", "Kindling", PORT, HAND
    passing = {"State.events": None, "KindlingGame.last": []}
    tells = True

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, art=d.art, across=d.across) for d in DECKS.values()]

    def first_match(self) -> tuple[str, str]:
        return "dawn", "storm"  # short, leans a little to the newcomer, and the lead changes hands in two of three

    def printed(self) -> dict[str, Any]:
        return {**BOOK.cards, "the whole book": BOOK}

    def deal(self, setup: Setup) -> Dealt:
        return deal_from(registry, setup)

    def board(self, game: KindlingGame, seat: str) -> dict[str, Any]:
        return board(game, seat)

    def tell(self, board: dict[str, Any]) -> str:
        return tell(board)

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return changes(before, after)

    def heard(self, game: KindlingGame, action: Action) -> str:
        return heard(game.st, action)

    def forced(self, game: KindlingGame, decision: Decision, moves: list[Action]) -> Optional[Action]:
        """Who comes to the front, and which card is taken, where there is one: that was asked twice in each match (2026-12-24). The rules ask all the same."""
        return moves[0] if len(moves) == 1 and moves[0].kind in ("promote", "take") else None

    def worlds(self, game: KindlingGame, seat: str) -> list[KindlingGame]:
        return [as_world(replace(game, st=st), seat) for st in deals(game.st, SIDE[seat], random.Random(0))]

    def library(self, game: KindlingGame, seat: str) -> list[str]:
        return [card.name for _, card in game.st.sides[SIDE[seat]].deck]

    def play_out(self, game: KindlingGame, seat: str, seed: int) -> float:
        return play_on(game.st, SIDE[seat], bot_rng(seed), AHEAD)

    def lines(self, game: KindlingGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        bot = self.bot(seat, deck, "hard", seed)
        bot.clock = time.monotonic
        said = []
        won = bot.sure(game.st)
        for line in [won] if won else [line for line, _ in bot.ranked(game.st, seconds)[:LINES]]:
            world, moves = game.copied(), []
            PORT.redeal(world, seat, bot_rng(seed))
            for move in map(move_id, line):
                action = next((a for a in PORT.legal(world, PORT.decision(world)) if a.id == move), None)
                if action is None:
                    break
                moves.append(action)
                PORT.apply(world, action)
            said.append(tuple(moves))
        return said

    def beats(self, before: KindlingGame, after: KindlingGame, action: Action, seat: str) -> list[dict[str, Any]]:
        """What happened inside the move, in order. A card's id is told only where the seat may see the card."""
        me, out = SIDE[seat], []
        for event in after.last:
            e = dict(event)
            if e["kind"] == "attack" and e["on"] is not None and action.kind == "attack" and action.targets:
                e["on"] = action.targets[0]  # it goes at whoever it is sent at, who may be on the bench
            if "side" in e:
                e["who"] = "you" if e.pop("side") == me else "foe"
                if e["kind"] in ("draw", "take") and e["who"] == "foe":
                    e.pop("id")
            out.append(e)
        return out


GAME = Kindling()
