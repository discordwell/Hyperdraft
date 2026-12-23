"""Cats for cloud.py's draws and fit.py: the served lists, what may leave and come, and the twin in C++ that plays (catscloud.py runs it).
The lists come from the worktree (WT); the twin is ~/lab/cats-even/match.cpp over lab.h, checked move for move against src/engine/cat_house.py by diff.py."""
import os, sys
sys.path.insert(0, os.environ.get('WT', '~/wt/cats-balance'))
from src.cards.cats.house import CATS, DECKS as SERVED

ORDER = ("bartholomew brigadier landlord whiskers primadonna duchess mittens crumpet tufts tabitha pomf snuggles ottoman pillow loafington biscuit cinnamon "
         "marshmallow toby doctor carnage stranger eduardo earl mayhem phantom garyjunior eclipse hairball kevin unobserved inkblot twin knives pancake "
         "whispertoes shadowloaf dinners burglar delilah").split()          # the twin's numbers for the cats, from 1
HEADS = "karen reginald mayhem3 gary greg zoomies".split()
DECKS = {d.name: {c.key: 1 for c in d.cats} for d in SERVED.values()}
HEAD = {d.name: HEADS.index(d.head.key) + 1 for d in SERVED.values()}
SOUL = {      # what the deck is; it stays
    "Couch Empire": "mittens crumpet ottoman duchess",
    "Naptime Tyrants": "loafington tabitha marshmallow doctor knives",
    "Snack Rush": "snuggles cinnamon dinners toby earl",
    "Shadow Cats": "unobserved twin whispertoes shadowloaf burglar pancake",
    "Greg's Diary": "tufts phantom knives crumpet pillow garyjunior",
    "Naptime Denial": "eclipse hairball earl kevin stranger",
}
NOT = {       # what would make it another deck
    "Couch Empire": "carnage stranger hairball",
    "Naptime Tyrants": "eclipse carnage stranger",
    "Snack Rush": "hairball doctor stranger",
    "Shadow Cats": "",
    "Greg's Diary": "",
    "Naptime Denial": "mittens ottoman",
}
OUT = {d: {c: 1 for c in x if c not in SOUL[d].split()} for d, x in DECKS.items()}
ALL_IN = {d: {c: 1 for c in CATS if c not in x and c not in NOT[d].split()} for d, x in DECKS.items()}    # the first cloud, c1: whatever is not another deck
CHOICES = {      # around the first pick (c2 on): out | in
    "Couch Empire": "brigadier whiskers primadonna pomf inkblot bartholomew snuggles toby twin | biscuit landlord loafington pillow tabitha cinnamon tufts doctor",
    "Naptime Tyrants": "bartholomew landlord pomf toby biscuit duchess cinnamon delilah twin | whiskers pillow crumpet pancake snuggles tufts ottoman",
    "Snack Rush": "kevin mayhem pomf whiskers brigadier carnage delilah eclipse landlord | eduardo shadowloaf garyjunior pancake biscuit phantom inkblot",
    "Shadow Cats": "knives dinners mayhem phantom eduardo kevin landlord doctor | delilah eclipse inkblot loafington snuggles tufts whiskers",
    "Greg's Diary": "cinnamon brigadier biscuit loafington kevin inkblot mayhem burglar | hairball tabitha pomf doctor shadowloaf delilah snuggles",
    "Naptime Denial": "inkblot landlord dinners snuggles mayhem shadowloaf whispertoes doctor pancake | phantom tufts pillow garyjunior loafington burglar pomf brigadier",
}
if not os.environ.get('WIDE'): OUT, IN = ({d: {c: 1 for c in x.split('|')[k].split()} for d, x in CHOICES.items()} for k in (0, 1))
else: IN = ALL_IN
NUMBERS = {}


BEFORE = {      # as they were served until 23 December
    "Couch Empire": "mittens crumpet ottoman snuggles toby brigadier whiskers primadonna pomf biscuit inkblot duchess burglar bartholomew",
    "Naptime Tyrants": "bartholomew loafington landlord pomf marshmallow toby doctor biscuit whiskers tabitha duchess cinnamon knives delilah",
    "Snack Rush": "snuggles cinnamon dinners kevin mayhem pomf eduardo earl whiskers brigadier carnage delilah toby eclipse",
    "Shadow Cats": "unobserved delilah twin knives whispertoes shadowloaf burglar eclipse pancake dinners mayhem phantom eduardo kevin",
    "Greg's Diary": "tufts phantom knives crumpet cinnamon brigadier biscuit loafington pillow kevin hairball inkblot mayhem garyjunior",
    "Naptime Denial": "eclipse hairball earl kevin inkblot landlord dinners phantom snuggles mayhem shadowloaf whispertoes stranger doctor",
}


def cost(decks):
    """How many cats a player would find changed."""
    return sum(DECKS[d].get(c, 0) + decks.get(d, {}).get(c, 0) > 0 for d in DECKS for c in CATS if c not in BEFORE[d].split())


def allowed(decks):
    """Every cat keeps a house, and none is in more than four (``decks``: the changes of each deck)."""
    n = dict.fromkeys(CATS, 0)
    for d, x in DECKS.items():
        for c in x: n[c] += 1
        for c, k in decks.get(d, {}).items(): n[c] += k
    return 1 <= min(n.values()) and max(n.values()) <= 4


def line(i, r, looks, odd=0):
    """One match for match.cpp. looks 0: Regular on both sides. odd: the player (match.cpp, kinds) in the seat r['seed'] % 2."""
    side = []
    for d, delta in ((r['a'], r['da']), (r['b'], r['db'])):
        x = dict(DECKS[d])
        for c, n in delta.items(): x[c] = x.get(c, 0) + n
        x = [c for c, n in x.items() if n]; assert len(x) == 14 and set(x) <= set(ORDER), (d, delta)
        side += [list(DECKS).index(d), HEAD[d], *(ORDER.index(c) + 1 for c in x)]
    k = 0 if looks else 1
    kinds = [odd if odd and seat == r['seed'] % 2 else k for seat in (0, 1)]
    return ' '.join(map(str, [i, r['seed'], r['first'], looks or 1, *kinds, *side]))
