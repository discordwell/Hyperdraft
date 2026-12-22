"""The cards that lie in no pack any more (``src/cards/cube/bench.py``) still do what they print."""
import pytest

from src.cards.cube import BENCH, CUBE
from src.engine import draft_core as D
from tests.draft.scene import Scene

BOLT = "Lightning Bolt"
CHECKS: dict = {}


def card(name: str):
    return lambda check: CHECKS.setdefault(name, check)


@card("Marauding Blight-Priest")
def _():
    s = Scene(hand=["Thragtusk"], mine=["Marauding Blight-Priest"], colours="G").cast("Thragtusk")
    assert s.life == (25, 19)


@card("Gravedigger")
def _():
    s = Scene(hand=["Gravedigger"], grave=["Grave Titan", "Lightning Bolt"], colours="B").cast("Gravedigger").pick("Grave Titan")
    assert s.names("hand") == ["Grave Titan"]


@card("Disciple of Bolas")
def _():
    s = Scene(hand=["Disciple of Bolas"], mine=["Steel Leaf Champion", "Soul Warden"], colours="B").cast("Disciple of Bolas")
    s.pick("Steel Leaf Champion")
    assert len(s.names("hand")) == 5 and s.life[0] == 26      # 5, and 1 from Soul Warden


@card("Read the Bones")
def _():
    s = Scene(hand=["Read the Bones"], library=["Island", "Swamp", "Forest", "Mountain"], colours="B").cast("Read the Bones")
    s.pick("bottom", "bottom")
    assert s.names("hand") == ["Forest", "Mountain"] and s.life[0] == 18


@card("Satyr Wayfinder")
def _():
    s = Scene(hand=["Satyr Wayfinder"], library=["Island", "Lightning Bolt", "Grave Titan", "Soul Warden"], colours="G")
    s.cast("Satyr Wayfinder").pick("Island")
    assert s.names("hand") == ["Island"] and len(s.names("grave")) == 3


@card("Reclamation Sage")
def _():
    s = Scene(hand=["Reclamation Sage"], theirs=["Glorious Anthem", "Steel Leaf Champion"], colours="G").cast("Reclamation Sage")
    assert s.pick("Glorious Anthem").zone("Glorious Anthem") == "grave"


@card("Briarpack Alpha")
def _():
    s = Scene(hand=["Briarpack Alpha"], mine=["Soul Warden"], colours="G").cast("Briarpack Alpha").pick("Soul Warden")
    assert s.size("Soul Warden") == (3, 3)


@card("Garruk's Uprising")
def _():
    s = Scene(hand=["Garruk's Uprising", "Steel Leaf Champion", "Elvish Visionary"], mine=["Steel Leaf Champion"], colours="G")
    s.cast("Garruk's Uprising")
    assert s.names("hand").count("Plains") == 1 and s.has("Steel Leaf Champion", "trample")
    s.cast("Steel Leaf Champion")
    assert s.names("hand").count("Plains") == 2


@card("Hardened Scales")
def _():
    s = Scene(hand=["Rhizome Lurcher"], mine=["Hardened Scales"], grave=["Soul Warden"], colours="BG").cast("Rhizome Lurcher")
    assert s.size("Rhizome Lurcher") == (4, 4)


@card("Rhythm of the Wild")
def _():
    s = Scene(hand=["Soul Warden", "Llanowar Elves"], mine=["Rhythm of the Wild"], colours="GW").cast("Soul Warden").pick("counter")
    assert s.size("Soul Warden") == (2, 2)
    s.cast("Llanowar Elves").pick("haste")
    assert s.has("Llanowar Elves", "haste")


@card("Rhizome Lurcher")
def _():
    s = Scene(hand=["Rhizome Lurcher"], grave=["Soul Warden", "Grave Titan", "Lightning Bolt"], colours="BG").cast("Rhizome Lurcher")
    assert s.size("Rhizome Lurcher") == (4, 4)


@card("Izoni, Thousand-Eyed")
def _():
    s = Scene(hand=["Izoni, Thousand-Eyed"], grave=["Soul Warden", "Grave Titan"], colours="BG").cast("Izoni, Thousand-Eyed")
    assert s.count("Insect") == 2
    s.use("Izoni, Thousand-Eyed")
    assert s.life[0] == 21 and s.names("hand") == ["Plains"]


@card("Fathom Mage")
def _():
    s = Scene(hand=["Travel Preparations"], mine=["Fathom Mage"], colours="G").cast("Travel Preparations", "Fathom Mage", None).pick(True)
    assert s.size("Fathom Mage") == (2, 2) and s.names("hand") == ["Plains"]


@card("Nessian Asp")
def _():
    s = Scene(mine=["Nessian Asp"], colours="G", lands=14).use("Nessian Asp")
    assert s.size("Nessian Asp") == (8, 9) and not [m for m in D.moves(s.g) if m[0] == "act"]


@card("Beast Within")
def _():
    s = Scene(hand=["Beast Within"], theirs=["Glorious Anthem"], colours="G").cast("Beast Within", "Glorious Anthem")
    assert s.zone("Glorious Anthem") == "grave" and s.count("Beast", 1) == 1


@card("Blightning")
def _():
    s = Scene(hand=["Blightning"], their_hand=["Island", BOLT, "Forest"], colours="BR").cast("Blightning", "them")
    s.pick("Island", "Forest")
    assert s.life[1] == 17 and s.names("hand", 1) == [BOLT]


@card("Glowspore Shaman")
def _():
    s = Scene(hand=["Glowspore Shaman"], library=["Swamp", BOLT, "Soul Warden"], colours="BG").cast("Glowspore Shaman").pick("Swamp")
    assert s.names("lib")[0] == "Swamp" and sorted(s.names("grave")) == [BOLT, "Soul Warden"]


@card("Skyknight Legionnaire")
def _():
    s = Scene(hand=["Skyknight Legionnaire"], theirs=["Vorstclaw"], colours="WR").cast("Skyknight Legionnaire")
    assert s.attack("Skyknight Legionnaire").life[1] == 18


# Balancing the packs took eighteen cards away for good, and only the owner may do that: the site refused the build (2026-12-22).
@pytest.mark.parametrize("name", BENCH)
def test_a_card_on_the_bench_still_plays(name):
    assert name not in CUBE
    CHECKS[name]()
