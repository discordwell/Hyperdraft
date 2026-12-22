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


def scene(mine, theirs, *, hand=(), bench=(), foe_bench=(), pile=(), foe_pile=(), ghosts=(), foe_ghosts=(), candles=(6, 6), turn=5, place=None, decks=("storm", "fen")):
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
    if place:
        st.place = ("a99", BOOK.cards[place], 0)
    return st


E, R, L, S, M = "ember", "rain", "leaf", "sun", "moon"
SCENES = {
    900002: lambda: scene(("clockwright", (R, R, L, E), 2), ("drainsting", (M, M, L), 2), bench=["indexowl", ("sizzle", (R,))], foe_bench=["mossling"],
                          hand=["prism", "temper", "sparkwright"], pile=["bellows", "sizzle", "sizzle", "temper", "firecracker", "stormglass", "slipaway", "deepbreath", "windup", "bookdrop", "workshop"]),
    900004: lambda: scene(("twinbough", (L, S), 4), ("ringmistress", (E, M, E)), bench=[("lamplighter", (), 1), "quillkit", ("twinbough", (L, S), 3)], foe_bench=["rattle", ("oldruin", (E, E, E), 5)],
                          hand=["spring", "mending", "relight", "secondhelping", "twiglet", "reliefguard", "holdfast"], ghosts=["petal"], decks=("orchard", "tent"), place="redtent"),
    900006: lambda: scene(("indexowl", (), 3, {"stuck": True, "burn": 2}), ("drainsting", (M, L, M)), bench=[("indexowl", ()), ("cogbubble", (R, E), 0), ("sizzle", (R,))],
                          foe_bench=[], hand=["bookdrop", "prism", "undertow", "temper", "sparkwright"], foe_ghosts=["greenwolf"], candles=(6, 5)),
    900008: lambda: scene(("dreamthief", (R, R, M), 0), ("emberchick", (E,)), bench=["candle_eater", "indexowl", "snitch", "flitter"], foe_bench=[("downy", (S,)), "emberchick"],
                          hand=["lullaby", "slipaway", "undertow", "pourover", "wake", "nightstone", "nightstone"], ghosts=["prismweasel"], foe_ghosts=["helmbeak"], candles=(3, 5), decks=("thieves", "dawn")),
    900010: lambda: scene(None, ("gryphon", (S,)), bench=[], hand=["indexowl", "nightstone", "prismweasel"], ghosts=["snitch"], candles=(4, 5), decks=("thieves", "dawn")),
    900012: lambda: scene(("clockwright", (R, R, L, E), 2, {"asleep": True}), ("nobody", (M, M, L, R), 7), bench=[("stormchaser", (R, E)), ("sizzle", (R,))], foe_bench=["snitch"], hand=["prism"], decks=("storm", "thieves")),
    900014: lambda: scene(("threesister", (L, L, S, S), 5), ("finale", (E, E, M, M), 6), bench=[("gatepaw", (S, S), 3), "petal", "quillkit", "twiglet"], foe_bench=[("jack", (E, M)), "rattle", "cackle", ("redeye", (M, M), 4)],
                          hand=["blossomstone", "mending", "secondhelping", "twiglet", "archive"], ghosts=["twinbough", "petal", "gatepaw"], foe_ghosts=["ringmistress", "sip", "oldruin"], candles=(2, 1), decks=("orchard", "tent"), place="stairtree"),
    900016: lambda: scene(("twinblade", (E, E, S, S), 5), ("sizzle", (R,), 1), bench=["emberchick", ("downy", (E, S)), "musketeer", "gryphon"], foe_bench=[("coinfang", (R, M), 2), ("quillkit", (S,)), "snitch"], hand=["mending", "temper"], ghosts=["downy"], foe_ghosts=["stormchaser", "indexowl"], candles=(2, 1), turn=21, decks=("dawn", "storm")),
    900018: lambda: scene(("downy", (S,), 2), ("stormchaser", (R, E), 1), bench=[], hand=["mending", "temper", "dawnglass", "emberchick", "gryphon", "musketeer", "archive", "relight", "holdfast"], foe_bench=[("coinfang", (R, M), 2)], candles=(1, 3), turn=21, decks=("dawn", "storm")),
    900020: lambda: scene(("helmbeak", (E, E, S, S), 2), ("coinfang", (R, M), 2), bench=["emberchick", ("downy", (E, S)), "musketeer", "gryphon"], foe_bench=[("quillkit", (S,)), "snitch", "sizzle"], hand=["mending", "temper"], ghosts=["downy"], place="sunfort", candles=(5, 4), turn=9, decks=("dawn", "thieves")),
    900022: lambda: scene(("twinblade", (E, E, S, S), 2), ("nobody", (R, R, M, M), 9), bench=["emberchick", ("downy", (E, S)), "musketeer", "gryphon"], foe_bench=[("quillkit", (S,)), "snitch", "sizzle"], hand=["mending", "temper"], ghosts=["downy"], place="sunfort", candles=(5, 4), turn=9, decks=("dawn", "thieves")),
}


def _asked(ending, foe=("stormchaser", (S, E, R, R, E), 0)):
    """Your front has fallen in their turn: in the middle of it, or to their attack."""
    st = scene(None, foe, bench=[("musketeer", (), 1), ("gryphon", (), 2), "halberds", ("emberchick", (E, S))], foe_bench=["windup", "indexowl", "bookdrop", ("cogbubble", (E, S, R))],
               hand=["archive", "downy"], ghosts=["gatepaw"], candles=(2, 4), turn=6, decks=("dawn", "storm"), place="workshop")
    st.active, st.phase, st.ending = 1, "promote", ending
    return st


SCENES |= {900030: lambda: _asked(0), 900032: lambda: _asked(1), 900034: lambda: _asked(0, ("monsoon", (E, E, R, R), 0)),
           900036: lambda: scene(("sizzle", ()), ("stormchaser", (E, R)), bench=[("emberchick", (E, S)), "musketeer"], foe_bench=["bookdrop"], hand=["downy", "temper"], decks=("dawn", "storm"))}
