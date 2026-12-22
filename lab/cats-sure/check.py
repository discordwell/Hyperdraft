"""Is the counter right? 1: a plan it calls sure is played on against any deal and any play of theirs: it must always win.
2: a move it does not call sure, though it wins in every single deal when all is open: listed, to be read by hand."""
import sys, json, random
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import exact
src, counted, tries = sys.argv[1], sys.argv[2], int(sys.argv[3])
rng = random.Random(5)
matches = [json.loads(l) for l in open(src)]
rows = [json.loads(l) for l in open(counted)]
def at(r):
    m = matches[r['match']]
    h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for mv in m['moves'][:r['ply']]: E.play(h, mv)
    return h
def winning(h, me):   # all open: does me win by force?
    if h.phase == E.OVER: return E.score(h, me) > E.score(h, 1 - me)
    mine = E.to_move(h) == me
    for m in E.legal(h):
        w = h.copy(); E.play(w, m)
        if winning(w, me) == mine: return mine
    return not mine
played = lost = 0; odd = []; firm = 0
for r in rows:
    h = at(r); me = r['me']
    if r['sure']:
        for _ in range(tries):
            w = h.copy(); E.redeal(w, me, rng)
            while w.phase != E.OVER:
                if E.to_move(w) == me:
                    mv = rng.choice(exact.Sure(me).moves(w))   # raises when the plan breaks down
                elif rng.random() < .5: mv = rng.choice(E.legal(w))
                else:                                          # they see everything and look for the way to stop it
                    mv = None
                    if w.round >= 9:
                        for m in E.legal(w):
                            v = w.copy(); E.play(v, m)
                            if not winning(v, me): mv = m; break
                    if mv is None: mv = rng.choice(E.legal(w))
                E.play(w, mv)
            played += 1; lost += E.score(w, me) <= E.score(w, 1 - me)
    if r['round'] >= 9 and r['sure'] is not None:
        ds = list(exact.deals(h, me))
        for m in r['legal']:
            if m in r['sure']: continue
            for d in ds:
                v = d.copy(); E.play(v, m)
                if not winning(v, me): firm += 1; break
            else: odd.append((r['match'], r['ply'], r['round'], r['phase'], m))
print('sure plans played on:', played, 'lost:', lost, '| moves not sure and beaten in some open deal:', firm, '| not sure though open deals all win:', len(odd), odd[:12])
