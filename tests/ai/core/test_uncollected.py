"""The garbage collector while a bot thinks (``src/ai/core/uncollected.py``)."""
import gc

from src.ai.core import uncollected


def test_a_long_thought_does_not_fill_the_machine(monkeypatch):
    """What a guest's eight seconds about a wide Magic board left behind was cleared away at once at the end: every match stood
    still for up to five seconds, and 850 MB were gone until then (2026-12-22)."""
    monkeypatch.setattr(uncollected, "MANY", 20_000, raising=False)
    usual, most = gc.get_threshold(), 0
    with uncollected.uncollected(), uncollected.uncollected():
        for n in range(200_000):
            knot: list = []
            knot.append(knot)
            if n % 5_000 == 0:
                most = max(most, gc.get_count()[0])
    assert most <= 25_000
    assert gc.get_threshold() == usual
