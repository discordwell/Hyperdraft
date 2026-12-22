"""The draft on the table: a match of a run, or any two of ten ready decks.

The board and the kinds of move are Magic's (``src/table/games/mtg.py`` and ``src/ai/draft/port.py``), so one screen
draws both. A match of a run brings its two lists itself: ``options["lists"]``, by seat, each forty card names."""
from __future__ import annotations

import random
from typing import Any, Optional

from src.ai.core.port import Action, Decision
from src.ai.draft import registry
from src.ai.draft.port import HAND, PORT, SEAT_INDEX, SEATS, DraftGame, new_game
from src.cards.cube.decks import DECKS
from src.cards.cube.plans import PLANS
from src.engine import draft_core as D
from src.table.game import Dealt, Deck, Setup, TableGame
from src.table.games import _draft_board as view


class DraftTable(TableGame):
    id, name, port, hand = "draft", "Draft", PORT, HAND

    def decks(self) -> list[Deck]:
        return [Deck(pair, PLANS[pair].name, PLANS[pair].line, view.picture(D.CARDS[PLANS[pair].sign])) for pair in DECKS]

    def first_match(self) -> tuple[str, str]:
        return registry.FIRST

    def deal(self, setup: Setup) -> Dealt:
        lists = setup.options.get("lists") or [registry.deck_list(d) for d in setup.decks]
        people = tuple(s for s in (setup.you, setup.guest) if s is not None)
        game = new_game((list(lists[0]), list(lists[1])), setup.seed, people)
        bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(SEATS) if k not in people}
        return Dealt(game, SEATS, bots)

    def board(self, game: DraftGame, seat: str) -> dict[str, Any]:
        return view.board(game, seat)

    def forced(self, game: DraftGame, decision: Decision, moves: list[Action]) -> Optional[Action]:
        return moves[0] if len(moves) == 1 else None

    def heard(self, game: DraftGame, action: Action) -> str:
        """A card kept, put back or found in the dark is not named to the other side."""
        g = game.g
        if action.kind != "choose":
            return action.label
        named = [t for t in action.targets if t in g.obj and not view.visible(g, t, 1 - g.ask.seat)]
        return "Chooses a card" if named else action.label

    def library(self, game: DraftGame, seat: str) -> list[str]:
        g = game.g
        return sorted(g.obj[i].card.name for i in g.lib[SEAT_INDEX[seat]])

    def lines(self, game: DraftGame, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        return registry.lines(game, seat, seconds, random.Random(seed))


GAME = DraftTable()
