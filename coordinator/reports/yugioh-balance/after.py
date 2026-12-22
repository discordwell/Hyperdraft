"""after.py deckA deckB seed turn: replays watch2.py's match up to that turn, then says what the quick player does after each first move"""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S, bot as B, judge as Q
from src.ai.yugioh.port import _Words
a, b, seed, stop = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); tries = 400
d = Y.new_duel(((DECKS[a].main, DECKS[a].extra), (DECKS[b].main, DECKS[b].extra)), seed); d.silent = frozenset((0, 1)); rng = random.Random(seed)
while d.over is None and d.turn < stop:
    s = d.ask.seat; listed = B.worth_trying(d, s, Y.moves(d))
    if len(listed) == 1: Y.take(d, listed[0]); continue
    best = B.think(d, s, rng, B.HARD)
    for _ in range(tries):
        rng.getrandbits(60); rng.getrandbits(60)
    Y.take(d, best)
s = d.ask.seat; listed = B.worth_trying(d, s, Y.moves(d)); W = _Words(d, s)
def w(d, m):
    try: return _Words(d, s).of(m)
    except Exception: return str(m)
END = [m for m in listed if m[0] == 'end'][0]
for m in listed:
    c = collections.Counter(); tot = tot2 = 0.0; N = 600; r = random.Random(5)
    for _ in range(N):
        x = d.copy(); x.plain = True; Y.redeal(x, s, random.Random(r.getrandbits(60)), S.guess); luck = r.getrandbits(60)
        n = x.copy(); n.seed ^= luck; Y.take(n, m); q = random.Random(luck); line = []
        while n.over is None and n.turn == d.turn and m != END:
            ln = Y.moves(n); mv = ln[0] if len(ln) == 1 else None
            before = n.turn
            if mv is None:
                k = n.copy(); mv = S.quick(n, q)
            if n.ask.seat == s and n.active == s: line.append(w(n, mv) if len(ln) > 1 else '')
            Y.take(n, mv)
        c[' > '.join(x for x in line if x)] += 1
        tot += B.play_on(x, s, m, luck, 3)
        if m != END:
            n = x.copy(); n.seed ^= luck; Y.take(n, m); q = random.Random(luck)
            for _ in range(30):
                if n.over is not None or n.turn != d.turn: break
                ln = Y.moves(n); e = [z for z in ln if z[0] == 'end']
                Y.take(n, e[0] if e and n.ask.seat == s else S.quick(n, q))
            S.play_out(n, q, x.turn + 3, True); tot2 += Q.chance(n, s)
    print(f"{w(d, m)}: played on {tot / N:.2f}, ended at once {tot2 / N:.2f}"); [print('      %3d%% %s' % (100 * v / N, k)) for k, v in c.most_common(4)]
print('--- sequences: judged three turns on / share won when played to the end by the quick player')
def seq(verbs, N=1500):
    r = random.Random(7); j = win = 0.0; k = 0
    for _ in range(N):
        x = d.copy(); x.plain = True; Y.redeal(x, s, random.Random(r.getrandbits(60)), S.guess); luck = r.getrandbits(60); q = random.Random(luck); x.seed ^= luck
        for verb, name in verbs:
            while x.over is None and x.turn == d.turn and x.ask.kind == 'respond' : Y.take(x, S.quick(x, q))
            if x.over is not None or x.turn != d.turn: break
            ms = [m for m in Y.moves(x) if m[0] == verb and (not name or name in x.name.get(m[1], ''))]
            if ms: Y.take(x, ms[0])
        S.play_out(x, q, d.turn + 3, True); j += Q.chance(x, s)
        S.play_out(x, q, 200, True); win += .5 if x.over is None or x.over[0] is None else x.over[0] == s
    print('%-60s %.3f %.3f' % (' > '.join((v + ' ' + n).strip() for v, n in verbs), j / N, win / N))
if d.turn == 12 and seed == 9003:
    E_ = ('end', ''); F_, U_ = ('flip', 'Stealth'), ('use', 'Stealth'); T_, C_ = ('set', 'Torrential'), ('set', 'Chain')
    print({m[0] for m in Y.moves(d)})
    for v in ([E_], [F_, U_, E_], [F_, E_], [T_, E_], [F_, U_, T_, E_], [T_, F_, U_, E_], [F_, U_, T_, C_, E_], [C_, E_]): seq(v)
