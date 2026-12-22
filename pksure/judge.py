"""judge.py IN OUT --nodes N [--procs 3] [--policy N2]: for each turn of the matches in IN, whether it began with a sure win."""
import argparse, json, math, multiprocessing as mp, os, sys, time
from heapq import heappush, heappop
sys.path.insert(0, os.getcwd())
from src.ai.pokemon import win as W
from src.ai.pokemon.policy import Policy
from src.ai.pokemon.port import PORT
from src.cards.pokemon.printed.cards import dealt_cards
from src.engine import pokemon_core as C
def start(m):
    cards, piles = dealt_cards((m['a'], m['b']), m['seed'])
    return C.new_game(cards, piles, m['seed'])
def turns(m):
    """(index of the first move, the position) for each turn."""
    g, at = start(m), 0
    for i, mv in enumerate(m['moves']):
        if g.turn != at and g.asked is None:
            at = g.turn
            yield i, g.copied()
        C.make(g, tuple(mv.split('|')))
    if not g.over: print('not over', m['i'], g.turn)
def won_in(m, turn): return m['turns'] == turn
POL = None
class ByPolicy:
    """The same question with every move the rules allow, in the order of what the learnt policy would do. Its own code."""
    def __init__(self, me, last, nodes): self.me, self.last, self.nodes, self.whole = me, last, nodes, True
    def wins(self, g):
        if g.over: return g.winner == self.me
        if g.turn > self.last: return False
        if C.mover(g) != self.me: return g.asked is not None and all(self.wins(W.made(g, mv)) for mv in C.moves(g))
        return self.line(g) is not None
    def coins(self, g, mv):
        for c in W.COINS:
            a = g.copied(); a.rng = c; C.make(a, mv); W._forget(g, a)
            if not self.wins(a): return False
        return True
    def line(self, g):
        global POL
        POL = POL or Policy()
        waiting, met, n = [(0.0, 0, g, ())], {W.key(g)}, 0
        while waiting:
            cost, _, here, line = heappop(waiting)
            ms = [m for m in C.moves(here) if not (here.asked is None and len(m) > 1 and m[1].startswith('?')) and (m[0] != 'end' or not here.seats[1-self.me].deck)]
            if not ms: continue
            sc = POL.scores(here, self.me, ms); top = max(sc); e = [math.exp(x - top) for x in sc]; tot = sum(e)
            for mv, x in zip(ms, e):
                if self.nodes <= 0: self.whole = False; return None
                self.nodes -= 1
                after = W.made(here, mv)
                if any(b['do'] == 'flip' for b in after.beats):
                    if self.coins(here, mv): return (*line, mv)
                    continue
                if after.over or after.turn > self.last or C.mover(after) != self.me:
                    if self.wins(after): return (*line, mv)
                    continue
                k = W.key(after)
                if k not in met:
                    met.add(k); n += 1
                    heappush(waiting, (cost + min(6.0, -math.log(x / tot + 1e-9)), n, after, (*line, mv)))
        return None
def names(g, line):
    out = []
    h = W.blind(g, C.mover(g))
    for mv in line:
        try: out.append(PORT.action(h, C.mover(h), mv).label if hasattr(PORT.action(h, C.mover(h), mv), 'label') else str(mv))
        except Exception as e: out.append(str(mv) + repr(e))
        h = W.made(h, mv)
    return out
def judged(m, ask):
    for i, g in turns(m):
        me = g.mover
        r = dict(i=m['i'], at=i, turn=g.turn, me=me, deck=(m['a'], m['b'])[me], won=m['turns'] == g.turn and m['winner'] == me, need=len(g.seats[me].prizes))
        if W.hopeless(W.blind(g, me), me): r['sure'] = 'hopeless'
        else:
            t = time.perf_counter()
            s = W.Search(me, g.turn, ask.nodes); line = s.line(W.blind(g, me))
            r |= dict(nodes=ask.nodes - s.nodes, ms=round(1000 * (time.perf_counter() - t)))
            if line is None and ask.policy and not (s.nodes > 0):
                p = ByPolicy(me, g.turn, ask.policy); line = p.line(W.blind(g, me)); r['by'] = 'policy'
            r['sure'] = 'win' if line else 'none' if (s.nodes > 0) else 'unknown'
            if line: r['line'] = names(g, line)
        yield r
def work(ask, k):
    M = [json.loads(l) for l in open(ask.inp)]
    with open(ask.out, 'a') as out:
        for m in M[k::ask.procs]:
            if time.time() > ask.until: break
            for r in judged(m, ask): out.write(json.dumps(r, ensure_ascii=False) + '\n')
            out.flush()
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('inp'); p.add_argument('out'); p.add_argument('--nodes', type=int, default=20000); p.add_argument('--policy', type=int, default=0)
    p.add_argument('--procs', type=int, default=3); p.add_argument('--seconds', type=float, default=600)
    ask = p.parse_args(); ask.until = time.time() + ask.seconds; open(ask.out, 'w').close()
    ws = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
    [w.start() for w in ws]; [w.join() for w in ws]
    R = [json.loads(l) for l in open(ask.out)]
    from collections import Counter
    print(len(R), 'turns of', len({r['i'] for r in R}), 'matches', Counter((r['sure'], r['won']) for r in R))
    print('by policy only', sum(r.get('by') == 'policy' and r['sure'] == 'win' for r in R))
    T = sorted(r['ms'] for r in R if 'ms' in r); print('ms: median', T[len(T)//2], 'p90', T[int(.9*len(T))], 'max', T[-1])
    N = sorted(r['nodes'] for r in R if r['sure'] == 'win' and 'by' not in r); print('nodes to a win: median', N[len(N)//2], 'p75', N[int(.75*len(N))], 'p90', N[int(.9*len(N))], 'max', N[-1])
