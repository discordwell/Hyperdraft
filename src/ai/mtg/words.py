"""What moves, cards and waiting abilities are called at the table, in words that stand alone.

An AI in a seat reads only these, so a label names whose card it means, tells a card apart from its like beside it
("Goblin (2 of 3)") and never says two things the same way. ``Words`` speaks to one reader: "you" is the reader and
"them" the other seat, and a card hidden from the reader is never named.
"""
from __future__ import annotations

import re
from collections import Counter
from dataclasses import replace
from typing import Any, Iterable, Optional

from src.ai.core.port import Action
from src.ai.mtg import port as P
from src.engine.rooms import called, cast_as
from src.engine.spree import get_chosen_spree_modes, get_spree_modes, is_spree_card
from src.engine.types import ZoneType

_LIKE = re.compile(r"^Activate ([^:]+): ")
_MODES = re.compile(r" \[modes [^\]]*\]")
_ASKED_LATER = re.compile(r" \(choose one \([^)]*\)\)")     # what an additional cost lets its caster choose: its own move
_X = re.compile(r" \(X=(\d+)\)")
_SPARED = re.compile(r"\b(\w+) (?:up to|any number of)\b|\bto (\w+) \(or none\)")      # what a question may be answered with not doing
_LOOKED_AT = {"surveil": "into your graveyard", "scry": "on the bottom of your library"}      # choices of cards from the top of a library: where a chosen one goes
_NONE = {"library_search": "Take none", "tap": "Tap nothing"}
_TRIGGER = re.compile(r"\b(when|whenever|at the beginning)\b", re.I)
_BY_EVENT = {"ETB trigger": "enters", "Death trigger": "dies", "Attack trigger": "attack", "Block trigger": "block",
             "Damage trigger": "damage", "Spell cast trigger": "cast", "Upkeep trigger": "upkeep",
             "End step trigger": "end step", "Life gain trigger": "gain life", "Life loss trigger": "lose",
             "Draw trigger": "draw", "Counter added trigger": "counter", "Tap trigger": "tapped"}


class Words:
    def __init__(self, game: Any, reader: str):
        self.game, self.state, self.reader = game, game.state, reader
        self._alike: dict[tuple, list[str]] = {}

    def who(self, seat: str) -> str:
        return "you" if seat == self.reader else "them"

    def sees(self, ident: str) -> bool:
        """Whether the reader may know which card this is."""
        obj = self.state.objects.get(ident)
        if obj is None:
            return False
        if obj.zone == ZoneType.HAND:
            return ident in self.state.zones[f"hand_{self.reader}"].objects
        if obj.zone == ZoneType.LIBRARY:
            return False
        return not obj.state.face_down or (obj.controller == self.reader and obj.zone != ZoneType.EXILE)

    def card(self, ident: str) -> str:
        """A card's name, with its place among those of its name that lie beside it."""
        obj = self.state.objects.get(ident)
        if obj is None:
            return "a card"
        if not self.sees(ident):
            return obj.name if obj.zone in (ZoneType.HAND, ZoneType.LIBRARY) else "a face-down card"
        like, name = self._like(obj), called(obj).removesuffix(" Token")
        return name if len(like) < 2 or ident not in like else f"{name} ({like.index(ident) + 1} of {len(like)})"

    def name(self, ident: str) -> str:
        return plain(self.card(ident))

    def _like(self, obj: Any) -> list[str]:
        own = obj.zone in (ZoneType.HAND, ZoneType.GRAVEYARD)
        key = (obj.zone, obj.owner if own else obj.controller, obj.name)
        if key not in self._alike:
            zone = {ZoneType.HAND: f"hand_{obj.owner}", ZoneType.GRAVEYARD: f"graveyard_{obj.owner}",
                    ZoneType.BATTLEFIELD: "battlefield", ZoneType.EXILE: "exile", ZoneType.STACK: "stack"}.get(obj.zone)
            objects = self.state.objects
            self._alike[key] = [i for i in (self.state.zones[zone].objects if zone in self.state.zones else [])
                                if objects[i].name == obj.name and (own or objects[i].controller == obj.controller)]
        return self._alike[key]

    def thing(self, ident: str) -> str:
        """Something a spell or an attacker may point at: a player, a card, or an ability that waits."""
        if ident in self.state.players:
            return self.who(ident)
        obj = self.state.objects.get(ident)
        if obj is None:
            item = next((i for i in self.game.stack.items if i.id == ident), None)
            return f"{self.card(item.source_id)}'s ability" if item is not None else "something"
        mine = (obj.owner if obj.zone in (ZoneType.HAND, ZoneType.GRAVEYARD) else obj.controller) == self.reader
        place = {ZoneType.GRAVEYARD: " in the graveyard", ZoneType.EXILE: " in exile", ZoneType.HAND: " in hand",
                 ZoneType.LIBRARY: " in the library"}.get(obj.zone, "")
        return f"{'your' if mine else 'their'} {self.card(ident).removeprefix('The ')}{place}"

    def option(self, option: Any) -> str:
        """One option of an open choice, which its chooser may see."""
        ident = P.option_id(option)
        if isinstance(ident, str) and (ident in self.state.players or self.sees(ident)):
            return self.thing(ident)
        return P._option_label(self.game, option)

    def all(self, idents: Iterable[str]) -> str:
        return listed([self.thing(i) for i in idents])

    # ------------------------------------------------------------------ moves
    def moves(self, actions: list[Action], seat: str) -> list[Action]:
        """The bots' port's actions of ``seat``, said to the reader; no two alike."""
        return apart([replace(a, label=self.move(a, seat)) for a in actions])

    def move(self, a: Action, seat: str) -> str:
        mine = seat == self.reader
        if a.kind == "attack":
            return self.attack(zip(a.attackers, a.targets))
        if a.kind == "block":
            return self.blocks(a.blocks)
        if a.kind == "choose":
            return self._chosen(a, mine)
        if a.kind == "pass":
            return self.passing()
        if a.kind in ("keep", "mulligan"):
            return "Keep this hand" if a.kind == "keep" else "Mulligan: seven new cards, one of them to the bottom for each"
        label = _LIKE.sub(r"\1: ", a.label.split(" → ")[0])
        label = _X.sub(r" with X = \1", _ASKED_LATER.sub("", _MODES.sub("", label)))
        obj = self.state.objects.get(a.source or "")
        if obj is not None and self.sees(a.source):
            label = label.replace(obj.name, self.card(a.source), 1)
            if "|ab:hand:door" in a.id:
                label += self.card(a.source).removeprefix(obj.name)
        if a.targets:
            head, colon, does = label.partition(": ")
            label = f"{head} on {self.all(a.targets)}{colon}{does}"
        if a.modes:
            label += ": " + "; ".join(t.rstrip(".") for t in mode_texts(self.game, a.source, a.modes))
        return label

    def attack(self, pairs: Iterable[Iterable[str]]) -> str:
        pairs = [tuple(p) for p in pairs]
        if not pairs:
            return "No attack"
        parts = []
        for target in dict.fromkeys(t for _, t in pairs):
            whom = "" if target in self.state.players else self.thing(target) + " "
            parts.append(f"{whom}with {counted([self.name(a) for a, t in pairs if t == target])}")
        return "Attack " + " and ".join(parts)

    def blocks(self, pairs: Iterable[Iterable[str]]) -> str:
        return listed([f"{self.name(b)} blocks {self.name(a)}" for b, a in pairs]) or "No blocks"

    def _chosen(self, a: Action, mine: bool) -> str:
        """A choice made by the other seat names only what its reader may see."""
        ids, choice = [i for i in P.selection(a.id) if isinstance(i, str)], self.state.pending_choice
        if not mine and getattr(choice, "choice_type", "") != "scry" and any(i in self.state.objects and not self.sees(i) for i in ids):
            return f"Choose {'a card' if len(ids) == 1 else f'{len(ids)} cards'}"
        return self.choosing(a, mine)

    def choosing(self, a: Action, mine: bool = True) -> str:
        """A whole answer to the open choice: the cards it names, or its source with what was said, in words written for
        the one who chooses."""
        chosen, choice = P.selection(a.id), self.state.pending_choice
        if chosen and choice is not None and choice.choice_type in _LOOKED_AT:
            said = f"Put {self._looked_at(choice, chosen, mine)} {_LOOKED_AT[choice.choice_type]}"
            return said if mine else said.replace("your", "their")
        if not chosen:
            return self.nothing(mine)
        if all(isinstance(i, str) and (i in self.state.objects or i in self.state.players) for i in chosen):
            return f"Choose {self.all(chosen)}"
        says = a.label if mine else re.sub(r"\byour\b", "their", a.label)
        source = self.state.objects.get(choice.source_id or "") if choice is not None else None
        return f"{self.name(source.id)}: {says}" if source is not None and self.sees(source.id) else f"Choose {'to ' if says[:1].islower() else ''}{says}"

    def nothing(self, mine: bool = True) -> str:
        """The answer that takes none of what the open choice offers, by what comes of it."""
        choice = self.state.pending_choice
        if choice is None:
            return "Choose nothing"
        if choice.choice_type in _LOOKED_AT:
            n = len(choice.options)
            return f"Keep {self._looked_at(choice, choice.options, mine) if n == 1 else 'both' if n == 2 else f'all {n}'} on top"
        if choice.choice_type in _NONE:
            return _NONE[choice.choice_type]
        spared = _SPARED.search(choice.prompt)
        return (choice.callback_data or {}).get("none") or (f"{(spared[1] or spared[2]).capitalize()} nothing" if spared else "Choose nothing")

    def _looked_at(self, choice: Any, cards: list, mine: bool) -> str:
        """Cards from the top of a library, by name for the one who looks at them."""
        if mine:
            return listed([P._option_label(self.game, c) for c in cards])
        return "the card" if len(choice.options) == 1 else "a card" if len(cards) == 1 else f"{len(cards)} cards"

    def passing(self) -> str:
        if self.game.stack.is_empty():
            return "Go on without doing anything"
        top = self.game.stack.top()
        name = self.card(P._source_of(top))
        return f"Let {name} happen" if getattr(top, "card_id", None) else f"Let {name}'s ability happen"


_MANY = {2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten"}


def listed(names: list[str]) -> str:
    return names[0] if len(names) == 1 else ", ".join(names[:-1]) + " and " + names[-1] if names else ""


def plain(label: str) -> str:
    """A label for the record of the match, where nobody has to choose between two of a name."""
    return re.sub(r" (\(\d+ of \d+\)|#\d+)", "", label)


def counted(names: Iterable[str]) -> str:
    """"Elk, two Bears"-style: each name once, with how many, as the page says it (``together`` in magic/tells.ts)."""
    return listed([name if n == 1 else f"{_MANY.get(n, n)} {name if name.endswith('s') else name + 's'}" for name, n in Counter(names).items()])


def apart(actions: list[Action]) -> list[Action]:
    """Two moves that still read alike are numbered."""
    count: Counter[str] = Counter()
    out = []
    for a in actions:
        count[a.label] += 1
        n = count[a.label]
        out.append(a if n == 1 else replace(a, label=f"{a.label} #{n}"))
    return out


def mode_texts(game: Any, card: Optional[str], modes: tuple[int, ...] = ()) -> list[str]:
    """What a Spree card's modes say, all of them or those named."""
    obj = game.state.objects.get(card or "")
    if obj is None or not is_spree_card(obj):
        return []
    texts = [getattr(m, "text", None) or getattr(m, "description", None) or f"mode {i + 1}"
             for i, m in enumerate(get_spree_modes(obj))]
    return [texts[i] for i in modes] if modes else texts


def item_text(game: Any, item: Any) -> str:
    """What a waiting spell or ability does: the card's words, or the one line of them that is this ability."""
    obj = game.state.objects.get(P._source_of(item))
    text = (getattr(getattr(obj, "card_def", None), "text", None) or "") if obj is not None else ""
    if getattr(item, "card_id", None) and "half" not in item.additional_data:
        door = cast_as(obj) if obj is not None else None
        if door is not None:
            return door.text
        picked = get_chosen_spree_modes(game.state, item.card_id)
        return "\n".join(mode_texts(game, item.card_id, tuple(picked))) if picked else text
    said = (getattr(item, "additional_data", None) or {}).get("text")
    if said:
        return said
    lines = [line for line in text.split("\n") if _TRIGGER.search(line) and not line.startswith("Ward")]
    named = getattr(item, "description", "")
    if named.startswith("Ward"):
        return f"{named}, or what aimed at it is countered."
    word = _BY_EVENT.get(named, "")
    own = "" if named.endswith("trigger") else named   # a token's ability has no card to be read from
    return next((line for line in lines if word and word in line.lower()), lines[0] if lines else own)
