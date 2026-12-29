"""The served cards: what they print (``cards.json``) joined with what they do (``effects.py``)."""
from __future__ import annotations

import json
import random
import re
from pathlib import Path
from typing import Any

from src.cards.pokemon.printed.decks import deck_list
from src.cards.pokemon.printed.effects import ABILITIES, ATTACKS, TRAINERS
from src.engine.pokemon_core import Ability, Attack, Card


# A sign that is printed as a picture came out of the scan's text as a bare word: "costs Colorless less" (2026-12-29).
SYMBOL = re.compile(r"\b(Colorless|Fire|Water|Grass|Lightning|Psychic|Darkness|Fighting|Metal) (less|more)\b")


def _card(n: int, d: dict[str, Any]) -> Card:
    name = d["name"]
    does = TRAINERS.get(name, {})
    ability = None
    if printed := d.get("ability"):
        what = ABILITIES.get(f"{name}: {printed['name']}") or ABILITIES[printed["name"]]
        ability = Ability(printed["name"], printed["text"], **what)
    elif "ability" in does:  # a Stadium that a turn may use
        ability = Ability(name, d["text"], **does["ability"])
    tags = frozenset(d.get("tags", ()))
    return Card(
        id=d["id"], name=name, kind=d["kind"], text=d.get("text", ""), type=d.get("type", ""), hp=d.get("hp", 0),
        stage=d.get("stage", 0), evolves_from=d.get("evolves_from", ""), root=d.get("root", ""), weak=d.get("weak", ""),
        resist=d.get("resist", ""), retreat=d.get("retreat", 0), prizes=2 if "ex" in tags else 1, tags=tags,
        attacks=tuple(Attack(**a, **ATTACKS.get((name, a["name"]), {})) for a in d.get("attacks", ())),
        ability=ability, play=does.get("play"), can=does.get("can"), aims=does.get("aims"),
        chance=does.get("chance", False), art=d["id"], artist=d["artist"], n=n)


CARDS: dict[str, Card] = {
    d["name"]: _card(n, d) for n, d in enumerate(json.loads(SYMBOL.sub(r"1 \1 Energy \2", Path(__file__).with_name("cards.json").read_text())), 1)}


def dealt_cards(decks: tuple[str, str], seed: int = 0) -> tuple[dict[str, Card], tuple[list[str], list[str]]]:
    """The cards of a match of these decks by id, and each seat's 60 ids: "a07" is a card of the first seat's. Which
    one is by lot, so an id says nothing of a card that lies face down."""
    lot = random.Random(seed)
    cards: dict[str, Card] = {}
    piles: list[list[str]] = []
    for seat, deck in zip("ab", decks):
        pile = [f"{seat}{i:02}" for i in range(1, 61)]
        cards.update(zip(pile, (CARDS[name] for name in lot.sample(deck_list(deck), 60))))
        piles.append(pile)
    return cards, (piles[0], piles[1])
