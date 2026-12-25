"""Minecraft set up by hand: whatever stands about, whatever is in the hands, and moves by the names of the cards.

A piece is written "Zombie lane0", "Wall sq1" (in its owner's base) or "Creeper foe4" (inside the other one), with "/tired", or "-3" for health it
has lost. "their Zombie" is the other side's, "Zombie 2" the second of them.
"""
from __future__ import annotations

import random
import re

from src.ai.minecraft import port
from src.ai.minecraft.port import PORT, SEATS
from src.cards.minecraft.world import DECKS
from src.engine import minecraft_core as C
from src.table.games.minecraft import GAME

ME, FOE = 0, 1
DAY, NIGHT = 0, 2 * C.DAYS  # the first turn of each
MORNING = 2 * (C.DAYS + C.NIGHTS)  # the first of the second day


def names(said: str) -> list[str]:
    """Several cards, or pieces and where they stand, of a list whose commas also stand inside a name ("Atraxa, Grand Unifier")."""
    for name in C.CARDS:
        said = said.replace(name, name.replace(", ", "\0"))
    return [one.replace("\0", ", ") for one in said.split(", ") if one]


class Scene:
    """Seat 0 is "you"; ``turn`` says the hour and whose turn it is. Each side has a Bed and, unless told otherwise, plenty of everything. ``out`` is the lane
    where the other player stands."""

    def __init__(self, mine: str = "", theirs: str = "", hand: str = "", their_hand: str = "", turn: int = DAY, torches: tuple[int, ...] = (), mats: str = "",
                 their_mats: str = "", hp: int = C.HEALTH, their_hp: int = C.HEALTH, deck: str = "", their_oil: int = 0, beds: tuple[int, ...] = (ME, FOE),
                 gear: str = "", their_gear: str = "", decks: tuple[str, str] = ("builder", "raider"), depth: tuple = ((1, 1, 1), (1, 1, 1)), out: int | None = None):
        w = self.w = C.new_world(tuple(DECKS[d] for d in decks), 3)
        w.turn, w.me = turn, turn % 2
        self.at: dict[str, str] = {}
        for seat, stand, held, has, health, worn in ((ME, mine, hand, mats, hp, gear), (FOE, theirs, their_hand, their_mats, their_hp, their_gear)):
            s, bed = w.seats[seat], C.bed(w, seat)
            s.hand, s.mats, s.hp = [], list(C.cost(has)) if has else [20] * 5, health
            if seat in beds:
                self._call(seat, "Bed", bed.id)
            else:
                C._leave(w, bed)
            for piece in names(stand):
                self.put(seat, piece)
            s.hand = [self.card(seat, name) for name in names(held)]
            for name in names(worn):
                s.gear[C.SLOTS.index(C.card(name).slot)] = self.card(seat, name)
        if deck:
            w.seats[ME].library = tuple(self.card(ME, name) for name in names(deck))
        w.seats[FOE].oil, w.seats[FOE].out = their_oil, out
        for s, deep in zip(w.seats, depth):
            s.depth = list(deep)
        for lane in torches:
            w.torch[lane] = True

    def _call(self, seat: int, name: str, pid: str) -> str:
        said, n = ("their " if seat else "") + name, 1
        while f"{said} {n}" in self.at:
            n += 1
        self.at[f"{said} {n}"] = pid
        self.at.setdefault(said, pid)
        return pid

    def card(self, seat: int, name: str) -> str:
        cid = f"h{len(self.w.names)}"
        self.w.names = {**self.w.names, cid: name}
        return self._call(seat, name, cid)

    def put(self, seat: int, piece: str) -> C.Piece:
        """There since the turn before, and what it does as it comes left out. A card, not a token: it can go back to a hand."""
        name, place, lost, tired = re.fullmatch(r"(.+) (\w+?)(?:-(\d+))?(/tired)?", piece).groups()
        w, m = self.w, C.Piece(self.card(seat, name), C.card(name), seat)
        if place.startswith("lane"):
            m.lane = int(place[4:])
        else:
            m.sq = int(place[-1])
            w.grid[1 - seat if place.startswith("foe") else seat][m.sq] = m.id
        m.fresh, m.tired, m.hp = False, bool(tired), m.hp - int(lost or 0)
        w.pieces[m.id] = m
        return m

    def id(self, said: str) -> str:
        """Whatever is called that: one that was there from the start, or one that came since."""
        if said not in self.at:
            seat, name = int(said.startswith("their ")), re.sub(r"^their | \d$", "", said)
            for m in self.w.pieces.values():
                if m.owner == seat and m.card.name == name and m.id not in self.at.values():
                    self._call(seat, name, m.id)
        return self.at.get(said, said)

    def piece(self, said: str) -> C.Piece | None:
        return self.w.pieces.get(self.id(said))

    def act(self, words: str) -> tuple:
        """"strike Zombie > base", "play Chest > sq4", "hit 0 > their Zombie", "mine 2", "craft sword", "pick their Zombie", "end"."""
        verb, _, rest = words.partition(" ")
        what, _, where = rest.partition(" > ")
        what = int(what) if verb in ("mine", "hit") else what if verb == "craft" else self.id(what)
        if verb in ("end",):
            return ("end",)
        if verb in ("mine", "work", "pick"):
            return ({"pick": "choose"}.get(verb, verb), what)
        return (verb, what, int(where) if verb == "step" else self.id(where) if where else None)

    def can(self, words: str) -> bool:
        return self.act(words) in C.legal(self.w, every=True)

    def do(self, steps: str) -> "Scene":
        for words in steps.split("; "):
            act = self.act(words)
            assert act in C.legal(self.w, every=True), f"{words}: {act} is none of {C.legal(self.w)}"
            C.apply(self.w, act)
        return self

    def told(self, words: str, reader: int | None = None) -> str:
        """What the button of this move says."""
        after = self.w.copy()
        C.apply(after, self.act(words))
        return port.label(self.w, self.act(words), after, *([] if reader is None else [reader]))

    def moves(self) -> list:
        """What the page is offered, the moves that cannot be made and why among them."""
        game = port.MinecraftGame(self.w)
        return PORT.legal(game, PORT.decision(game))

    def seen(self, seat: int = ME) -> dict:
        return GAME.board(port.MinecraftGame(self.w), SEATS[seat])


def played_through(seeds, most: int = 160):
    """Positions of matches played at random, each at a decision to be made."""
    for seed in seeds:
        rng = random.Random(seed)
        game = port.MinecraftGame(C.new_world(tuple(DECKS[d] for d in rng.sample(list(DECKS), 2)), seed))
        for _ in range(most):
            if game.world.over is not None:
                break
            moves = PORT.legal(game, PORT.decision(game))
            yield game, moves
            able = [a for a in moves if not a.disabled_reason]
            PORT.apply(game, rng.choice([a for a in able if a.kind != "end_turn"] or able) if rng.random() < .9 else able[-1])
