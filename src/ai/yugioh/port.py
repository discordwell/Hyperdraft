"""The table's and the bots' way into a Yu-Gi-Oh! duel: ``src/engine/yugioh_core.py`` behind ``GamePort``.

A duel's move (verb, card, picks) is an ``Action`` whose id is ``verb:card:pick+pick``, ``source`` the card, ``targets``
the cards it picks, ``placement`` where a card of the hand is put, or a monster goes that aims at no card: at the other
player ("foe"), or over into defence or attack ("turn"). ``PORT`` words a move as both sides may read it ("Sets a
card"); ``HAND`` is the person's own: it names what they hold, lists every copy, and adds with the reason the cards that can do nothing
now, and the attack of a monster that can do something else.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.ai.yugioh import sense
from src.cards.yugioh import core_cards  # noqa: F401  (fills CARDS)
from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, CARDS, DEF, MONSTER, SET, TRAP, Duel, Move

SEATS = ("p1", "p2")
CAUSE = {"life": "no life points left", "deck": "no card left to draw"}


@dataclass
class DuelGame:
    """The duel and what the ladder counts of it."""

    duel: Duel
    plays: list[dict[str, int]] = field(default_factory=lambda: [{}, {}])
    _core_world_seat: Optional[str] = None  # ``core/fork.py``: the seat this copy was dealt again for
    # In a look ahead, while its seat may still put a card on its own chain: how it stands when it does not. No field, for a
    # match on the disk has none.
    settled = None

    def copied(self) -> "DuelGame":
        new = DuelGame(self.duel.copy(), [dict(p) for p in self.plays], self._core_world_seat)
        if self.settled is not None:
            new.settled = self.settled.copy()
        return new


def move_id(move: Move) -> str:
    return f"{move[0]}:{move[1]}:{'+'.join(move[2])}"


# ------------------------------------------------------------------------------------------------ words

PICK_WORDS = {"hurt": "they take 800", "heal": "gain 1200", ATK: "in attack", DEF: "in defence", "hand": "from their hand",
              "deck": "from their deck"}
GUESS_WORDS = {"attack": "an attack", "summon": "a summon", "neither": "neither attack nor summon"}
CHOICE_WORDS = {"discard": "Discard", "limit": "Discard", "take": "Take", "summon": "Summon", "destroy": "Destroy",
                "banish": "Banish", "send back": "Send back", "turn down": "Turn down", "tribute": "Tribute",
                "banish both": "Banish both:", "grow": "Grow:", "steal": "Two cards" }

NONE_WORDS = {"banish both": "Banish neither", "lay": "Lay none", "hero": "Take none"}


NTH = ("1st", "2nd", "3rd", "4th", "5th", "6th")


class _Words:
    """Names as one side may read them: ``mine`` is the seat whose hidden cards may be named, -1 for neither."""

    def __init__(self, d: Duel, mine: int):
        self.d, self.mine = d, mine

    def name(self, cid: str) -> str:
        d = self.d
        if cid not in d.name:
            return PICK_WORDS.get(cid, cid)
        name, seat = d.name[cid], d.side(cid)
        if seat < 0:
            return name
        row = d.mons(seat) if d.mon(cid) is not None else d.backs(seat)
        alike = [c.id for c in row if self._covered(c.id) == self._covered(cid) and (self._covered(cid) or c.card.name == name)]
        if self._covered(cid):
            name = "face-down monster" if d.mon(cid) is not None else "face-down card"
        if len(alike) > 1:
            return f"the {NTH[alike.index(cid)]} {name}"
        return f"the {name}" if self._covered(cid) else name

    def _covered(self, cid: str) -> bool:
        """Whether this card on the field lies face-down for the reader."""
        d = self.d
        m, b = d.mon(cid), d.spell(cid)
        down = m.pos == SET if m is not None else not b.up
        return down and d.side(cid) != self.mine and cid not in d.known

    def names(self, cids: Any) -> str:
        return " and ".join(self.name(c) for c in cids)

    def numbers(self, a: str, t: str) -> tuple[str, str]:
        """An attacker and what it attacks, each with the number that counts."""
        d = self.d
        m = d.mon(a)
        left = f"{self.name(a)} {Y.attack_of(d, m)}"
        o = d.mon(t)
        if self._covered(t):
            return left, self.name(t)
        return left, f"{self.name(t)} {Y.attack_of(d, o) if o.pos == ATK else Y.defence_of(d, o)}"

    def of(self, move: Move) -> str:
        d, (verb, cid, picks) = self.d, move
        hidden = self.mine < 0
        if verb == "attack":
            if not picks:
                return f"{self.name(cid)} {Y.attack_of(d, d.mon(cid))} attacks directly"
            left, right = self.numbers(cid, picks[0])
            return f"{left} attacks {right}"
        if verb == "end":
            return "End turn"
        if verb == "pass":
            return "Let it happen"
        if verb == "set":
            what = "a monster" if d.card(cid).kind == MONSTER else "a card"
            words = f"Set {what if hidden else d.name[cid]} face-down"
            return f"{words} for {self.names(picks)}" if picks else words
        if verb == "summon":
            return f"Summon {d.name[cid]}" + (f" for {self.names(picks)}" if picks else "")
        if verb == "call":
            return f"Summon {d.name[cid]}"
        if verb == "flip":
            return f"Flip {d.name[cid]}"
        if verb == "turn":
            return f"{self.name(cid)} to {'defence' if d.mon(cid).pos == ATK else 'attack'}"
        if verb == "guess":
            return f"Guess {self.name(cid)}: it answers {GUESS_WORDS[picks[0]]}"
        if verb == "pick":
            what = d.ask.about[1]
            if what.startswith("pay "):
                return f"{what.capitalize()} for {d.name[cid]}" if picks else f"Let {d.name[cid]} go"
            if what == "take back":
                return f"Take {d.name[cid]} back to hand" if picks else f"Leave {d.name[cid]} in the graveyard"
            if not picks:
                return NONE_WORDS.get(what) or f"{CHOICE_WORDS.get(what, what.capitalize())} none".replace(":", "")
            if what == "banish both":
                return f"Banish both, {d.name[cid]} and {self.name(picks[0])}"
            if what == "grow":
                return f"Grow {d.name[cid]}"
            if what == "steal":
                return "A random card of their hand" if picks[0] == "hand" else "The top 2 of their deck"
            if what == "hero":
                return f"{'Take' if d.side(picks[0]) < 0 else 'Destroy'} {self.name(picks[0])}"
            if what == "lay":
                return f"Lay {self.name(picks[0])} face-down"
            return f"{CHOICE_WORDS.get(what, what.capitalize())} {self.name(picks[0])}"
        lead = {"play": "Play", "answer": "Answer with", "use": "Use"}[verb]
        words = f"{lead} {self.name(cid) if verb == 'use' else d.name[cid]}"
        if not picks:
            return words
        if d.name[cid] == "Enemy Controller":
            if len(picks) == 2:
                return f"{words}: give up {self.name(picks[0])}, take {self.name(picks[1])}"
            return f"{words}: turn {self.name(picks[0])}"
        if d.name[cid] == "Metamorphosis":
            return f"{words}: {self.name(picks[0])} becomes {d.name[picks[1]]}"
        if len(picks) == 2 and picks[1] in (ATK, DEF):
            return f"{words} on {self.name(picks[0])}, {PICK_WORDS[picks[1]]}"
        if picks[0] in d.name:
            return f"{words} on {self.names(picks)}"
        return f"{words}: {PICK_WORDS.get(picks[0], picks[0])}"


def heard(d: Duel, action_id: str) -> str:
    """A move in the words both sides may read."""
    verb, cid, picks = action_id.split(":")
    return _Words(d, -1).of((verb, cid, tuple(p for p in picks.split("+") if p)))


MODES = ("hurt", "heal", "hand", "deck", *Y.GUESSES, *sorted({c.race for c in CARDS.values() if c.race}), ATK, DEF, "yes", Y.NO_ONE)


def _action(d: Duel, move: Move, words: _Words, *, chance: bool = False) -> Action:
    verb, cid, picks = move
    where = None
    if verb in ("summon", "call"):
        where = ATK
    elif verb == "set":
        where = SET
    elif verb == "attack" and not picks:
        where = "foe"
    elif verb == "turn":
        where = "turn"
    # How a monster that is brought back stands is a mode, asked after which one: only a monster from the hand is put in a place.
    # A pick starts at nothing: the cards to choose from are what lights up, and the question names the card that asks.
    return Action(move_id(move), words.of(move), verb, source=None if verb == "pick" else cid or None, targets=tuple(p for p in picks if p in d.name),
                  modes=tuple(MODES.index(p) for p in picks if p in MODES),
                  placement=where, chance=chance,
                  attackers=(cid,) if verb == "attack" else ())


# ------------------------------------------------------------------------------------------------ why a card can do nothing

SHEEP_ONLY = "No other summon on the turn you play Scapegoat"


def why_not(d: Duel, seat: int, cid: str) -> str:
    """Why this card of ``seat`` has no move at its main decision."""
    card = d.card(cid)
    m, b = d.mon(cid), d.spell(cid)
    if m is not None:
        if m.pos == SET:
            if d.flag("no_summon", seat):
                return SHEEP_ONLY
            if m.hits:
                return "It has attacked"
            if m.born == d.turn:  # one that a card has turned down is known to both sides: it may have come face-up
                return f"It cannot be flipped on the turn it {'came' if cid in d.known else 'was set'}"
        no = Y.why_no_attack(d, m)
        if no is not None and m.pos == ATK:
            return no
        if m.moved == d.turn or m.hits:
            return "It has moved this turn"
        if m.tired == Y.FOREVER:
            return "Something holds it in place"
        if m.tired >= d.turn:
            return "It is worn out until your next turn"
        return "Something on the field holds it in place"
    if b is not None and not b.up:
        if b.born == d.turn and (card.kind == TRAP or card.sub == "quick"):
            return "It works from the next turn on"
        if card.kind == TRAP and not card.own_turn:
            return "It waits for their move"
        return _why_unplayable(d, seat, cid)
    if card.kind == MONSTER:
        if "no_normal" in card.tags:
            return "It comes only in its own way"
        if d.summoned:
            return "One summon or set a turn"
        need = Y.tributes(card)
        if need:
            return f"It needs {'a tribute' if need == 1 else '2 tributes'}"
        return "No free place for a monster"
    if not d.back_room(seat):
        return "No free place for a spell or trap"
    return _why_unplayable(d, seat, cid)


def _why_unplayable(d: Duel, seat: int, cid: str) -> str:
    card = d.card(cid)
    if d.flag("no_summon", seat):
        free = d.copy()
        free.flags.pop(("no_summon", seat))
        if Y.playable(free, seat, cid, card):
            return SHEEP_ONLY
    if card.name == "Scapegoat" and d.flag("came", seat):
        return SHEEP_ONLY
    if card.pay is not None and card.pay(d, seat) >= d.lp[seat]:
        return "You cannot pay for it"
    if card.discard is not None and not [c for c in card.discard(d, seat) if c != cid]:
        return "You have nothing to discard for it"
    return "Nothing to use it on now"


# ------------------------------------------------------------------------------------------------ the port

class DuelPort:
    """``own`` words moves for the person who makes them (see the module docstring)."""

    def __init__(self, own: bool = False):
        self.own = own

    def decision(self, game: DuelGame) -> Optional[Decision]:
        ask = game.duel.ask
        return None if ask is None or game.duel.over is not None else Decision(SEATS[ask.seat], ask.kind)

    def legal(self, game: DuelGame, d: Decision) -> list[Action]:
        duel = game.duel
        ask = duel.ask
        if ask is None or duel.over is not None or SEATS[ask.seat] != d.seat or ask.kind != d.kind:
            return []
        words = _Words(duel, ask.seat if self.own else -1)
        listed = Y.moves(duel, every=self.own)
        out = [_action(duel, m, words, chance=turns_up(duel, m)) for m in listed]
        if self.own and ask.kind == "main":
            busy = {m[1] for m in listed}
            mine = duel.hand[ask.seat] + [m.id for m in duel.mons(ask.seat)] + \
                [b.id for b in duel.backs(ask.seat) if not b.up]
            out += [Action(f"no:{c}:", duel.name[c], "no", source=c, disabled_reason=why_not(duel, ask.seat, c))
                    for c in mine if c not in busy]
            if duel.flag("no_summon", ask.seat):  # those that may only be set
                out += [Action(f"no:{c}:summon", f"Summon {duel.name[c]}", "no", source=c, placement=ATK, disabled_reason=SHEEP_ONLY)
                        for c in duel.hand[ask.seat] if c in busy and duel.card(c).kind == MONSTER]
            # Those that can do something and not attack: drawn at the other side, they say why.
            out += [Action(f"no:{m.id}:attack{f'+{t}' if t else ''}", f"Attack with {duel.name[m.id]}", "no", source=m.id, targets=(t,) if t else (),
                           placement=None if t else "foe", disabled_reason=why)
                    for m in duel.mons(ask.seat) if m.id in busy and m.pos == ATK and (why := Y.why_no_attack(duel, m)) is not None
                    for t in ("", *(x.id for x in duel.mons(1 - ask.seat)))]
        return out

    def apply(self, game: DuelGame, a: Action) -> Result:
        duel = game.duel
        if duel.ask is None or duel.over is not None:
            return Result(False, "The match is over")
        move = next((m for m in Y.moves(duel, every=True) if move_id(m) == a.id), None)
        if move is None:
            return Result(False, a.disabled_reason or "That is not a move now")
        seat, (verb, cid, _) = duel.ask.seat, move
        if cid and verb in ("summon", "set", "play", "answer", "call", "flip", "use"):
            plays = game.plays[seat]
            plays[duel.name[cid]] = plays.get(duel.name[cid], 0) + 1
        if duel.log is None:
            duel.log = []
        Y.take(duel, move)
        return Result(True, events=tuple(e[0] for e in duel.log or ()))

    def view(self, game: DuelGame, seat: str) -> View:
        from src.table.games.yugioh import GAME

        return View.of(seat, GAME.board(game, seat))

    def outcome(self, game: DuelGame) -> Optional[Outcome]:
        over = game.duel.over
        if over is None:
            return None
        return Outcome(None if over[0] is None else SEATS[over[0]], CAUSE[over[1]], game.duel.turn)

    def known_lists(self, game: DuelGame) -> dict[str, list[str]]:
        return {seat: list(names) for seat, names in zip(SEATS, game.duel.lists)}

    def redeal(self, fork: DuelGame, seat: str, rng: random.Random) -> None:
        Y.redeal(fork.duel, SEATS.index(seat), rng, sense.guess)

    def facts(self, game: DuelGame) -> dict[str, Any]:
        d = game.duel
        order = {cid: f"#{i}" for i, cid in enumerate(d.name)}

        def ids(row: list[str]) -> list[list[str]]:
            return [[order[c], d.name[c]] for c in row]

        return {
            "life": d.lp, "turn": [d.turn, d.active, d.phase, d.summoned], "hand": [ids(r) for r in d.hand],
            "deck": [ids(r) for r in d.deck], "grave": [ids(r) for r in d.grave], "gone": [ids(r) for r in d.gone],
            "monsters": [[m and [order[m.id], m.card.name, m.pos, m.moved, m.hits, m.plus, m.temp, m.used, m.mark, m.home]
                          for m in r] for r in d.field],
            "backs": [[b and [order[b.id], b.card.name, b.up, b.born, order.get(b.on, ""), b.mark] for b in r]
                      for r in d.back],
            "flags": sorted([str(k[0]), order.get(k[1], str(k[1])), v] for k, v in d.flags.items()),
            "ask": None if d.ask is None else [d.ask.seat, d.ask.kind], "seed": d.seed,
        }


def turns_up(duel: Duel, move: Move) -> bool:
    """Whether the move shows its maker something it did not know: found out by making it on a copy."""
    if move[0] in ("end", "turn"):
        return False
    if move[0] == "guess":
        return True
    look = duel.copy()
    Y.take(look, move)
    return look.shown


def new_game(deck_a: Any, deck_b: Any, seed: int) -> DuelGame:
    return DuelGame(Y.new_duel(((deck_a.main, deck_a.extra), (deck_b.main, deck_b.extra)), seed))


PORT, HAND = DuelPort(), DuelPort(own=True)
__all__ = ["PORT", "HAND", "SEATS", "DuelGame", "DuelPort", "new_game", "move_id", "why_not", "CARDS"]
