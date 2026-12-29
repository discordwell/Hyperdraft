"""A board in words, for a reader who cannot see it.

Everything is written from what ``board()`` gives, so an AI knows exactly what a person at that side can see. A game
may write its own ``TableGame.tell``; ``position`` here is what it gets without one.
"""
from __future__ import annotations

import json
import re
from typing import Any, Iterable, Optional

_COUNTED = re.compile(r"\bc0+([0-9a-f]+)\b")
ENDS = {"end", "end_turn"}  # the kinds of move that end a turn
NOT_FACTS = {"name", "text", "told", "across", "ember_across", "art", "id", "face", "picture", "rules"}  # of a card: said elsewhere, or for the eye


def short(id_: str) -> str:
    """A move or card id as it is told: the counted ids without their zeros, and a list as its words with colons between them,
    since a small model puts the brackets and quotes of ["play","c3",[]] wrong one time in five."""
    if id_.startswith("["):
        parts = json.loads(id_)
        while parts and not parts[-1]:  # nothing, none and not
            parts.pop()
        id_ = ":".join(_word(p) for p in parts)
    return _COUNTED.sub(r"\1", id_)


def _word(part: Any) -> str:
    return ",".join(map(_word, part)) or "-" if isinstance(part, list) else part if isinstance(part, str) else json.dumps(part)


def slug(name: str) -> str:
    """A deck's or game's name as a file is called."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def _is_unsure(value: Any) -> bool:
    return isinstance(value, dict) and value.get("unsure") is True


def value(v: Any) -> str:
    if _is_unsure(v):
        return "?"
    if v is True or v is False:
        return "yes" if v else "no"
    if isinstance(v, (list, tuple)):
        return "/".join(value(x) for x in v) or "none"
    if isinstance(v, dict):
        return ", ".join(f"{k} {value(x)}" for k, x in v.items() if x not in (None, False, [], {}))
    return str(v)


def facts(card: dict[str, Any]) -> list[str]:
    """A card's numbers and marks as they are now, without the ones that say nothing."""
    said = []
    for key, v in card.items():
        if key in NOT_FACTS or v is None or v is False or v == [] or v == {}:
            continue
        said.append(key.replace("_", " ") if v is True else f"{key.replace('_', ' ')} {value(v)}")
    return said


def card(cards: dict[str, Any], id_: Any) -> str:
    known = cards.get(id_) if isinstance(id_, str) else None
    if known is None or _is_unsure(known):
        return "?" if _is_unsure(id_) or known is not None else short(str(id_))
    return f"[{short(id_)}] {value(known.get('name', '?'))}" + "".join(f", {f}" for f in facts(known))


def _is_zone(v: Any, cards: dict[str, Any]) -> bool:
    return isinstance(v, list) and any(isinstance(x, str) and x in cards for x in v)


def _part(title: str, part: dict[str, Any], cards: dict[str, Any], depth: int = 0) -> list[str]:
    """One dict of a board: its plain values on the first line, then its zones card by card."""
    plain, below = [], []
    pad = " " * (depth + 1)
    for key, v in part.items():
        name = key.replace("_", " ")
        if key in ("id", "art") or v is None or v == [] or v == {}:
            continue
        if isinstance(v, str) and v in cards:
            below.append(f"{pad}{name}: {card(cards, v)}")
        elif _is_zone(v, cards):
            if len(v) > 8 or key in ("graveyard", "discard", "archive", "scrap"):
                below.append(f"{pad}{name} ({len(v)}): " + ", ".join(value(cards[x]["name"]) if x in cards else "?" for x in v))
            else:
                below += [f"{pad}{name}:", *(f"{pad} {card(cards, x)}" for x in v)]
        elif isinstance(v, dict) and not _is_unsure(v):
            below += _part(name, v, cards, depth + 1)
        elif isinstance(v, list) and v and all(isinstance(x, dict) and not _is_unsure(x) for x in v):
            below += [line for n, x in enumerate(v, 1) for line in _part(f"{name} {n}", x, cards, depth + 1)]
        else:
            plain.append(f"{name} {value(v)}")
    return [" " * depth + f"{title}: " + ", ".join(plain), *below]


def position(board: dict[str, Any]) -> str:
    """Any game's board, side by side in words."""
    cards = board.get("cards", {})
    rest = {k: v for k, v in board.items() if k not in ("you", "foe", "cards")}
    return "\n".join(_part("Table", rest, cards) + _part("You", board["you"], cards) + _part("They", board["foe"], cards))


def _places(board: dict[str, Any]) -> tuple[dict[str, str], set[str]]:
    """Where each card lies: card id -> "your hand", "their minions", or what it is on; and the places where it is not sure what
    lies there."""
    cards, where, loose = board.get("cards", {}), {}, set()

    def walk(part: Any, path: str) -> None:
        if isinstance(part, str):
            if part in cards:
                where.setdefault(part, path)
        elif _is_unsure(part):
            loose.add(path)
        elif isinstance(part, dict):
            for key, v in part.items():
                if key not in ("cards", "id"):
                    walk(v, f"{path} {key}".replace("_", " ").strip())
        elif isinstance(part, list):
            for v in part:
                walk(v, path)

    for side, word in (("you", "your"), ("foe", "their")):
        walk(board.get(side), word)
    walk({k: v for k, v in board.items() if k not in ("you", "foe", "cards")}, "")
    for id_, known in cards.items():
        under = known.get("on") if isinstance(known, dict) else None
        if id_ not in where and isinstance(under, str) and under in cards:
            where[id_] = f"on [{short(under)}]"
    return where, loose


def _numbers(part: Any, cards: dict[str, Any], unsaid: frozenset[str], path: str = "") -> dict[str, Any]:
    """The plain values of a side by their path."""
    if isinstance(part, dict) and not _is_unsure(part):
        found: dict[str, Any] = {}
        for key, v in part.items():
            if key not in ("id", "art") and key not in unsaid:
                found.update(_numbers(v, cards, unsaid, f"{path} {key}".replace("_", " ").strip()))
        return found
    if isinstance(part, list) or (isinstance(part, str) and part in cards):
        return {}
    return {path: part}


def _named(v: Any) -> Optional[list[dict[str, Any]]]:
    """Things with a name of their own on a card: its attacks, what it wears."""
    of = [v] if isinstance(v, dict) else v if isinstance(v, (list, tuple)) else []
    return list(of) if of and all(isinstance(x, dict) and isinstance(x.get("name"), str) for x in of) else None


def _change(key: str, was: Any, now: Any) -> str:
    """One fact of a card before and after. Of things with a name only that is told, and what changed of them: a Pokémon's attacks were told whole,
    texts and all, each time an Energy came to it (1,100 letters, 2026-12-29)."""
    word, a, b = key.replace("_", " "), _named(was), _named(now)
    if a and b and [x["name"] for x in a] == [x["name"] for x in b]:
        return "; ".join(f"{y['name']}: " + ", ".join(f"{k.replace('_', ' ')} {value(x.get(k))} -> {value(v)}" for k, v in y.items() if x.get(k) != v and k not in NOT_FACTS)
                         for x, y in zip(a, b) if x != y)
    if (a or b) and (a or not was) and (b or not now):
        return f"{word} {', '.join(x['name'] for x in a or ()) or 'none'} -> {', '.join(x['name'] for x in b or ()) or 'none'}"
    return f"{word} {value(was)} -> {value(now)}"


def changes(before: dict[str, Any], after: dict[str, Any], unsaid: frozenset[str] = frozenset()) -> list[str]:
    """What is different between two boards of one side, in words: numbers, then cards that moved or changed. Nothing of the
    keys in ``unsaid``."""
    said: list[str] = []
    for side, word in (("you", "you"), ("foe", "they")):
        was, now = _numbers(before.get(side), before["cards"], unsaid), _numbers(after.get(side), after["cards"], unsaid)
        diffs = [f"{k} {value(was.get(k))} -> {value(v)}" for k, v in now.items()
                 if was.get(k) != v and (k in was or not _is_unsure(v))]  # a row nobody is sure of was no number before: its cards are told below
        if diffs:
            said.append(f"{word}: " + ", ".join(diffs))
    (old, _), (new, loose) = _places(before), _places(after)
    for id_ in {**old, **new}:
        a, b = before["cards"].get(id_), after["cards"].get(id_)
        name = value((b or a or {}).get("name", "?")) if not _is_unsure(b) else value((a or {}).get("name", "?"))
        if id_ not in new and old[id_] in loose:
            said.append(f"[{short(id_)}] {name}: may leave {old[id_]}")
        elif old.get(id_) != new.get(id_):
            said.append(f"[{short(id_)}] {name}: {old.get(id_, 'new')} -> {new.get(id_, 'out of sight')}")
        elif isinstance(a, dict) and isinstance(b, dict) and not _is_unsure(b) and a != b:
            diffs = [_change(k, a.get(k), v) for k, v in b.items() if k not in NOT_FACTS and k not in unsaid and a.get(k) != v]
            if diffs:
                said.append(f"[{short(id_)}] {name}: " + ", ".join(diffs))
    return said


def texts(board: dict[str, Any], told: set[str]) -> list[str]:
    """What the cards in sight say, for the names not told yet (``told`` is added to)."""
    said = []
    for known in board.get("cards", {}).values():
        name = known.get("name") if isinstance(known, dict) else None
        text = known.get("text") if isinstance(known, dict) else None
        if isinstance(name, str) and name not in told:
            told.add(name)
            if isinstance(text, str) and text:
                said.append(f"{name}: {text}")
    return said


def listed(moves: Iterable[Any], limit: int = 80) -> str:
    """The moves one can make now, one a line: the handle, then the words."""
    able = [m for m in moves if not m.disabled_reason]
    lines = [f"{short(m.id)}  {m.label}{' (turns something up)' if m.chance and m.kind not in ENDS else ''}" for m in able]
    if len(lines) > limit:
        lines = lines[:limit] + [f"... and {len(able) - limit} more; `look` with find=<word> lists the ones you ask for"]
    return "\n".join(lines)


def _words(id_: str) -> list[str]:
    """The words of a handle, whatever stands between them; what says "none" at its end is left out."""
    words = re.findall(r"\w+", id_.lower())
    while len(words) > 1 and words[-1] in ("0", "false", "null"):
        words.pop()
    return words


def find(moves: Iterable[Any], said: str) -> Optional[Any]:
    """The move a reader means by a handle, a full id or its exact words; or, where only one move can be meant, by a handle with
    other signs in it or without its end, or by some of the words."""
    said = said.strip().strip("`")
    able = list(moves)
    for match in (lambda m: said in (m.id, short(m.id)), lambda m: m.label.lower() == said.lower()):
        hits = [m for m in able if match(m)]
        if hits:
            return next((m for m in hits if not m.disabled_reason), hits[0])
    hits = _near([m for m in able if not m.disabled_reason], said)
    return hits[0] if len(hits) == 1 else None


def _near(moves: list[Any], said: str) -> list[Any]:
    """Which of the ``moves`` ``said`` may mean though it names none."""
    words = _words(said)
    if not words:
        return []
    for match in (lambda m: words in (_words(m.id), _words(short(m.id))),
                  lambda m: len(words) > 1 and words in (_words(m.id)[:len(words)], _words(short(m.id))[:len(words)]),
                  lambda m: len(said) > 3 and f" {' '.join(words)} " in f" {' '.join(_words(m.label))} "):
        if hits := [m for m in moves if match(m)]:
            return hits
    return []


def no_move(moves: Iterable[Any], said: str) -> str:
    """What to tell a reader whose ``said`` is no move: which ones it may have meant, or why that one cannot be made."""
    said, moves = said.strip().strip("`"), list(moves)
    if near := _near([m for m in moves if not m.disabled_reason], said):
        return "is not a move now: it could be " + "; ".join(f"{short(m.id)} ({m.label})" for m in near[:6])
    words = _words(said)
    refused = {m.disabled_reason: m for m in _near(moves, said) or [
        m for m in moves if m.disabled_reason and words[:len(_words(m.id))] == _words(m.id)]}  # refused before it says where
    return "is not a move now" + "".join(f"; {m.label}: {why}" for why, m in list(refused.items())[:3])
