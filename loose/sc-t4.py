import sys, os; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
from collections import Counter
from src.ai.core.fork import fork_for_seat
from src.ai.core.seeds import seed_for
hits = Counter(); n3 = 0; N = 0; lens = Counter()
for sd in range(200):
    m, ch = open_('forge', 'bulwark', sd)
    seed = seed_for(sd, "think:9", 0); me = C.SEATS.index(ch.seat); got = 0
    for n in range(3):
        w = fork_for_seat(m.game, ch.seat, m.rules.port, random.Random(seed+n))
        names = [w.state.names[x].name for x in w.state.seats[1-me].hand]; got += 'Containment Sergeant' in names
    hits[got] += 1
print(hits, seed)
