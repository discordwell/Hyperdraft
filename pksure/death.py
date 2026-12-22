"""death.py IN OUT [--procs 3] [--saves 400]: turns after which the other side wins with what lies in sight, and whether another line stops that."""
import argparse, json, math, multiprocessing as mp, os, sys, time
from collections import Counter
from heapq import heappush, heappop
sys.path.insert(0, os.getcwd()); sys.path.insert(0, '/tmp/pksure')
from judge import start, names, turns
from src.ai.pokemon import win as W
from src.ai.pokemon.policy import Policy
from src.engine import pokemon_core as C
POL = None
def threat(g, me, nodes=3000, why=False):
    """True: they win in sight. False: they surely do not. None: not known."""
    if g.over: return g.winner != me
    w = W.blind(g, me); foe = 1 - me
    if W.hopeless(w, foe): return False
    s = W.Search(foe, g.turn if g.mover != me else g.turn + 1, nodes)
    if s.wins(w): return True
    return False if (s.nodes > 0) else None
def passed(g, me, t): return g.over or g.turn != t or C.mover(g) != me
def save(g0, me, nodes, nohelp=None):
    """A line of me's that surely leaves no death in sight (or wins); (line, asked)"""
    global POL
    POL = POL or Policy()
    t, w = g0.turn, g0 if '?000' in g0.cards else W.blind(g0, me)
    waiting, met, n, seen, unknown = [(0.0, 0, w, ())], {W.key(w)}, 0, {}, False
    while waiting:
        cost, _, here, line = heappop(waiting)
        ms = [m for m in C.moves(here) if not (here.asked is None and len(m) > 1 and m[1].startswith('?'))]
        sc = POL.scores(here, me, ms); top = max(sc); e = [math.exp(x - top) for x in sc]; tot = sum(e)
        for x, mv in sorted(zip(e, ms), key=lambda p: -p[0]):
            if nodes <= 0: return None, 'unknown'
            nodes -= 1
            after = W.made(here, mv)
            afters = [after]
            if any(b['do'] == 'flip' for b in after.beats):
                afters = []
                for c in W.COINS:
                    a = here.copied(); a.rng = c; C.make(a, mv); W._forget(here, a); afters.append(a)
            if len(afters) == 1 and not passed(after, me, t):
                k = W.key(after)
                if k not in met:
                    met.add(k); n += 1
                    heappush(waiting, (cost + min(4.0, -math.log(x / tot + 1e-9)), n, after, (*line, mv)))
                continue
            good = True
            for a in afters:
                got = settled(a, me, t, seen, nodes)
                if got is None: unknown = True
                if not got: good = False; break
            if good: return (*line, mv), 'saved'
    return None, 'unknown' if unknown else 'none'
def settled(a, me, t, seen, nodes):
    """Whether it is well for me once they have answered: True, False or None (not known)."""
    if a.over: return a.winner == me
    if a.turn != t:
        k = W.key(a)
        if k not in seen:
            x = threat(a, me); seen[k] = None if x is None else not x
        return seen[k]
    if C.mover(a) != me:
        for mv in C.moves(a):
            got = settled(W.made(a, mv), me, t, seen, nodes)
            if not got: return got
        return True
    k = W.key(a)
    if k not in seen:
        line, said = save(a, me, min(nodes, 150)); seen[k] = True if line else None if said == 'unknown' else False
    return seen[k]
def ends(m):
    """For each turn: (index, start, index after its last own move, position then, position after the last thing it was shown)."""
    g, at, out = start(m), 0, []
    cur = None
    for i, mv in enumerate(m['moves']):
        if g.turn != at and g.asked is None:
            at = g.turn; cur = dict(at=i, g0=g.copied(), me=g.mover, turn=at, late=None); out.append(cur)
        mine = cur is not None and C.mover(g) == cur['me'] and g.turn == cur['turn']
        C.make(g, tuple(mv.split('|')))
        if mine:
            cur['g1'] = g.copied(); cur['end'] = i + 1
            if g.shown >> cur['me'] & 1 and not passed(g, cur['me'], cur['turn']): cur['late'] = (i + 1, g.copied())
    return out
def judged(m, ask):
    for c in ends(m):
        g0, me = c['g0'], c['me']
        r = dict(i=m['i'], at=c['at'], turn=c['turn'], me=me, deck=(m['a'], m['b'])[me], won=c['g1'].over and c['g1'].winner == me)
        if not r['won']:
            p = g0.copied(); C.make(p, ('end',))
            r['pass'] = threat(p, me); r['end'] = threat(c['g1'], me)
            if r['pass'] or r['end']:
                line, r['save'] = save(g0, me, ask.saves)
                if line: r['line'] = names(g0, line) if len(line) < 40 else len(line)
                elif r['end'] and c['late'] and c['late'][1].asked is None:
                    line, r['late'] = save(c['late'][1], me, ask.saves)
                    if line: r['lateline'] = names(c['late'][1], line); r['late_at'] = c['late'][0]
        yield r
def work(ask, k):
    M = [json.loads(l) for l in open(ask.inp)]
    with open(ask.out, 'a') as out:
        for m in M[k::ask.procs]:
            if time.time() > ask.until: break
            for r in judged(m, ask): out.write(json.dumps(r, ensure_ascii=False) + '\n')
            out.flush()
def tell(R):
    print(len(R), 'turns of', len({r['i'] for r in R}), 'matches; won', sum(r['won'] for r in R), 'pass deadly', sum(bool(r.get('pass')) for r in R), 'end deadly', sum(bool(r.get('end')) for r in R), 'end unknown', sum('end' in r and r['end'] is None for r in R))
    S = [r for r in R if r.get('save') == 'saved' or r.get('late') == 'saved']
    print('could be stopped', len(S), 'left standing', sum(bool(r['end']) for r in S), ' of these only seen late', sum(r.get('save') != 'saved' for r in S), '; not known', Counter((r['save'], bool(r['end'])) for r in R if 'save' in r))
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('inp'); p.add_argument('out'); p.add_argument('--saves', type=int, default=400)
    p.add_argument('--procs', type=int, default=3); p.add_argument('--seconds', type=float, default=600)
    ask = p.parse_args(); ask.until = time.time() + ask.seconds; open(ask.out, 'w').close()
    ws = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
    [w.start() for w in ws]; [w.join() for w in ws]
    tell([json.loads(l) for l in open(ask.out)])
