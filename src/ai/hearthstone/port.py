"""Hearthstone's port over ``src.engine.hearthstone_core``: whose move it is, what they may do, do it.

The game the table holds is a ``Hearth``: the core and a count of what was played. Seats are ``p1`` and ``p2``.

A move's id is ``<kind>[:<card or attacker>[:<target>]][:<option>]``. ``PORT`` is the bots' port, whose words are read
by the other seat, so it names nothing that seat cannot see (a trap burned face down, a card put back in the mulligan).
``HAND`` is the person's, which names their own cards, takes the mulligan a card at a time, lists what cannot be
done now with the reason, and lets a stone be played straight from the hearth: ``back+`` before the id of the play is
taking the card back and playing it, in one move.

``chance``: a move that turns something up is found by making it on a copy of the game (``Game.blind``); while the enemy
has an unknown trap face down, any attack or minion played may set it off, so all of those are chance, whatever the trap is.
"""
from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass, field, replace
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.cards.hearth import decks  # noqa: F401  (the cards register themselves)
from src.engine.hearthstone_core import (CARDS, MINION, SIDE_FIELDS, SPELL, STEALTH, TAUNT, Card, Deck, Game, Illegal, Move, Side,
                                         Stone, new_game)

SEATS = ("p1", "p2")
BACK = "back+"


@dataclass
class Hearth:
    """A match as the table holds it: the core, and which cards each seat has played and burned."""

    core: Game
    plays: tuple[Counter, Counter] = field(default_factory=lambda: (Counter(), Counter()))
    burns: tuple[Counter, Counter] = field(default_factory=lambda: (Counter(), Counter()))
    answers: tuple[dict[str, Any], ...] = ()  # a preview's: the traps that could spring at the move, and what each would do

    def copied(self) -> "Hearth":
        """A whole copy, as ``src.ai.core.fork`` takes it: with the world's mark, and without what belongs to one move."""
        copy = Hearth(self.core.clone(), tuple(Counter(c) for c in self.plays), tuple(Counter(c) for c in self.burns))
        if hasattr(self, "_core_world_seat"):
            copy._core_world_seat = self._core_world_seat
        return copy


Lists = tuple[tuple[str, ...], tuple[str, ...]]


def deal(deck_a: str, deck_b: str, seed: int, lists: Optional[Lists] = None) -> Hearth:
    """The two classes with their decks, or with ``lists``: any cards of the game."""
    two = (Deck(deck_a, lists[0]), Deck(deck_b, lists[1])) if lists else (decks.deck(deck_a), decks.deck(deck_b))
    return Hearth(new_game(two, seed))


def move_id(m: Move) -> str:
    out = m.kind + (f":{m.src}" if m.src else "") + (f":{m.target}" if m.target else "")
    return out + (f":o{m.option}" if m.option >= 0 else "")


def hidden(s: Stone) -> bool:
    """Whether the other seat does not know what this stone is: one that sprang and was set again is known."""
    return s.down and not s.card.seen


def may_be(x: Stone, trap: str) -> bool:
    """Whether nobody across the table can tell that this stone is not that trap: one that would have sprung by now is not it."""
    return hidden(x) and trap not in x.past


def traps_of(s: Side) -> dict[str, int]:
    """What the hidden stones of this side may be, with how many of each nobody across the table has seen; none without one."""
    if not any(hidden(x) for x in s.hearth):
        return {}
    unseen = (*s.deck, *(c for c in s.hand if not c.seen), *(x.card for x in s.hearth if hidden(x)))
    all = Counter(c.key for c in unseen if c.d.is_trap and any(may_be(x, c.key) for x in s.hearth))
    return dict(sorted(all.items(), key=lambda kn: CARDS[kn[0]].name))


def redeal(g: Game, me: int, rng: random.Random) -> None:
    """Deal again, in place, everything ``me`` cannot see, from ``rng`` alone: its own deck, and the enemy's deck, the
    cards of its hand nobody has shown, and its hidden stones, each of which is some trap."""
    foe, own = g.sides[1 - me], g.sides[me]
    by_name = lambda c: (c.key, c.id)
    own.deck.sort(key=by_name)
    rng.shuffle(own.deck)
    down = [i for i, s in enumerate(foe.hearth) if hidden(s)]
    hand = [i for i, c in enumerate(foe.hand) if not c.seen]
    pool = [foe.hearth[i].card for i in down] + [foe.hand[i] for i in hand] + foe.deck
    pool.sort(key=by_name)
    rng.shuffle(pool)
    # A stone and a held card keep their ids, which the seat can see: only what they are is dealt again.
    kept = [foe.hearth[i].card.id for i in down] + [foe.hand[i].id for i in hand]
    ids = sorted({c.id for c in pool} - set(kept), reverse=True)
    if down:
        traps = [c for c in pool if CARDS[c.key].is_trap]
        for i in down:
            card = traps.pop()
            pool.remove(card)
            foe.hearth[i] = foe.hearth[i]._replace(card=card._replace(id=foe.hearth[i].card.id))
    for i in hand:
        foe.hand[i] = pool.pop()._replace(id=foe.hand[i].id)
    foe.deck = [c._replace(id=ids.pop()) for c in pool]
    if g.phase == "mulligan" and g.active != me:
        g.tossed = ()
    g.rng = rng.getrandbits(63)
    g.blind = False


class HearthPort:
    """``person``: the words are for the seat that moves, and what is refused is listed with its reason."""

    def __init__(self, person: bool):
        self.person = person

    # ── whose move ───────────────────────────────────────────────────────────
    def decision(self, game: Hearth) -> Optional[Decision]:
        g = game.core
        if g.over:
            return None
        return Decision(SEATS[g.seat], "choice" if g.ask is not None else "mulligan" if g.phase == "mulligan" else "main")

    # ── what they may do ─────────────────────────────────────────────────────
    def legal(self, game: Hearth, d: Decision) -> list[Action]:
        g = game.core
        if g.over or SEATS[g.seat] != d.seat:
            return []
        listed = [self.action(game, m) for m in g.legal()]
        if not self.person or d.kind != "main":
            return listed
        listed += [a for m in g.legal() if m.kind == "take" for a in self._straight(game, m)]
        return listed + self._refused(g, listed)

    def _straight(self, game: Hearth, take: Move) -> list[Action]:
        """The ways to play a stone's card at once."""
        look = Hearth(game.core.clone())
        look.core.do(take)
        plays = [self.action(look, m) for m in look.core.legal() if m.kind == "play" and m.src == take.src]
        name, back = self._name(game.core, take.src), self._name(look.core, take.src)  # "no. 2" of its twins only while it lies there
        return [replace(a, id=BACK + a.id, label=f"Take back {name} and play it" + a.label.removeprefix(f"Play {back}")) for a in plays]

    def action(self, game: Hearth, m: Move) -> Action:
        g = game.core
        more = {"modes": (m.option,) if m.option >= 0 else (), "chance": self._chance(g, m)}
        if m.kind == "pick" and m.src and g.ask.into:  # the card is put where it goes
            return Action(move_id(m), self._label(g, m), m.kind, source=str(m.src), placement=g.ask.into, **more)
        if m.kind in ("pick", "toss"):  # these start nowhere: the card is pointed at
            return Action(move_id(m), self._label(g, m), m.kind, targets=(str(m.src),) if m.src else (), **more)
        return Action(move_id(m), self._label(g, m), m.kind, source=str(m.src) if m.src else None,
                      targets=(str(m.target),) if m.target else (), placement=self._place(g, m), **more)

    @staticmethod
    def move(a: Action) -> Move:
        """The core's move that ``a`` stands for."""
        at = int(a.targets[0]) if a.targets else 0
        if a.kind in ("pick", "toss"):
            return Move(a.kind, int(a.source or at))
        return Move(a.kind, int(a.source or 0), at, a.modes[0] if a.modes else -1)

    def moves(self, a: Action) -> list[Move]:
        """The core's moves that ``a`` stands for: two where a stone is played straight from the hearth."""
        return [Move("take", int(a.source or 0)), self.move(a)] if a.id.startswith(BACK) else [self.move(a)]

    def words(self, game: Hearth, a: Action) -> str:
        """What this port calls the move, about to be made in ``game``."""
        if a.id.startswith(BACK):
            g = game.core.clone()
            took = self._label(g, take := Move("take", int(a.source or 0)))
            g.do(take)
            return f"{took}, then {self._label(g, self.move(a))}"
        return self._label(game.core, self.move(a))

    @staticmethod
    def _place(g: Game, m: Move) -> Optional[str]:
        """Where the card is put: into the ``hearth``, back into the ``hand``, onto the ``table``. A spell with a target
        goes straight to it."""
        if m.kind == "burn":
            return "hearth"
        if m.kind == "take":
            return "hand"
        if m.kind == "play":
            d = CARDS[next(c.key for c in g.sides[g.active].hand if c.id == m.src)]
            return None if d.kind == SPELL and (m.target or d.target) else "table"
        return None

    def _name(self, g: Game, id: int) -> str:
        """What the seat to move calls this: its own things apart from the enemy's, and two of a kind apart."""
        for seat, s in enumerate(g.sides):
            own = "" if seat != g.seat else "your " if self.person else "its own "
            if id == s.hero_id:
                return (own + "hero" if own else "the enemy hero") if self.person else own + CARDS[f"hero_{s.cls}"].name
            for at, m in enumerate(s.board):
                if m.id == id:
                    same = [x.id for x in s.board if x.key == m.key]
                    which = f" no. {same.index(id) + 1}" if len(same) > 1 else ""
                    return f"{own}{CARDS[m.key].name}{which} ({g.attack_of(seat, m)}/{m.hp})"
            for stone in s.hearth:
                if stone.card.id == id:
                    if hidden(stone) and not (own and self.person):
                        return f"face-down stone no. {s.hearth.index(stone) + 1}"
                    same = [x.card.id for x in s.hearth if x.card.key == stone.card.key]
                    return stone.card.d.name + (f" no. {same.index(id) + 1}" if len(same) > 1 else "")
            for c in s.hand:
                if c.id == id:
                    return self._held(s, c)
        if g.ask is not None:
            for c in g.ask.cards:
                if c.id == id:
                    return c.d.name
        return "a card"

    @staticmethod
    def _held(s: Side, c: Card) -> str:
        """A card of the hand; the second of two alike says so."""
        same = [x.id for x in s.hand if x.key == c.key]
        return c.d.name + (f" no. {same.index(c.id) + 1}" if len(same) > 1 else "")

    def _label(self, g: Game, m: Move) -> str:
        """What the move does, in a few words."""
        kind, s = m.kind, g.sides[g.active]
        on = f" on {self._name(g, m.target)}" if m.target else ""
        if kind == "end":
            return "End turn"
        if kind == "done":
            n = len(g.tossed)
            return "Keep this hand" if not n else f"Swap {n} card{'s' if n > 1 else ''}"
        if kind == "toss":
            if not self.person:
                return "Looks through its hand"
            return f"Keep {self._name(g, m.src)}" if m.src in g.tossed else f"Swap {self._name(g, m.src)}"
        if kind == "pick":
            if m.src == 0:
                return g.ask.skip
            if g.ask.into == "hearth":
                asked = g.sides[g.ask.seat]
                card = next(c for c in asked.hand if c.id == m.src)
                return self._burned(self._held(asked, card) if self.person else card.d.name, card)
            return ("Take back " if g.ask.into == "hand" else "Melt " if g.ask.source == "pour" else "") + self._name(g, m.src)
        if kind == "attack":
            who = self._name(g, m.src)
            return f"{who[0].upper()}{who[1:]} attacks {self._name(g, m.target)}"
        if kind == "power":
            d = CARDS[s.cls]
            return d.options[m.option].text if d.options else d.name + on
        if kind == "take":
            return f"Take back {self._name(g, m.src)}"
        card = next(c for c in s.hand if c.id == m.src)
        name = self._held(s, card) if self.person else card.d.name
        if kind == "burn":
            none = card.d.ember_may if not on and card.d.ember_target and g.targets(card.d.ember_target, g.active) else ""
            return self._burned(name, card) + (f", Ember{on}" if on else f": {none.lower()}" if none else "")
        option = f": {card.d.options[m.option].text.replace('{', '').replace('}', '')}" if m.option >= 0 else ""
        if card.d.may and not on and g.targets(card.d.target, g.active, card.d.target_if):
            on = f": {card.d.may.lower()}"
        return f"Play {name}{option}{on}"

    def _burned(self, name: str, card: Card) -> str:
        if not card.d.is_trap:
            return f"Burn {name}"
        return f"Burn {name} face down" if self.person else "Burns a card face down"

    @staticmethod
    def _chance(g: Game, m: Move) -> bool:
        if m.kind in ("end", "done"):
            return True
        if m.kind == "toss":
            return False
        if g.phase == "main" and any(hidden(s) for s in g.sides[1 - g.active].hearth):
            card = next((c for c in g.sides[g.active].hand if c.id == m.src), None) if m.kind == "play" else None
            sets_off = "attack" if m.kind == "attack" else "played" if card is not None and card.d.kind == MINION else None
            if any(CARDS[trap].trap[0] == sets_off for trap in traps_of(g.sides[1 - g.active])):
                return True
        look = g.clone()
        look.do(m)
        return look.blind

    def _refused(self, g: Game, listed: list[Action]) -> list[Action]:
        """What the seat cannot do now, with why: a card, an attacker, the power, burning."""
        seat, s = g.active, g.sides[g.active]
        can = {(a.kind, a.source) for a in listed}
        out = []

        def no(kind: str, id: int, label: str, why: str) -> None:
            out.append(Action(f"{kind}:{id}", label, kind, source=str(id), disabled_reason=why))

        for c in s.hand:
            if ("play", str(c.id)) not in can:
                no("play", c.id, f"Play {c.d.name}", g.play_refusal(seat, c) or "Nothing to use it on")
        burn, take = g.burn_refusal(seat), g.take_refusal(seat)
        for c in s.hand:
            if burn:
                no("burn", c.id, f"Burn {c.d.name}", burn)
        for stone in s.hearth:
            if take:
                no("take", stone.card.id, f"Take back {stone.card.d.name}", take)
        for m in (*s.board, None):
            id, name = (s.hero_id, "your hero") if m is None else (m.id, CARDS[m.key].name)
            why = g.hero_ready(seat) if m is None else g.ready(seat, m)
            if ("attack", str(id)) not in can:
                no("attack", id, f"Attack with {name}", why or ("Nothing to attack" if m is None else "It can attack the hero next turn"))
            if why is None:
                out += self._shut(g, id, name, g.prey(seat, m))
        if ("power", str(s.power_id)) not in can:
            no("power", s.power_id, CARDS[s.cls].name, g.power_refusal(seat) or "Not now")
        return out

    @staticmethod
    def _shut(g: Game, id: int, name: str, prey: list[int]) -> list[Action]:
        """The enemies an attacker that is ready cannot go for, and what keeps it from them."""
        foe = g.sides[1 - g.active]
        wall = [CARDS[m.key].name for m in foe.board if m.id in prey and m.kw & TAUNT]
        out = []
        for t in (*(m.id for m in foe.board), foe.hero_id):
            if t not in prey:
                _, m = g.minion(t)
                why = "It cannot be seen until it attacks" if m is not None and m.kw & STEALTH else \
                    f"{wall[0]} stands in the way" if wall else "It can attack the hero next turn"
                out.append(Action(f"attack:{id}:{t}", f"Attack with {name}", "attack", source=str(id), targets=(str(t),), disabled_reason=why))
        return out

    # ── doing it ─────────────────────────────────────────────────────────────
    def apply(self, game: Hearth, a: Action) -> Result:
        g = game.core
        if g.over:
            return Result(False, "The match is over")
        if a.disabled_reason is not None:
            return Result(False, a.disabled_reason)
        move = self.move(a)
        seat = g.active
        g.log, g.blind = [], False
        try:
            if a.id.startswith(BACK):
                g.do(Move("take", move.src))
            card = next((c for c in g.sides[seat].hand if c.id == move.src), None) if move.kind in ("play", "burn") else None
            g.do(move)
        except Illegal as why:
            return Result(False, str(why))
        if card is not None:
            (game.plays if move.kind == "play" else game.burns)[seat][card.d.name] += 1
        return Result(True, events=tuple(e["what"] for e in g.log))

    def outcome(self, game: Hearth) -> Optional[Outcome]:
        g = game.core
        return Outcome(None if g.winner is None else SEATS[g.winner], g.cause, g.turn) if g.over else None

    # ── what a seat sees ─────────────────────────────────────────────────────
    def view(self, game: Hearth, seat: str) -> View:
        g, me = game.core, SEATS.index(seat)

        def side(i: int) -> dict[str, Any]:
            s, own = g.sides[i], i == me
            return {"class": s.cls, "life": s.life, "armor": s.armor, "mana": s.mana, "deck": len(s.deck),
                    "hand": [c.key for c in s.hand] if own else [c.key if c.seen else None for c in s.hand],
                    "hearth": [None if x.down and not own else x.card.key for x in s.hearth],
                    "board": [[m.key, g.attack_of(i, m), m.hp, m.top, m.kw, m.frozen, m.swings, m.sick] for m in s.board],
                    "weapon": [s.weapon.key, *s.blade] if s.weapon else None, "graveyard": [c.key for c in s.grave],
                    "power_used": s.power_used, "tended": s.tended, "dim": s.dim, "tired": s.tired}

        return View.of(seat, {"turn": g.turn, "active": SEATS[g.active], "phase": g.phase, "me": me,
                              "sides": [side(0), side(1)]})

    def known_lists(self, game: Hearth) -> dict[str, list[str]]:
        return {seat: sorted(CARDS[k].name for k in s.list) for seat, s in zip(SEATS, game.core.sides)}

    def redeal(self, fork: Hearth, seat: str, rng: random.Random) -> None:
        redeal(fork.core, SEATS.index(seat), rng)

    def facts(self, game: Hearth) -> dict[str, Any]:
        g = game.core
        return {"turn": g.turn, "active": g.active, "phase": g.phase, "rng": g.rng,
                "sides": [{k: repr([(m.id, m.key, m.atk, m.hp, m.kw, m.swings, m.sick, m.frozen) for m in s.board]
                                   if k == "board" else getattr(s, k)) for k in SIDE_FIELDS} for s in g.sides]}


PORT = HearthPort(person=False)
HAND = HearthPort(person=True)
