"""The position of match 310, turn 5: do nothing or lay traps?  pos310.py PROCS"""
import sys, os, random, time; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, judge
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
def make():
    d = new_game(DECKS['burn'], DECKS['goat'], 5).duel; d.log = None
    for s in (0, 1): d.deck[s] += d.hand[s]; d.hand[s] = []
    def take(s, n):
        c = next(c for c in d.deck[s] if d.name[c] == n); d.deck[s].remove(c); return c
    for n in ('Messenger of Peace', 'Chain Strike', 'Compulsory Evacuation Device', 'Giant Germ', 'Ring of Destruction'): d.hand[0].append(take(0, n))
    for n in ('Just Desserts', 'Des Koala'): d.grave[0].append(take(0, n))
    d.gone[0].append(take(0, 'Giant Germ')); sold = take(0, 'Cannon Soldier')
    for n in ('Magician of Faith', 'Metamorphosis', 'Nobleman of Crossout', 'Pot of Greed', 'Metamorphosis', 'Graceful Charity', 'Mystical Space Typhoon'): d.grave[1].append(take(1, n))
    ter = next(c for c in d.extra[1] if d.name[c] == 'Thousand-Eyes Restrict'); d.extra[1].remove(ter)
    d.turn = 9; d.active = 0; d.phase = 'main'; d.summoned = False; d.flags = {}
    def mon(s, i, c, pos, turn): m = Y.Mon(c, Y.CARDS[d.name[c]], s, pos, turn); d.field[s][i] = m; return m
    m = mon(1, 0, ter, Y.ATK, 4); m.base = (1400, 1300); m.used = 4; Y.stand(d, 1, ter)
    mon(1, 1, take(1, 'Breaker the Magical Warrior'), Y.ATK, 6).mark = 1; mon(1, 2, take(1, 'Man-Eater Bug'), Y.ATK, 4)
    b1 = Y.Back(take(1, 'Dust Tornado'), Y.CARDS['Dust Tornado'], 1, False, 2); b1.seen = (('end', 0), ('chain', 0)); d.back[1][0] = b1
    b2 = Y.Back(take(1, 'Scapegoat'), Y.CARDS['Scapegoat'], 1, False, 6); b2.seen = (('end', 0),); d.back[1][1] = b2
    h = Y.Back(sold, Y.CARDS['Cannon Soldier'], 0, True, 4); h.on = ter; d.back[1][2] = h
    ss = take(1, 'Sinister Serpent'); d.hand[1].append(ss); d.known = frozenset({ss}); 
    for _ in range(4): d.hand[1].append(d.deck[1].pop())
    d.lp = [3800, 5500]; Y.settle(d) if hasattr(Y, 'settle') else None
    d.todo = []; d.ask = None; d.chain = []; d.moment = None; d.attack = None
    return d
def ask(d):
    Y.later(d, 'main', 0) if False else None
    return d
M = B.Mind(tries=30)
def lines(d):
    c = {d.name[x]: x for x in d.hand[0]}; e = ('end', '', ()); s = lambda n: ('set', c[n], ()); mop = ('play', c['Messenger of Peace'], ())
    g, r, k, x = 'Giant Germ', 'Ring of Destruction', 'Compulsory Evacuation Device', 'Chain Strike'
    return {'end': (e,), 'germ': (s(g), e), 'ring': (s(r), e), 'ring+germ': (s(g), s(r), e), 'ring+ced': (s(r), s(k), e), 'ring+chain': (s(r), s(x), e), 'mop+germ': (mop, s(g), e), 'mop+germ+ring': (mop, s(g), s(r), e), 'all': (mop, s(g), s(r), s(k), s(x), e)}
def one(x):
    name, how, seed = x; d = make(); d.ask = Y.Ask(0, 'main', None); line = lines(d)[name]
    if how == 'q3': return name, how, G.fares(d, 0, line, seed)
    if how == 'q3g': return name, how, G.fares(d, 0, line, seed, 3, 0, 2, .6)
    if how == 'q6': return name, how, G.fares(d, 0, line, seed, 6)
    if how == 't3': return name, how, G.fares(d, 0, line, seed, 3, 4, 1)
    rng = random.Random(seed); n = G.dealt(d, 0, rng); n.plain = False
    for m in line:
        while n.over is None and n.ask.seat == 1 and n.ask.kind != 'main': Y.take(n, B.think(n, 1, rng, M))
        while n.over is None and n.ask.seat == 0 and n.ask.kind != 'main': Y.take(n, Y.PASS if n.ask.kind == 'respond' else B.think(n, 0, rng, M))
        if n.over is not None or n.ask.seat != 0 or m not in Y.moves(n, every=True): break
        Y.take(n, m)
    while n.over is None and n.turn < 150:
        mv = Y.moves(n); Y.take(n, mv[0] if len(mv) == 1 else B.think(n, n.ask.seat, rng, M))
    return name, how, judge.chance(n, 0)
if __name__ == '__main__':
    import collections; k = int(sys.argv[1]); full = int(sys.argv[2]); r = collections.defaultdict(list); d = make(); d.ask = Y.Ask(0, 'main', None)
    L = list(lines(d)); jobs = [(n, h, s) for h, c in (('q3', 1500), ('q3g', 1500), ('q6', 1000), ('t3', 200), ('full', full)) for s in range(c) for n in L]; t0 = time.time()
    with Pool(k) as p:
        for i, (n, h, v) in enumerate(p.imap(one, jobs, chunksize=8)): r[n, h].append(v)
    print(f'{time.time()-t0:.0f} s', '      '.join(['line'.ljust(14)] + ['q3', 'q3g', 'q6', 't3', 'full']))
    for n in L: print(n.ljust(16), '  '.join(f'{100*sum(v)/len(v):5.1f}+-{200*(sum((x-sum(v)/len(v))**2 for x in v)/len(v)/len(v))**.5:.1f}' for h in ('q3', 'q3g', 'q6', 't3', 'full') for v in [r[n, h]]), flush=True)
