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
def orchard(front, bench=(), theirs=("windup", (E,)), foe_bench=("bookdrop",), hand=("petal", "quillkit", "blossomstone"), **k):
    return lambda: scene(front, theirs, bench=list(bench), foe_bench=list(foe_bench), hand=list(hand), decks=("orchard", "storm"), **k)


SCENES = {
    # The front may grow into Twinbough now; the bench too.
    910002: orchard(("twiglet", (L, S)), [("quillkit", (S, S))]),
    # Both of its shadows are full.
    910004: orchard(("twiglet", (L, L, S)), ["petal"]),
    # The bench full of lights, theirs too.
    910006: orchard(("acornguard", (L,)), [("twinbough", (L, S, L, S, L, S)), ("quillkit", (S, S, L, L, S)), ("twiglet", (L, L, S)), ("gatepaw", (S, S, S, L, L, L, S))],
                    theirs=("cogbubble", (R, E, R)), foe_bench=[("stormchaser", (E, R, E, R, R)), ("sizzle", (R, E, R, E, E, R)), "indexowl", ("bookdrop", (R, R, R))]),
    # The Wake and Lullaby side by side, with what else the deck holds.
    910008: lambda: scene(("flitter", (M,)), ("windup", (E,)), bench=["snitch"], hand=["lullaby", "wake", "callback", "undertow", "homesick", "fingers", "lure"], ghosts=["capelet"], decks=("thieves", "storm")),
    910010: lambda: scene(("mossling", (L,)), ("windup", (E,)), bench=["munch"], hand=["wake", "lullaby", "bargain", "callback", "snuff", "rotstone", "homesick"], ghosts=["eightlet"], decks=("fen", "storm")),
}
