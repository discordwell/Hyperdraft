"""sample_world deals each seat's list minus its seen cards, from the view and the rng alone."""
from __future__ import annotations

import ast
import random
from collections import Counter
from pathlib import Path

import pytest

from src.ai.core.determinize import sample_world
from src.ai.core.port import View

REPO = Path(__file__).resolve().parents[3]
# Seat ids that sort the other way from the lists' order, as uuids may.
LISTS = {"zz-seat": ["Bolt", "Bolt", "Spark", "Grunt", "Scout", "Ember"], "aa-seat": ["Grunt", "Grunt", "Scout", "Bolt"]}


def view(seen: dict[str, list[str]], hidden: dict[str, int]) -> View:
    return View.of("zz-seat", {"seen": seen, "hidden": hidden, "life": 10})


def test_the_deal_is_the_list_minus_the_seen_cards_in_list_order():
    v = view({"zz-seat": ["Bolt", "Grunt"], "aa-seat": ["Grunt"]}, {"zz-seat": 4, "aa-seat": 3})

    deal = sample_world(v, LISTS, random.Random(7))

    assert list(deal) == ["zz-seat", "aa-seat"]
    assert Counter(deal["zz-seat"]) == Counter(["Bolt", "Spark", "Scout", "Ember"])
    assert Counter(deal["aa-seat"]) == Counter(["Grunt", "Scout", "Bolt"])
    rng = random.Random(7)
    expected = {}
    for seat, unseen in (("zz-seat", ["Bolt", "Ember", "Scout", "Spark"]), ("aa-seat", ["Bolt", "Grunt", "Scout"])):
        rng.shuffle(unseen)
        expected[seat] = unseen
    assert deal == expected


def test_the_deal_is_canonical_whatever_order_the_seen_cards_come_in():
    hidden = {"zz-seat": 3, "aa-seat": 2}
    one = view({"zz-seat": ["Bolt", "Grunt", "Ember"], "aa-seat": ["Grunt", "Bolt"]}, hidden)
    other = view({"aa-seat": ["Bolt", "Grunt"], "zz-seat": ["Ember", "Bolt", "Grunt"]}, hidden)

    deals = [sample_world(v, LISTS, random.Random(s)) for v in (one, other) for s in (1, 2)]

    assert deals[0] == deals[2] and deals[1] == deals[3]
    assert deals[0] != deals[1]  # the rng does decide the deal


def test_a_count_that_does_not_match_or_a_card_the_list_lacks_raises():
    with pytest.raises(ValueError, match=r"seat zz-seat: .* leaves 4 unseen, but the view hides 5"):
        sample_world(view({"zz-seat": ["Bolt", "Grunt"], "aa-seat": []}, {"zz-seat": 5, "aa-seat": 4}), LISTS,
                     random.Random(0))
    with pytest.raises(ValueError, match=r"seat aa-seat: 1 of its 3 seen cards are not in its list .*'Grunt'"):
        sample_world(view({"zz-seat": [], "aa-seat": ["Grunt", "Grunt", "Grunt"]}, {"zz-seat": 6, "aa-seat": 1}),
                     LISTS, random.Random(0))


def test_determinize_imports_nothing_from_the_engine():
    tree = ast.parse((REPO / "src/ai/core/determinize.py").read_text())
    modules = [a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names]
    modules += [n.module for n in ast.walk(tree) if isinstance(n, ast.ImportFrom)]
    assert [m for m in modules if m.startswith("src.") and not m.startswith("src.ai.core.")] == []
