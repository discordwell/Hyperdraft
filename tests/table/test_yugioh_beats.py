"""What the page is told of the things that happen inside one move (`beats` of `src/table/games/yugioh.py`)."""
from __future__ import annotations

from copy import deepcopy
from types import SimpleNamespace

from src.ai.yugioh.port import SEATS
from src.table.games.yugioh import GAME
from tests.yugioh_scene import Scene


def told(s: Scene, verb: str, card: str = "", *picks: str, seat: str) -> list[tuple]:
    """The beats of this move, as the player in ``seat`` ("p1" or "p2") is told them."""
    before, s.d.log = deepcopy(s.d), []
    s.do(verb, card, *picks)
    beats = GAME.beats(SimpleNamespace(duel=before), SimpleNamespace(duel=s.d), None, seat)
    return [(b["what"], b["card"], *([b["who"], b["from"]] if b["what"] == "comes" else [])) for b in beats if b["what"] in ("comes", "land", "banish", "tribute")]


def test_whoever_comes_by_a_choice_is_told_with_the_pile_he_comes_out_of():
    """2026-12-23: Black Luster Soldier, paid for by two choices, stood on the court without a sound: only his being there was told."""
    soldier = "Black Luster Soldier - Envoy of the Beginning"
    s = Scene(hand=[soldier], grave=["Mystic Tomato", "Sangan", "Blade Knight", "D.D. Warrior Lady"]).do("call", soldier)
    s.pick(*s.moves("pick")[0][2])
    assert told(s, "pick", *s.moves("pick")[0][1:2], *s.moves("pick")[0][2], seat=SEATS[1])[-2:] == [("comes", soldier, "foe", "hand"), ("land", soldier)]

    s = Scene(hand=["Scapegoat"])
    beats = told(s, "play", "Scapegoat", seat=SEATS[0])
    assert [b[-1] for b in beats if b[0] == "comes"] == [None] * 4, "made by the card, and out of no pile"

    s = Scene(hand=["Premature Burial"], grave=["Luster Dragon"])
    assert ("comes", "Luster Dragon", "you", "grave") in told(s, "play", "Premature Burial", "Luster Dragon", seat=SEATS[0])

    s = Scene(hand=["Luster Dragon"])
    assert told(s, "summon", "Luster Dragon", seat=SEATS[0]) == [("land", "Luster Dragon")], "the card itself is held up already"
