"""The draft on the table: a match of a run, or any two of ten ready decks.

The board and the kinds of move are Magic's (``src/table/games/mtg.py`` and ``src/ai/draft/port.py``), so one screen
draws both. A match of a run brings its two lists itself: ``options["lists"]``, by seat, each forty card names."""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.core.port import Action, Decision, Result
from src.ai.draft import quick, registry
from src.ai.draft.port import SEAT_INDEX, SEATS, DraftGame, DraftPort, HandPort, go_on, new_game, read
from src.ai.draft.words import Words
from src.cards.cube.decks import DECKS
from src.cards.cube.plans import PLANS
from src.engine import draft_core as D
from src.table.game import Dealt, Deck, Happening, Setup, TableGame
from src.table.games import _draft_board as view
from src.table.games._comes import shown_first
from src.table.games._mtg_tell import tell
from src.table.match import agreed

_OWN_AFFAIR = ("send", "home", "send_all", "guard", "unguard", "hold", "first")  # what comes before a move is one


class _Watched:
    """A port that, on the match's own game, keeps what happens inside a move for ``during``, as each reader sees it. A
    copy (``quiet``) is not watched."""

    def apply(self, game: DraftGame, a: Action) -> Result:
        g = game.g
        if g.quiet is not None or g.ask is None:
            return super().apply(game, a)
        readers = game.people or (0,)
        said = {s: _said(game, a, s) for s in readers}
        still = {s: view.board(game, SEATS[s]) for s in readers}
        told: dict[int, list[Happening]] = {s: [] for s in readers}
        lay = [i for i, o in g.obj.items() if o.zone in ("hand", "lib", "grave")]

        def hear(kind: str, source: Optional[str], facts: dict[str, Any]) -> None:
            for s in readers:
                told[s].append(view.happening(game, s, kind, source, facts, told[s][-1].board if told[s] else still[s]))

        g.witness = hear
        try:
            result = super().apply(game, a)
        finally:
            g.witness = None
        obj, played = game.g.obj, {a.source, *(h.source for things in told.values() for h in things if h.kind == "cast")}
        came = [i for i in lay if i not in played and obj[i].zone == "bf" and obj[i].card.creature]
        for s, things in told.items():
            own = None      # what the move leaves; where something else happens first (they let it through), as it was
            if things:
                own = things.pop(0).board if _is_the_move(a, things[0]) else still[s]
            things.insert(0, Happening("move", said[s], own))
        game.told = {SEATS[s]: shown_first(things, came, lambda i: obj[i].card.mv) for s, things in told.items()}
        return result


def _is_the_move(a: Action, first: Happening) -> bool:
    """Whether the first thing that happened is the move itself: the spell it cast, the choice it settled."""
    return first.kind in ("did", a.kind) or (a.kind == "choose" and first.kind in ("resolve", "cast", "act"))


def _said(game: DraftGame, a: Action, reader: int) -> str:
    """The move in the reader's words; nothing for what only its mover needs to know, and no name that is hidden."""
    g = game.g
    if reader == g.ask.seat:
        return a.label
    if a.kind in _OWN_AFFAIR:
        return ""
    if a.id.startswith("go:"):
        return a.label
    if a.kind == "choose" and isinstance(option := read(a.id)[1], tuple) and option[0] == "scry":
        return f"Scry: {len(option[1])} on top, {len(option[2])} on the bottom"
    if a.kind == "choose" and any(t in g.obj and not view.visible(g, t, reader) for t in a.targets):
        return "Chooses a card"
    return Words(g, reader).move(read(a.id))


def _no_more(game: DraftGame, me: int) -> Optional[DraftGame]:
    """A look ahead at the first of "up to two": as if nothing else were chosen, for what it does would not show before
    the second is."""
    g = game.g
    if g.quiet != me or g.ask is None or g.ask.seat != me or None not in g.ask.options:
        return None
    waits = D.being_aimed(g, me) if g.ask.window == "trigger" else None
    if waits is None or not waits.tg:
        return None
    then = game.copied()
    go_on(then, ("pick", None))
    return then


_MANY = 8    # so many different ways to pay are played through for a look ahead


def _paid(game: DraftGame, me: int) -> list[DraftGame]:
    """A look ahead at a spell whose cost still asks for something (which creature goes for the kicker): the game after each answer. Nothing where it asks for
    nothing of the kind: what is asked while a spell already happens is a question of its own."""
    ask = game.g.ask
    if game.g.quiet != me or ask is None or ask.seat != me or ask.of != 1 or ask.resume is None or ask.resume[1][0] != "cast" or len(ask.options) > _MANY:
        return []
    out = []
    for option in ask.options:
        then = game.copied()
        go_on(then, ("pick", option))
        out.append(then)
    return out


class _BotPort(_Watched, DraftPort):
    pass


class _PersonPort(_Watched, HandPort):
    pass


class DraftTable(TableGame):
    id, name, port, hand = "draft", "Draft", _BotPort(), _PersonPort()
    asides = frozenset({"hold"})
    passing = {"Game.vw": None, "Game.log": [], "DraftGame.told": {}}

    def decks(self) -> list[Deck]:
        return [Deck(pair, PLANS[pair].name, PLANS[pair].line, art=view.picture(D.CARDS[PLANS[pair].sign])) for pair in DECKS]

    def first_match(self) -> tuple[str, str]:
        return registry.FIRST

    def printed(self) -> dict[str, Any]:
        return D.CARDS

    def deal(self, setup: Setup) -> Dealt:
        lists = setup.options.get("lists") or [registry.deck_list(d) for d in setup.decks]
        people = tuple(s for s in (setup.you, setup.guest) if s is not None)
        game = new_game((list(lists[0]), list(lists[1])), setup.seed, people, setup.options.get("prizes") or (None, None))
        bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(SEATS) if k not in people}
        return Dealt(game, SEATS, bots)

    def board(self, game: DraftGame, seat: str) -> dict[str, Any]:
        board = view.board(game, seat)
        if (then := _no_more(game, SEAT_INDEX[seat])) is not None:
            board = {**view.board(then, seat), "ask": board["ask"]}
        elif paid := _paid(game, SEAT_INDEX[seat]):     # what they all come to
            board = {**agreed([view.board(g, seat) for g in paid], was=board), "ask": board["ask"]}
        return board

    def tell(self, board: dict[str, Any]) -> str:
        return tell(board)

    def forced(self, game: DraftGame, decision: Decision, moves: list[Action]) -> Optional[Action]:
        return moves[0] if len(moves) == 1 else None

    def during(self, game: DraftGame, seat: str) -> list[Happening]:
        return game.told.pop(seat, [])

    def quiet(self, action: Action) -> bool:
        return action.kind == "pass" or (action.kind == "attack" and not action.attackers)

    def shows(self, before: DraftGame, after: DraftGame, seat: str, action: Action) -> bool:
        return before.g.peeks[SEAT_INDEX[seat]] != after.g.peeks[SEAT_INDEX[seat]]

    def foresee(self, game: DraftGame, action: Action, seat: str) -> tuple[Result, bool]:
        """The move, and what it sets going if the other side lets it all happen: not sure where that side has a card
        and mana, or something on the table, to answer with, nor of "up to two" before the second is chosen."""
        g, asked, game.struck = game.g, [], None
        fights = g.step in view.FIGHTING and bool(g.att)

        def hear(kind: str, _source: Optional[str], facts: dict[str, Any]) -> None:
            if kind == "unasked" and D.armed(g, facts["seat"], facts["window"]):
                asked.append(facts["window"])
            elif kind == "damage" and fights:
                game.struck = view.struck(game, facts["strikes"])

        g.witness = hear
        try:
            result = self.hand.apply(game, action)
        finally:
            g.witness = None
        return result, not asked and _no_more(game, SEAT_INDEX[seat]) is None

    def heard(self, game: DraftGame, action: Action) -> str:
        return _said(game, action, 1 - game.g.ask.seat)

    def library(self, game: DraftGame, seat: str) -> list[str]:
        g = game.g
        return sorted(g.obj[i].card.name for i in g.lib[SEAT_INDEX[seat]])

    def lines(self, game: DraftGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        return registry.lines(game, seat, seconds, random.Random(seed))

    def play_out(self, game: DraftGame, seat: str, seed: int) -> float:
        return quick.play_out(game.g, SEAT_INDEX[seat], random.Random(seed))


GAME = DraftTable()
