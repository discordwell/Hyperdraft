"""Players made from a name with settings; see lab.py."""
import random
from dataclasses import replace
from src.engine import yugioh_core as Y
from src.ai.yugioh import sense as S, bot as B

def mind(spec):
    name, _, rest = spec.partition(':')
    kv = dict(x.split('=') for x in rest.split(',') if x)
    odd = {k: kv.pop(k) for k in list(kv) if k in ('noguess', 'guess', 'nobluff', 'blind', 'answer', 'sure')}
    if name in ('quick', 'oldquick'): return (name, None, odd)
    if name in ('oracle', 'plain'): return (name, dict(tries=int(kv.get('tries', 300)), ahead=int(kv.get('ahead', 3))), odd)
    base = {'hard': B.HARD, 'regular': B.REGULAR}[name]
    conv = {k: (type(getattr(base, k))(float(v)) if not isinstance(getattr(base, k), bool) else v == '1') for k, v in kv.items()}
    return (name, replace(base, **conv), odd)

def flat(d, seat, r, tries, ahead, sees):
    """the plain search in Python, for trying ideas: every move in the same worlds, halving; ``sees``: it knows the hidden cards (not the order of the decks)"""
    listed = B.worth_trying(d, seat, Y.moves(d))
    if len(listed) == 1: return listed[0]
    alive = list(range(len(listed))); tot = [0.0] * len(listed); n = [0] * len(listed); rounds = max(1, (len(listed) - 1).bit_length())
    looks = [.1 * min(max(v, -1.5), 1.5) for v in S.look(d, listed)]
    for left in range(rounds, 0, -1):
        for _ in range(max(1, tries // (rounds * len(alive)))):
            w = d.copy(); w.plain = True
            if sees:
                for s in (0, 1): r.shuffle(w.deck[s])
                w.seed = r.getrandbits(64)
            else: Y.redeal(w, seat, random.Random(r.getrandbits(60)), S.guess)
            luck = r.getrandbits(60)
            for i in alive: tot[i] += B.play_on(w, seat, listed[i], luck, ahead); n[i] += 1
        usual = sum(tot[i] for i in alive) / sum(n[i] for i in alive)
        alive.sort(key=lambda i: -(tot[i] + 3 * (usual + looks[i])) / (n[i] + 3))
        if left > 1: alive = alive[:max(1, (len(alive) + 1) // 2)]
    return listed[alive[0]]

def player(spec, seed):
    kind, m, odd = mind(spec)
    r = random.Random(seed)
    def p(d):
        seat = d.ask.seat
        if kind == 'quick': return S.quick(d, r)
        if kind in ('oracle', 'plain'): return flat(d, seat, r, m['tries'], m['ahead'], kind == 'oracle')
        if kind == 'oldquick': return S.quick(d, r, False)
        if odd.get('answer') and d.ask.kind == 'respond' and len(d.ask.moves) > 1:
            if odd['answer'] == 'first': return d.ask.moves[0]
            if odd['answer'] == 'never': return Y.PASS
        if odd.get('guess') == 'random' and d.ask.kind == 'main':
            g = [x for x in Y.moves(d) if x[0] == 'guess']
            if g and d.lp[seat] > Y.GUESS_COST: return r.choice(g)
        B.ODD.clear(); B.ODD.update({k: 1 for k in odd if k in ('noguess', 'nobluff')})
        if odd.get('guess') == 'random': B.ODD['noguess'] = 1
        return B.think(d, seat, r, m)
    return p

