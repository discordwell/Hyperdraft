"""Kindling on the table: six decks, and the two rows of creatures as one side sees them."""
from __future__ import annotations

import time
from typing import Any, Iterable, Optional

from src.ai.core.port import Action
from src.ai.core.seeds import bot_rng
from src.ai.kindling import registry
from src.ai.kindling.port import PORT, SIDE, KindlingGame, heard, move_id
from src.ai.kindling.quick import play_on
from src.cards.kindling import BOOK, DECKS, words
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, State
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games._ladder import deal_from
from src.table.telling import short, value

LINES = 10  # for an AI at the table to choose from
AHEAD = 2  # turns a line is played on: the quick player defends badly, and after six it calls a match won that one in four still loses
KIND = {C.KIN: "creature", C.CHARM: "charm", C.PLACE: "place"}
MARKS = ("asleep", "held", "burns", "guard", "damage_up")  # what a round mark at a creature stands for


def _haunt(id: str) -> dict[str, str]:
    h = BOOK.haunts[id]
    return {"name": h.name, "text": words.haunt(h)}


def _printed_attack(a: C.Attack) -> dict[str, Any]:
    return {"name": a.name, "cost": a.cost, "damage": a.hit if isinstance(a.hit, int) else None, "times": a.times,
            "text": words.attack_more(a)}


def printed(card: Card) -> dict[str, Any]:
    """A card as it is printed: in a hand, in the used pile, or as a form that could be grown into."""
    out = {"name": card.name, "form": card.id, "kind": KIND[card.kind], "art": card.art, "text": words.text(card)}
    if card.lights:
        out["gives"] = list(card.lights)
    if card.kind == C.KIN:
        out |= {"size": words.size(card), "health": card.health, "attacks": [_printed_attack(a) for a in card.attacks],
                "powers": [words.power(p) for p in card.powers], "haunt": _haunt(card.haunt), "family": card.family,
                "grows_into": [f.id for f in BOOK.grows.get(card.id, ())]}
        if card.needs:
            out["needs"] = list(card.needs)
    return out


def _attack(st: State, side: int, b: Being, a: C.Attack) -> dict[str, Any]:
    """An attack as it would strike now, whoever's it is."""
    foe = st.sides[1 - side].front
    n = C.force(st, side, b, a)
    cost = C.cost(st, side, a)
    lacks = max(0, cost - len(b.lights))
    return {"name": a.name, "cost": cost, "lights_short": lacks, "damage": n * a.times, "times": a.times,
            "fells": foe is not None and n * a.times >= C.left(st, foe), "text": words.attack_more(a)}


def _ghost_gives(st: State, form: Card) -> tuple[str, ...]:
    """The lights of this form's ghost, with what the place adds."""
    return form.ghost_lights + form.ghost_lights[:1] * C.aura(st, st.active, "ghost light")


def _being(st: State, side: int, b: Being) -> dict[str, Any]:
    form, t = b.form, C.traits(st, b)
    out: dict[str, Any] = {
        "name": form.name, "form": form.id, "kind": "creature", "size": words.size(form), "art": form.art, "family": form.family,
        "health": C.left(st, b), "full_health": C.health(st, b), "lights": list(b.lights),
        "attacks": [_attack(st, side, b, a) for a in form.attacks],
        "powers": [words.power(p) for n, p in enumerate(form.powers)], "haunts": [_haunt(g) for g in b.gifts],
        "candles_if_it_falls": max(1, form.size - C.own(st, b, "dim")),
        "ghost": {"gives": list(_ghost_gives(st, form)), "haunt": _haunt(form.haunt)["name"]},
        "text": words.text(form),
    }
    grows = [{"form": f.id, "name": f.name, "short_of": list(C.lacking(b.lights, f.needs)), "ready": not C.why_not_grow(st, b, f)}
             for f in C.forms(st, b)]
    if grows:
        out["can_become"] = grows
    if t.once:
        out["powers_left"] = sum(n not in b.used for n in range(len(t.once)))
    state = {"asleep": b.asleep, "held": b.stuck, "burns": b.burn, "guard": b.guard, "damage_up": b.rage,
             "came_this_turn": b.came == st.turn, "grew_this_turn": b.grew == st.turn}
    marks = {k: words.mark(k, int(v), side == st.active) for k, v in state.items() if v and k in MARKS}
    return out | {k: v for k, v in state.items() if v} | ({"marks": marks} if marks else {})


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
    cards: dict[str, Any] = {}
    seen: list[Card] = []
    for i, s in enumerate(st.sides):
        for b in s.beings():
            cards[b.id] = _being(st, i, b)
            seen.append(b.form)
        for id, form, _ in s.ghosts:
            gives = _ghost_gives(st, form)
            cards[id] = {"name": f"Ghost of {form.name}", "form": form.id, "kind": "ghost", "size": words.size(form), "art": form.art,
                         "gives": list(gives), "haunt": _haunt(form.haunt),
                         "text": f"Fed to a creature, it gives {words.lights(gives)}. That creature keeps this for good: {words.haunt(BOOK.haunts[form.haunt])}"}
        for id, card in s.pile:
            cards[id] = printed(card)
    for id, card in st.sides[me].hand:
        cards[id] = printed(card)
        seen.append(card)
    turn = C.to_move(st)
    out = {
        "turn": (st.turn + 1) // 2, "whose": "over" if turn is None else "you" if turn[0] == me else "foe",
        "deciding": None if turn is None else turn[1], "no_attack_yet": st.turn == 1 and st.phase != "open", "you": you, "foe": foe,
    }
    if turn is not None and turn[1] != "open":  # whose front falls says who comes, also in the other's turn
        out |= {"turn_of": "you" if st.active == me else "foe", "attack_may_come": st.turn > 1 and not st.ending}
    if st.place is not None:
        id, card, owner = st.place
        cards[id] = printed(card)
        out["place"], out["place_laid_by"] = id, "you" if owner == me else "foe"
    if st.looking and turn == (me, "take"):
        out["looking"] = [h[0] for h in st.looking]
        for id, card in st.looking:
            cards[id] = printed(card)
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


def _said_being(cards: dict[str, Any], id: Any) -> str:
    c = cards.get(id) if isinstance(id, str) else None
    if not isinstance(c, dict) or "full_health" not in c:
        return "?" if id is not None else "no creature"
    said = [f"[{short(id)}] {value(c['name'])}, {value(c['size'])}, health {value(c['health'])} of {value(c['full_health'])}",
            f"holds {_said_lights(c['lights'])}"]
    if isinstance(c.get("attacks"), list) and c["attacks"]:
        said.append("; ".join(map(_said_attack, c["attacks"])))
    for g in c.get("can_become") or []:
        if isinstance(g, dict) and "name" in g:
            said.append(f"{value(g['name'])}: " + ("can grow now" if g.get("ready") is True else f"short of {_said_lights(g['short_of'])}" if g.get("short_of")
                                                  else "next turn"))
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


class Kindling(TableGame):
    id, name, port = "kindling", "Kindling", PORT
    passing = {"State.events": None, "KindlingGame.last": []}

    def decks(self) -> list[Deck]:
        return [Deck(d.id, d.name, d.line, d.art) for d in DECKS.values()]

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

    def heard(self, game: KindlingGame, action: Action) -> str:
        return heard(game.st, action)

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
            if "side" in e:
                e["who"] = "you" if e.pop("side") == me else "foe"
                if e["kind"] in ("draw", "take") and e["who"] == "foe":
                    e.pop("id")
            out.append(e)
        return out


GAME = Kindling()
