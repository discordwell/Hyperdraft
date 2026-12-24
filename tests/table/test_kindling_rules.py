"""The rules as the wiki tells them (`src/wiki/kindling.py`), each played on the core. Every section of its manual names its test here."""
from __future__ import annotations

import re

import pytest

from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from src.wiki import kindling as wiki
from src.wiki.checks import proof_faults
from tests.client import client_source
from tests.table.test_kindling import moves, scene

END = C.Move("end")


def feed(card: str, to: str) -> C.Move:
    return C.Move("feed", card, (to,))


def foe_ends(st: C.State) -> None:
    C.do(st, END)
    assert st.active == 0


def test_feeding_as_the_wiki_tells_it():
    dealt = {c for d in DECKS.values() for c in d.cards}
    assert {len(BOOK.cards[c].lights) for c in dealt} == {1, 2}
    st = scene("sizzle", "acornguard", hand=["temper", "stormglass", "twiglet"], bench=["bookdrop"], lights=["ember"] * 9)
    C.do(st, C.Move("lay", "h2"))
    assert {(m.source, m.targets[0]) for m in moves(st, "feed")} == {(h, b) for h in ("h0", "h1") for b in ("x0", "y00", "h2")}
    C.do(st, feed("h1", "h2"))
    assert st.sides[0].bench[-1].lights == BOOK.cards["stormglass"].lights and st.sides[0].pile[-1][0] == "h1"
    assert not moves(st, "feed"), "once a turn"
    st = scene("skyfork", "acornguard", bench=["bookdrop"], lights=["ember", "rain"])
    C.do(st, C.Move("step", "x0", ("y00",)))
    assert st.sides[0].bench[0].lights == ("ember",), "the newest goes first"


def test_growing_as_the_wiki_tells_it():
    st = scene("sizzle", "acornguard", hand=["sizzle"], bench=["sizzle", "greenwolf"], lights=["ember"] * 5)
    st.sides[0].front.hurt = 2
    st.sides[0].bench[0].lights = ("ember", "rain")
    C.do(st, C.Move("lay", "h0"))
    st.sides[0].bench[-1].lights = ("ember",) * 5
    assert {m.source for m in moves(st, "grow")} == {"x0", "y00"}, "not the one that came this turn, nor one with no larger form"
    C.do(st, C.Move("grow", "x0", form="skyfork"))
    front = st.sides[0].front
    assert front.hurt == 2 and len(front.lights) == 5 and C.left(st, front) > BOOK.cards["sizzle"].health - 2
    assert "x0" not in {m.source for m in moves(st, "grow")}, "once a turn, whatever it holds"
    assert not any(BOOK.cards[c].needs for d in DECKS.values() for c in d.cards), "the larger forms are in no deck"


def test_the_candles_as_the_wiki_tells_it():
    for form, out in (("sizzle", 1), ("skyfork", 2), ("furnace", 3)):
        st = scene(form, "acornguard", bench=["bookdrop"])
        st.sides[0].front.hurt, st.sides[0].front.burn = BOOK.cards[form].health - 1, 1
        C.do(st, END)
        assert st.sides[0].candles == C.CANDLES - out, "a burn counts as well"
    st = scene("sizzle", "acornguard")
    st.sides[1].front = None
    C.do(st, moves(st, "attack")[0])
    assert st.sides[1].candles == C.CANDLES - 1
    st = scene("sizzle", "acornguard")
    st.sides[1].deck = []
    for left in (1, 2):
        C.do(st, END)
        assert st.sides[1].candles == C.CANDLES - left and not st.sides[1].hand
        C.do(st, END)
    st = scene("sizzle", "acornguard", bench=["bookdrop"], foe_bench=["bookdrop"])
    for side in st.sides:
        side.candles = 1
        side.front.hurt = C.health(st, side.front)
    C.do(st, C.Move("attack", "x0"))
    assert st.winner == 0, "whose turn it is"


def test_attacking_as_the_wiki_tells_it():
    st = scene("skyfork", "sizzle", foe_bench=["bookdrop", "windup"], lights=["ember"])
    assert not moves(st, "attack")
    st.sides[0].front.lights += ("moon",)
    st.sides[1].front.hurt = 1
    C.do(st, moves(st, "attack")[0])
    assert st.active == 0 and C.to_move(st) == (1, "promote") and len(st.sides[0].front.lights) == 2 and not st.sides[0].front.hurt
    assert sum(b.hurt for b in st.sides[1].bench) == 2, "what its own words say, and nothing left over"
    C.do(st, moves(st, "promote")[0])
    assert st.active == 1, "an attack ends the turn"
    first = scene("sizzle", "bookdrop", turn=1)
    assert not moves(first, "attack")
    C.do(first, END)
    assert moves(first, "attack")
    alone = scene("sizzle", "bookdrop", hand=["rattle"])
    alone.sides[0].front = None
    C.do(alone, C.Move("lay", "h0"))
    assert moves(alone, "attack"), "in front in the turn it came"


def test_the_bench_as_the_wiki_tells_it():
    for form, gone in (("sizzle", 0), ("skyfork", 1), ("furnace", 2)):
        st = scene(form, "acornguard", bench=["bookdrop", "windup"], lights=["ember"] * 3)
        C.do(st, moves(st, "step")[0])
        assert len(st.sides[0].bench[0].lights) == 3 - gone and not moves(st, "step")
    assert not moves(scene("furnace", "acornguard", bench=["bookdrop"], lights=["ember"]), "step")
    st = scene("sizzle", "acornguard", hand=["rattle"], bench=["bookdrop"] * C.BENCH)
    assert not moves(st, "lay")
    st.sides[0].bench, st.sides[0].front = [], None
    C.do(st, C.Move("lay", "h0"))
    assert st.sides[0].front.id == "h0"


def test_ghosts_as_the_wiki_tells_it():
    for form, n in (("sizzle", 1), ("skyfork", 2), ("furnace", 3)):
        st = scene("sizzle", form, foe_bench=["bookdrop"])
        st.sides[1].front.hurt = C.health(st, st.sides[1].front) - 1
        st.sides[1].front.gifts = ("moss",)
        C.do(st, C.Move("attack", "x0"))
        assert len(st.sides[1].hand) == 1, "whoever lost it draws"
        C.do(st, moves(st, "promote")[0])
        foe_ends(st)
        C.do(st, feed("x1", "x0"))
        assert len(st.sides[0].front.lights) == n and st.sides[0].front.gifts == (BOOK.cards[form].haunt,) and not moves(st, "feed")
    front = st.sides[0].front
    once = C.force(st, 0, front, front.form.attacks[0])
    front.gifts *= 2
    assert C.force(st, 0, front, front.form.attacks[0]) == once + 1, "the same haunt twice counts twice"
    st = scene("sizzle", "emberchick", foe_bench=["bookdrop"])
    st.sides[1].front.hurt = BOOK.cards["emberchick"].health - 1
    C.do(st, C.Move("attack", "x0"))
    foe = st.sides[1]
    assert "emberchick" in {c.id for _, c in foe.hand} and not foe.ghosts and foe.candles == C.CANDLES - 1, "one that comes home"


def test_charms_and_places_as_the_wiki_tells_it():
    st = scene("sizzle", "acornguard", hand=["temper", "temper", "workshop", "workshop", "redtent", "stormglass"])
    C.do(st, C.Move("play", "h0"))
    C.do(st, C.Move("play", "h1"))
    assert st.sides[0].front.rage == 6 and "h5" not in {m.source for m in moves(st, "play")}
    C.do(st, C.Move("play", "h2"))
    assert [C.feeds(st, side) for side in (0, 1)] == [2, 2], "for both sides"
    assert "h3" not in {m.source for m in moves(st, "play")}
    C.do(st, C.Move("play", "h4"))
    assert st.place[1].id == "redtent" and C.feeds(st, 0) == 1
    st = scene("sizzle", "acornguard", hand=["mending"])
    assert not moves(st, "play") and moves(st, "feed"), "nobody is hurt: it can only be fed"
    st.sides[0].front.hurt = 1
    assert moves(st, "play")


def test_asleep_held_and_burning_as_the_wiki_tells_it():
    st = scene("sizzle", "acornguard", hand=["firecracker"], bench=["bookdrop"], lights=["ember"])
    front = st.sides[0].front
    front.asleep = True
    assert not moves(st, "attack") and not moves(st, "step")
    C.do(st, feed("h0", "x0"))
    C.do(st, moves(st, "grow")[0])
    assert moves(st, "attack") and moves(st, "step"), "it wakes when it grows"
    front.stuck = True
    assert moves(st, "attack") and not moves(st, "step")
    st = scene("furnace", "acornguard", bench=["bookdrop"], lights=["ember"] * 4)
    front = st.sides[0].front
    C.run(st, 1, None, (C.Do("burn", 1, "foe"), C.Do("burn", 2, "foe")), ())
    for hurt in (3, 5):
        C.do(st, END)
        assert front.hurt == hurt
        foe_ends(st)
    C.do(st, moves(st, "step")[0])
    C.do(st, END)
    assert front.hurt == 5


def test_a_turn_as_the_wiki_tells_it():
    for seed in range(30):
        st = C.new_state(BOOK, (DECKS["storm"].cards, DECKS["fen"].cards), seed)
        assert all(len(s.hand) == C.HAND and sum(c.kind == C.KIN for _, c in s.hand) >= 2 for s in st.sides)
    for _ in range(2):
        C.do(st, moves(st, "open")[0])
    assert len(st.sides[0].hand) == C.HAND - 1 + 1
    C.do(st, END)
    assert len(st.sides[1].hand) == C.HAND - 1 + C.DRAW
    for _ in range(6):
        C.do(st, END)
    assert len(st.sides[1].hand) == C.HAND - 1 + 4 * C.DRAW, "no hand is too large"
    assert {len(d.cards) for d in DECKS.values()} == {len(DECKS["storm"].cards)}


@pytest.mark.parametrize("haunt", BOOK.haunts)
def test_each_haunt_does_what_it_says(haunt):
    plain, st = (scene("sizzle", "skyfork", bench=["bookdrop"], lights=["ember"] * 2, foe_lights=["ember"] * 2) for _ in range(2))
    b = st.sides[0].front
    b.gifts = (haunt,)
    blow = lambda s: C.force(s, 0, s.sides[0].front, s.sides[0].front.form.attacks[0])  # noqa: E731
    taken = lambda s: C.force(s, 1, s.sides[1].front, s.sides[1].front.form.attacks[0])  # noqa: E731
    front, foe, me = b, st.sides[1].front, st.sides[0]
    if haunt == "claw":
        assert blow(st) == blow(plain) + 1
    elif haunt == "drift":
        front.form = BOOK.cards["furnace"]
        assert C.step_cost(st, 0) == 0
    elif haunt == "sap":
        assert C.health(st, b) == b.form.health + 3
    elif haunt == "hide":
        assert taken(st) == taken(plain) - 1
    elif haunt == "moss":
        b.hurt = 2
        C.do(st, END)
        foe_ends(st)
        assert b.hurt == 0
    elif haunt == "sting":
        st.active = 1
        C.do(st, C.Move("attack", foe.id, ("y00",)))
        assert foe.hurt == 1
    elif haunt == "fang":
        b.hurt = 2
        C.do(st, C.Move("attack", b.id))
        assert b.hurt == 1
    elif haunt == "knack":
        foe.hurt = C.health(st, foe) - 1
        C.do(st, C.Move("attack", b.id))
        assert len(me.hand) == 2
    elif haunt == "spite":
        b.hurt = C.health(st, b)
        C.do(st, END)
        assert foe.hurt == 3
    elif haunt == "grudge":
        b.hurt = 1
        assert blow(st) == blow(plain) + 2
    elif haunt == "swoop":
        b.stood = st.turn
        assert blow(st) == blow(plain) + 2
    elif haunt == "glow":
        C.do(st, C.Move("grow", b.id, form="skyfork"))
        assert len(me.hand) == 1
    else:
        raise AssertionError(f"no test plays the haunt {haunt}")


def test_the_signs_as_the_wiki_tells_it():
    """No sign the table can draw (`signs.tsx`) is missing in the chapter, none is told there that it does not draw, and no word of the wiki cuts one in two."""
    page = client_source("games/kindling/signs.tsx")
    table = lambda name: re.search(rf"^const {name}\b.*?^}};", page, re.M | re.S)[0]  # noqa: E731
    text = table("IN_TEXT")
    names = set(re.findall(r"^  (\w+): \(", text, re.M))
    drawn = {*re.findall(r"^export (?:const|function) ([A-Z]\w+)", page, re.M)} - {"COLOURS", "LIGHT_WORDS", "GLYPHS", "LightSign", "HauntSign"}  # the first lines of the file, and what is told by name
    assert {d for d in drawn if f"<{d}" not in text} == set(), "a sign without a name for the wiki"
    states = set(re.findall(r"of === '(\w+)' &&", page))
    assert states == set(re.findall(r'<StateSign of="(\w+)"', text)), "a mark without a name for the wiki"
    haunts = {h.lower() for h in re.findall(r"^  (\w+): ", table("HAUNTS"), re.M)}
    assert haunts == set(BOOK.haunts)
    chapter = " ".join(next(s for s in wiki.build().manual if s.id == "signs").paragraphs)
    told = re.findall(r"\{(\w+)([^}]*)\}(\S?)", chapter)
    assert {name for name, _, _ in told} == names | haunts
    assert {more.strip() for name, more, _ in told if name == "seal"} == set(C.LIGHTS)
    assert all(after for *_, after in told), "a sign that nothing is said of"
    words = {w.lower() for entry in wiki.build().glossary for w in entry.term.split()}
    assert not {w for name, more, _ in told for w in (name, *more.split())} & (words - haunts), "a word of the wiki would cut it in two"


def test_every_rule_and_word_of_the_wiki_names_a_test_that_exists():
    assert proof_faults(wiki.build()) == []


def test_in_the_moonless_house_no_attack_is_free():
    st = scene("flitter", "acornguard", hand=["moonhouse", "nightstone"])
    assert moves(st, "attack")
    C.do(st, C.Move("play", "h0"))
    assert not moves(st, "attack")
    C.do(st, C.Move("feed", "h1", ("x0",)))
    assert moves(st, "attack")


def test_harvest_gathers_the_newest_light_of_each_on_the_bench():
    st = scene("twinbough", "acornguard", hand=["harvest"], lights=["leaf", "sun"], bench=["petal", "twiglet", "quillkit"])
    st.sides[0].bench[0].lights, st.sides[0].bench[1].lights = ("leaf",), ("leaf", "sun")
    C.do(st, moves(st, "play")[0])
    assert st.sides[0].front.lights == ("leaf", "sun", "leaf", "sun")
    assert [b.lights for b in st.sides[0].bench] == [(), ("leaf",), ()]
    assert "threesister" in {m.form for m in moves(st, "grow")}


def test_the_judge_fells_whoever_is_hurt_already():
    for hurt, falls in ((0, False), (1, True)):
        st = scene("judge", "grandroot", lights=["sun"] * 4, foe_bench=["petal"])
        st.sides[1].front.hurt = hurt
        C.do(st, moves(st, "attack")[0])
        assert (st.sides[1].front is None) is falls


def test_undertow_pulls_theirs_though_mine_is_held_and_never_a_rooted_one():
    st = scene("flitter", "acornguard", hand=["undertow", "slipaway"], bench=["snitch"], foe_bench=["munch"])
    st.sides[0].front.stuck = True
    assert {m.source for m in moves(st, "play")} == {"h0"}
    st.sides[0].front.stuck, st.sides[1].front = False, scene("doorstone", "doorstone").sides[1].front
    assert {m.source for m in moves(st, "play")} == {"h1"}


def test_nothing_holds_a_front_with_sunplume_beside_it_not_even_against_a_charm():
    st = scene("flitter", "eightlet", hand=["slipaway"], bench=["snitch"])
    st.sides[0].front.stuck = True
    assert not moves(st, "play") and not moves(st, "step")
    st = scene("flitter", "eightlet", hand=["slipaway"], bench=["snitch", "sunplume"])
    st.sides[0].front.stuck = True
    assert moves(st, "play") and moves(st, "step")


def test_whoever_comes_to_the_front_across_from_acornguard_is_stung():
    st = scene("flitter", "acornguard", bench=["snitch", "munch"])
    C.do(st, moves(st, "step")[0])
    assert (st.sides[0].front.hurt, st.sides[0].bench[-1].hurt) == (2, 0)
    st = scene("flitter", "munch", bench=["snitch"], foe_bench=["acornguard"])
    C.do(st, moves(st, "step")[0])
    assert st.sides[0].front.hurt == 0, "from the bench it does nothing"
