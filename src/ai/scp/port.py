"""SCP for the table and the bots: ``GamePort`` over the rules in ``src/engine/scp_core.py``.

A move's id is the rules' own move joined by ":" ("lay:17:2"), so both ports below name it alike and a match replays.
``PORT`` is the bots' and says of a hidden card only that it is a card; ``HAND`` is the person's and names their cards.

What a move is about, for the hand that makes it: ``source`` the card it is made with, ``placement`` a place
("cell/2" for what lies in it, "door/2" for its corridor, "lock/2" for the
lock on it; 0 is the office), ``targets`` cards and doors.
Ids: a card anybody may see is "k<number>"; one hidden from the seat goes by where it is ("in/2", "door/2/0", counted
from the inside), so its id tells nothing.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.cards.scp.thieves import RITE
from src.engine.scp_core import CREW, DOORS_EACH, GUARDS, MONSTER, OFFICE, POST, SHOT, THIEVES, TRAP, Card, Site

SEATS = ("guards", "thieves")
KIND = {"main": "main", "close": "rez", "door": "break", "last": "choice", "drop": "choice"}
VERB = {"end": "end_turn"}
DRAWS = {"mold", "knife", "moth"}  # monsters that turn something up when they are locked up
TURNS_UP = {"broadcast", "bonfire", "deepwell", "sprint", "bell", "picket", "photograph", "oracle", "blackout", "sideways", "ilya",
            "press", "injury", "god"}


@dataclass
class Game:
    """What the table holds: the match, and how often each side has played each card."""

    site: Site
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    read: Optional[dict[int, float]] = None  # what the thieves make of the laid cards as they lie (``reading``), once somebody asked

    def __deepcopy__(self, memo: Any) -> "Game":
        return self.copied()

    def copied(self) -> "Game":
        return Game(self.site.clone(), [dict(p) for p in self.plays])


def seat_name(side: int) -> str:
    return SEATS[side]


def place_name(place: int) -> str:
    return "the office" if place == OFFICE else f"cell {place}"


def _part(word: str) -> Any:
    if "/" in word:
        return tuple(map(_part, word.split("/")))
    return int(word) if word.lstrip("-").isdigit() else word


def move_of(ident: str) -> tuple:
    """The rules' move that ``Port.action`` calls ``ident``."""
    return tuple(map(_part, ident.split(":")))


def card_id(s: Site, c: int, side: int) -> str:
    """The id ``side`` knows card ``c`` by."""
    if not s.hidden_from(side, c):
        return f"k{c}"
    for p, cell in enumerate(s.cells):
        if cell.card == c:
            return f"in/{p}"
        if c in cell.doors:
            return f"door/{p}/{len(cell.doors) - 1 - cell.doors.index(c)}"
    return "hidden"


BREAKS_IN = {"blackout", "sideways"}
ON_A_CARD = {"oracle", "photograph", "press", "coldtrail", "drill", "relocation"}
UNSEEN = {"photograph", "press"}


def _useless(s: Site, card: Card, side: int) -> str:
    """Why a card that is paid for has nothing to do now. Archive Sprint said with 3 cards in the deck that there was nothing to use it on (2026-12-29)."""
    key, deck = card.key, s.deck[side]
    if key == "sprint":
        return f"It looks at 5 cards, and your deck has {len(deck)}"
    if key == "embassy":
        return "You cannot pay for anybody who is still in your deck" if any(s.cards[c].kind == CREW for c in deck) else "Nobody of the crew is left in your deck"
    if key in ("god", "bonfire"):
        return "You hold no other card"
    if key == "shepherd":
        return "Your discard pile is empty"
    if key == "fire" and any(s.cards[d].key == "front" for cell in s.cells for d in cell.doors):
        return "The Front Desk cannot be wrecked"
    return "There is nothing to use it on"


TAKEN = "A card lies here, and only a card that says so takes it out"


def _refused_at(s: Site, card: Card, place: int) -> Optional[str]:
    """Why this card does not go to this place now, where that is not already said of the card itself."""
    cell, key = s.cells[place], card.key
    if key in BREAKS_IN:
        return s.run_refusal(place) or ("There is no door here to go past" if key == "sideways" and not cell.doors else None)
    if key == "fire":
        return None if any(s.cards[d].key != "front" for d in cell.doors) else "There is no door here that can be wrecked"
    if key == "lockdown":
        return None if any(d not in s.shut for d in cell.doors) or cell.card < 0 and place != OFFICE else "There is no open door here"
    if card.kind in (MONSTER, TRAP):
        return "Cards are laid in the cells, not here" if place == OFFICE else TAKEN if cell.card >= 0 else None
    if card.kind == POST:  # 29: it was held over a full cell to be laid there, and would have been played upstairs for its price
        return TAKEN if place != OFFICE and cell.card >= 0 and any(c.card < 0 for c in s.cells[1:]) else None
    if key not in ON_A_CARD:
        return None
    if place == OFFICE:
        return "This goes on a cell, not on the office"
    if cell.card < 0:
        return "There is nothing in this cell" if card.side == THIEVES else None  # there it can be laid
    if key in UNSEEN and cell.card in s.seen:
        return "You know already what lies here"
    return "There is no heat here" if key == "coldtrail" and not cell.heat else None


class Port:
    def __init__(self, own: bool):
        self.own = own  # the mover's own cards are named

    # ---------------------------------------------------------------- whose move
    def decision(self, game: Game) -> Optional[Decision]:
        turn = game.site.to_move()
        return None if turn is None else Decision(SEATS[turn[0]], KIND.get(turn[1], "target"))

    def legal(self, game: Game, d: Decision) -> list[Action]:
        s = game.site
        turn = s.to_move()
        if turn is None or SEATS[turn[0]] != d.seat:
            return []
        out = [self.action(s, m) for m in s.moves()]
        if self.own and turn[1] == "main":
            out += self._refused(s, turn[0], {(a.kind, a.source, a.placement) for a in out})
        if self.own and turn[1] == "door":
            out += self._unbroken(s, {a.source for a in out if a.kind == "break"})
        return out

    def _unbroken(self, s: Site, on: set) -> list[Action]:
        """Before a closed door: who would break it and cannot pay, or that nobody can."""
        run = s.run
        door = run.path[run.at]
        who, purse = s.breakers(door), s.money[THIEVES] + run.purse
        if not who:
            kind = s.cards[door].door
            return [Action("nobreak", "Break it", "break", disabled_reason=f"Nobody in your crew breaks {'an' if kind[0] in 'aeiou' else 'a'} {kind}")]
        return [Action(f"nobreak:{c}", f"{s.cards[c].name} breaks it: {s.toll(door, c, run.place)}", "break", f"k{c}",
                       disabled_reason=f"It costs {s.toll(door, c, run.place)}, and you have {purse}") for c in who if f"k{c}" not in on]

    def _refused(self, s: Site, side: int, on: set) -> list[Action]:
        """What the person may reach for and cannot do now, with the reason."""
        out = []
        have = {source for _kind, source, _place in on}
        for c in s.hand[side]:
            card = s.cards[c]
            if card.door and s.acts > 0:
                out += [Action(f"no:{c}:{p}", card.name, "door", f"k{c}", placement=f"door/{p}", disabled_reason=f"No more than {DOORS_EACH} doors fit")
                        for p, cell in enumerate(s.cells) if len(cell.doors) >= DOORS_EACH]
            if f"k{c}" in have and (card.kind in (MONSTER, TRAP) or card.cost <= s.money[side] or card.door):
                continue
            if card.kind in (MONSTER, TRAP) or card.door:
                why = "No actions left" if s.acts < 1 else "Every cell is full"
                out.append(Action(f"no:{c}", card.name, "lay", f"k{c}", disabled_reason=why))
            else:
                why = (f"This costs {card.cost}, and you have {s.money[side]}" if card.cost > s.money[side]
                       else "No actions left" if s.acts < 1 else _useless(s, card, side))  # the money first: actions come back by themselves
                out.append(Action(f"no:{c}", card.name, "play", f"k{c}", disabled_reason=why))
        out += self._not_there(s, side, have)
        if side == GUARDS:
            for p in s.laid():
                if ("lock", None, f"lock/{p}") not in on and s.cards[s.cells[p].card].kind == MONSTER:
                    cell = s.cells[p]
                    need = s.need(cell.card, p)
                    why = (f"It needs {need} heat and has {cell.heat}" if cell.heat < need else
                           "Not in the turn it was laid" if cell.laid >= s.turn else "No actions left")
                    out.append(Action(f"nolock:{p}", f"Lock up {s.cards[cell.card].name} in {place_name(p)}", "lock", placement=f"lock/{p}",
                                      disabled_reason=why))
        else:
            for p in range(len(s.cells)):
                if ("run", None, f"cell/{p}") not in on:
                    why = s.run_refusal(p) or "No actions left"
                    out.append(Action(f"norun:{p}", f"Break into {place_name(p)}", "run", placement=f"cell/{p}",
                                      disabled_reason=why))
        return out

    @staticmethod
    def _not_there(s: Site, side: int, have: set) -> list[Action]:
        """Why a card of the hand that can be used does not go to one place or door, for whoever lets go of it there."""
        out = []
        for c in s.hand[side]:
            card = s.cards[c]
            if f"k{c}" not in have:
                continue
            for p in range(len(s.cells)):
                if why := _refused_at(s, card, p):
                    out.append(Action(f"no:{c}:at/{p}", card.name, "play", f"k{c}", placement=f"cell/{p}", disabled_reason=why))
            if card.key == "fire":
                out += [Action(f"no:{c}:on/{p}", card.name, "play", f"k{c}", (card_id(s, d, side),), disabled_reason="The Front Desk cannot be wrecked")
                        for p, cell in enumerate(s.cells) for d in cell.doors if s.cards[d].key == "front"]
        return out

    # ---------------------------------------------------------------- a move in words and fields
    def action(self, s: Site, m: tuple) -> Action:
        verb, side = m[0], s.to_move()[0]
        cards = s.cards
        ident = ":".join("/".join(map(str, x)) if isinstance(x, tuple) else str(x) for x in m)
        make = lambda label, **more: Action(ident, label, VERB.get(verb, verb), **more)  # noqa: E731
        if verb == "gain":
            return make("Gain 2 money")
        if verb == "draw":
            return make("Draw a card", chance=True)
        if verb == "end":
            return make("End turn", chance=s.watch[side])
        if verb == "drop":
            return make(f"Throw away {cards[m[1]].name}", source=f"k{m[1]}", chance=s.watch[side])
        if verb == "heat":
            return make(f"Heat {place_name(m[1])}", placement=f"cell/{m[1]}")
        if verb == "lock":
            c = s.cells[m[1]].card
            return make(f"Lock up {cards[c].name} in {place_name(m[1])}", placement=f"lock/{m[1]}", chance=cards[c].key in DRAWS)
        if verb in ("lay", "door"):
            place = f"{'cell' if verb == 'lay' else 'door'}/{m[2]}"
            if self.own:
                words = f"Lay {cards[m[1]].name} in" if verb == "lay" else f"Put {cards[m[1]].name} before"
                return make(f"{words} {place_name(m[2])}", source=f"k{m[1]}", placement=place)
            return make(f"{'Lay a card in' if verb == 'lay' else 'Put a door before'} {place_name(m[2])}", placement=place)
        if verb == "run":
            return make(f"Break into {place_name(m[1])}", placement=f"cell/{m[1]}", chance=self._blind(s, m[1]))
        if verb in ("play", "use"):
            return self._play(s, m, side, make)
        if verb == "pick":
            return self._pick(s, m[1], side, make)
        return self._corridor(s, m, make)

    @staticmethod
    def _blind(s: Site, place: int) -> bool:
        """Whether a break-in here meets something unknown before anybody is asked."""
        doors = s.cells[place].doors
        return not doors or doors[0] not in s.shut

    def _play(self, s: Site, m: tuple, side: int, make: Any) -> Action:
        cards, c, card = s.cards, m[1], s.cards[m[1]]
        more: dict[str, Any] = {"source": f"k{c}", "chance": card.key in TURNS_UP}
        name = card.name
        if len(m) == 2:
            return make(name, **more)
        t = m[2]
        if card.key == "rotation":
            return make(f"{name}: cells {t[0]} and {t[1]}", targets=tuple(card_id(s, s.cells[p].card, side) for p in t), **more)
        if card.key == "sideways":  # the door says which place it is
            doors = s.cells[t[0]].doors
            d = doors[len(doors) - 1 - t[1]]
            past = f"door {len(doors) - t[1]}" + ("" if s.hidden_from(side, d) else f", {s.cards[d].name}")  # 1 is met first
            return make(f"{name}: into {place_name(t[0])}, past {past}", targets=(card_id(s, d, side),), **more)
        if card.key in ("injury", "briefcase"):
            does = "burn" if card.key == "injury" else "sell"
            return make(f"{name}: {does} {s.cards[t].name}", targets=(f"k{t}",), **more)
        if card.key == "fire":
            d = s.cells[t[0]].doors[t[1]]
            more["chance"] = s.hidden_from(side, d)  # it lies there for all to read once it is wrecked
            what = f"door {t[1] + 1} before {place_name(t[0])}" + ("" if s.hidden_from(side, d) else f", {s.cards[d].name}")
            return make(f"{name}: {what}", targets=(card_id(s, d, side),), **more)
        if card.key == "rewrite":
            return make(f"{name}: {s.cards[t[0]].name} to {place_name(t[1])}", targets=(f"k{t[0]}",), placement=f"cell/{t[1]}", **more)
        if card.key == "archivist":
            if self.own:
                return make(f"{name}: {s.cards[t[1]].name} into {place_name(t[0])}", targets=(f"k{t[1]}",), placement=f"cell/{t[0]}", **more)
            return make(f"{name}: another card into {place_name(t[0])}", placement=f"cell/{t[0]}", **more)
        return make(f"{name}: {place_name(t)}", placement=f"cell/{t}", **more)

    def _pick(self, s: Site, x: Any, side: int, make: Any) -> Action:
        _seat, kind, asker, _options = s.asks[-1]
        cards, by = s.cards, s.cards[asker].name
        if kind == "back":
            return make("Take nothing more") if x[0] == "stop" else make(f"Take back {cards[x[0]].name}", targets=(f"k{x[0]}",))
        if kind == "find" and s.cards[asker].key == "embassy":
            return make(f"Hire {cards[x].name} for {cards[x].cost}", targets=(f"k{x}",))
        if kind == "find":
            return make(f"Take {cards[x].name}", targets=(f"k{x}",)) if self.own else make("Take a card")
        if kind == "crew":
            return make(f"Arrest {cards[x].name}", targets=(f"k{x}",))
        if kind == "press":
            whom = "them" if self.own else "you"  # the thieves hear it as done to them
            return (make(f"Pay {whom} 4 money") if x[0]
                    else make(f"Show {whom} {place_name(x[1])}", placement=f"cell/{x[1]}", chance=True))  # seen is seen, and the director draws for a lie
        if kind == "heat":
            return make(f"{x[1]} heat on {place_name(x[0])}", placement=f"cell/{x[0]}")
        raise ValueError(kind)

    def _corridor(self, s: Site, m: tuple, make: Any) -> Action:
        run, verb = s.run, m[0]
        door = run.path[run.at] if run.at < len(run.path) else -1
        after = run.path[run.at + 1] if run.at + 1 < len(run.path) else -1
        no_way_back = run.trapped or (verb == "take" and s.cards[door].key == "theater")
        blind = after not in s.shut if after >= 0 else no_way_back  # what comes next is not known, and comes at once
        name = s.cards[door].name if door >= 0 else ""
        if verb == "close":
            n = s.price(door, run.place)
            return make(f"Close {name}: {n}" if self.own else f"Close {name}")
        if verb == "leave":
            return make(f"Leave {name} open" if self.own else "Leave it open", chance=True)
        if verb == "break":
            crew = s.cards[m[1]]
            return make(f"{crew.name} breaks it: {s.toll(door, m[1], run.place)}", source=f"k{m[1]}", chance=blind or crew.key == "lucid" or (
                after < 0 and run.place != OFFICE and any(s.cards[c].key == "halokey" for c in s.table[THIEVES])))
        if verb == "take":
            n = s.bite(door, run.place)
            shot = s.cards[door].door == SHOT
            burn = f"{n} of {'your' if self.own else 'their'} cards {'burns' if n == 1 else 'burn'}"
            return make(f"Walk on: {burn}" if shot else f"Walk on: {n} heat", chance=blind or shot)
        if verb == "way":
            fee = {"redline": f", burning {RITE}", "king": ", and he is gone", "borrowedlock": ", and it is used up"}.get(s.cards[m[1]].key, "")
            return make(f"{s.cards[m[1]].name}: walk past it{fee}", source=f"k{m[1]}", chance=blind or s.cards[m[1]].key == "redline")
        if verb == "back":
            return make("Turn back", chance=s.watch[THIEVES])
        return make("Open the last door", chance=True)

    # ---------------------------------------------------------------- doing
    def apply(self, game: Game, a: Action) -> Result:
        s = game.site
        turn = s.to_move()
        if turn is None:
            return Result(False, "The match is over")
        if a.disabled_reason:
            return Result(False, a.disabled_reason)
        move = next((m for m in s.moves() if self.action(s, m).id == a.id), None)
        if move is None:
            return Result(False, "That is not a move now")
        if move[0] in ("play", "use", "lay", "door"):
            plays, key = game.plays[turn[0]], s.cards[move[1]].name
            plays[key] = plays.get(key, 0) + 1
        s.log = []
        s.do(move)
        game.read = None
        return Result(True, events=tuple(e["what"] for e in s.log))

    def outcome(self, game: Game) -> Optional[Outcome]:
        over = game.site.over
        return None if over is None else Outcome(SEATS[over[0]], over[1], (game.site.turn + 1) // 2)

    # ---------------------------------------------------------------- what is hidden
    def redeal(self, fork: Game, seat: str, rng: random.Random) -> None:
        redeal(fork.site, SEATS.index(seat), rng)

    def known_lists(self, game: Game) -> dict[str, list[str]]:
        s = game.site
        return {SEATS[side]: sorted(c.name for c in s.cards if c.side == side and c.kind != "boss") for side in (0, 1)}

    def view(self, game: Game, seat: str) -> View:
        s, side = game.site, SEATS.index(seat)
        show = lambda c: card_id(s, c, side)  # noqa: E731
        return View.of(seat, {"turn": s.turn, "acts": s.acts, "money": s.money, "score": s.score,
                              "hand": sorted(map(show, s.hand[side])), "foe_hand": sorted(map(show, s.hand[1 - side])),
                              "cells": [[show(c.card) if c.card >= 0 else None, c.heat, [show(d) for d in c.doors]] for c in s.cells],
                              "table": s.table, "won": s.won, "gone": s.gone})

    def facts(self, game: Game) -> dict[str, Any]:
        s = game.site
        return {"turn": s.turn, "seat": s.seat, "acts": s.acts, "money": s.money, "score": s.score, "hand": s.hand, "deck": s.deck,
                "gone": s.gone, "won": s.won, "table": s.table, "rng": s.rng, "shut": sorted(s.shut), "seen": sorted(s.seen),
                "cells": [[c.card, c.heat, c.doors, c.laid, c.moved] for c in s.cells], "over": s.over, "asks": len(s.asks)}


def redeal(s: Site, side: int, rng: random.Random, known: Optional[dict[int, float]] = None, thief: Optional[dict] = None) -> None:
    """Deal everything ``side`` cannot see again, in place: the other side's hidden cards among the places they may lie,
    and the order of both decks. A laid card is a monster as often as the thieves would think so, seeing what they see:
    by ``known``, cell -> chance, where they have read it, else by the rule of thumb of the quick player ``thief``. If that one goes by
    what it was "shown", the cards it saw in the guards' hand lie there still or where the guards have put one since."""
    s.rng = rng.getrandbits(64)
    other = 1 - side
    s.deck[side].sort()
    rng.shuffle(s.deck[side])
    if side == GUARDS:
        hand, deck = s.hand[THIEVES], s.deck[THIEVES]
        if s.watch[GUARDS]:
            deck.sort()
            rng.shuffle(deck)
            return
        hidden = sorted(hand + deck)
        rng.shuffle(hidden)
        s.hand[THIEVES], s.deck[THIEVES] = hidden[:len(hand)], hidden[len(hand):]
        return
    from src.ai.scp.quick import THIEF, belief, pool

    cards, unknown = s.cards, lambda c: s.hidden_from(THIEVES, c)
    laid = [p for p in s.laid() if unknown(s.cells[p].card)]
    doors = [(p, i) for p, cell in enumerate(s.cells) for i, d in enumerate(cell.doors) if unknown(d)]
    hand = [i for i, c in enumerate(s.hand[other]) if unknown(c)]
    hidden = sorted([s.cells[p].card for p in laid] + [s.cells[p].doors[i] for p, i in doors]
                    + [s.hand[other][i] for i in hand] + s.deck[other])
    rng.shuffle(hidden)
    pooled, thief = pool(s), THIEF if thief is None else thief
    chances = [known[p] if known is not None and p in known else belief(s, p, thief, pooled) for p in laid]

    seen_there = s.unplaced() if "shown" in thief else set()  # these lie in their hand or where a card has come from it since
    sure = [c for c in hidden if c in seen_there]
    hidden = [c for c in hidden if c not in seen_there]
    since = {c for c in [s.cells[p].card for p in laid] + [s.cells[p].doors[i] for p, i in doors] if sure and c in s.since}
    room = len(hand) + len(since) - len(sure)  # how many of those places hold a card they have not seen
    s.since -= since

    def take(old: int, *wants: Any) -> int:
        """A card for the place of ``old``: one of the first sort of which one may lie there, else any."""
        nonlocal room
        may = [zone for zone, there in ((sure, old in since), (hidden, old not in since or room > 0)) if there and zone]
        zone, at = may[-1], -1
        for want in wants:
            fit = [[i for i, c in enumerate(zone) if want(cards[c])] for zone in may]
            if any(fit):
                known = len(fit[0]) if may[0] is sure else 0
                zone = may[0] if len(may) == 1 or fit[0] and (not fit[1] or rng.random() * (known + room) < known) else may[1]
                at = fit[may.index(zone)][0]
                break
        c = zone.pop(at)
        if old in since:
            room -= zone is hidden
            s.since.add(c)
        return c

    was = {}
    for p, i in doors:
        old = s.cells[p].doors[i]
        was[old] = s.cells[p].doors[i] = take(old, lambda card: bool(card.door))
    if s.run is not None:  # the corridor they stand in has the doors just dealt
        s.run.path = [was.get(d, d) for d in s.run.path]
        s.run.passed_by = [was.get(d, d) for d in s.run.passed_by]
    for p, chance in zip(laid, chances):
        cell = s.cells[p]
        if rng.random() < chance:
            waited = cell.laid < s.turn - 1
            cell.card = take(cell.card, lambda card: card.kind == MONSTER and (card.need > cell.heat or not waited))
        else:
            wants = [lambda card: card.kind == TRAP, lambda card: card.kind != MONSTER]
            cell.card = take(cell.card, *wants[rng.random() >= .4:])
    hidden += sure
    for i in hand:
        s.hand[other][i] = hidden.pop()
    s.deck[other] = hidden


PORT = Port(own=False)
HAND = Port(own=True)
