"""Dealing a seat's unseen cards from the public lists, for games not on the shared engine (PLAN §1.2-1.3).

``sample_world(view, known_lists, rng) -> {seat: [card name, ...]}`` reads only
the ``View`` and the lists. A port that calls it puts two keys in its view:

    view.data["seen"]    seat -> the names of that seat's cards the viewer can
                         see, or has seen in a place it still knows
    view.data["hidden"]  seat -> how many of that seat's cards are hidden from the viewer

For each seat, in the order of ``known_lists`` (never by id: a ``View`` sorts
its keys, and seat ids are uuids), the deal is the list minus the seen cards,
as multisets, sorted by name and shuffled with ``rng``. So the deal depends only
on the view and ``rng``. A port places the dealt names in its hidden places, in
its own order; that is the rest of its ``redeal``. Ports on the shared engine
call ``fork.redeal_pools`` instead.

It raises ``ValueError``, naming the seat and the counts, when a seat's seen
cards are not part of its list or when its unseen count is not ``hidden[seat]``.
"""
from __future__ import annotations

import random
from collections import Counter
from typing import Mapping, Sequence

from src.ai.core.port import View


def sample_world(view: View, known_lists: Mapping[str, Sequence[str]], rng: random.Random) -> dict[str, list[str]]:
    seen_by_seat = view.data.get("seen", {})
    hidden = view.data.get("hidden", {})
    deal = {}
    for seat, names in known_lists.items():
        if seat not in hidden:
            raise ValueError(f"seat {seat}: the view gives no count of its hidden cards")
        listed, seen = Counter(names), Counter(seen_by_seat.get(seat, ()))
        stray = seen - listed
        if stray:
            raise ValueError(f"seat {seat}: {sum(stray.values())} of its {sum(seen.values())} seen cards are not in "
                             f"its list of {len(names)}: {sorted(stray.elements())}")
        unseen = sorted((listed - seen).elements())
        if len(unseen) != hidden[seat]:
            raise ValueError(f"seat {seat}: its list of {len(names)} less {sum(seen.values())} seen cards leaves "
                             f"{len(unseen)} unseen, but the view hides {hidden[seat]}")
        rng.shuffle(unseen)
        deal[seat] = unseen
    return deal
