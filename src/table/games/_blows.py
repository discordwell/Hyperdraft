"""The blows of a fight as the page is told of them: Magic's and the draft's, whose cores tell of them alike."""
from __future__ import annotations

from typing import Any, Collection, Iterable, Optional, Sequence


def blows(strikes: Iterable[Sequence[Any]], attackers: Iterable[str], left: dict[str, int],
          dead: Optional[Collection[str]] = None) -> tuple[dict[str, Any], ...]:
    """One beat for each lane: what the attacker does, and what those before it strike back. ``strikes`` are (who, whom, how
    much); ``left`` is each player's life after all of them. The blow that ends a match is alone: the other fights are over
    before it, the smallest at that player come first, and from the lane that is enough on whoever is still to come goes at once,
    for nobody strikes a dead player one by one. With ``dead``, each beat says who ``falls`` of it."""
    lanes: dict[str, list] = {a: [] for a in attackers}
    for source, target, amount in strikes:
        lanes.setdefault(source if source in lanes else target, []).append([source, target, amount])
    each = [hits for hits in lanes.values() if hits]
    ends = {who for who, life in left.items() if life <= 0}
    at = [sum(n for _, to, n in hits if to in ends) for hits in each]
    if any(at):
        each = [hits for _, hits in sorted(zip(at, each), key=lambda one: one[0])]
    for nth in range(len(each)):
        after = [hit for hits in each[nth + 1:] for hit in hits]
        if any(life + sum(n for _, to, n in after if to == who) <= 0 for who, life in left.items()):
            each[nth:] = [each[nth] + after]
            break
    beats = []
    for hits in each:
        struck = list(dict.fromkeys(to for _, to, _ in hits))
        beats.append({"kind": "blow", "source": hits[0][0], "targets": struck, "blows": hits,
                      **({} if dead is None else {"falls": [to for to in struck if to in dead]})})
    return tuple(beats)
