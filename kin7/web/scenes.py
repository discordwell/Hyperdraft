"""Scenes for Kindling: a seed from 900001 on deals one of these positions instead of a new match."""
from src.cards.kindling import BOOK, DECKS
from src.engine import kindling_core as C


def being(id, form, lights=(), hurt=0, gifts=(), **k):
    b, card = C.Being(id, BOOK.cards[form], 0), BOOK.cards[form]
    while card.after:
        card = BOOK.cards[card.after[0]]
        b.past = (card, *b.past)
    b.seed = card
    b.lights, b.hurt, b.gifts = tuple(lights), hurt, tuple(gifts)
    for n, v in k.items():
        setattr(b, n, v)
    return b


def scene(mine, theirs, *, hand=(), bench=(), foe_bench=(), pile=(), foe_pile=(), ghosts=(), foe_ghosts=(), candles=(6, 6), turn=5, place=None, decks=("storm", "fen"), foe_hand=None):
    """A creature is (form, lights, hurt, more)."""
    st = C.new_state(BOOK, (DECKS[decks[0]].cards, DECKS[decks[1]].cards), 1)
    st.phase, st.turn, st.active = "main", turn, 0
    n = [100]
    def new(x):
        n[0] += 1
        form, lights, hurt, more = (x, (), 0, {}) if isinstance(x, str) else (*x, *((), 0, {})[len(x) - 1:])
        return being(f"{'ab'[side_i]}{n[0]}", form, lights, hurt, **more)
    for side_i, (front, others, used, gone) in enumerate(((mine, bench, pile, ghosts), (theirs, foe_bench, foe_pile, foe_ghosts))):
        s = st.sides[side_i]
        s.hand = s.hand if side_i else []
        s.front = new(front) if front else None
        s.bench = [new(c) for c in others]
        s.candles = candles[side_i]
        for c in used:
            n[0] += 1
            s.pile.append((f"{'ab'[side_i]}{n[0]}", BOOK.cards[c]))
        for g in gone:
            n[0] += 1
            b = being("z", g)
            s.ghosts.append((f"{'ab'[side_i]}{n[0]}", b.form, b.seed))
    for c in hand:
        n[0] += 1
        st.sides[0].hand.append((f"a{n[0]}", BOOK.cards[c]))
    if foe_hand is not None:
        st.sides[1].hand = []
        for c in foe_hand:
            n[0] += 1
            st.sides[1].hand.append((f"b{n[0]}", BOOK.cards[c]))
    if place:
        st.place = ("a99", BOOK.cards[place], 0)
    return st


E, R, L, S, M = "ember", "rain", "leaf", "sun", "moon"

SCENES = {
    # Nothing in it: a blow for 0.
    920018: lambda: scene(("windup", ()), ("stormchaser", (E, R), 0), bench=["bookdrop"], foe_bench=["sizzle"], hand=["temper", "mending", "firecracker"], decks=("storm", "fen")),
    # A vast blow that does not kill; a small creature waits behind on each side.
    920002: lambda: scene(("twinblade", (E, E, S, S), 2), ("nobody", (R, R, M, M), 1), bench=["emberchick", ("downy", (E, S)), "musketeer"], foe_bench=[("quillkit", (S,)), "snitch"], hand=["mending", "temper", "emberchick"], decks=("dawn", "thieves")),
    # A small blow.
    920004: lambda: scene(("emberchick", (E,)), ("stormchaser", (E, R), 0), bench=[("downy", (E, S))], foe_bench=["sizzle", "bookdrop"], hand=["mending", "emberchick", "musketeer"], decks=("dawn", "storm")),
    # A kill in front, others wait.
    920006: lambda: scene(("stormchaser", (E, R, R), 0), ("fenwarden", (L, M), 6), bench=["bookdrop", "sizzle"], foe_bench=["mossling", "munch", "eightlet"], hand=["temper", "bookdrop"], decks=("storm", "fen")),
    # Ready to become vast, food in the hand.
    920008: lambda: scene(("gatepaw", (L, L, S, S), 0), ("stormchaser", (E, R), 0), bench=["petal", ("twiglet", (L, S))], foe_bench=["sizzle", "bookdrop"], hand=["petal", "quillkit", "blossomstone", "mending", "twiglet"], ghosts=["quillkit"], decks=("orchard", "storm")),
    # Their front is empty and nobody is left: a blow at a candle. (Nothing in front of you is in danger.)
    920010: lambda: scene(("stormchaser", (E, R, R), 0), None, bench=["bookdrop"], foe_bench=[], hand=["temper", "sizzle", "deepbreath"], decks=("storm", "fen"), candles=(6, 4)),
    # The last blow.
    920012: lambda: scene(("stormchaser", (E, R, R), 0), ("fenwarden", (L, M), 6), bench=["bookdrop", "sizzle"], foe_bench=["mossling"], hand=["temper"], ghosts=["sizzle"], foe_ghosts=["eightlet", "munch"], decks=("storm", "fen"), candles=(3, 1)),
    # They kill you in their turn: end the turn.
    920014: lambda: scene(("helmbeak", (E, S), 1), ("monsoon", (E, E, R, R), 0), bench=["downy", "musketeer"], foe_bench=["sizzle"], hand=["mending", "emberchick"], decks=("dawn", "storm"), candles=(1, 3)),
    # A vast one in front on both sides, and those behind it can grow.
    920022: lambda: scene(("twinblade", (E, E, S, S), 2), ("clockwright", (E, R, R, S), 3), bench=[("downy", (E, S)), "musketeer"], foe_bench=[("sizzle", (E,)), "bookdrop"], hand=["mending", "temper", "emberchick"], ghosts=["quillkit"], foe_ghosts=["munch"], decks=("dawn", "storm")),
    920024: lambda: scene(("musketeer", (), 2), ("stormchaser", (E, R), 0), bench=["downy"], foe_bench=["sizzle"], hand=["mending"], foe_hand=["firecracker"], decks=("dawn", "storm")),
    # What is fed spits.
    920026: lambda: scene(("sizzle", (E,), 0), ("monsoon", (E, E, R, R), 0), bench=["bookdrop"], foe_bench=["sizzle"], hand=["temper", "firecracker"], decks=("storm", "storm")),
    920028: lambda: scene(("skyfork", (E, E), 0), ("musketeer", (), 0), bench=["bookdrop"], foe_bench=["sizzle", "downy"], hand=["temper"], decks=("storm", "dawn")),
    # Yours falls and comes home; they use a power first.
    920030: lambda: scene(("emberchick", (E,), 2), ("stormchaser", (E, R), 0), bench=["downy"], foe_bench=["bookdrop"], hand=["mending"], foe_hand=["temper"], decks=("dawn", "storm")),
    920020: lambda: scene(("stormchaser", (E, R), 0), ("fenwarden", (L, M), 2), bench=["bookdrop"], foe_bench=["mossling"], hand=["archive", "temper"], decks=("dawn", "storm")),
    920016: lambda: scene(None, ("stormchaser", (E, R), 0), bench=[], foe_bench=["sizzle"], hand=["emberchick", "musketeer", "downy"], decks=("dawn", "storm"), candles=(4, 3)),
    920032: lambda: scene(("stormchaser", (E, R), 0), ("fenwarden", (L, M), 2), bench=["bookdrop"], foe_bench=["mossling"], hand=["redtent", "temper"], foe_hand=["workshop"], decks=("dawn", "storm")),
    920034: lambda: places(scene(("sizzle", (E,), 0), ("stormchaser", (E, R), 0), bench=["bookdrop"], foe_bench=["sizzle"], hand=["temper"], foe_hand=["workshop"], decks=("dawn", "storm"))),
    # You bring one down, and a vast one of theirs walks to the front.
    920042: lambda: scene(("musketeer", (S,), 0), ("downy", (), 3), bench=["downy"], foe_bench=[("monsoon", (E, E, R, R), 0)], hand=["temper"], foe_hand=[], decks=("dawn", "storm")),
    # Their turn: a small one on their bench is fed again and again, behind a front with two great shadows.
    920050: lambda: scene(("musketeer", (S,), 0), ("cogbubble", (R, E, S), 2), bench=["downy"], foe_bench=[("sizzle", (), 0), "bookdrop"], hand=["temper", "mending", "downy"], foe_hand=["sizzle", "temper", "bellows", "sizzle"], decks=("dawn", "storm")),
    920051: lambda: scene(None, ("cogbubble", (R, E, S), 2), bench=[], foe_bench=[("sizzle", (), 0), "bookdrop"], hand=["temper", "mending", "downy"], foe_hand=["sizzle", "temper", "bellows", "sizzle"], decks=("dawn", "storm")),
    # The Clockwright strikes, and somebody falls.
    920052: lambda: scene(("halberds", (S,), 0), ("clockwright", (R, S, E, R, S, R), 6), bench=["downy"], foe_bench=["sizzle", ("skyfork", (E, E), 0), "sizzle", ("cogbubble", (R, E), 3)], hand=["temper", "firecracker", "mending", "gryphon", "archive", "relight", "firecracker", "dawnglass", "gryphon", "mending", "dawnglass", "temper", "stormglass"], foe_hand=[], candles=(2, 5), decks=("dawn", "storm")),
    920054: lambda: scene(("fenking", (L, M, M, L), 6), ("sparkwright", (E, R), 1), bench=["downy", ("clockwright", (R, S, E, R), 0)], foe_bench=["sizzle"], hand=["temper", "firecracker", "mending", "gryphon", "archive", "relight", "temper", "dawnglass"], pile=["sizzle", "temper"], foe_hand=[], candles=(6, 1), decks=("storm", "dawn")),
    920056: lambda: scene(("stormchaser", (E, R, R), 0), ("clockwright", (R, S, E, R, S, R), 9), bench=["downy", ("lamplighter", (L, S), 0)], foe_bench=["sizzle", ("grandroot", (L, L, L, L), 0)], hand=["temper", "firecracker", "mending", "gryphon", "archive", "relight", "temper", "dawnglass"], foe_hand=[], candles=(6, 3), decks=("storm", "dawn")),
    920053: lambda: scene(("clockwright", (R, S, E, R, S, R), 6), ("halberds", (S,), 0), bench=["downy"], foe_bench=["sizzle"], hand=["temper", "firecracker"], foe_hand=[], candles=(6, 5), decks=("storm", "dawn")),
    # A vast blow in front that rains on their bench too.
    920044: lambda: scene(("monsoon", (E, E, R, R), 0), ("fenwarden", (L, M), 0), bench=["sizzle"], foe_bench=["mossling", "munch", "eightlet"], hand=["temper"], decks=("storm", "fen")),
    # A vast one walks to the front.
    920040: lambda: scene(("downy", (E,), 0), ("stormchaser", (E, R), 0), bench=[("twinblade", (E, E, S, S), 0), "musketeer"], foe_bench=["sizzle"], hand=["slipaway", "temper"], decks=("dawn", "storm")),
    # The one they fed on the bench walks to the front, under a pointer that lies there since your blow.
    920060: lambda: scene(("emberchick", (E,)), ("bookdrop", (), 0), bench=["downy"], foe_bench=[("sizzle", (E,), 0)], hand=["mending", "musketeer"], foe_hand=["sizzle", "sizzle", "slipaway"], decks=("dawn", "storm")),
    # Two of yours change places by hand.
    920062: lambda: scene(("skyfork", (E, R), 0), ("fenwarden", (L, M), 2), bench=["bookdrop", ("sizzle", (E,), 0)], foe_bench=["mossling"], hand=["temper", "mending"], foe_hand=["sizzle"], decks=("storm", "fen")),
    # They play Temper; they play Bellows.
    920064: lambda: scene(("musketeer", (S,), 0), ("skyfork", (E, E), 0), bench=["downy"], foe_bench=["bookdrop"], hand=["mending", "downy"], foe_hand=["temper"], decks=("dawn", "storm")),
    920066: lambda: scene(("musketeer", (S,), 0), ("skyfork", (E, E), 0), bench=["downy"], foe_bench=["bookdrop", "sizzle"], hand=["mending", "downy"], foe_hand=["bellows", "sizzle", "deepbreath", "bookdrop"], decks=("dawn", "storm")),
    # kindling-7: nobody in front on either side.
    920070: lambda: scene(None, None, bench=[], foe_bench=[], hand=["temper", "sizzle", "deepbreath", "bookdrop"], foe_hand=["temper"], decks=("storm", "fen"), candles=(5, 4), pile=["sizzle"], ghosts=["sizzle"], foe_ghosts=["munch"]),
    920071: lambda: scene(("stormchaser", (E, R, R), 0), None, bench=["bookdrop"], foe_bench=[], hand=["temper", "sizzle", "deepbreath"], decks=("storm", "fen"), candles=(6, 4)),
    # Their Morning Dew (a leaf for each unlit one on their bench), their Harvest (each on the bench gives the front a light), one unlit only.
    920072: lambda: scene(("musketeer", (S,), 0), ("fenwarden", (L, M), 0), bench=["downy"], foe_bench=["mossling", "munch", "eightlet"], hand=["mending", "downy"], foe_hand=["dew"], decks=("dawn", "fen")),
    920073: lambda: scene(("musketeer", (S,), 0), ("fenwarden", (L, M), 0), bench=["downy"], foe_bench=[("mossling", (L,), 0), ("munch", (M,), 0), "eightlet"], hand=["mending", "downy"], foe_hand=["harvest"], decks=("dawn", "fen")),
    920074: lambda: scene(("musketeer", (S,), 0), ("fenwarden", (L, M), 0), bench=["downy"], foe_bench=[("mossling", (L,), 0), "munch"], hand=["mending", "downy"], foe_hand=["dew"], decks=("dawn", "fen")),
    920078: lambda: scene(("monsoon", (E, E, R, R), 0), ("fenwarden", (L, M), 0), bench=[("sizzle", (E,), 0, {"burn": 2, "asleep": True}), ("skyfork", (E, E), 0, {"guard": 5})], foe_bench=[("mossling", (), 0, {"burn": 3}), "munch", ("clockwright", (R, S, E, R), 0)], hand=["temper"], decks=("storm", "fen")),
    920080: lambda: scene(("stormchaser", (E, R, R), 0), None, bench=["bookdrop"], foe_bench=[], hand=["temper", "sizzle", "deepbreath"], decks=("storm", "fen"), candles=(6, 4)),
    920082: lambda: scene(("musketeer", (S,), 0), ("fenwarden", (L, M), 0), bench=["downy"], foe_bench=[("mossling", (L,), 0), ("munch", (M,), 0), "eightlet"], hand=["mending", "downy"], foe_hand=["harvest"], decks=("dawn", "fen")),
    # Full benches, large numbers, marks and haunts on them.
    920076: lambda: scene(("gatepaw", (L, L, S, S), 0), ("stormchaser", (E, R), 0), bench=[("twinblade", (E, E, S, S), 2), ("monsoon", (E, E, R, R), 1), ("clockwright", (R, S, E, R, S, R), 3), ("fenking", (L, M, M, L), 0)], foe_bench=[("monsoon", (E, E, R, R), 0), ("grandroot", (L, L, L, L), 0), ("sizzle", (E,), 1), ("clockwright", (R, S, E, R), 0)], hand=["mending", "temper", "blossomstone", "dew"], ghosts=["quillkit"], foe_ghosts=["munch"], decks=("orchard", "storm")),
    920036: lambda: places(scene(("sizzle", (E,), 0), ("stormchaser", (E, R), 0), bench=["bookdrop"], foe_bench=["sizzle"], hand=["temper"], foe_hand=["relight"], foe_ghosts=["munch"], candles=(5, 3), decks=("dawn", "storm")), "relight"),
}


def places(st, card="workshop"):
    st.sides[1].deck = [(f"d{i}", BOOK.cards[card]) for i in range(12)]
    return st
