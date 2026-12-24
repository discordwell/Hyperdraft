"""What `src/wiki/about/kindling.py` says of the creatures, charms and places, played on the core in a match set up by hand."""
from __future__ import annotations

import pytest
from played import plays, unplayed

from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C
from src.wiki import about
from src.wiki.about import kindling
from src.wiki.about.kindling import _small_ones
from tests.table.test_kindling import moves, scene

END = C.Move("end")
CARDS = BOOK.cards
KIN = [c for c in CARDS.values() if c.kind == C.KIN]


def id_of(st: C.State, card: str) -> str:
    """The card of this kind in the hand, or a ghost of it."""
    held = [i for i, c in st.sides[0].hand if c.id == card] + [g[0] for s in st.sides for g in s.ghosts if g[1].id == card]
    return held[0]


def being(st: C.State, id: str) -> C.Being:
    return st.find(id)[1]


def left(st: C.State, id: str) -> int:
    return C.left(st, being(st, id))


def able(st: C.State, card: str) -> list[C.Move]:
    """The ways to play this card now."""
    return [m for m in moves(st, "play") if m.source == id_of(st, card)]


def play(st: C.State, card: str, *targets: str, **more) -> C.State:
    m = next(m for m in able(st, card) if m.targets[:len(targets)] == targets and all(getattr(m, k) == v for k, v in more.items()))
    C.do(st, m)
    return st


def feed(st: C.State, card: str, to: str) -> C.State:
    C.do(st, next(m for m in moves(st, "feed") if m.source == id_of(st, card) and m.targets == (to,)))
    return st


def grow(st: C.State, id: str, form: str) -> C.State:
    C.do(st, next(m for m in moves(st, "grow") if m.source == id and m.form == form))
    return st


def strike(st: C.State, n: int = 0, *targets: str) -> C.State:
    C.do(st, next(m for m in moves(st, "attack") if m.n == n and m.targets[:len(targets)] == targets))
    return st


def power(st: C.State, id: str, *targets: str) -> C.State:
    C.do(st, next(m for m in moves(st, "power") if m.source == id and m.targets[:len(targets)] == targets))
    return st


def lay(st: C.State, card: str, *targets: str) -> C.State:
    C.do(st, next(m for m in moves(st, "lay") if m.source == id_of(st, card) and m.targets[:len(targets)] == targets))
    return st


def step(st: C.State, to: str) -> C.State:
    C.do(st, next(m for m in moves(st, "step") if m.targets == (to,)))
    return st


def hits(mine: str, theirs: str = "doorstone", *, n: int = 0, **more) -> int:
    """What this attack takes from the one in front."""
    st = scene(mine, theirs, lights=more.pop("lights", ["ember"] * 4), **more)
    return C.force(st, 0, st.sides[0].front, st.sides[0].front.form.attacks[n])


def ghost(st: C.State, side: int, form: str, id: str) -> C.State:
    seed = CARDS[form]
    while seed.after:
        seed = CARDS[seed.after[0]]
    st.sides[side].ghosts.append((id, CARDS[form], seed))
    return st


def turns(st: C.State, n: int = 1) -> C.State:
    """So many ends of a turn; whoever must come forward is the first there is."""
    for _ in range(n):
        C.do(st, END)
        settle(st)
    return st


def settle(st: C.State) -> C.State:
    while st.winner is None and C.to_move(st)[1] in ("promote", "take"):
        C.do(st, C.moves(st)[0])
    return st


SMALL = [c for c in KIN if c.size == 1 and c.id in BOOK.grows]
LARGE = [c for c in KIN if c.size > 1]


# ------------------------------------------------------------------------------------------------ what brings each one down

def needed(who: str, form: str) -> int:
    """So many attacks of this one bring that one down; 0 if they do nothing to it."""
    st, n = scene(who, form, lights=["moon"] * 4), 0
    their = st.sides[1].front
    each = C.force(st, 0, st.sides[0].front, st.sides[0].front.form.attacks[0])
    while each > 0 and C.left(st, their) > 0:
        their.hurt, n = their.hurt + each, n + 1
    return n


@plays("kindling", *(f"How do I beat {c.name}?" for c in kindling.beaten()))
def test_so_many_attacks_bring_it_down():
    said = {a.card: a.answer for a in about.read("kindling") if a.ask.startswith("How do I beat ")}
    assert hits("flitter") == 2 and hits("coinfang") == 4
    for c in kindling.beaten():
        small, large = (needed(who, c.id) for who in ("flitter", "coinfang"))
        assert f"{kindling._WORDS[large].capitalize()} attack" in said[c.name], c.name
        assert not small or c.size > 1 or f"{kindling._WORDS[small]} for 2" in said[c.name], c.name
        assert " for 2" not in said[c.name] or small, c.name
        st = scene("coinfang", c.id, foe_bench=["quillkit"], lights=["moon"] * 4)
        lit = st.sides[1].candles
        st.sides[1].front.hurt = c.health - 1
        settle(strike(st))
        gone = lit - st.sides[1].candles
        assert (f"{c.name} falls, {kindling._WORDS[gone]} do" in said[c.name]) == (c.size > 1), c.name
        assert (st.sides[0].front.hurt > 0) == ("Whoever attacks it takes" in said[c.name] or c.id == "cackle"), c.name
        st = scene("coinfang", c.id, hand=["firecracker"])
        assert play(st, "firecracker", st.sides[1].front.id).sides[1].front.hurt == 2, c.name


def test_a_full_bench_takes_no_creature_and_what_makes_an_attack_do_more():
    for n in (3, 4):
        st = scene("sip", "sip", bench=["twiglet"] * n, hand=["sizzle"])
        assert bool([m for m in moves(st, "lay") if m.source == id_of(st, "sizzle")]) == (n < 4)
        assert [m for m in moves(st, "feed") if m.source == id_of(st, "sizzle")]
    plain = hits("cackle")
    st = scene("cackle", "doorstone", hand=["temper"])
    play(st, "temper")
    assert C.force(st, 0, st.sides[0].front, st.sides[0].front.form.attacks[0]) == plain + 3
    assert hits("cackle", bench=["ringmistress"]) == plain + 2 and hits("coinfang", bench=["ringmistress"]) == hits("coinfang")
    st = feed(ghost(scene("cackle", "doorstone"), 0, "skyfork", "g"), "skyfork", "x0")
    assert C.force(st, 0, st.sides[0].front, st.sides[0].front.form.attacks[0]) == plain + 1, "the haunt Claw"


# ------------------------------------------------------------------------------------------------ what becomes what

@plays("kindling", *(f"What can {c.name} become?" for c in SMALL), *(f"How do I get {c.name}?" for c in LARGE))
def test_what_becomes_what():
    said = {a.ask: a.answer for a in about.read("kindling")}
    for small in SMALL:
        answer = said[f"What can {small.name} become?"]
        named = {f.id for f in LARGE if f"{f.name} with" in answer}
        assert named == {f.id for f in BOOK.grows[small.id]} | {v.id for f in BOOK.grows[small.id] for v in BOOK.grows[f.id]}
    for form in LARGE:
        st = scene(form.after[0], "acornguard", lights=[x if x != C.ANY else "rain" for x in form.needs])
        assert form.id in {m.form for m in moves(st, "grow")}
        st.sides[0].front.lights = st.sides[0].front.lights[1:]
        assert form.id not in {m.form for m in moves(st, "grow")}, "each light is needed"
        begins = _small_ones(form) or _small_ones(CARDS[form.after[0]])
        assert begins and all(name in said[f"How do I get {form.name}?"] for name in begins)


# ------------------------------------------------------------------------------------------------ the creatures

@plays("kindling", "When does Sizzle do its 1 damage?", "How many cards can I feed with Bellows?")
def test_sizzle_and_bellows():
    st = play(scene("doorstone", "doorstone", bench=["sizzle"], hand=["bellows", "bellows", "prism", "prism", "prism", "prism"]), "bellows")
    for n in range(3):
        feed(st, "prism", "y00")
        assert left(st, "x1") == 9 - n - 1
    assert not moves(st, "feed")
    play(st, "bellows")
    assert C.feeds(st, 0) == 2, "five with two Bellows"
    st = scene("skyfork", "doorstone", hand=["prism"])
    assert left(feed(st, "prism", "x0"), "x1") == 9, "grown, it no longer does that"


@plays("kindling", "Whom does Skyfork hit on the bench?")
def test_skyfork():
    st = strike(scene("skyfork", "capelet", foe_bench=["capelet", "sip"], lights=["ember"] * 2), 0, "y10")
    assert (left(st, "x1"), left(st, "y10"), left(st, "y11")) == (6 - 2, 6 - 2, 4), "a Hide of 2 against the 4, and nothing off the 2"
    st = strike(scene("skyfork", "acornguard", foe_bench=["sip"], lights=["ember"] * 2), 0)
    assert left(st, "y10") == 4


@plays("kindling", "What counts for Stormchaser’s attack?")
def test_stormchaser():
    st = scene("sizzle", "doorstone", hand=["prism", "firecracker"], lights=["ember"])
    ghost(st, 1, "sip", "g")
    grow(feed(st, "prism", "x0"), "x0", "stormchaser")
    front = st.sides[0].front
    assert C.force(st, 0, front, front.form.attacks[0]) == 4
    feed(st, "sip", "x0")
    assert C.force(st, 0, front, front.form.attacks[0]) == 5 and not moves(st, "feed")


@plays("kindling", "Can Furnace Wyrm burn everything every turn?", "Furnace Wyrm or Monsoon Wyrm?", "When does Monsoon Wyrm draw a card?")
def test_the_two_wyrms():
    st = strike(scene("furnace", "grandroot", lights=["ember"] * 4, hand=["stormglass"]), 1)
    assert left(st, "x1") == 18 - 12 and len(being(st, "x0").lights) == 2
    turns(st)
    assert {m.n for m in moves(st, "attack")} == {0}
    feed(st, "stormglass", "x0")
    assert {m.n for m in moves(st, "attack")} == {0, 1}
    assert left(strike(scene("furnace", "grandroot", lights=["ember"] * 2)), "x1") == 13
    st = strike(scene("furnace", "grandroot", lights=["ember"] * 2))
    assert len(being(st, "x0").lights) == 2
    st = strike(scene("monsoon", "grandroot", foe_bench=["sip", "sip"], lights=["ember"] * 4))
    assert (left(st, "x1"), left(st, "y10"), left(st, "y11")) == (12, 2, 2)
    st = ghost(scene("sip", "grandroot", bench=["monsoon"], hand=["bellows", "prism"]), 1, "sip", "g")
    play(st, "bellows")
    held = len(st.sides[0].hand)
    feed(st, "prism", "y00")
    assert len(st.sides[0].hand) == held
    feed(st, "sip", "y00")
    assert len(st.sides[0].hand) == held + 1


@plays("kindling", "How do I use Bookdrop’s power?")
def test_bookdrop():
    st = lay(scene("sip", "sip", hand=["bookdrop", "temper"]), "bookdrop")
    power(st, "h0", "h1")
    assert st.sides[0].deck[0][0] == "h1" and len(st.sides[0].hand) == 1 and C.feeds(st, 0) == 1 and not moves(st, "power")


@plays("kindling", "Why does Windup do 0?", "When should I play Temper?", "Can Chainhound attack every turn?")
def test_an_attack_of_nothing_and_temper():
    assert [hits("windup", lights=["rain"] * n) for n in range(4)] == [0, 1, 2, 3]
    st = play(scene("windup", "doorstone", hand=["temper"]), "temper")
    assert C.force(st, 0, st.sides[0].front, st.sides[0].front.form.attacks[0]) == 0
    st = play(scene("chainhound", "grandroot", hand=["temper"], lights=["ember", "moon"]), "temper")
    assert left(strike(st), "x1") == 18 - 7 and len(being(st, "x0").lights) == 1
    turns(st)
    assert left(strike(st), "x1") == 18 - 7 - 4, "only for its turn"
    assert not moves(turns(st), "attack")


@plays("kindling", "What is Cogbubble’s power good for?")
def test_cogbubble():
    st = scene("sip", "sip", bench=["cogbubble", "sizzle"], lights=["moon", "ember"])
    power(st, "y00", "x0", "y01")
    assert being(st, "x0").lights == ("moon",) and being(st, "y01").lights == ("ember",) and C.feeds(st, 0) == 1 and not moves(st, "power")
    assert not being(st, "y00").lights, "the one chosen gives, and not Cogbubble"


@plays("kindling", "What can The Clockwright take back?", "What does Lady Glasswater wash away?", "The Clockwright or Lady Glasswater?")
def test_the_workbench():
    st = scene("clockwright", "grandroot", bench=["sip"], hand=["temper", "stormglass"], lights=["rain"] * 4)
    play(feed(st, "stormglass", "y00"), "temper")
    used = {m.targets[0] for m in moves(st, "attack")}
    assert used == {"h0", "h1"}
    strike(st, 0, "h1")
    assert left(st, "x1") == 18 - 7 - 3 and [i for i, _ in st.sides[0].hand] == ["h1"]
    st = strike(scene("glasswater", "grandroot", lights=["rain"] * 4, foe_lights=["leaf"] * 4))
    assert left(st, "x1") == 11 and len(being(st, "x1").lights) == 2 and being(st, "x1").form.id == "grandroot" and not moves(st, "attack")


@plays("kindling", "Why does Twiglet get no more light?")
def test_twiglet():
    st = scene("twiglet", "sip", bench=["twiglet", "twiglet"])
    being(st, "y01").lights = ("sun",)
    turns(st, 2)
    assert [b.lights for b in st.sides[0].beings()] == [(), ("leaf",), ("sun",)]
    turns(st, 2)
    assert being(st, "y00").lights == ("leaf",)


@plays("kindling", "Does Twinbough heal from the bench?", "How much damage does Threesister do?", "Must Leaffall give a light away?", "Threesister or Grandroot?")
def test_the_trees():
    st = scene("doorstone", "doorstone", bench=["twinbough", "twinbough"])
    for b in st.sides[0].beings():
        b.hurt = 5
    turns(st, 2)
    assert {b.hurt for b in st.sides[0].beings()} == {3}
    assert [hits("twinbough", bench=["sip"] * n) for n in (0, 2)] == [2 - 0, 4]
    assert [hits("threesister", bench=["sip"] * n) for n in (0, C.BENCH)] == [2, 10]
    st = scene("threesister", "grandroot", bench=["sip"], lights=["leaf"] * 4)
    being(st, "x0").hurt = being(st, "y00").hurt = 3
    strike(st)
    assert {b.hurt for b in st.sides[0].beings()} == {1}
    st = scene("leaffall", "grandroot", bench=["sip"], lights=["leaf", "sun"])
    assert all(m.targets for m in moves(st, "attack"))
    strike(st)
    assert being(st, "y00").lights == ("sun",) and not moves(turns(st), "attack")
    assert len(being(strike(scene("leaffall", "grandroot", lights=["leaf"] * 2)), "x0").lights) == 2
    vast = CARDS["threesister"], CARDS["grandroot"]
    assert [v.attacks[0].cost for v in vast] == [4, 3] and vast[1].health > vast[0].health


@plays("kindling", "How do I beat Grandroot?", "When should I play Pinch the Wick?")
def test_grandroot():
    st = scene("grandroot", "sip", lights=["leaf"] * 3)
    being(st, "x0").hurt = 5
    assert being(strike(st), "x0").hurt == 2
    st = scene("sip", "grandroot", foe_bench=["sip", "judge"], hand=["undertow", "lure", "snuff"], foe_lights=["leaf"] * 4)
    being(st, "y11").lights = ("sun",) * 4
    assert not able(st, "undertow") and not able(st, "lure")
    assert {m.targets[0] for m in able(st, "snuff")} == {"x1", "y11"}
    play(st, "snuff", "x1")
    assert not moves(turns(st), "attack") and being(st, "x1").form.id == "grandroot"
    assert C.why_not_step(st, 1) == "", "two lights are enough to step back"


@plays("kindling", "When do I draw for Quillkit?", "Whom does Gatepaw protect?")
def test_quillkit_and_gatepaw():
    for how in ("lights", "spring"):
        st = scene("sip", "sip", bench=["quillkit"], hand=["spring"] * (how == "spring"))
        being(st, "y00").lights = ("sun",) * 2
        grow(st, "y00", "gatepaw") if how == "lights" else play(st, "spring", "y00")
        assert len(st.sides[0].hand) == 2
    assert [hits("sip", "sip", foe_bench=["gatepaw"] * n) for n in (0, 1, 2)] == [1, 0, 0]
    assert [hits("skyfork", "sip", foe_bench=["gatepaw"] * n) for n in (0, 1, 2)] == [4, 3, 2]
    st = play(scene("sip", "sip", foe_bench=["gatepaw"], hand=["firecracker"]), "firecracker", "x1")
    assert left(st, "x1") == 2


@plays("kindling", "Why did The Quiet Judge fell my creature in one blow?", "The Quiet Judge or Nightreader?", "When does Nightreader draw a card?")
def test_the_reading_room():
    st = scene("judge", "grandroot", lights=["sun"] * 4)
    assert C.force(st, 0, st.sides[0].front, CARDS["judge"].attacks[0]) == 4
    being(st, "x1").hurt, being(st, "x1").guard = 1, 5
    strike(st)
    assert [g[1].id for g in st.sides[1].ghosts] == ["grandroot"], "a shield does not help"
    assert [hits("nightreader", hand=["temper"] * n) for n in (0, 5)] == [2, 7]
    assert (CARDS["judge"].attacks[0].cost, CARDS["nightreader"].attacks[0].cost) == (4, 3)
    drawn = {}
    for where in ("front", "bench"):
        st = scene(*(("nightreader", "sip") if where == "front" else ("sip", "sip")), bench=["nightreader"] * (where == "bench"))
        drawn[where] = len(turns(st, 2).sides[0].hand)
    assert drawn == {"front": 2, "bench": 3}


@plays("kindling", "Who gets Mossling’s lights?", "Does a candle go out with Bad Bargain?")
def test_mossling_and_bad_bargain():
    st = scene("mossling", "sip", bench=["mossling", "sip"], hand=["bargain", "bargain", "temper", "temper"], lights=["leaf", "moon"])
    play(st, "bargain", "x0")
    C.do(st, C.Move("promote", "y01"))
    assert being(st, "y01").lights == ("leaf", "moon") and [g[1].id for g in st.sides[0].ghosts] == ["mossling"]
    assert st.sides[0].candles == 5 and len(st.sides[0].hand) == 3 + 3 + 1 and C.feeds(st, 0) == 2
    being(st, "y00").lights = ("leaf",)
    play(st, "bargain", "y00")
    assert being(st, "y01").lights == ("leaf", "moon"), "on the bench it does not work"
    for form, out in (("rustguard", 1), ("fenwarden", 2), ("fenking", 3)):
        st = play(scene(form, "sip", bench=["sip"], hand=["bargain"]), "bargain", "x0")
        assert st.sides[0].candles == 6 - out


@plays("kindling", "Which ghosts count for Fenwarden?", "How many candles does Rustguard cost?")
def test_fenwarden_and_rustguard():
    st = scene("fenwarden", "doorstone", hand=["temper"], lights=["leaf"] * 2)
    for side, id in ((0, "a"), (0, "b"), (1, "c")):
        ghost(st, side, "sip", id)
    front = st.sides[0].front
    assert C.force(st, 0, front, front.form.attacks[0]) == 4 + 2
    C.do(st, C.Move("feed", "a", ("x0",)))
    assert C.force(st, 0, front, front.form.attacks[0]) == 4 + 1
    for form, out in (("rustguard", 1), ("mirewyrm", 3)):
        st = scene(form, "sip", bench=["sip"])
        being(st, "x0").hurt = 99
        assert turns(st).sides[0].candles == 6 - out


@plays("kindling", "Does The Fen King eat ghosts every turn?", "The Fen King or Mirewyrm?", "What does The Tangle change?")
def test_the_fen_king():
    st = scene("rustguard", "grandroot", hand=["tangle"], lights=["moon"] * 2 + ["leaf"] * 2)
    ghost(ghost(st, 0, "sip", "a"), 1, "skyfork", "b")
    grow(st, "x0", "fenking")
    king = being(st, "x0")
    assert len(king.gifts) == 2 and len(king.lights) == 4 + 1 + 2 and not any(s.ghosts for s in st.sides)
    assert C.force(st, 0, king, king.form.attacks[0]) == 5 + 2 * 2 + 1, "and 1 from a Claw it ate"
    ghost(st, 1, "sip", "c")
    turns(st, 2)
    assert st.sides[1].ghosts, "later ones he does not eat by himself"
    for side in (0, 1):
        st = ghost(scene("sip", "sip", hand=["tangle"]), side, "skyfork", "a")
        C.do(play(st, "tangle"), C.Move("feed", "a", ("x0",)))
        assert being(st, "x0").lights == ("ember",) * 3
    st = play(ghost(scene("rustguard", "sip", hand=["tangle", "wake"], lights=["moon"] * 2 + ["leaf"] * 2), 0, "sip", "a"), "tangle")
    play(ghost(st, 0, "sip", "b"), "wake", "b", "x0")
    assert len(being(st, "x0").lights) == 4 + 2
    assert len(being(grow(st, "x0", "fenking"), "x0").lights) == 4 + 2 + 2
    assert hits("mirewyrm", lights=["leaf"] * 5) == 2 + 5 and CARDS["mirewyrm"].attacks[0].cost == 3


@plays("kindling", "Does a candle go out when Mirewyrm swallows one of mine?")
def test_mirewyrm():
    st = scene("mirewyrm", "sip", bench=["sip"])
    being(st, "x0").hurt, being(st, "y00").lights = 6, ("moon", "leaf")
    power(st, "x0", "y00")
    me = st.sides[0]
    assert me.candles == 6 and not me.ghosts and not me.hand and not me.bench and being(st, "x0").lights == ("moon", "leaf") and being(st, "x0").hurt == 2


@plays("kindling", "How do I get free from Eightlet’s web?", "How do I get away from Webmother?", "Undertow or Follow the Lantern?", "Does Slip Away count as stepping back?",
       "Can I play Changing of the Guard after stepping back?", "Does Capelet’s power count as stepping back?", "Does Sunplume work from the bench?")
def test_who_may_leave_the_front():
    def ways(front: str = "sip", *, held: bool = False, asleep: bool = False, stepped: bool = False, bench=("sip",), foe_bench=()) -> set[str]:
        st = scene(front, "sip", bench=bench, foe_bench=foe_bench, hand=["slipaway", "reliefguard"], lights=["moon"])
        b = st.sides[0].front
        b.stuck, b.asleep, st.sides[0].stepped = held, asleep, stepped
        cards = {CARDS[c].name for c in ("slipaway", "reliefguard") if able(st, c)}
        return cards | {m.kind for m in moves(st, "step") + moves(st, "power")}

    charms = {"Slip Away", "Changing of the Guard"}
    assert ways() == charms | {"step"}
    assert ways(stepped=True) == ways(asleep=True) == ways(foe_bench=["webmother"]) == charms
    assert ways(held=True) == set()
    assert ways(held=True, bench=["capelet"]) == ways("capelet", held=True) == {"power"}
    assert ways("capelet", stepped=True) == charms | {"power"}
    assert ways(held=True, bench=["sunplume"]) == ways(bench=["sunplume"], foe_bench=["webmother"]) == charms | {"step"}
    assert ways(asleep=True, bench=["sunplume"]) == charms and ways(stepped=True, bench=["sunplume"]) == charms

    st = strike(scene("eightlet", "sip", foe_bench=["sip"]))
    assert not moves(st, "step")
    turns(st, 2)
    assert C.why_not_step(st, 1) == "", "it is over after that turn"
    st = scene("skyfork", "sip", bench=["sunplume"], lights=["ember"] * 2)
    assert len(step(st, "y00").sides[0].bench[0].lights) == 2
    st = scene("skyfork", "sip", bench=["capelet"], lights=["ember"] * 2)
    being(st, "x0").hurt = 5
    power(st, "y00", "y00")
    assert st.sides[0].front.id == "y00" and len(being(st, "x0").lights) == 2 and not st.sides[0].stepped
    for charm, healed, drawn in (("slipaway", 0, 1), ("reliefguard", 2, 0)):
        st = scene("skyfork", "sip", bench=["sip"], hand=[charm], lights=["ember"] * 2)
        being(st, "x0").hurt = 5
        play(st, charm, "y00")
        assert st.sides[0].front.id == "y00" and len(being(st, "x0").lights) == 2 and being(st, "x0").hurt == 5 - healed and len(st.sides[0].hand) == drawn
        assert moves(st, "step")
    for charm, held in (("undertow", False), ("lure", True)):
        st = play(scene("sip", "sip", foe_bench=["judge"], hand=[charm]), charm, "y10")
        assert st.sides[1].front.id == "y10" and st.sides[1].front.stuck == held


@plays("kindling", "When does Munch heal?", "Does Second Helping count as my feeding?")
def test_munch_and_second_helping():
    st = ghost(scene("sip", "sip", bench=["munch"], hand=["secondhelping", "wake", "prism"]), 1, "sip", "g")
    st.sides[0].deck[-1] = ("d", CARDS["rotstone"])
    being(st, "y00").hurt = 4
    st.sides[0].bench[0].gifts = ("sap",) * 3
    being(st, "y00").hurt = 13
    play(st, "secondhelping", "y00")
    assert being(st, "y00").hurt == 13 - 6 and being(st, "y00").lights[:2] == CARDS["rotstone"].lights and C.feeds(st, 0) == 1
    play(st, "wake", "g", "y00")
    assert being(st, "y00").hurt == 13 - 9
    assert being(feed(st, "prism", "y00"), "y00").hurt == 1


@plays("kindling", "Why did I lose health when I attacked?", "How do I attack Musketeer without being hurt?")
def test_who_stings():
    for foe, sting in (("drainsting", 2), ("musketeer", 2), ("sip", 0)):
        st = strike(scene("greenwolf", foe))
        assert being(st, "x0").hurt == sting
    assert {c.id for c in KIN if any(d.op == "sting" for p in c.powers for d in p.does)} == {"drainsting", "musketeer"}
    st = scene("greenwolf", "sip")
    being(st, "x1").gifts = ("sting",)
    assert being(strike(st), "x0").hurt == 1
    st = play(scene("greenwolf", "musketeer", hand=["firecracker"]), "firecracker", "x1")
    assert left(st, "x1") == 2 and being(st, "x0").hurt == 0
    st = scene("twinblade", "drainsting", lights=["ember"] * 4)
    assert being(strike(st), "x0").hurt == 4, "with every blow"


@plays("kindling", "What does The Carrion Priest get when somebody falls?")
def test_the_carrion_priest():
    st = scene("sip", "sip", bench=["carrion", "sip"], hand=["bargain"])
    being(st, "y00").hurt = 5
    being(st, "x1").hurt = 3
    st.sides[0].candles = 4
    strike(st)
    assert being(st, "y00").hurt == 3 and len(st.sides[0].hand) == 2, "one of theirs fell"
    st = scene("sip", "sip", bench=["carrion", "sip"], hand=["bargain"])
    play(st, "bargain", "y01")
    assert len(st.sides[0].hand) == 3 + 1 + 1, "one of mine"
    st = scene("carrion", "doorstone", lights=["moon"] * 4)
    st.sides[0].candles = 4
    assert C.force(st, 0, st.sides[0].front, CARDS["carrion"].attacks[0]) == 6 + 2


@plays("kindling", "What is Flitter’s power good for?", "Who comes to the front after Moonwing’s attack?", "Moonwing or Coinfang?", "How much does Count Hush heal?")
def test_the_night_flyers():
    for form in ("flitter", "sip"):
        assert C.step_cost(scene(form, "sip"), 0) == 0
    assert CARDS["flitter"].haunt == "fang"
    st = strike(scene("moonwing", "doorstone", bench=["sip", "munch"], lights=["moon"] * 2), 0, "y01")
    assert st.sides[0].front.id == "y01" and len(being(st, "x0").lights) == 2 and left(st, "x1") == 4
    assert strike(scene("moonwing", "doorstone", lights=["moon"] * 2)).sides[0].front.id == "x0"
    st = strike(scene("coinfang", "doorstone", lights=["moon"] * 2))
    assert left(st, "x1") == 5 and len(st.sides[0].hand) == 1
    for foe, healed in (("grandroot", 6), ("capelet", 4)):
        st = scene("hush", foe, lights=["moon"] * 4, foe_bench=["sip"])
        being(st, "x0").hurt = 8
        assert being(strike(st), "x0").hurt == 8 - healed
        assert foe == "capelet" or st.sides[1].front.asleep and not moves(st, "attack")


@plays("kindling", "Which light does Snitch take?", "How much damage does Maskling do?", "Can I feed a card when Dreamthief has eaten a ghost?", "What does Nobody do to a large creature?")
def test_the_hoods():
    st = strike(scene("snitch", "doorstone", foe_lights=["leaf", "sun"]))
    assert being(st, "x0").lights == ("sun",) and being(st, "x1").lights == ("leaf",) and left(st, "x1") == 7
    assert strike(scene("snitch", "doorstone")).sides[0].front.lights == ()
    assert hits("maskling", "doorstone") == 0 and hits("maskling", "doorstone", foe_bench=["furnace"]) == 12
    st = scene("maskling", "greenwolf")
    assert C.mirrored(st, 0) == 2, "not the 4 it does to a larger one"
    st = ghost(scene("doorstone", "sip", bench=["dreamthief"], hand=["prism"]), 1, "sip", "g")
    power(st, "y00", "g")
    assert being(st, "y00").gifts and C.feeds(st, 0) == 1 and moves(st, "feed")
    st = scene("dreamthief", "doorstone")
    being(st, "x0").gifts = ("moss", "moss")
    assert C.force(st, 0, st.sides[0].front, CARDS["dreamthief"].attacks[0]) == 3 + 4
    st = strike(scene("nobody", "grandroot", lights=["rain"] * 4))
    assert being(st, "x1").form.size == 2 and being(st, "x1").hurt == 6 - 1, "and Twinbough heals 1 as their turn begins"
    st = scene("nobody", "furnace", lights=["rain"] * 4, foe_bench=["sip"])
    being(st, "x1").hurt = 2
    assert strike(st).sides[1].candles == 6 - 2, "12 health, and 7 as Skyfork"


@plays("kindling", "When does Rattle do 3?", "Whom does Cackle hurt when it falls?", "When does Sip do 3?")
def test_rattle_cackle_and_sip():
    assert hits("rattle") == 1
    st = play(scene("rattle", "doorstone", bench=["cackle"], hand=["bargain"]), "bargain", "y00")
    assert left(st, "x1") == 7, "Cackle fell on the bench"
    assert left(strike(st), "x1") == 4
    st = scene("cackle", "sip", bench=["rattle"])
    st.active, st.turn = 1, 6
    being(st, "x0").hurt = 2
    C.do(st, C.Move("attack", "x1"))
    settle(st)
    assert st.sides[0].front.id == "y00" and left(st, "x1") == 2, "it fell to an attack"
    st = play(scene("sip", "doorstone", hand=["firecracker"]), "firecracker", "x1")
    assert hits("sip") == 1 and left(strike(st), "x1") == 9 - 2 - 3


def test_rattle_remembers_one_that_fell_in_their_turn():
    st = scene("cackle", "greenwolf", bench=["rattle"])
    being(st, "x0").hurt = 1
    C.do(st, END)
    strike(st)
    settle(st)
    assert st.active == 0 and C.force(st, 0, being(st, "y00"), CARDS["rattle"].attacks[0]) == 3
    turns(st, 2)
    assert C.force(st, 0, being(st, "y00"), CARDS["rattle"].attacks[0]) == 1


@plays("kindling", "Does Ringmistress work from the bench?", "Where did Jack of Knives go after his attack?", "How long does Old Ruin’s fire burn?",
       "Does Grand Finale hurt my own creatures too?", "Old Ruin or Grand Finale?", "Does The Red Tent help them too?")
def test_the_tent():
    assert [hits("rattle", bench=["ringmistress"] * n) for n in (0, 1, 2)] == [1, 3, 5]
    st = scene("alleyreaper", "doorstone", bench=["ringmistress"])
    being(st, "x1").hurt = 1
    assert left(strike(st), "x1") == 9 - 1 - 3
    st = scene("jack", "doorstone", bench=["sip"], lights=["ember"] * 2)
    strike(st)
    assert st.sides[0].candles == 6 and [c.size for _, c in st.sides[0].hand] == [1] and C.to_move(st) == (0, "promote")
    st = scene("oldruin", "grandroot", lights=["ember"] * 4)
    strike(st)
    seen = []
    for _ in range(4):
        before = being(st, "x1").hurt
        C.do(st, END)
        seen.append(being(st, "x1").hurt - before)
        C.do(st, END)
    assert left(st, "x1") == 18 - 8 - 6 and seen == [3, 2, 1, 0]
    st = scene("ringmistress", "grandroot", bench=["cackle", "rattle"], foe_bench=["emberchick", "sip"], lights=["ember"] * 2 + ["moon"] * 2)
    grow(st, "x0", "finale")
    assert being(st, "x0").hurt == 0 and left(st, "x1") <= 15 and [b.id for b in st.sides[0].bench] == ["y01"] and [b.id for b in st.sides[1].bench] == ["y11"]
    assert (st.sides[0].candles, st.sides[1].candles) == (5, 5)
    assert CARDS["oldruin"].attacks[0].hit == CARDS["finale"].attacks[0].hit == 8
    for side in (0, 1):
        st = play(scene("sip", "sip", hand=["redtent"]), "redtent")
        assert C.force(st, side, st.sides[side].front, CARDS["sip"].attacks[0], None) == 2
    st = play(scene("halberds", "sip", hand=["redtent"]), "redtent")
    assert C.force(st, 0, st.sides[0].front, CARDS["halberds"].attacks[0]) == 0
    assert hits("skyfork") == 4 and C.force(play(scene("skyfork", "sip", hand=["redtent"]), "redtent"), 0, scene("skyfork", "sip").sides[0].front, CARDS["skyfork"].attacks[0]) == 4


@plays("kindling", "Should I heal Redeye?", "How much does The Crimson Host heal?")
def test_the_red_table():
    st = scene("redeye", "doorstone")
    being(st, "x0").hurt = 5
    assert C.force(st, 0, st.sides[0].front, CARDS["redeye"].attacks[0]) == 3 + 5 and left(st, "x0") == 3
    for foe, healed in (("grandroot", 6), ("capelet", 4)):
        st = scene("crimson", foe, lights=["moon"] * 4, foe_bench=["sip"])
        being(st, "x0").hurt = 8
        assert being(strike(st), "x0").hurt == 8 - healed


@plays("kindling", "When does Downy heal?", "Does a candle go out when Emberchick falls?", "When does Helmbeak do 5?", "How do I use Twinblade best?",
       "When does Highsun light a candle again?", "Twinblade or Highsun?")
def test_the_chicks():
    st = scene("doorstone", "doorstone", bench=["sip"], hand=["downy", "reliefguard"])
    for b in st.sides[0].beings():
        b.hurt = 3
    lay(st, "downy")
    assert being(st, "x0").hurt == 3
    play(st, "reliefguard", "h0")
    assert (being(st, "x0").hurt, being(st, "y00").hurt) == (0, 2), "2 from the charm, and 1 for each"
    st = scene("sip", "sip", bench=["emberchick"], hand=["bargain"])
    play(st, "bargain", "y00")
    assert st.sides[0].candles == 5 and not st.sides[0].ghosts and "y00" in {i for i, _ in st.sides[0].hand} and len(st.sides[0].hand) == 1 + 1 + 3
    assert hits("helmbeak") == 3
    st = step(scene("sip", "doorstone", bench=["helmbeak"]), "y00")
    being(st, "y00").lights = ("ember", "sun")
    assert left(strike(st), "x1") == 4
    st = scene("sip", "grandroot", bench=["twinblade"], hand=["temper"])
    being(st, "y00").lights = ("ember",) * 4
    step(st, "y00")
    assert left(st, "x1") == 15
    assert left(strike(play(st, "temper")), "x1") == 15 - 2 * (3 + 3)
    for out in (0, 2):
        st = scene("sunplume", "sip", lights=["sun"] * 4)
        st.sides[0].candles = 6 - out
        assert grow(st, "x0", "highsun").sides[0].candles == 6 - max(0, out - 1)
    assert CARDS["highsun"].attacks[0].hit == 7


@plays("kindling", "When does Sparkwright do its 1 damage?", "How do I make Prism Weasel stronger?", "Which card should I take with Index Owl?", "Whom should Lamplighter give a light?",
       "Whom does Petal heal?", "Why does Alley Reaper do nothing?", "How much damage does Candle Eater do?", "When does Gryphon Rider do 2 damage?",
       "Why do Three Halberds do 0?", "What is Doorstone good for if it cannot attack?", "When does Greenwolf do 4?")
def test_the_loners():
    st = scene("sparkwright", "doorstone", bench=["sparkwright"], hand=["prism", "prism", "prism"], lights=["ember"])
    play(st, "prism", "x0")
    assert left(st, "x1") == 8, "the one on the bench does nothing"
    assert left(feed(st, "prism", "x0"), "x1") == 8
    assert [hits("prismweasel", lights=lights) for lights in ((), ("rain",), ("rain", "rain"), CARDS["nightstone"].lights)] == [0, 2, 2, 4]
    st = lay(scene("sip", "sip", hand=["indexowl"]), "indexowl")
    assert C.to_move(st) == (0, "take") and len(st.looking) == 3 and st.sides[0].bench
    deck = len(st.sides[0].deck)
    assert len(settle(st).sides[0].deck) == deck + 2
    st = lay(scene("sip", "sip", hand=["lamplighter"]), "lamplighter", "x0")
    assert being(st, "x0").lights == ("sun",) and C.feeds(st, 0) == 1
    st = scene("sip", "sip", hand=["lamplighter"])
    st.sides[0].front = None
    assert not lay(st, "lamplighter").sides[0].front.lights
    st = scene("doorstone", "sip", bench=["petal"], hand=["prism"])
    being(st, "x0").hurt = 6
    assert being(feed(st, "prism", "y00"), "x0").hurt == 2
    st = scene("alleyreaper", "capelet", foe_bench=["sip"], hand=["temper"])
    assert not C.strikes(st, 0, CARDS["alleyreaper"].attacks[0]) or not any(m.targets for m in moves(st, "attack"))
    being(st, "x1").hurt = 1
    being(st, "y10").hurt = 1
    strike(play(st, "temper"), 0, "x1")
    assert left(st, "x1") == 6 - 1 - 3, "neither Hide nor Temper"
    st = scene("candle_eater", "doorstone")
    st.sides[1].candles = 2
    assert hits("candle_eater") == 1 and C.force(st, 0, st.sides[0].front, CARDS["candle_eater"].attacks[0]) == 5
    st = play(scene("sip", "doorstone", bench=["gryphon"], hand=["reliefguard"]), "reliefguard", "y00")
    assert left(st, "x1") == 7 and left(strike(st), "x1") == 6
    assert [hits("halberds", bench=b) for b in ((), ("skyfork",), ("sip", "sip"))] == [0, 0, 2]
    st = scene("doorstone", "sip", bench=["sip"])
    assert not moves(st, "attack") and len(turns(st, 2).sides[0].hand) == 3
    assert [hits("greenwolf", foe) for foe in ("sip", "skyfork", "furnace")] == [2, 4, 4]


@plays("kindling", "Why does my creature take 2 as it comes to the front?", "Can Firecracker hit the bench?")
def test_acornguard():
    st = step(scene("sip", "acornguard", bench=["sip"], foe_bench=["sip"], hand=["firecracker", "munch"]), "y00")
    assert left(st, "y00") == 2
    assert [m.targets for m in able(st, "firecracker")] == [("x1",)], "nobody behind it is there to be hurt"
    st.sides[0].front = None
    st.sides[0].bench = []
    assert left(lay(st, "munch"), "h1") == 3
    st = play(scene("sip", "sip", foe_bench=["sip"], hand=["firecracker"]), "firecracker", "y10")
    assert left(st, "y10") == 2


# ------------------------------------------------------------------------------------------------ the charms

@plays("kindling", "What if Call the Pack finds no creature?", "Which card should I take with The Archive?", "When should I play Deep Breath?")
def test_the_charms_that_bring_cards():
    st = scene("sip", "sip", hand=["pack"])
    st.sides[0].deck[-6:] = [(f"d{n}", CARDS["temper"]) for n in range(6)]
    deck = len(st.sides[0].deck)
    play(st, "pack")
    assert C.to_move(st) == (0, "main") and not st.sides[0].hand and len(st.sides[0].deck) == deck and st.sides[0].deck[0][1].id == "temper"
    st = scene("sip", "sip", hand=["pack"])
    st.sides[0].deck[-6:] = [(f"d{n}", CARDS["temper"]) for n in range(5)] + [("d5", CARDS["sip"])]
    assert [i for i, _ in play(st, "pack").looking] == ["d5"]
    assert len(play(scene("sip", "sip", hand=["archive"]), "archive").looking) == 4
    for others in (0, 3, 4):
        st = scene("sip", "sip", hand=["deepbreath"] + ["temper"] * others)
        assert bool(able(st, "deepbreath")) == (others < 4)
        assert others == 4 or len(play(st, "deepbreath").sides[0].hand) == 4


@plays("kindling", "When should I play Undertow?")
def test_undertow():
    st = play(scene("doorstone", "sip", foe_bench=["gryphon"], hand=["undertow"]), "undertow", "y10")
    assert left(st, "x0") == 7 and [b.id for b in st.sides[1].bench] == ["x1"]
    assert not able(scene("sip", "doorstone", foe_bench=["sip"], hand=["undertow"]), "undertow")


@plays("kindling", "What is Prism good for?", "What is Pour Over good for?", "Whom does Morning Dew give a light?", "When should I play Harvest?", "Who gets the lights that Light Fingers takes?")
def test_the_charms_that_move_lights():
    st = play(scene("sizzle", "sip", hand=["prism"], lights=["ember", "leaf"]), "prism", "x0", light="rain")
    assert being(st, "x0").lights == ("ember", "rain") and len(st.sides[0].hand) == 1 and C.feeds(st, 0) == 1
    st = play(scene("skyfork", "sip", bench=["sizzle"], hand=["pourover"], lights=["ember"] * 3), "pourover", "x0", "y00")
    assert being(st, "x0").form.id == "skyfork" and not moves(st, "attack") and {m.source for m in moves(st, "grow")} == {"y00"}
    st = scene("sip", "sip", bench=["sip", "sip"], hand=["dew"])
    being(st, "y01").lights = ("moon",)
    assert [b.lights for b in play(st, "dew").sides[0].beings()] == [(), ("leaf",), ("moon",)]
    st = scene("twiglet", "sip", bench=["sip", "sip"], hand=["harvest"])
    being(st, "y00").lights, being(st, "y01").lights = ("moon", "leaf"), ("sun",)
    play(st, "harvest")
    assert [b.lights for b in st.sides[0].beings()] == [("leaf", "sun"), ("moon",), ()] and moves(st, "grow")
    st = scene("sip", "sip", bench=["flitter"], foe_bench=["skyfork"], hand=["fingers"])
    being(st, "y10").lights = ("ember", "moon", "moon")
    play(st, "fingers", "y10", "y00")
    assert being(st, "y00").lights == ("moon", "moon") and being(st, "y10").lights == ("ember",) and C.feeds(st, 0) == 1 and moves(st, "grow")


@plays("kindling", "Why would I play Sudden Spring on their creature?", "When should I play Sudden Spring on my own creature?")
def test_sudden_spring():
    st = scene("furnace", "skyfork", hand=["spring"], lights=["ember"] * 4)
    being(st, "x1").hurt = 3
    play(st, "spring", "x1", form="furnace")
    assert left(st, "x1") == 12 - 3 and strike(st, 1).sides[1].candles == 3
    st = lay(scene("sip", "sip", hand=["spring", "spring", "sizzle"]), "sizzle")
    play(st, "spring", "h2", form="skyfork")
    play(st, "spring", "h2", form="furnace")
    assert being(st, "h2").form.id == "furnace" and not being(st, "h2").lights
    st = scene("sizzle", "sip", hand=["spring"], lights=["ember"] * 2)
    play(grow(st, "x0", "skyfork"), "spring", "x0")
    assert being(st, "x0").form.size == 3 and [m.n for m in moves(st, "attack")] in ([0], [])


@plays("kindling", "Can my creature attack after Mending?", "Can I attack after Hold Fast?", "When should I play Lullaby?")
def test_asleep():
    for charm in ("mending", "holdfast"):
        st = scene("sizzle", "sip", bench=["sip"], hand=[charm], lights=["ember"] * 2)
        being(st, "x0").hurt = 2
        play(st, charm)
        assert not moves(st, "attack") and not moves(st, "step") and being(st, "x0").hurt == (0 if charm == "mending" else 2)
        grow(st, "x0", "skyfork")
        assert moves(st, "attack") and being(st, "x0").guard == (5 if charm == "holdfast" else 0)
    st = play(scene("doorstone", "skyfork", hand=["holdfast"], foe_lights=["ember"] * 2), "holdfast")
    turns(st)
    assert C.force(st, 1, st.sides[1].front, CARDS["skyfork"].attacks[0]) == 0
    turns(st)
    assert C.force(st, 1, st.sides[1].front, CARDS["skyfork"].attacks[0]) == 4
    st = play(scene("sip", "sizzle", foe_bench=["sip"], hand=["lullaby"], foe_lights=["ember"] * 2), "lullaby")
    turns(st)
    st.sides[1].hand = [("s", CARDS["slipaway"])]
    assert not moves(st, "attack") and not moves(st, "step") and moves(st, "play")
    C.do(st, next(m for m in moves(st, "grow") if m.form == "skyfork"))
    assert moves(st, "attack"), "growing wakes it"


@plays("kindling", "Relight, or feed the ghost to somebody?", "Does a vast creature come back vast with Call Them Back?", "Does The Wake count as my feeding?")
def test_ghosts_and_charms():
    st = ghost(ghost(scene("sip", "sip", hand=["relight"]), 0, "sip", "a"), 1, "sip", "b")
    assert not able(st, "relight")
    st.sides[0].candles = 2
    assert {m.targets for m in able(st, "relight")} == {("a",)}, "only a ghost of yours"
    play(st, "relight")
    assert st.sides[0].candles == 3 and not st.sides[0].ghosts
    st = play(ghost(scene("sip", "sip", hand=["callback"]), 0, "fenking", "g"), "callback")
    back = st.sides[0].bench[0]
    assert st.sides[0].candles == 6, "none more than before"
    assert back.form.id == "fenking" and back.hurt == 0 and len(back.lights) == 3 and not back.gifts
    asked = [v.attacks[0].cost for v in KIN if v.size == 3]
    assert asked.count(4) > len(asked) / 2
    st = play(ghost(scene("sip", "sip", hand=["wake", "temper"]), 1, "sip", "g"), "wake", "g", "x0")
    assert being(st, "x0").gifts and not st.sides[1].ghosts and C.feeds(st, 0) == 1


CRYSTALS = [c for c in CARDS.values() if len(c.lights) > 1]


@plays("kindling", *(f"What is {c.name} good for?" for c in CRYSTALS))
@pytest.mark.parametrize("card", CRYSTALS, ids=lambda c: c.name)
def test_a_crystal_gives_two_lights_and_does_nothing_else(card):
    st = scene("sip", "sip", hand=[card.id])
    assert not able(st, card.id)
    feed(st, card.id, "x0")
    assert set(being(st, "x0").lights) == set(card.lights) and len(card.lights) == 2 and max(len(c.lights) for c in KIN) == 1
    answer = next(a.answer for a in about.read("kindling") if a.ask == f"What is {card.name} good for?")
    for small in (c for c in KIN if c.size == 1):
        assert (small.name in answer) == any(set(card.lights) <= set(f.needs) for f in BOOK.grows.get(small.id, ())), small.name


@plays("kindling", "Does a hurt creature fall through Homesick?")
def test_homesick():
    assert not able(scene("sip", "sip", hand=["homesick"]), "homesick"), "all are small"
    st = scene("sip", "furnace", foe_bench=["sip"], hand=["homesick"], foe_lights=["ember"] * 4)
    being(st, "x1").hurt = 7
    assert play(st, "homesick", "x1").sides[1].candles == 6 - 2
    st = scene("sip", "furnace", foe_bench=["sip"], hand=["homesick"], foe_lights=["ember"] * 4)
    being(st, "x1").hurt = 6
    play(st, "homesick", "x1")
    assert being(st, "x1").form.size == 2 and left(st, "x1") == 1 and len(being(st, "x1").lights) == 3


@plays("kindling", "Why does Swoop not add its 2 damage?")
def test_swoop_adds_only_in_the_turn_it_comes_forward():
    def force(st: C.State) -> int:
        front = st.sides[0].front
        return C.force(st, 0, front, front.form.attacks[0])

    st = scene("sip", "doorstone", bench=["sip"])
    plain = force(st)
    feed(ghost(st, 1, "downy", "g"), "downy", "x0")
    assert being(st, "x0").gifts == ("swoop",) and force(st) == plain, "it stood there already"
    step(st, "y00")
    turns(st, 2)
    step(st, "x0")
    assert force(st) == plain + 2
    turns(st, 2)
    assert force(st) == plain
    st = scene("sip", "furnace", bench=["sip"], foe_lights=["ember"] * 4)
    being(st, "y00").gifts = ("swoop",)
    turns(st)
    settle(strike(st))
    assert st.active == 0 and st.sides[0].front.id == "y00" and force(st) == plain, "it came forward in their turn"


# ------------------------------------------------------------------------------------------------ the places

@plays("kindling", "Does the Floating Workshop help them too?", "Who gets a light from the Stairway Tree?", "Why can’t my small creature attack any more?", "Whom does the Sunrise Fort make stronger?")
def test_the_places():
    st = play(scene("sip", "sip", hand=["workshop"]), "workshop")
    assert C.feeds(st, 0) == C.feeds(st, 1) == 2
    st = play(scene("sip", "sip", bench=["sip"], hand=["stairtree", "munch"]), "stairtree")
    assert being(lay(st, "munch"), "h1").lights == ("leaf",) and not being(st, "y00").lights
    turns(st)
    st.sides[1].hand = [("t", CARDS["sip"])]
    C.do(st, C.Move("lay", "t"))
    assert being(st, "t").lights == ("leaf",)
    st = play(scene("sip", "sip", hand=["moonhouse", "prism", "redtent"]), "moonhouse")
    assert not moves(st, "attack") and C.cost(st, 1, CARDS["sip"].attacks[0]) == 1
    before = st.copy()
    assert moves(play(st, "redtent"), "attack"), "another place takes its room"
    feed(before, "prism", "x0")
    assert len(being(strike(before), "x0").lights) == 1
    for side in (0, 1):
        st = play(scene("sip", "sip", hand=["sunfort"]), "sunfort")
        front = st.sides[side].front
        assert C.force(st, side, front, CARDS["sip"].attacks[0]) == 1
        front.stood = st.turn
        assert C.force(st, side, front, CARDS["sip"].attacks[0]) == 3


def test_every_question_is_played_and_every_card_has_one():
    assert unplayed("kindling") == ([], [])
    assert {c.name for c in CARDS.values()} <= {a.card for a in about.read("kindling")}


def test_the_decks_hold_what_the_answers_name():
    """Which cards meet: the answers name only cards that a deck holds."""
    dealt = {c for d in DECKS.values() for c in d.cards}
    assert {c.id for c in CARDS.values() if not c.needs} == dealt
