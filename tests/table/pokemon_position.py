"""Positions of Pokémon for the tests: who stands where, with what on it, and what is held."""
from __future__ import annotations

from typing import Optional

from src.ai.pokemon.port import SEATS
from src.cards.pokemon.printed.cards import CARDS
from src.engine import pokemon_core as C
from src.table.game import Dealt, Setup
from src.table.games.pokemon import GAME, Pokemon
from src.table.match import Match

LETTERS = {"R": "Fire Energy", "W": "Water Energy", "L": "Lightning Energy", "P": "Psychic Energy", "D": "Darkness Energy", "G": "Grass Energy"}


def position(mine, theirs, hand=(), discard=(), deck=("Fire Energy",) * 10, turn=5, stadium=None, foe_hand=(),
             prizes=(6, 6), foe_deck=None) -> C.Game:
    """Seat 0 to move. ``mine`` and ``theirs``: each Pokémon as "Name" or ("Name", Energy letters, damage, Tool), the
    Active first. A Stage 1 or 2 lies on its own cards only by name."""
    cards: dict[str, C.Card] = {}

    def new(name: str) -> str:
        cid = f"c{len(cards)}"
        cards[cid] = CARDS[name]
        return cid

    g = C.Game(cards, ([], []), 1)
    for seat, side in zip(g.seats, (mine, theirs)):
        for i, mon in enumerate(side):
            given = mon if isinstance(mon, tuple) else (mon,)
            name, energy, damage, tool = (*given, *("", "", 0, None)[len(given):])
            m = C.Mon(new(name), 1)
            m.own = g.own
            m.energy = [new(LETTERS[c]) for c in energy]
            m.damage, m.tool = damage, new(tool) if tool else None
            if i == 0:
                seat.active = m
            else:
                seat.bench.append(m)
        seat.deck = [new(c) for c in (deck if side is mine or foe_deck is None else foe_deck)]
    me, foe = g.seats
    me.hand, me.discard, foe.hand = [new(c) for c in hand], [new(c) for c in discard], [new(c) for c in foe_hand]
    me.prizes = [new("Fire Energy") for _ in range(prizes[0])]
    foe.prizes = [new("Fire Energy") for _ in range(prizes[1])]
    if stadium:
        g.stadium = (new(stadium), 0)
    g.turn, g.phase = turn, "main"
    return g


def seated(g: C.Game, seed: int = 1) -> Match:
    """That position as a match, with a person in seat 0. ``seed``: how what is hidden is dealt anew for a look at a move."""

    class Laid(Pokemon):
        def deal(self, setup: Setup) -> Dealt:
            return Dealt(g, SEATS, {})

    return Match("laid", Setup("pokemon", ("Miraidon", "Dragapult"), 0, "regular", seed), Laid())


def name(g: C.Game, cid: str) -> str:
    return g.cards[cid].name


def hand_card(g: C.Game, what: str) -> str:
    return next(c for c in g.seats[0].hand if name(g, c) == what)


def attack(g: C.Game, what: str) -> None:
    """Make the attack by name."""
    index = next(i for i, a in enumerate(g.attacks(g.seats[g.mover].active)) if a.name == what)
    assert ("attack", str(index)) in C.moves(g), C.why_attack(g, g.mover, index)
    C.make(g, ("attack", str(index)))


def pick(g: C.Game, option: Optional[str] = None) -> None:
    C.make(g, ("pick", option or g.asked.options[0]))


def plate(g: C.Game, seat: int, what: str) -> dict:
    """What the page says at this attack of the Active of ``seat``, to seat 0."""
    board = GAME.board(g, SEATS[0])
    return next(a for a in board["cards"][board[("you", "foe")[seat]]["active"]]["attacks"] if a["name"] == what)
