"""same.py SEA PLAYER N : winner, turns and a digest of N matches with a fixed seed; run it with s/ and with t/ and compare"""
import sys, hashlib, random
sea, pl, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); sys.argv = [sys.argv[0], sea, pl]
from duel import C, FLEETS, load
m, e = load(pl); h = hashlib.sha256(); names = list(FLEETS); out = []
for g in range(n):
    a, b = names[g % 4], names[(g // 4) % 4]; s = C.new_sea((FLEETS[a], FLEETS[b]), g); ts = [m.Thinker(i, e, random.Random(g * 2 + i)) for i in (0, 1)]; q = []
    while s.winner is None and s.turn < 80:
        w = C.to_move(s)
        if s.shot is not None: x = ts[w].answer(s); q = []
        else:
            if not q or q[0] not in C.moves(s): q = ts[w].turn(s)
            x = q.pop(0)
            if x.kind in ("look", "fire", "play"): q = []
        h.update(repr(tuple(x)).encode()); C.do(s, x)
    out.append((s.winner, s.turn))
print(h.hexdigest()[:16], out[:8], C.__file__[-40:])
