import sys, os; sys.path.insert(0, os.path.expanduser('$LEAD/reports/even')); import finance as G, itertools
P = list(itertools.permutations(G.DECKS, 2))
for l in sys.argv[1:]:
    t = [G.play(77 + i, tuple((d, G.DECKS[d]) for d in P[(i * 7) % 30]), {}, i % 2, l) for i in range(24)]; print(l, f"{sum(x['t'] for x in t) / 24:.2f} s, {sum(x['turn'] for x in t) / 24:.1f} turns", flush=True)
