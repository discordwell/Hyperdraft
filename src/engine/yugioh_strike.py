"""What the monsters on one side could take from the other's life in battle, as the table stands: the number beside a life."""
from __future__ import annotations

from typing import Any, Optional

from src.engine import yugioh_core as Y
from src.engine.yugioh_core import ATK, SET, Duel, Mon


def strike(d: Duel, seat: int, eyes: int) -> int:
    """The most life ``seat``'s monsters can take in battle, in this turn if it is theirs and else in their next one, when
    nothing answers and nothing new comes. A face-down monster ``eyes`` may not know neither strikes nor is got out of the way."""
    if d.over is not None:
        return 0
    n = d.copy()
    n.attack = n.moment = None
    foe = 1 - seat
    if d.active != seat:
        n.turn, n.active, n.phase = d.turn + 1, seat, "main"
        for m in n.mons(0) + n.mons(1):
            m.temp = m.hits = 0
            m.mark = max(m.mark, 0)
            if m.home >= 0:
                Y.give(n, m.id, m.home)
    if n.phase == "main":  # it may still turn to attack first
        for m in n.mons(seat):
            seen = m.pos != SET or seat == eyes or m.id in n.known
            if m.pos != ATK and seen and m.moved < n.turn and m.tired < n.turn and not Y.held_down(n, m) and not Y.frozen(n, m):
                was, m.pos = m.pos, ATK
                if was == SET:
                    Y.stand(n, seat, m.id)
    hidden = {m.id for m in n.mons(foe) if m.pos == SET and foe != eyes and m.id not in n.known}
    return _most(n, seat, hidden, {})


def _most(n: Duel, seat: int, hidden: set[str], met: dict[Any, int]) -> int:
    ours, theirs = n.field[seat], n.field[1 - seat]
    key = (tuple([m and (m.id, m.hits) for m in ours]), tuple([t and t.id for t in theirs]))
    if key in met:
        return met[key]
    best = 0
    targets = [t for t in Y.targets_of(n, 1 - seat) if t not in hidden]
    direct = not n.mons(1 - seat)
    for i, m in enumerate(ours):
        if m is None or Y.why_no_attack(n, m) is not None:
            continue
        for t in _unlike(n, targets) if not direct else [None] if "no_direct" not in m.card.tags else []:
            best = max(best, _blow(n, seat, i, m, t, hidden, met))
    met[key] = best
    return best


def _blow(n: Duel, seat: int, i: int, m: Mon, t: Optional[Mon], hidden: set[str], met: dict[Any, int]) -> int:
    """One attack and the best that can follow it; everything is as it was afterwards."""
    c = Y.clash_of(n, m, t)
    row, standing, was = n.field[1 - seat], n.standing, (m.hits, m.mark)
    m.hits += 1
    j = row.index(t) if t is not None and c.target_falls and not _holds(n, t) else -1
    if j >= 0:
        row[j] = None
        n.standing = [s for s in n.standing if s[0] != t.id]
        if "again" in m.card.tags and m.hits == 1:
            m.mark = -1
    if c.attacker_falls:
        n.field[seat][i] = None
        n.standing = [s for s in n.standing if s[0] != m.id]
    worth = c.to_defender + _most(n, seat, hidden, met)
    n.field[seat][i], n.standing, (m.hits, m.mark) = m, standing, was
    if j >= 0:
        row[j] = t
    return worth


def _holds(n: Duel, t: Mon) -> bool:
    """Whether something else falls in its place: a card it swallowed, or the Dragon that steps in for a decoy."""
    return "eats" in t.card.tags and any(b.on == t.id and b.card.kind == Y.MONSTER for b in n.backs(n.side(t.id))) or bool(Y.stand_in(n, t))


def _unlike(n: Duel, ids: list[str]) -> list[Mon]:
    """One of each: four Sheep are one target."""
    first: dict[Any, Mon] = {}
    for m in (n.mon(t) for t in ids):
        first.setdefault((m.card.name, m.pos, m.plus, m.base), m)
    return list(first.values())
