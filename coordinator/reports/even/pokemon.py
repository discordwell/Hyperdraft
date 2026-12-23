"""Pokémon for cloud.py and fit.py. SNAP names the frozen, compiled copy of the game it plays with (~/lab/pokemon-even/snap.sh makes one)."""
import os, random, resource, sys, time
from collections import Counter
from dataclasses import replace
sys.path.insert(0, os.path.expanduser('~/lab/pokemon-even/snap/') + os.environ.get('SNAP', 'g0'))
from src.engine import pokemon_core as C
from src.cards.pokemon.printed import cards as K, decks as D
from src.ai.pokemon import bot as B, port as P
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.value import Value

DECKS = {d: dict(x) for d, x in D.DECKS.items()}
NUMBERS = {}                                       # printed cards: no number is ever changed
OUT, IN = {}, {}                                   # nothing to choose from yet: only the plain table was asked for
K.deck_list = lambda cards: cards                  # dealt_cards is handed the lists themselves; the same deal as at the table for a served list
POLICY, VALUE = Policy(), Value()


def mind(level, seat, seed):
    """"hard", "regular", or one with any of its Effort changed: "hard:deals=12,ahead=1". No clock."""
    name, _, rest = level.partition(':'); e = B.EFFORTS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); e = replace(e, **{k: type(getattr(e, k))(float(v))})
    return B.Bot(P.SEATS[seat], name, random.Random(seed), e, POLICY, VALUE)


def play(seed, lists, numbers, first, level):
    """``first`` counts for nothing: who begins is what the winner of the coin flip chooses, as at the table, and the row says who it was.
    seen and played: the cards that came to each hand and the ones it used, by name; open: the first seven."""
    resource.setrlimit(resource.RLIMIT_AS, (2 << 30, resource.getrlimit(resource.RLIMIT_AS)[1]))
    cards, piles = K.dealt_cards(tuple([c for c, n in x.items() for _ in range(n)] for _, x in lists), seed)
    g = C.new_game(cards, piles, seed); ms = [mind(level or 'hard', i, seed * 2 + 1 + i) for i in (0, 1)]
    t = time.process_time(); k = 0; slow = 0.; did, seen = (Counter(), Counter()), (Counter(), Counter())
    while (d := P.PORT.decision(g)) is not None and g.turn < 120 and k < 4000:
        i = P.SEATS.index(d.seat); k += 1; u = time.process_time(); act = ms[i].decide(g, d, P.PORT); slow = max(slow, time.process_time() - u)
        m = act.id.split('|')
        if m[0] in ('play', 'bench', 'evolve'): did[i][g.cards[m[1]].name] += 1
        elif m[0] == 'ability': did[i]['*' + g.face(g.mon(m[1])).name] += 1
        elif m[0] == 'attack': did[i]['!' + g.attacks(g.seats[i].active)[int(m[1])].name] += 1
        P.PORT.apply(g, act)
        for b in g.beats:
            if b['do'] in ('draw', 'find', 'prize') and 'seat' in b: seen[b['seat']].update(g.cards[c].name for c in b.get('private', b.get('cards', ())))
    return dict(w=None if g.winner is None else int(g.winner), first=g.first, turn=g.turn, how=g.cause, t=round(time.process_time() - t, 2), slow=round(slow, 2),
                left=[len(s.prizes) for s in g.seats], did=did, seen=seen)
