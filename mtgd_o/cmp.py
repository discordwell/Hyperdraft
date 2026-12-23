"""cmp.py LEVEL N : seconds and outcomes on fixed deals, to hold one snapshot against another"""
import sys, os; sys.path.insert(0, '/tmp/mtgd_o')
import mtg as G
L, N = sys.argv[1], int(sys.argv[2]); P = [('Jeskai', 'Landfall'), ('Azorius', 'Red'), ('Izzet', 'Dimir'), ('Jeskai', 'Golgari'), ('Azorius', 'Simic'), ('Azorius', 'Izzet')]; tot = 0
for i in range(N):
    a, b = P[i % 6]; r = G.play(5000 + i, ((a, G.DECKS[a]), (b, G.DECKS[b])), {}, i % 2, L); tot += r['t']; print(a, b, r['w'], r['turn'], r['k'], r['life'], r['t'], flush=True)
print('mean', tot / N)
