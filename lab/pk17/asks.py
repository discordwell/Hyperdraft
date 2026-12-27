"""asks.py TREE MATCHES SEED: every question a person would be asked in played matches: which let one choose several."""
import sys, random
sys.path.insert(0, sys.argv[1])
from src.engine import pokemon_core as C
from src.cards.pokemon.printed import cards as K, decks as D
from src.ai.pokemon.policy import Policy
from src.table.games.pokemon import GAME
from collections import Counter
from src.ai.pokemon.policy import Policy
from src.ai.pokemon import port as P
from src.ai.pokemon import bot as B
n = Counter(); eg = {}
for seed in range(int(sys.argv[3]), int(sys.argv[3]) + int(sys.argv[2])):
    r = random.Random(seed); a, b = r.sample(list(D.DECKS), 2); cards, piles = K.dealt_cards((a, b), seed); g = C.new_game(cards, piles, seed)
    ms = [B.Bot(P.SEATS[i], "regular", random.Random(seed * 2 + i)) for i in (0, 1)]
    while (me := C.mover(g)) is not None and g.turn < 120:
        q = g.asked
        if q is not None and GAME.only(g) is None:
            more = q.then is C._pick_more
            if more: got, pool, low, high = q.data[:4]
            key = (q.source or q.prompt[:30], q.kind, q.where, (low, high) if more else None, len(got) if more else None, q.stop, g.phase)
            n[key] += 1; eg.setdefault(key, q.prompt)
        C.make(g, ms[me].move(g))
for k, v in n.most_common(): print(v, k, '|', eg[k])
