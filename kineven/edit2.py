import re
p='$LEAD/reports/even/kindling.py'; s=open(p).read()
a=s.index('OUT = {'); b=s.index('def _with(')
s=s[:a]+'''OUT = {
    "storm": {"indexowl": 2, "windup": 2, "sparkwright": 2, "firecracker": 2, "undertow": 2, "slipaway": 2, "prism": 2, "temper": 2, "pack": 2, "workshop": 2, "deepbreath": 2},
    "orchard": {"lamplighter": 2, "acornguard": 2, "secondhelping": 2, "harvest": 2, "mending": 2, "dew": 2, "relight": 2, "spring": 2, "reliefguard": 2},
    "fen": {"alleyreaper": 2, "greenwolf": 2, "callback": 2, "bargain": 2, "spring": 2, "secondhelping": 2, "harvest": 2, "lure": 2, "wake": 2, "tangle": 2},
    "thieves": {"snitch": 2, "candle_eater": 2, "undertow": 2, "lure": 2, "homesick": 2, "wake": 2, "callback": 2, "slipaway": 2, "fingers": 2, "prismweasel": 1},
    "tent": {"alleyreaper": 2, "firecracker": 2, "temper": 2, "pack": 2, "bargain": 2, "lure": 2, "wake": 2, "callback": 2, "sip": 2},
    "dawn": {"gryphon": 2, "musketeer": 2, "halberds": 2, "reliefguard": 2, "holdfast": 2, "mending": 2, "archive": 2, "relight": 2, "temper": 2, "firecracker": 2},
}
IN = {
    "storm": {"musketeer": 2, "prismweasel": 2, "capelet": 2, "bellows": 1, "bookdrop": 1},
    "orchard": {"greenwolf": 2, "halberds": 2, "doorstone": 2, "archive": 2, "holdfast": 2},
    "fen": {"candle_eater": 2, "lullaby": 2, "snuff": 2, "homesick": 2, "dew": 2},
    "thieves": {"capelet": 1, "eightlet": 2, "alleyreaper": 2, "lullaby": 2, "moonhouse": 2, "snuff": 2, "bargain": 2},
    "tent": {"redtent": 2, "musketeer": 2, "homesick": 2, "snuff": 2, "lullaby": 2},
    "dawn": {"sunfort": 2, "lamplighter": 2, "bellows": 2, "doorstone": 1},
}


'''+s[b:]
a=s.index('def _hit('); b=s.index('NUMBERS = {k:')
s=s[:a]+'''def _hit(card, n, which=0, part=None):             # how hard an attack strikes; ``part``: the number of what else it does
    def new(a): return replace(a, does=tuple(replace(d, n=n) if i == part else d for i, d in enumerate(a.does))) if part is not None else replace(a, hit=replace(a.hit, base=n) if isinstance(a.hit, C.Per) else n)
    return _with(card, attacks=tuple(new(a) if i == which else a for i, a in enumerate(CARDS[card].attacks)))
def _power(card, when, n):                         # the number of its first power that happens ``when``
    ps = list(CARDS[card].powers); i = next(i for i, p in enumerate(ps) if p.when == when); ps[i] = replace(ps[i], does=(replace(ps[i].does[0], n=n), *ps[i].does[1:])); return _with(card, powers=tuple(ps))
def H(deck, card, served, *other): return deck, card, lambda n: _with(card, health=n), served, *other
def A(deck, card, served, *other, which=0, part=None): return deck, card, lambda n: _hit(card, n, which, part), served, *other
def P(deck, card, when, served, *other): return deck, card, lambda n: _power(card, when, n), served, *other


# name: (whose, the card, what makes it, as served, other..). fit.py counts a number for the decks that hold the named card: here the deck's crystal, which never changes.
_N = {
    "Capelet's cloak": P("thieves", "capelet", "always", 2, 3), "Capelet's Health": H("thieves", "capelet", 5, 6), "Flitter's Health": H("thieves", "flitter", 4, 5),
    "Snitch's Health": H("thieves", "snitch", 4, 5), "Coinfang's Health": H("thieves", "coinfang", 9, 11), "Maskling's Health": H("thieves", "maskling", 9, 11),
    "Count Hush's Health": H("thieves", "hush", 13, 15), "Count Hush's blow": A("thieves", "hush", 6, 8), "Nobody's Health": H("thieves", "nobody", 13, 15),
    "Nobody's blow": A("thieves", "nobody", 6, 4), "Dreamthief's blow": A("thieves", "dreamthief", 3, 1),
    "Twinbough's Health": H("orchard", "twinbough", 10, 8), "Threesister's Health": H("orchard", "threesister", 16, 14), "Threesister's cure": A("orchard", "threesister", 2, 1, part=0),
    "Acornguard's thorns": P("orchard", "acornguard", "foe came", 2, 3), "Quiet Judge's blow": A("orchard", "judge", 4, 6),
    "Old Ruin's blow": A("tent", "oldruin", 8, 10), "Grand Finale's blow": A("tent", "finale", 8, 10), "Jack's blow": A("tent", "jack", 6, 7), "Jack's Health": H("tent", "jack", 7, 8),
    "Grand Finale's coming": P("tent", "finale", "grown", 3, 4), "Cackle's spite": P("tent", "cackle", "fall", 2, 1),
    "Monsoon Wyrm's blow": A("storm", "monsoon", 6, 8), "Monsoon Wyrm's rain": A("storm", "monsoon", 2, 1, part=0), "Skyfork's fork": A("storm", "skyfork", 2, 1, part=0),
    "Furnace Wyrm's blow": A("storm", "furnace", 5, 6), "Sizzle's Health": H("storm", "sizzle", 3, 4),
    "Rustguard's Health": H("fen", "rustguard", 10, 12), "Fenwarden's blow": A("fen", "fenwarden", 4, 5), "Mirewyrm's Health": H("fen", "mirewyrm", 15, 13), "Fen King's blow": A("fen", "fenking", 5, 4),
    "Helmbeak's blow": A("dawn", "helmbeak", 3, 2), "Gryphon's landing": P("dawn", "gryphon", "came", 2, 1), "Twinblade's landing": P("dawn", "twinblade", "came", 3, 2),
}
'''+s[b:]
open(p,'w').write(s)
