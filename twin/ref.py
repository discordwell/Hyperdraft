"""The twin: table.py's lines, played in the order rules.md says. `Ref` amends table.py where the words say otherwise; FIX names the places
where the engine does not do what the words say: True plays by the words, False as the engine does (AS_ENGINE="name name" switches them off)."""
import sys, os, json
W = '~/coordinator/reference/design/work'
sys.path.insert(0, W); sys.dont_write_bytecode = True
import table
from table import S, Body, Card, Ctx, lines, P, CAP
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'cards.json')))
KIN = D['kin']
POOLRULES = {k: (list(c.get('rule') or []), list(c.get('upgrade_rule') or [])) for k, c in P.items()}
def use_engine_lines(on=True):
    """The lines as the engine's pack writes them (it has amended a few), or the pool's own."""
    for k, c in D['cards'].items():
        if k not in P: continue
        a, b = (c['faces'][0]['rule'], c['faces'][1]['rule']) if on else POOLRULES[k]
        P[k]['rule'], P[k]['upgrade_rule'] = list(a), list(b)
        if on:
            for f, name in ((c['faces'][0], 'keywords'), (c['faces'][1], 'upgrade_keywords')):
                P[k][name] = [x['kw'].capitalize() + (' %d' % x['n'] if 'n' in x else '') for x in f['keywords']]
    lines.cache_clear()
use_engine_lines()
STEP2 = [k for k, c in D['cards'].items() if c['step'] in (0, 2)]
FIX = dict.fromkeys('''salp_again octopus_next relay_laid aim_gone sure_top dazed_late young_back played_sunk old_less'''.split(), True)
class Stop(Exception): pass
class B(Body):
    __slots__ = 'jo ek shell threads kuid blocked relaid did didlast rise'.split()
    N = 0
    def __init__(s, *a, **k):
        super().__init__(*a, **k); B.N += 1; s.jo = B.N; s.ek = None; s.shell = s.threads = 0; s.kuid = None; s.blocked = False; s.relaid = []; s.did = set(); s.didlast = set(); s.rise = False
TELLS_ALL = ('massstrike', 'trick', 'lays', 'vents', 'drops', 'draws', 'ink', 'starts', 'ends')
WHOLE = ('strikes', 'hurts', 'struck', 'kills', 'stung', 'eats')
def cost(c): return sum(c.d['cost'].values())
class Ref(S):
    def __init__(s, x):
        super().__init__((), (), x.get('act', 1), None, 1, 80)
        s.x = x; mk = s.byuid = {}
        for i, c in enumerate(x['cards']):
            k = Card(c['key'] + ('+' if c['up'] else '')); k.uid = i + 1; mk[i + 1] = k
        s.turn = x['turn']; s.hand = [mk[u] for u in x['hand']]; s.deck = [mk[u] for u in x['deck']]; s.spent = [mk[u] for u in x['spent']]
        s.src = [mk[u] for u in x['sources']]; s.stones = x.get('stones', 0); s.food = x['food']; s.lays = x.get('lays', 1); s.manan = sum(x['mana'].values())
        s.playing = None; s.offs = {}; s.onto = set(); s.looks = []; s.ending = False; s.named = []; s.orders = {}; s.plan = []; s.kdoes = {}; s.missn = 0; s.ate = set(); s.hate = 0; s.massfry = []
        for f in x['floor']: s.floor.append(s.setbody(f))
        for u in x.get('kept', ()): c = mk[u]; s.kept.append(Body(c.key, 0, 0, 't', c, c.up))
        s.hhp = x['hp']; s.hgrow = x.get('hunterGrown', 0); s.H.stung = x.get('hunterStung', 0)
        for k in x['kin']:
            d = KIN[k['key']]; b = B('kin', d['power'], d['hp'], 'k'); b.ek = k['key']; b.shell, b.threads = d['shell'], d['threads']; b.g = k.get('growth', 0); b.dmg = k.get('damage', 0); b.stung = k.get('stung', 0); b.tapped = k.get('tapped', False); s.kin.append(b)
        L = x.get('ledger', {})
        for k, v in L.get('turn', {}).items(): s.c[k] = v
        s.last = dict(s.c, joined=L.get('last', {}).get('joined', 0))
        for k, v in L.get('fight', {}).items(): s.f[k] = v
        for u, n in L.get('timesjoined', {}).items(): mk[int(u)].joins = n
        for u, g in x.get('memo', {}).items(): mk[int(u)].grown = g
    def setbody(s, f):
        if f['uid'] is None:
            p, t = f.get('body') or {'fry': (1, 1), 'pup': (2, 2), 'ghost': (0, 3)}[f['key']]; b = B(f['key'], p, t)
        else:
            c = s.byuid[f['uid']]; b = B(c.key, c.d['power'], c.d['toughness'], 'm', c, c.up); b.quick = 'Quick' in s.kws(b)
        if f.get('young'): b.young = f['young']; b.p = b.t = 1
        b.g = f.get('growth', 0); b.dmg = f.get('damage', 0); b.new = f.get('isNew', False); b.tapped = f.get('tapped', False); b.stung = f.get('stung', 0); b.stood = 0 if b.new else f.get('stood', 1); b.num = f.get('num', 0)
        b.held = [s.byuid[u] for u in f.get('held', [])]; return b
    # ---- reading
    def whole(s, b): return s.th(b) + (b.host or b).dmg if b.side == 'm' else max(0, s.th1(b))
    def size(s, b): return s.pw(b) + s.whole(b)
    def left(s, b): return s.th(b) if b.side == 'm' else s.th1(b)
    def biggest(s, no=None):
        return max((b for b in s.floor if b is not no), key=lambda b: (s.size(b), -b.jo), default=None)
    def smallest(s, no=None):
        return min((b for b in s.floor if b is not no), key=lambda b: (s.size(b), -b.jo), default=None)
    def kins(s): return sorted((k for k in s.kin if s.th1(k) > 0), key=lambda k: -(s.pw1(k) + s.th1(k)))
    def count(s, k, c):
        if k == 'sources': return len(s.src) + s.stones
        if k == 'cheap':
            me = c.get('me'); m = cost(me.card) if me.card else s.keycost(me)
            return max((b for b in s.floor if b is not me and b.card and cost(b.card) < m), key=lambda b: (cost(b.card), -s.floor.index(b)), default=None)
        if k == 'big_kin':
            ks = [x for x in s.kins() if not x.daze]; return next((x for x in ks if not x.tapped), ks[0] if ks else s.H)
        if k == 'newest': return max(s.floor, key=lambda b: b.jo, default=None)
        if k == 'picked': return len(s.named)
        if k == 'hunter': return s.H
        return super().count(k, c)
    def keycost(s, b): return sum(P[b.key]['cost'].values()) if b.key in P else 0
    # ---- one thing at a time
    def one(s, f):
        q, busy = s.q, s.busy; s.q = []; s.busy = True
        try:
            r = f(); n = 0
            while not s.out:
                while s.q and not s.out:
                    n += 1
                    if n > 3000000: raise Stop('endless')
                    i = s.q.pop(0)
                    if i == 'dead': s.sinkdead()
                    elif i == 'room': s.makeroom()
                    else: s.begin(*i)
                if s.sinkdead(): continue
                if not busy and s.ending and s.looks:
                    for l in s.looks: s.looktake(l, None)
                    s.looks = []; continue
                break
            return r
        finally: s.q, s.busy = q, busy
    def happen(s, ev, it=None, n=0, foe=None, more=False):
        if s.out: return
        if not s.busy: return s.one(lambda: s.happen(ev, it, n, foe, more))
        c = s.c
        if ev == 'joins': c['joined'] += 1; n = c['joined']
        elif ev == 'lifted': c['lifted'] += 1
        elif ev == 'sinks':
            c['sunkany'] += 1; s.f['allsunk'] += 1
            if it.side == 'm': c['sunk'] += 1; s.f['mysunk'] += 1
            n = s.f['mysunk']
        elif ev == 'strikes': c['struckcount'] += 1
        elif ev == 'trick': c['tricks'] += 1
        elif ev == 'lays': c['laid'] += 1
        elif ev == 'draws': c['drawn'] += 1
        elif ev == 'drops': c['dropcount'] += 1
        elif ev == 'eats': c['eaten'] += n
        elif ev == 'vents': c['vented'] += 1; c['burned'] += n
        def add(me, where, own):
            for i, L in enumerate(lines(me.key, me.up)[0].get(ev, ())):
                if (L.where == where or (where == '' and L.where == 'anywhere')) and s.hears(L, me, ev, it): s.q.append((L, me, it, n, foe, own))
        for k in list(s.kept): add(k, 'keep', False)
        bodies = list(s.floor)
        if it is not None and it.side == 'm' and it not in bodies and ev not in TELLS_ALL: bodies.append(it)
        for b in sorted(bodies, key=lambda b: b.jo):
            if b.key in P and not b.young: add(b, '', b is it)
        if ev in ('sinks', 'vents', 'ink', 'lifted'):
            for pile, names in ((s.spent, ('spent', 'anywhere')), (s.hand, ('anywhere',)), (s.deck, ('anywhere',))):
                for c2 in pile:
                    if c2 is s.playing and not FIX['played_sunk']: continue
                    for L in lines(c2.key, c2.up)[0].get(ev, ()):
                        if L.where in names and ev != 'lifted' and (ev != 'sinks' or s.hears(L, None, ev, it)): s.q.append((L, c2, it, n, foe, False))
                        if ev == 'lifted' and pile is s.hand and L.whom == 'yours' and c2 is not it.card: s.q.append((L, c2, it, n, foe, False))
        if not more: s.q.append('dead')
        if ev == 'joins': s.q.append('room')
    def hears(s, L, me, ev, it):
        if ev in TELLS_ALL: return True
        w = L.whom; mine = it.side == 'm'
        return {'any': True, 'yours': mine, 'kin': it.side == 'k', 'fry': mine and it.key == 'fry', 'me': it is me, 'other': mine and it is not me, 'host': False}[w]
    def begin(s, L, me, it, n, foe, own):
        if not own:
            if isinstance(me, Card):
                if not (me in s.spent or (me in s.hand and L.where != 'spent') or (me in s.deck and L.where == 'anywhere')): return
            elif me not in s.floor and me not in s.kept: return
        s.do(L, me, foe if foe is not None else it, n, once=True)
    def ctx(s, me, it=None, n=0, aim=None): return Ctx(s, me=me, it=it, n=n, aim=aim, host=None, src=getattr(me, 'key', None))
    def do(s, L, me, it, n=0, once=False):
        """A line starts: its condition, its once, its 99; and twice where the Pyrosome says so."""
        aim = None; named = s.named; s.named = []
        if s.castaim and me is s.castaim[0] and L.when == 'joins' and L.whom == 'me': aim, s.named = s.castaim[1], s.castaim[2]
        try:
            c = s.ctx(me, it, n, aim)
            if L.cond is not None and not eval(L.cond, {}, c): return False
            times = 1
            if once:
                key = me.card.uid if isinstance(me, Body) and me.card else me.uid if isinstance(me, Card) else -me.jo if isinstance(me, B) else id(me); tag = (L.uid, key)
                if L.once:
                    if tag in s.once: return False
                    s.once.add(tag)
                s.use[tag] = s.use.get(tag, 0) + 1
                if s.use[tag] > CAP: return False
                if L.whom == 'me' and isinstance(me, Body) and L.when in ('joins', 'sinks'):
                    if L.when == 'joins': me.did.add(L)
                    f = 'first ' + L.when
                    if f not in s.once:
                        s.once.add(f)
                        if s.anystat('twice_join' if L.when == 'joins' else 'twice_sink'): times = 2
            for i in range(times):
                if s.out: break
                if i and FIX['salp_again'] and me.key == 'salp' and not eval(L.cond, {}, s.ctx(me, it, n, aim)): break
                a = aim if aim is None or aim is s.H or aim in s.floor or aim in s.kin or not FIX['aim_gone'] else None
                exec(L.do, {}, Counted(s, L, s.ctx(me, it, n, a)))
            return True
        finally: s.named = named
    def emit(s, *a, **k): raise RuntimeError('the old queue')
    def run(s): raise RuntimeError('the old queue')
    # ---- on to the floor and off it
    def join(s, b, card=None):
        b.new = True; b.tapped = False; B.N += 1; b.jo = B.N
        if b.card:
            for pile in (s.hand, s.deck, s.spent):
                if b.card in pile: pile.remove(b.card)
            b.card.joins += 1
        if b.key == 'fry': s.f['fries'] = s.f.get('fries', 0) + 1
        s.floor.append(b); s.happen('joins', b); return b
    def body(s, card):
        b = B(card.key, card.d['power'], card.d['toughness'], 'm', card, card.up); b.g = card.grown; b.quick = 'Quick' in s.kws(b); return b
    def makeroom(s):
        if len(s.floor) > 6: s.sink(min(s.floor, key=lambda b: (b.key != 'fry', s.size(b), -b.jo)))
    def drop(s, n, mine=True):
        if n <= 0: return
        s.food += n
        if mine: s.c['mydropped'] += n
        s.happen('drops', None, n)
    def off(s, b):
        b.named = (s.pw(b), s.whole(b)); b.gone = 1; s.floor.remove(b)
    def sinkdead(s):
        ks = [k for k in s.kin if s.th1(k) <= 0]; ms = [b for b in s.floor if s.left(b) <= 0]
        for x in ks + ms: s.sink(x)
        return bool(ks or ms)
    def sink(s, b, to='spent'):
        if b is None or b.gone or s.out: return
        if b.side == 'k':
            b.named = (s.pw1(b), 0); s.kin.remove(b); b.gone = 1; s.drop(min(3, max(1, b.t)), mine=False); s.happen('sinks', b); return
        full = s.anystat('fullfood'); s.off(b)
        food = 0 if b.key == 'ghost' or b.v == 'gaped' else min(3, max(0, b.t)) if not full else max(0, b.t + b.g) + (max(0, b.p + b.g) if full == 2 else 0)
        if b.card: s.spent.append(b.card); b.card.grown = b.g if s.stat(b, 'keeps') else 0
        s.drop(food); s.happen('sinks', b); s.happen('leaves', b, b.g)
        if s.savenext_ and b.key != 'immortal-jelly': s.savenext_ = 0; s.back(b)
    def back(s, b):
        if b.card:
            if b.card in s.spent:
                n = s.body(b.card)
                if not FIX['young_back']: n.p, n.t = b.p, b.t
                s.join(n)
        else: s.join(B(b.key, b.p, b.t, 'm', None, b.up))
    def lift(s, b, off=0, until=None):
        if b is None or b.gone: return False
        s.off(b)
        if b.card:
            c = b.card
            if not b.young: c.grown = b.g if s.stat(b, 'keeps') else c.grown if b.key == 'lanternfish' else 0
            s.hand.append(c)
            if off:
                w = s.turn if until is None else until; had = s.offs.get(c.uid, [])
                # By the words each "costs less this turn" ends with its turn; the engine adds the new one to one that has ended.
                s.offs[c.uid] = had + [(off, w)] if FIX['old_less'] else [(off + sum(n for n, _ in had), w)]
        s.happen('leaves', b, b.g)
        if b.card: s.happen('lifted', b, 1)
        return True
    def grow(s, b, n):
        if b is None or n <= 0 or b.gone: return
        b.g += n
    def eat(s, b, n):
        if b is None or b.gone or b.key == 'ghost': return 0
        n = min(int(n), s.food)
        if n <= 0: return 0
        s.food -= n; s.ate.add(b); e = n
        if b.young:
            u = min(e, b.young); b.young -= u; e -= u
            if b.young <= 0: b.young = None; d = P[b.key]; b.p, b.t = d['power'], d['toughness']; b.g += b.card.grown if b.card else 0; s.happen('joins', b)
        s.grow(b, e); s.happen('eats', b, n); return n
    def vent(s, n):
        s.burnednow = 0; n = min(n, s.food)
        if n <= 0: return 0
        s.food -= n; s.burnednow = n; s.hit(s.H, 3 * n); s.happen('vents', None, n); return n
    # ---- damage and marks
    def hit(s, t, n, by=None, rich=0, shell=True):
        if t is None or n <= 0 or s.out: return 0
        if t is s.H:
            s.hhp -= n
            if s.hhp <= 0: s.out = 'won'
            return n
        if t.gone: return 0
        n -= t.shell if shell else 0
        if n > 0: t.dmg += n
        return max(0, n)
    def v_hit(s, c, t, n, rich=0):
        if t is None: return 0
        for x in (list(s.kin) if t == 'kins' else [t]): s.hit(x, n)
        for x in [k for k in s.kin if s.th1(k) <= 0]:
            s.sink(x)
            if rich: s.drop(rich)
        return n
    def sting(s, x, n, foe=None):
        if x is None or n <= 0 or x.gone or (x.side == 'k' and s.th1(x) <= 0): return
        x.stung += n; s.happen('stung', x, n, foe=foe)
    def dazzle(s, x):
        if x is None or x.gone or (x.side == 'k' and s.th1(x) <= 0): return
        x.daze += 1; s.happen('dazzled', x)
    # ---- strikes
    def fit(s, b): return not s.out and not b.gone and s.left(b) > 0
    def setsout(s, b):
        g = s.gulpof(b)
        if g: s.one(lambda: s.eat(b, g))
        if s.fit(b): s.one(lambda: s.happen('strikes', b))
        return s.fit(b)
    def strikelands(s, b, k, together):
        p = s.spow(b, together); k = k if k is not None and not k.gone and s.th1(k) > 0 else None
        def blow():
            ev = []
            if k is None:
                s.hit(s.H, p)
                if p > 0: ev.append(('hurts', b, s.H))
            else:
                back = s.pw1(k); got = s.hit(k, p)
                if got: ev.append(('hurts', b, k))
                if got and s.th1(k) <= 0: ev.append(('kills', b, k))
                b.dmg += back; ev.append(('struck', b, k))
            for i, (e, who, foe) in enumerate(ev): s.happen(e, who, 0, foe=foe, more=i < len(ev) - 1)
            if k is not None and k.threads: s.sting(b, k.threads, k)
        s.one(blow)
    def spow(s, b, together): return s.pw(b) + ((together - 1) if s.has(b, 'Shoal') else 0)
    def bout(s, k, b, p, times):
        hp, me, past = s.th1(k), s.left(b), 0
        for _ in range(times):
            if me <= 0: break
            if hp <= 0: past += p; continue
            hp -= max(0, p - k.shell); me -= s.pw1(k)
        return me <= 0, hp > 0, past
    def blocks(s, ss, together, times=None):
        """[(striker, kin)] by the rule on the screen."""
        ks = [k for k in s.kins() if not k.tapped and not k.daze and not k.blocked]
        N = {b: times or s.nstrikes(b) for b in ss}; W = {b: s.spow(b, together) for b in ss}
        op = sorted((b for b in ss if N[b] > 0), key=lambda b: (-s.size(b), b.jo)); res = {}
        for k in ks:
            r = {b: s.bout(k, b, W[b], N[b]) for b in op}
            for t in (lambda x: x[0] and x[1], lambda x: x[1], lambda x: x[0]):
                f = next((b for b in op if t(r[b])), None)
                if f is not None: res[f] = k; op.remove(f); break
        # To save the hunter, and only then: the hardest striker nobody blocks, by a kin that is free.
        stop = lambda b, k: W[b] * N[b] - s.bout(k, b, W[b], N[b])[2]
        reach = lambda r: sum(W[b] * N[b] for b in ss) - sum(stop(b, k) for b, k in r.items())
        now = dict(res)
        while reach(now) >= s.hhp:
            f = min((b for b in ss if b not in now and N[b] > 0), key=lambda b: (-W[b] * N[b], b.jo), default=None)
            if f is None: return res
            best = None
            for k in reversed(ks):
                at = next((b for b, x in now.items() if x is k), None); m = stop(f, k) - (stop(at, k) if at else 0)
                if m > (best[1] if best else 0): best = (k, m, at)
            if best is None: return res
            if best[2] is not None: del now[best[2]]
            now[f] = best[0]
        return now
    def v_strike(s, c, b, clear=0):
        if b is None or b.gone or not s.fit(b) or not s.setsout(b): return
        k = s.blocks([b], 1, 1).get(b)
        if k: k.blocked = True
        s.strikelands(b, k, 1)
    # ---- verbs
    def v_fry(s, c, n=1, quick=0, strike=0, grown=0):
        for _ in range(int(min(n, 200))):
            def go():
                b = B('fry', 1, 1); b.quick = bool(quick or strike); b.g = grown; s.join(b)
                if strike and s.ending: s.orders[b] = 's'
            if not s.out: s.one(go)
    def v_pup(s, c, n): s.join(B('pup', n, n))
    def v_draw(s, c, n=1):
        for _ in range(int(min(n, 99))):
            if s.out: return
            if not s.deck:
                if s.spent: raise Stop('shuffle')
                return
            s.hand.append(s.deck.pop(0)); s.onto.discard(s.hand[-1]); s.happen('draws', None, 1)
    def v_look(s, c, n, spend=0, grow=0): s.looks.append((n, spend, c['me'] if grow else None))
    def looktake(s, l, uid):
        n, spend, me = l; top = s.deck[:n]
        if not top or len(top) < n: raise Stop('shuffle')
        t = next(x for x in top if x.uid == uid) if uid else max(top, key=lambda x: (cost(x), -top.index(x)))
        s.onto = set(); s.deck = s.deck[n:]; s.hand.append(t); rest = [x for x in top if x is not t]; s.c['looks'] = s.c.get('looks', 0) + 1
        if spend:
            s.spent += rest
            if me is not None: s.grow(me, sum(x.d['kind'] == 'creature' for x in rest))
        else: s.deck += rest
    def v_keepgrow(s, c, me, n):
        card = me.card if isinstance(me, Body) else me
        if card: card.grown += n
        if isinstance(me, Body) and me is not c['it']: s.grow(me, n)
    def v_mana(s, c, n, col=None): s.manan += int(n)
    def v_th(s, c, b): return 0 if b is None else b.named[1] if b.gone else s.whole(b)
    def v_pw(s, c, b): return 0 if b is None else b.named[0] if b.gone else s.pw(b)
    def v_sink(s, c, b): s.sink(b)
    def v_again_joins(s, c, k):
        for b in list(s.floor):
            for L in lines(b.key, b.up)[0].get('joins', ()) if b.key in P and not b.young else ():
                for d in (b.did, b.didlast)[:k]:
                    if L in d and not b.gone: s.again(L, b)
    def again(s, L, b):
        n = s.named; s.named = []
        if not (FIX['salp_again'] and b.key == 'salp' and not eval(L.cond, {}, s.ctx(b, b))): exec(L.do, {}, Counted(s, L, s.ctx(b, b)))
        s.named = n
    def own(s, b, when):
        for L in lines(b.key, b.up)[0].get(when, ()) if b.key in P and not b.young else ():
            if L.whom == 'me' and (L.cond is None or eval(L.cond, {}, s.ctx(b, b))): s.again(L, b)
    def v_again_newest(s, c):
        b = next((b for b in sorted(s.floor, key=lambda b: -b.jo) if b.key in P and not b.young and any(L.whom == 'me' for L in lines(b.key, b.up)[0].get('joins', ()))), None)
        if b: s.own(b, 'joins')
    def v_gulp(s, c, b, n): s.eat(b, n)
    def v_gulp_hungry(s, c, n):
        for b in sorted(s.floor, key=lambda b: b.jo):
            if b not in s.ate: s.eat(b, n)
    def v_lift(s, c, b, off=0): s.lift(b, off)
    def v_lift_many(s, c, off=0): return sum(s.lift(b, off) for b in s.named if isinstance(b, Body) and not b.gone)
    def dearest(s, pile, kind=None): return max((x for x in pile if (kind is None or x.d['kind'] == kind) and not (x is s.playing and pile is s.spent and not FIX['played_sunk'])), key=lambda x: (cost(x), -pile.index(x)), default=None)
    def v_totop(s, c, me):
        if me.card in s.spent: s.spent.remove(me.card); s.deck.insert(0, me.card); s.onto.add(me.card)
    def v_regain(s, c, x):
        x = x if x in s.spent else s.dearest(s.spent, 'creature')
        if x: s.spent.remove(x); s.hand.append(x)
    def v_split(s, c, full):
        me = c['me']
        if me.gone: return
        if not full: me.p, me.t, me.g = (me.p + me.g + 1) // 2, (me.t + me.g + 1) // 2, 0
        n = B(me.key, me.p, me.t, 'm', None, me.up); n.g = me.g; s.join(n)
    def v_eatspent(s, c):
        x = s.dearest(s.spent)
        if x and cost(x) and not c['me'].gone: s.spent.remove(x); c['me'].held = (c['me'].held or []) + [x]; s.grow(c['me'], cost(x))
    def v_joinfree(s, c, me, copy=0):
        if isinstance(me, Body):
            if copy and not me.gone: s.join(s.copyof(me))
        elif me in s.spent or me in s.hand or me in s.deck: s.join(s.body(me))
    def copyof(s, me, full=0): n = B(me.key, me.p, me.t, 'm', None, me.up); n.g = me.g if full else 0; return n
    def v_copyjoin(s, c, me, full): s.join(s.copyof(me, full))
    def v_morelay(s, c, n): s.lays += n
    def v_takecard(s, c, it, keep=0):
        k = Card(it.ek); k.uid = 'kin'
        P.setdefault(it.ek, dict(key=it.ek, name='Kin', kind='creature', cost={}, power=it.p, toughness=it.t, keywords=[], rule=[], colours=[])); s.hand.append(k)
    def v_eatsources(s, c, k, each):
        go = [x for x in s.named if x in s.src]; me = c['me']
        for x in go: s.src.remove(x); s.spent.append(x); s.f['sourcessunk'] = s.f.get('sourcessunk', 0) + 1
        me.num = len(go); me.relaid = go; s.grow(me, len(go) * each)
    def v_relay(s, c, k=None):
        me = c['me']
        for x in me.relaid if me.relaid and FIX['relay_laid'] else [x for x in reversed(s.spent) if x.d['kind'] == 'source'][:me.num]:
            if x in s.spent: s.spent.remove(x); s.layit(x)
        if not c['me'].card or True: me.relaid = []
    def layit(s, x, named=()):
        s.src.append(x)
        if 'no mana the turn' not in x.d['text']: s.manan += 1
        s.happen('lays')
        if FIX['relay_laid']: s.laid(x, None)
    def laid(s, x, aim):
        for L in lines(x.key, False)[0].get('laid', ()):
            c = s.ctx(x, None, 0, aim)
            if L.cond is None or eval(L.cond, {}, c): s.one(lambda: exec(L.do, {}, Counted(s, L, c)))
    def v_cannibal(s, c, full):
        me = c['me']; x = s.smallest(me)
        if me.gone or x is None: return
        w = s.pw(x) + (s.whole(x) if full else 0); s.sink(x); s.grow(me, w)
    def v_timesjoined(s, c, b): return max(1, b.card.joins) if isinstance(b, Body) and b.card else 1
    def v_escape(s, c, free=0): s.lift(c['me'], 99 if free else 0, until=(s.turn + 1, 'only') if FIX['octopus_next'] else 9999)
    def redo(s, b, keep=0):
        if b is None or b.gone or b not in s.floor: return
        s.off(b); n = B(b.key, b.p, b.t, 'm', b.card, b.up); n.young = b.young; n.quick = b.quick
        n.g = b.g if s.stat(b, 'keeps') else b.card.grown if b.card and not b.young and b.key == 'lanternfish' else 0
        s.happen('leaves', b, b.g); s.join(n)
    def v_rejoin_cheap(s, c):
        me = c['me']; m = s.keycost(me)
        for b in [b for b in list(s.floor) if b is not me and b.card and cost(b.card) < m]: s.one(lambda: s.redo(b))
    def v_rejoin(s, c, b, dp=0, dt=0):
        if b.gone: s.back(b)
    def v_raiseup(s, c, x, q):
        x = x if x in s.spent and x.d['kind'] == 'creature' else s.dearest(s.spent, 'creature')
        if x: b = s.body(x); b.quick = b.quick or bool(q); s.join(b)
    def v_down(s, c, m):
        for b in list(s.named):
            s.sink(b); s.v_draw(c, 1); s.vent(1)
            if m: s.manan += 1
    def v_marrow(s, c, b, both):
        if b is None: return
        s.sink(b); s.own(b, 'joins'); s.own(b, 'joins')
        if both: s.own(b, 'sinks')
    def v_spend(s, c, k):
        n = 0
        for x in s.named:
            if x in s.hand: s.hand.remove(x); s.spent.append(x); n += 1
        return n
    def v_miss(s, c, n): s.missn += n
    def v_swallowtrick(s, c):
        x = s.dearest(s.hand, 'trick')
        if x and not c['me'].gone: s.hand.remove(x); c['me'].held = (c['me'].held or []) + [x]
    def v_casttrick(s, c, n):
        for x in c['me'].held or []:
            s.named = []; s.trickdoes(x, None, n)
            if x not in s.spent and not any(k.card is x for k in s.kept): s.spent.append(x)
        c['me'].held = []
    def v_riseturn(s, c, b):
        if b is not None: b.rise = True
    # ---- what she plays
    AIMS = {'nip': 'H', 'undertow': 'big', 'spawn-and-die': 'small', 'sinking': 'small', 'cannonball': 'small', 'carve-the-marrow': 'small'}
    def trickdoes(s, card, aim, times):
        ev = lines(card.key, card.up)[0]
        if any(L.where == 'keep' for v in ev.values() for L in v):
            for _ in range(times): s.kept.append(Body(card.key, 0, 0, 't', card, card.up))
            return
        named = s.named
        for _ in range(times):
            for L in ev.get('cast', ()):
                a = aim if aim is not None and (aim is s.H or aim in s.floor or aim in s.kin or aim in s.spent) else None
                if a is None: w = Ref.AIMS.get(card.key) if not (card.key == 'undertow' and card.up) else None; a = s.H if w == 'H' else s.biggest() if w == 'big' else s.smallest() if w == 'small' else None
                def go():
                    c = Ctx(s, aim=a, me=card, card=card, src=card.key, back=[False])
                    if L.cond is None or eval(L.cond, {}, c): exec(L.do, {}, Counted(s, L, c))
                s.named = named
                if not s.out: s.one(go)
    def price(s, card, young=False):
        st = lines(card.key, card.up)[1]; off = 0
        if 'off' in st: off += eval(st['off'], {}, Ctx(s, me=card))
        off += sum(n for n, w in s.offs.get(card.uid, ()) if (w[0] == s.turn if isinstance(w, tuple) else w == s.turn or w == 9999))
        return max(0, (1 if young else cost(card)) - off)
    def playcard(s, uid, aim=None, named=(), young=False):
        card = s.byuid[uid]; kind = card.d['kind']
        if kind != 'source': s.manan -= s.price(card, young)
        s.hand.remove(card); s.offs.pop(uid, None); s.c['cards'] += 1
        def go():
            if kind == 'source':
                s.lays -= 1; s.src.append(card)
                if 'no mana the turn' not in card.d['text']: s.manan += 1
                s.one(lambda: s.happen('lays')); s.laid(card, aim)
            elif kind == 'creature':
                b = s.body(card)
                if young: b.young = int(next(k for k in s.kws(b) if k.startswith('Young')).split()[1]); b.p = b.t = 1; b.g = 0
                s.castaim = (b, aim, list(named)); s.join(b)
            else:
                s.one(lambda: s.happen('trick')); s.named = list(named); s.trickdoes(card, aim, 1)
        s.playing = card; s.one(go); s.castaim = None; s.named = []; s.playing = None
        if kind == 'trick' and card not in s.spent and not any(k.card is card for k in s.kept): s.spent.append(card)
    def doact(s, b, aim):
        b.tapped = True
        for L in lines(b.key, b.up)[0]['act']: s.one(lambda: exec(L.do, {}, Counted(s, L, s.ctx(b, None, 0, aim))))
    def doink(s, cards):
        s.f['inks'] += 1; s.f['inkcards'] += len(cards); s.c['inked'] = 1
        for x, _ in cards: s.hand.remove(x); s.spent.append(x)
        def go():
            for x, col in cards:
                for c in [col] if col else sorted(x.d['colours'], key=('glow', 'drift', 'heat').index):
                    if s.out: return
                    if c == 'glow':
                        s.dazzle(s.H)
                        for k in list(s.kin): s.dazzle(k)
                    elif c == 'drift': s.one(lambda: s.join(B('ghost', 0, 3)))
                    else: s.v_hit(None, 'kins', 3); s.hit(s.H, 1)
            s.happen('ink')
        s.one(go)
    # ---- the round
    def endturn(s, orders):
        """orders: {body: 's' | 'e' | 'r' | ('g', ref) | ('s', ref)}; ref 'h', 'h2' or a kin."""
        s.ending = True; s.orders = dict(orders); kind = lambda b: s.orders[b][0] if isinstance(s.orders.get(b), tuple) else s.orders.get(b)
        def of(k): return sorted((b for b in s.floor if kind(b) == k), key=lambda b: b.jo)
        for b in of('e'):
            if s.fit(b): b.tapped = True; s.one(lambda: s.eat(b, 2))
        ss = of('s')
        if len(ss) >= 2: s.happen('massstrike', ss[0], len(ss))
        out = set()
        for b in of('s'):
            if s.fit(b): s.setsout(b); out.add(id(b))
        if s.out: return
        tog = lambda: sum(1 for b in s.orders if kind(b) == 's')
        bl = s.blocks([b for b in of('s')], tog())
        for b, k in bl.items(): k.blocked = True
        done = set()
        while not s.out:
            b = next((b for b in of('s') if id(b) not in done), None)
            if b is None: break
            done.add(id(b))
            for i in range(s.nstrikes(b)):
                if not s.fit(b): break
                if (i or id(b) not in out) and not s.setsout(b): break
                s.strikelands(b, bl.get(b), tog())
            b.tapped = True
        if s.out: return
        s.happen('ends')
        for b in of('r'):
            if s.fit(b): s.one(lambda: s.lift(b))
        if s.out: return
        s.manan = 0; lim = 7 if s.act == 3 else 8
        while len(s.hand) > lim: s.spent.append(s.hand.pop())
        s.hunt_()
        if s.out: return
        s.start()
    def hunt_(s):
        for k in s.kin: k.tapped = False
        def stings():
            for x in [s.H] + list(s.kin):
                if x.stung: n = x.stung; x.stung -= 1; s.hit(x, n, shell=False)
        s.one(stings)
        if s.out: return
        i = 0; dazed = [k for k in s.kin if k.daze]
        for w, n, x in s.plan:
            if s.out: return
            if w == 'grow': s.hgrow += n
            elif w == 'eat': t = min(n, s.food); s.food -= t; s.hate += t
            elif w == 'rake':
                def rk():
                    fs = list(s.floor)
                    for b in fs: b.dmg += n
                    for b in fs: s.happen('struck', b, n, foe=s.H)
                s.one(rk)
            elif w == 'strike':
                i += 1; m = n + s.hgrow
                if s.H.daze: s.H.daze -= 1; m //= 2
                s.strikeat(s.H, m, x, 'h' if i == 1 else 'h%d' % i)
        for k in list(s.kin):
            if s.out: return
            if k.gone or (k.daze if FIX['dazed_late'] else k in dazed): continue
            d = s.kdoes.get(k, 'wait 0')
            if d == 'strike': k.tapped = True; s.strikeat(k, s.pw1(k), [], k)
            elif d.startswith('eat'): k.tapped = True; t = min(int(d.split()[1]), s.food); s.food -= t; k.g += t
    def strikeat(s, by, n, words, ref):
        if s.missn: s.missn -= 1; return
        at = lambda b: s.orders[b][1] if isinstance(s.orders.get(b), tuple) else None
        gs = [b for b in s.floor if at(b) == ref and (not b.tapped or b.wake)]; gs.sort(key=lambda b: b.jo)
        if 'beckon' in words:
            f = min((b for b in s.floor if not b.tapped), key=lambda b: (s.size(b), -b.jo), default=None)
            if f is not None: s.orders[f] = ('g', ref); gs = [f] + [b for b in gs if b is not f]
        j = -1
        for b in gs:
            if b.gone: continue
            if n <= 0: break
            j += 1
            room = max(0, s.left(b)); back = s.pw(b); m = n
            def meet():
                b.dmg += m; ev = []
                if 'gape' in words: b.v = 'gaped'
                if by is not s.H:
                    got = s.hit(by, back)
                    if got: ev.append(('hurts', b, by))
                    if got and s.th1(by) <= 0: ev.append(('kills', b, by))
                ev.append(('struck', b, by))
                for i, (e, who, foe) in enumerate(ev): s.happen(e, who, 0, foe=foe, more=i < len(ev) - 1)
                t = 2 if 'sting' in words else by.threads if by is not s.H else 0
                if t: s.sting(b, t, by)
            s.one(meet)
            if not b.gone and b.v == 'gaped': b.v = 0
            n = max(0, n - room - (j + 1)) if 'through' in words else 0
            if s.out: return
        if n > 0: s.hp -= n
        if s.hp <= 0: s.out = 'lost'
    def start(s):
        s.turn += 1; s.last = s.c; s.hgrow += s.hate; s.hate = 0; s.H.daze = 0
        s.c = {k: 0 for k in s.c}; s.once = set(); s.use = {}; s.ate = set(); s.missn = 0; s.orders = {}; s.ending = False
        for k in s.kin: k.dmg = 0; k.daze = 0; k.blocked = False
        for b in s.floor: b.dmg = b.pp = b.pt = b.more = b.wake = 0; b.new = False; b.tapped = False; b.stood += 1; b.rise = False; b.didlast = b.did; b.did = set()
        def stings():
            for b in s.floor:
                if b.stung: b.dmg += b.stung; b.stung -= 1
        s.one(stings); s.happen('starts')
        if s.out: return
        s.manan = len(s.src) + s.stones; s.lays = 1 + s.anystat('lays')
        if len(s.deck) < 2: raise Stop('shuffle')
        src = lambda x: x.d['kind'] == 'source'; two = s.deck[:2]
        for want in (src, lambda x: not src(x)):
            if not any(map(want, s.hand + two)):
                j = next((i for i, x in enumerate(s.deck) if i >= 2 and want(x)), None)
                if j is not None and (FIX['sure_top'] or not all(c in s.onto for c in two)): two = [s.deck[j], s.deck[0]]
        for x in two: s.deck.remove(x); s.hand.append(x)
        for x in two: s.happen('draws')
class Counted(dict):
    """A line's names: the counts are read as the line starts, the rest where they stand."""
    COUNTS = 'joined sunk sunkany lifted tricks cards drawn laid vented burned eaten dropcount mydropped lastjoined inks mysunk allsunk sources heat yours room stood'.split()
    def __init__(c, s, L, base):
        dict.__init__(c, dict(base)); c.s = s; c.base = base; c.pre = {k: s.count(k, base) for k in L.do.co_names if k in Counted.COUNTS}
    def __missing__(c, k):
        if k in c.pre: return c.pre[k]
        f = getattr(c.s, 'v_' + k, None)
        return (lambda *a, **kw: f(c, *a, **kw)) if f is not None else c.s.count(k, c)
