"""Kindling for the bots and the table: the core's moves as the shared ``Action``, and what a seat may see.

How a move is touched (``docs/cards/FRAME.md``): a card is picked up from the hand, a creature from its place.

==========  ==========================  ===================================  ==============
kind        source                      placement                            targets
==========  ==========================  ===================================  ==============
open        a small creature in hand    ``front``
lay         a small creature in hand    ``bench`` (``front`` if it is bare)  what it asks for
feed        a card in hand, or a ghost  ``mouth_<creature>``
grow        a creature                  ``form_<card>``
play        a charm or place in hand                                         what it asks for
power       a creature                                                       what it asks for
            the ghost fed to it         ``mouth_<creature>``
step        the one who comes forward   ``front``
attack      the front                   ``front_foe`` if nobody is there     the enemy in front, then what it asks for;
                                                                             only that, where it does nothing to the front
promote     a creature on the bench     ``front``
take        one of the cards looked at
end_turn
==========  ==========================  ===================================  ==============

``modes`` holds which attack or power it is, which form Sudden Spring gives, or which light Prism makes.
"""
from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass, field, replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from src.engine.kindling_core import Being, Card, Move, State

SEATS = ("p1", "p2")  # p1 begins
SIDE = {seat: i for i, seat in enumerate(SEATS)}
KINDS = {"open": "choice", "promote": "choice", "take": "choice", "main": "main"}


@dataclass
class KindlingGame:
    """A match for the port: the position, what the last move did (for the screen), and each seat's cards used."""

    st: State
    last: list[dict[str, Any]] = field(default_factory=list)
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    digest: str = ""
    _core_world_seat: Optional[str] = None  # ``core/fork.py``: the seat this copy was dealt again for

    def copied(self) -> "KindlingGame":
        return KindlingGame(self.st.copy(), self.last, self.plays, self.digest, self._core_world_seat)


def new_game(decks: tuple[str, str], seed: int) -> KindlingGame:
    return KindlingGame(C.new_state(BOOK, tuple(DECKS[d].cards for d in decks), seed))


# ---------------------------------------------------------------- words
def called(st: State, b: Being, side: int) -> str:
    """A creature's name, with where it stands while its side has two of them."""
    s = st.sides[side]
    alike = [x for x in s.beings() if x.form is b.form]
    if len(alike) < 2:
        return b.form.name
    return f"{b.form.name} {'in front' if b is s.front else f'on the bench ({s.bench.index(b) + 1})'}"


def _which(st: State, id: str, me: int) -> str:
    """What an id is called in a move of ``me``'s."""
    for i, s in enumerate(st.sides):
        for b in s.beings():
            if b.id == id:
                return called(st, b, i) if i == me else f"their {called(st, b, i)}"
        ghosts = [g for g in s.ghosts if g[0] == id]
        if ghosts:
            alike = [g[0] for g in s.ghosts if g[1] is ghosts[0][1]]
            return f"{'the' if i == me else 'their'} ghost of {ghosts[0][1].name}" + _copy(alike, id)
    side = st.sides[me]
    for zone in (side.hand, side.pile, st.looking):
        for held in zone:
            if held[0] == id:
                return held[1].name + _copy([h[0] for h in zone if h[1] is held[1]], id)
    return "?"


def _copy(alike: list[str], id: str) -> str:
    n = alike.index(id) + 1
    return f" (copy {n})" if n > 1 else ""


def _lights(xs: tuple[str, ...]) -> str:
    return " and ".join(f"{n} {x}" if (n := xs.count(x)) > 1 else x for x in dict.fromkeys(xs))


def _toll(st: State, b: Being, n: int) -> str:
    now = C.left(st, b)
    return f"{n} damage ({now} → {max(0, now - n)}{', falls' if n >= now else ''})"


def words(st: State, m: Move) -> str:
    """The move in a line that stands alone."""
    turn = C.to_move(st)
    me = turn[0]
    kind, said = m.kind, [_which(st, t, me) for t in m.targets]
    src = _which(st, m.source, me) if m.source else ""
    side, foe = st.sides[me], st.sides[1 - me]
    if kind == "end":
        return "End the turn"
    if kind == "open":
        return f"Begin with {src} in front"
    if kind == "promote":
        return f"{src} comes to the front"
    if kind == "take":
        return f"Take {src}"
    if kind == "lay":
        return f"Lay {src}" + (f", for {said[0]}" if said else "")
    if kind == "feed":
        ghost = next((g for s in st.sides for g in s.ghosts if g[0] == m.source), None)
        what = ghost[1].ghost_lights + ghost[1].ghost_lights[:1] * C.aura(st, me, "ghost light") if ghost else next(c for i, c in side.hand if i == m.source).lights
        return f"Feed {src} to {said[0]} ({_lights(what)})"
    if kind == "grow":
        return f"{src} grows into {BOOK.cards[m.form].name}"
    if kind == "step":
        n = C.step_cost(st, me)
        return f"{said[0]} comes forward, {called(st, side.front, me)} steps back" + (f" and leaves {n} light{'s' * (n > 1)}" if n else "")
    if kind == "attack":
        a = side.front.form.attacks[m.n]
        if foe.front is None:
            return f"{called(st, side.front, me)}: {a.name}. Their front is empty: a candle goes out"
        bolt = next((_toll(st, st.find(t)[1], d.n) for d in a.does if d.op == "hurt" and d.who == "target" for t in m.targets), "")
        if bolt and a.hit == 0:  # it does nothing to the one in front
            return f"{called(st, side.front, me)}: {a.name}, {bolt} to {said[0]}"
        blows = C.blows(st, me, side.front, a)
        blow = _toll(st, foe.front, sum(blows)) + (f", {' and then '.join(map(str, blows))}" if len({*blows}) > 1 else f", {a.times} times {blows[0]}" if a.times > 1 else "")
        return f"{called(st, side.front, me)}: {a.name}, {blow} to {called(st, foe.front, 1 - me)}" + (f", and {bolt} to {said[0]}" if bolt else f", and at {said[0]}" if said else "")
    if kind == "power":
        _, b = st.find(m.source)
        if m.targets == (m.source,):
            return f"{src} comes forward by its own power"
        return f"{src}: {_done(C.traits(st, b).once[m.n].does[0].op, ' to '.join(said))}"
    line = f"Play {src}" + (f" on {' for '.join(said)}" if said else "")
    if m.form:
        line += f": it becomes {BOOK.cards[m.form].name}"
    if m.light:
        line += f": its newest light turns to {m.light}"
    return line


def heard(st: State, a: Action) -> str:
    """What the other side hears of a move: not which card was taken from the deck or put under it."""
    if a.kind == "take":
        return "Take a card from the top of the deck"
    if a.kind == "power" and a.targets and any(a.targets[0] == i for i, _ in st.sides[C.to_move(st)[0]].hand):
        return f"{_which(st, a.source, C.to_move(st)[0])}: put a card from the hand under the deck"
    return a.label


def _done(op: str, to: str) -> str:
    return {"tuck": f"put {to} under the deck", "give": f"pass the newest light from {to}", "swap": f"bring {to} forward",
            "eat ghost": f"feed it {to}"}.get(op, f"{op} {to}").strip()


# ---------------------------------------------------------------- moves as actions
def move_id(m: Move) -> str:
    said = [m.kind] + ([m.source] if m.source else []) + list(m.targets)
    if m.kind in ("attack", "power"):
        said.append(str(m.n))
    return ":".join(said + [x for x in (m.form, m.light) if x])


def _draws(does: tuple[C.Do, ...]) -> bool:
    return any(d.op in ("draw", "refill", "seek", "fall", "gulp") for d in does)


def turns_up(st: State, m: Move) -> bool:
    """Whether the move shows its side a card it does not know. Found by making it on a copy."""
    if m.kind in ("lay", "feed", "grow", "play", "power", "step", "attack", "end", "promote", "open"):
        me = C.to_move(st)[0]
        after = st.copy()
        after.events = []
        C.do(after, m)
        if after.looking and not st.looking:
            return True
        return any(e["kind"] in ("draw", "none") and e["side"] == me for e in after.events) or m.kind == "play" and any(e["kind"] == "feed" for e in after.events)
    return False


def action(st: State, m: Move, chance: bool) -> Action:
    me = C.to_move(st)[0]
    placement, targets, modes, source = None, m.targets, (), m.source or None
    if m.kind in ("open", "promote"):
        placement = "front"
    elif m.kind == "lay":
        placement = "front" if st.sides[me].front is None else "bench"
    elif m.kind == "feed":
        placement, targets = f"mouth_{m.targets[0]}", ()
    elif m.kind == "grow":
        placement = f"form_{m.form}"
    elif m.kind == "step":
        source, placement, targets = m.targets[0], "front", ()
    elif m.kind == "attack":
        foe = st.sides[1 - me].front
        modes = (m.n,)
        apart = foe is not None and bool(m.targets) and st.sides[me].front.form.attacks[m.n].hit == 0  # it is sent at whoever it hurts, and not at the one in front
        placement, targets = ("front_foe", m.targets) if foe is None else (None, m.targets if apart else (foe.id, *m.targets))
    elif m.kind == "power":
        modes = (m.n,)
        op = C.traits(st, st.find(m.source)[1]).once[m.n].does[0].op
        if op == "eat ghost":  # brought to it, as when it is fed one
            source, placement, targets = m.targets[0], f"mouth_{m.source}", ()
        elif op == "swap" and m.targets == (m.source,):  # it goes to the front itself, as when it steps there
            placement, targets = "front", ()
    elif m.kind == "play":
        if m.form:  # a place asks for nothing either: there is one for both sides, and it hangs where it hangs
            modes = (list(BOOK.cards).index(m.form),)
        elif m.light:
            modes = (C.LIGHTS.index(m.light),)
    return Action(move_id(m), words(st, m), "end_turn" if m.kind == "end" else m.kind, source=source, targets=targets,
                  placement=placement, modes=modes, chance=chance)


def why_not(st: State, listed: list[Move]) -> list[Action]:
    """For each card, attack and form the side can do nothing with now, one disabled action that says why."""
    turn = C.to_move(st)
    if turn[1] != "main":
        return []
    me, side, out = turn[0], st.sides[turn[0]], []
    does = {(m.kind, m.source) for m in listed}
    unfed = _why_not_feed(side)
    for id, card in side.hand:
        name, no_food = _which(st, id, me), unfed
        if card.kind == C.KIN and ("lay", id) not in does:
            out.append(Action(f"lay:{id}", f"Lay {name}", "lay", source=id, placement="bench", disabled_reason="The bench is full"))
        elif card.kind != C.KIN and ("play", id) not in does:
            if card.kind == C.PLACE:
                why = "It lies there already"
            elif not card.does:
                why = "Only to be fed"
                if ("feed", id) not in does:  # one reason for all that can be done with it
                    why = no_food = f"{why}, and {unfed[0].lower()}{unfed[1:]}{'' if side.beings() else ' to feed'}"
            else:
                why = _why_not_play(st, me, card)
            out.append(Action(f"play:{id}", f"Play {name}", "play", source=id, disabled_reason=why))
        if ("feed", id) not in does:
            out.append(Action(f"feed:{id}", f"Feed {name}", "feed", source=id, placement="mouth",
                              disabled_reason=no_food))
    for s in st.sides:
        for g in s.ghosts:
            if ("feed", g[0]) not in does:
                out.append(Action(f"feed:{g[0]}", f"Feed {_which(st, g[0], me)}", "feed", source=g[0], placement="mouth", disabled_reason=unfed))
    stays = C.why_not_step(st, me) if side.front is not None else ""
    for b in side.beings():
        if stays and b is not side.front:
            continue  # brought to the front in vain, it is told what keeps it back; what it lacks to grow stands on the wall
        for form in C.forms(st, b):
            why = C.why_not_grow(st, b, form)
            if why:
                out.append(Action(f"grow:{b.id}:{form.id}", f"{called(st, b, me)} grows into {form.name}", "grow", source=b.id,
                                  placement=f"form_{form.id}", disabled_reason=why))
    front, foe = side.front, st.sides[1 - me].front
    if front is not None:
        for n, a in enumerate(front.form.attacks):
            if not any(m.kind == "attack" and m.n == n for m in listed):
                why = ("The side that begins cannot attack in its first turn" if st.turn == 1 else f"{front.form.name} is asleep this turn, unless it grows" if front.asleep
                       else f"It asks for {(n_lights := C.cost(st, me, a))} light{'s' * (n_lights > 1)}. It holds {len(front.lights)}")
                out.append(Action(f"attack:{front.id}:{n}", f"{called(st, front, me)}: {a.name}", "attack", source=front.id,
                                  targets=(foe.id,) if foe else (), modes=(n,), disabled_reason=why))
        if stays:
            out += [Action(f"step:{front.id}:{b.id}", f"{called(st, b, me)} comes forward", "step", source=b.id,
                           targets=(front.id,), disabled_reason=stays) for b in side.bench]  # said where it is let go: on the one in front
    return out


def _why_not_feed(side: C.Side) -> str:
    return "You have fed this turn" if side.beings() else "You have no creature"


def _why_not_play(st: State, me: int, card: Card) -> str:
    side, foe = st.sides[me], st.sides[1 - me]
    for d in card.does:
        if d.op == "relight" and side.candles >= C.CANDLES:
            return "All your candles burn"
        if d.op in ("draw", "refill", "seek", "gulp") and not side.deck:
            return "Your deck is empty"
        if d.op == "refill" and side.deck:
            return f"You hold {len(side.hand) - 1} cards without it"
        if d.op == "gather":
            return "None on your bench holds a light" if side.front is not None else "Your front is empty"
        if d.op == "back" and len(side.bench) >= C.BENCH:
            return "The bench is full"
        if d.op == "swap" and card.aim[0] == "bench" and C.held(st, me):
            return "Your creature in front is held fast"
        if d.op == "swap" and card.aim[0] == "foe bench" and foe.front is not None and C.own(st, foe.front, "rooted"):
            return f"Nothing pulls {foe.front.form.name} off the front"
        if d.who == "foe" and foe.front is None:
            return "Their front is empty"
        if d.who == "bench unlit":
            return "Every creature on your bench holds a light" if side.bench else "Your bench is empty"
    return {"mine hurt": "None of your creatures is hurt", "bench": "Your bench is empty", "foe bench": "Their bench is empty",
            "foe lit": "No enemy holds a light", "ghost": "You have no ghost", "any ghost": "There is no ghost", "large": "Every creature is small",
            "mine lit": "None of your creatures holds a light", "foe": "They have no creature"}.get(
                card.aim[0] if card.aim else "", "There is nothing it could be used on")


def _move(st: State, id: str) -> Optional[Move]:
    return next((m for m in C.moves(st) if move_id(m) == id), None)


class KindlingPort:
    """The rules as the table and the tests use them."""

    def decision(self, game: KindlingGame) -> Optional[Decision]:
        turn = C.to_move(game.st)
        return None if turn is None else Decision(SEATS[turn[0]], KINDS[turn[1]])

    def legal(self, game: KindlingGame, d: Decision) -> list[Action]:
        if self.decision(game) != d:
            return []
        st = game.st
        listed = C.moves(st)
        return [action(st, m, turns_up(st, m)) for m in listed] + why_not(st, listed)

    def apply(self, game: KindlingGame, a: Action) -> Result:
        st = game.st
        m = _move(st, a.id)
        if m is None:
            return Result(False, a.disabled_reason or "That cannot be done now")
        who = C.to_move(st)[0]
        if m.kind in ("lay", "play", "open", "grow", "feed"):
            name = BOOK.cards[m.form].name if m.kind == "grow" else _printed_name(st, who, m)
            game.plays = [dict(p) for p in game.plays]
            game.plays[who][name] = game.plays[who].get(name, 0) + 1
        st.events = game.last = []
        try:
            C.do(st, m)
        finally:
            st.events = None
        game.digest = hashlib.sha256(f"{game.digest}{a.id}{game.last}".encode()).hexdigest()
        return Result(True, events=tuple(e["kind"] for e in game.last))

    def view(self, game: KindlingGame, seat: str) -> View:
        from src.table.games.kindling import board

        return View.of(seat, board(game, seat))

    def outcome(self, game: KindlingGame) -> Optional[Outcome]:
        st = game.st
        if st.winner is None:
            return None
        return Outcome(SEATS[st.winner], f"The last candle went out: {st.cause}", st.turn)

    def known_lists(self, game: KindlingGame) -> dict[str, list[str]]:
        lists = {}
        for seat, side in zip(SEATS, game.st.sides):
            cards = [c for zone in (side.hand, side.deck, side.pile) for _, c in zone]
            cards += [b.seed for b in side.beings()] + [g[2] for g in side.ghosts]
            lists[seat] = sorted(c.name for c in cards)
        return lists

    def redeal(self, game: KindlingGame, seat: str, rng: random.Random) -> None:
        redeal(game.st, SIDE[seat], rng)

    def key(self, game: KindlingGame) -> tuple:
        return C.key(game.st)

    def facts(self, game: KindlingGame) -> dict[str, Any]:
        return {"p1": self.view(game, "p1").data, "p2": self.view(game, "p2").data,
                "decks": [[c.id for _, c in s.deck] for s in game.st.sides]}


def _printed_name(st: State, who: int, m: Move) -> str:
    side = st.sides[who]
    held = next((c for i, c in side.hand if i == m.source), None)
    if held is not None:
        return held.name
    return next(g[1].name for s in st.sides for g in s.ghosts if g[0] == m.source)


def redeal(st: State, me: int, rng: random.Random) -> None:
    """Everything hidden from ``me`` dealt again: its own deck, and the other side's hand and deck."""
    mine, foe = st.sides[me], st.sides[1 - me]
    looked = st.looking if C.to_move(st) == (1 - me, "take") else ()
    mine.deck.sort(key=_order)
    rng.shuffle(mine.deck)
    pool = sorted([*foe.hand, *foe.deck, *looked], key=_order)
    n = len(foe.hand)
    while True:
        rng.shuffle(pool)
        if foe.front is not None or st.phase != "open" or sum(c.kind == C.KIN for _, c in pool[:n]) >= 2:
            break  # a first hand always holds two creatures
    foe.hand, rest = pool[:n], pool[n:]
    if looked:
        st.looking, rest = tuple(rest[:len(looked)]), rest[len(looked):]
    foe.deck = rest
    st.seed = rng.getrandbits(32)


def deals(st: State, me: int, rng: random.Random) -> list[State]:
    """The deals of what is hidden from ``me`` that a move can tell apart: every two lights that can lie on top of its deck, other cards on top each time, and only creatures
    or none there. In three deals drawn blindly a deck of mostly two lights gave the same two each time, and Second Helping showed them as if they were known (2026-12-29)."""
    deck = sorted(st.sides[me].deck, key=_order)
    by_light: dict[tuple[str, ...], list[C.Held]] = {}
    for held in deck:
        by_light.setdefault(held[1].lights, []).append(held)
    kinds, tops = list(by_light), []
    for i, first in enumerate(kinds):
        for k, second in enumerate(kinds[i:], i):
            left = {kind: rng.sample(held, len(held)) for kind, held in by_light.items()}
            if first != second or len(left[first]) > 1:
                two = (first, second) if (i + k) % 2 else (second, first)
                tops.append([left[kind].pop() for kind in (*two, kinds[(i + k + 1) % len(kinds)]) if left[kind]])  # whoever draws a card for being fed is fed the third
    if len(kinds) == 1:
        tops += [[held] for held in {held[1].id: held for held in deck}.values()]
    tops += [sorted(deck, key=lambda held: (held[1].kind == C.KIN) == last) for last in (False, True)]
    out = []
    for top in tops:
        world = st.copy()
        redeal(world, me, rng)
        ids, mine = {held[0] for held in top}, world.sides[me]
        mine.deck = [held for held in mine.deck if held[0] not in ids] + top[::-1]  # the last one is the next drawn
        out.append(world)
    return out


def _order(held: C.Held) -> tuple[str, str]:
    return held[1].id, held[0]


class ThinkingPort(KindlingPort):
    """The same rules, as a search needs them: one move of several that come to the same, no words, no reasons."""

    def legal(self, game: KindlingGame, d: Decision) -> list[Action]:
        st = game.st
        out, seen = [], set()
        side = st.sides[C.to_move(st)[0]]
        names = {i: c.id for i, c in side.hand}
        names.update((g[0], "ghost " + g[1].id) for s in st.sides for g in s.ghosts)
        alike = {b.id: (b.form.id, b.lights, b.hurt, b.gifts, b.came, b.burn, b is side.front) for b in side.beings()}
        for m in C.moves(st):
            same = (m.kind, names.get(m.source) or alike.get(m.source), tuple(alike.get(t, names.get(t, t)) for t in m.targets),
                    m.n, m.form, m.light)
            if same in seen:
                continue
            seen.add(same)
            out.append(Action(move_id(m), "", "end_turn" if m.kind == "end" else m.kind, source=m.source, targets=m.targets,
                              chance=_quick(st, m, side)))
        return out

    def apply(self, game: KindlingGame, a: Action) -> Result:
        st = game.st
        parts = a.id.split(":")
        kind = parts[0]
        if kind == "end":
            m = Move("end")
        elif kind in ("attack", "power"):
            m = Move(kind, parts[1], tuple(a.targets), n=int(parts[-1]))
        elif kind == "grow":
            m = Move(kind, parts[1], form=parts[2])
        else:
            tail = parts[2 + len(a.targets):]
            word = tail[0] if tail else ""
            m = Move(kind, parts[1], tuple(a.targets), form=word if word in BOOK.cards else "", light=word if word in C.LIGHTS else "")
        C.do(st, m)
        return Result(True)


def _quick(st: State, m: Move, side: C.Side) -> bool:
    """``turns_up`` from what the cards say, good enough to plan with."""
    kind = m.kind
    if kind == "play":
        card = next(c for i, c in side.hand if i == m.source)
        return _draws(card.does)
    if kind == "feed" or kind == "grow":
        b = next(b for b in side.beings() if b.id == (m.targets[0] if kind == "feed" else m.source))
        on = C.traits(st, b).on
        if kind == "feed":
            return any(_draws(p.does) for p in on.get("fed", ()))
        return any(_draws(p.does) for p in on.get("grown up", ())) or any(_draws(p.does) for p in BOOK.cards[m.form].powers if p.when == "grown")
    if kind == "power":
        b = next(b for b in side.beings() if b.id == m.source)
        return _draws(C.traits(st, b).once[m.n].does)
    if kind == "lay":
        return any(_draws(p.does) for p in next(c for i, c in side.hand if i == m.source).powers if p.when == "laid")
    return False


class HandPort(KindlingPort):
    """The rules as the person has them in hand: with a creature of two attacks one is asked which, but not where only one of them would do
    anything. The other is still told of, and why it is out."""

    def legal(self, game: KindlingGame, d: Decision) -> list[Action]:
        out = idle(game.st)
        return [replace(a, disabled_reason="It would do nothing") if a.id in out else a for a in super().legal(game, d)]


def idle(st: State) -> set[str]:
    """The attacks that would do nothing to anybody, where the same creature has one that would."""
    does = {}
    for m in C.moves(st):
        if m.kind == "attack":
            who = C.to_move(st)[0]
            does[move_id(m)] = C.strikes(st, who, st.sides[who].front.form.attacks[m.n])
    return {id for id, some in does.items() if not some} if any(does.values()) else set()


PORT = KindlingPort()
HAND = HandPort()
THINKING = ThinkingPort()
