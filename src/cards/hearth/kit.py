"""How a card is written down. Each file beside this one holds a class's cards; ``decks.py`` its deck.

A card has two readings, written side by side: its text as it is printed, where "you" is whoever plays it, and ``across``, what
it says to the other side, where "you" is the one who reads it. There "they" is always who plays it, and things are "these". The
second is written by hand: the rule in ``src/table/sides.py`` does not know whose enemy an "enemy" is."""
from __future__ import annotations

from typing import Callable, Optional

from src.engine.hearthstone_core import (BOARD_MAX, CARDS, HERO, KEYWORDS, MINION, POWER, SPELL, WEAPON, Def, Game, Minion, Option,
                                         register)

__all__ = ["CARDS", "Game", "Minion", "Option", "form", "hero", "minion", "power", "spell", "token", "trap", "weapon", "foes",
           "foe_hero", "no_room", "own_hero", "stones", "chained", "to_ashes"]


def _kw(words: str) -> int:
    return sum(KEYWORDS[w] for w in words.split())


def minion(cls: str, key: str, name: str, cost: int, atk: int, hp: int, text: str, art: str, kw: str = "",
           **more) -> Def:
    return register(Def(key, name, cls, MINION, cost, atk, hp, text, _kw(kw), art=art, **more))


def token(cls: str, key: str, name: str, cost: int, atk: int, hp: int, text: str, art: str, kw: str = "",
          **more) -> Def:
    """A minion that only other cards make."""
    return minion(cls, key, name, cost, atk, hp, text, art, kw, token=True, **more)


def spell(cls: str, key: str, name: str, cost: int, text: str, art: str, play: Optional[Callable] = None,
          target: str = "", **more) -> Def:
    return register(Def(key, name, cls, SPELL, cost, text=text, art=art, play=play, target=target, **more))


def weapon(cls: str, key: str, name: str, cost: int, atk: int, hp: int, text: str, art: str, kw: str = "",
           **more) -> Def:
    return register(Def(key, name, cls, WEAPON, cost, atk, hp, text, _kw(kw), art=art, **more))


def trap(cls: str, key: str, name: str, text: str, art: str, event: str, when: Callable, do: Callable, **more) -> Def:
    """``when(g, me, seat, info)`` says whether it springs; ``do(g, me, stone, info)`` is what it does."""
    def spring(g: Game, me: int, stone, seat: int, info: dict, asking: bool) -> bool:
        if asking:
            return bool(when(g, me, seat, info))
        do(g, me, stone, info)
        return True
    return register(Def(key, name, cls, SPELL, 0, text=text, art=art, trap=(event, spring), **more))


def power(cls: str, name: str, cost: int, text: str, art: str, play: Optional[Callable] = None, target: str = "",
          **more) -> Def:
    """A class's hero power: the card whose key is the class."""
    return register(Def(cls, name, cls, POWER, cost, text=text, art=art, play=play, target=target, **more))


def hero(cls: str, name: str, art: str, line: str, **more) -> Def:
    """Who plays the class, and its plan in a sentence."""
    return register(Def(f"hero_{cls}", name, cls, HERO, text=line, art=art, **more))


def form(text: str, atk: int = 0, hp: int = 0, kw: str = "") -> Option:
    """One of the forms a minion is played in: what it has more than is printed."""
    more = (atk, hp, _kw(kw))
    return Option(text, lambda g, me, m, t: g.buff(m, *more), gives=more)


def foes(g: Game, me: int) -> list[int]:
    """Every enemy: the minions, then the hero."""
    foe = g.sides[1 - me]
    return [m.id for m in foe.board if m.hp > 0] + [foe.hero_id]


def foe_hero(g: Game, me: int) -> int:
    return g.sides[1 - me].hero_id


def no_room(g: Game, me: int) -> Optional[str]:
    """Why a spell that does nothing but summon cannot be played: it was taken together with its mana, and nobody came (a player, 2026-12-29)."""
    return "Your side is full" if len(g.sides[me].board) >= BOARD_MAX else None


def own_hero(g: Game, me: int) -> int:
    return g.sides[me].hero_id


def stones(g: Game, me: int, test: Callable = lambda card: True) -> list:
    """The cards in ``me``'s hearth that pass ``test``."""
    return [s.card for s in g.sides[me].hearth if test(s.card)]


def to_ashes(g: Game, me: int, m: Minion) -> None:
    """The minion that died becomes a stone in ``me``'s hearth."""
    s = g.sides[me]
    card = next((c for c in s.grave if c.id == m.id), None)
    if card is not None:
        s.grave.remove(card)
        g.burn(me, card, ember=False)


def chained(g: Game, me: int) -> bool:
    """Another card was played this turn, the one being played left out."""
    return g.sides[me].played > 1
