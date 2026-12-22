"""Sets the same table in Pelagic's engine (engine.ts) and in the twin (ref.py), plays the same thing on both and compares what stands after.
  python3 twin.py cards [N]          every card of the starter and of step 2, plain and practised, N situations each (default 40)
  python3 twin.py turns N [first]    N random runs of one to three turns from seed `first`
  python3 twin.py one SEED [card]    one of them told step by step (as printed by the others)
  python3 twin.py mana N             what she can pay with, against every way of paying
AS_ENGINE="name name" lets the twin play as the engine does in the faults named in ref.py's FIX, so that a run shows only what is new. cases.py has each fault by itself.
"""
import sys, os, json, random, subprocess, collections, itertools
import ref
from ref import Ref, B, P, D, STEP2, KIN, Stop, cost, Card
HERE = os.path.dirname(os.path.abspath(__file__))
FACES = {k: D['cards'][k]['faces'] for k in STEP2}
KIND = {k: D['cards'][k]['kind'] for k in STEP2}
FOLLOW = [k for k in STEP2 if KIND[k] == 'follower']; TRICKS = [k for k in STEP2 if KIND[k] == 'trick']; SOURCES = [k for k in STEP2 if KIND[k] == 'source']; PLAIN = ['source-glow', 'source-drift', 'source-heat']
BUILDS = {k: set(P[k].get('builds') or []) for k in STEP2}
class Engine:
    def __init__(s): s.p = subprocess.Popen(['node', os.path.join(HERE, 'engine.ts')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
    def ask(s, **m):
        s.p.stdin.write(json.dumps(m) + '\n'); s.p.stdin.flush(); return json.loads(s.p.stdout.readline())
sys.setrecursionlimit(9000)
class Differs(Exception):
    def __init__(s, what, step, exp, got): super().__init__(what); s.what, s.step, s.exp, s.got = what, step, exp, got
# ---- a situation
def scenario(r, focus=None, up=False, where='hand'):
    cards = []
    def card(k, u=None): cards.append(dict(key=k, up=bool(r.random() < 0.4 if u is None else u) and KIND[k] != 'source')); return len(cards)
    mates = [k for k in STEP2 if focus and BUILDS[k] & BUILDS[focus] and k != focus] or STEP2
    def some(pool):
        m = [k for k in mates if k in pool]
        return r.choice(m if m and r.random() < 0.5 else pool)
    floor = []; n = r.choice((1, 2, 3, 3, 4, 4, 5, 5, 6))
    if where == 'floor' and KIND[focus] == 'follower':
        floor.append(dict(uid=card(focus, up), key=focus, up=up))
    while len(floor) < n:
        q = r.random()
        if q < 0.22: floor.append(dict(uid=None, key='fry', up=False))
        elif q < 0.27: floor.append(dict(uid=None, key='ghost', up=False))
        elif q < 0.32: m = r.randint(1, 5); floor.append(dict(uid=None, key='pup', up=False, body=[m, m]))
        else: k = some(FOLLOW); u = card(k); floor.append(dict(uid=u, key=k, up=cards[-1]['up']))
    r.shuffle(floor)
    for f in floor:
        f['growth'] = r.choice((0, 0, 0, 1, 2, 5)) if f['key'] != 'ghost' else 0
        if f['key'] == 'wreckfish' and r.random() < 0.5: f['young'] = r.randint(1, 3); f['growth'] = 0
        f['tapped'] = r.random() < 0.1; f['isNew'] = r.random() < 0.15; f['stood'] = r.randint(1, 3)
        if r.random() < 0.06: f['stung'] = r.randint(1, 3)
        if f['key'] == 'barrel-shrimp': f['num'] = r.randint(0, 7)
    hand = []
    if where == 'hand' and focus: hand.append(card(focus, up))
    while len(hand) < 6: hand.append(card(some(TRICKS) if r.random() < 0.5 else some(FOLLOW) if r.random() < 0.75 else r.choice(SOURCES)))
    deck = [card(r.choice(FOLLOW) if q < 0.5 else r.choice(TRICKS) if q < 0.75 else r.choice(PLAIN)) for q in (r.random() for _ in range(26))]
    spent = [card(r.choice(FOLLOW) if q < 0.6 else r.choice(TRICKS) if q < 0.85 else r.choice(PLAIN)) for q in (r.random() for _ in range(r.randint(0, 6)))]
    sources = [card(r.choice(PLAIN) if r.random() < 0.7 else r.choice(SOURCES)) for _ in range(r.randint(0, 6))]
    kept = [card('false-bottom')] if r.random() < 0.08 else []
    sunk = r.choice((0, 0, 1, 2, 3)); mysunk = sunk + r.randint(0, 3); joined = r.choice((0, 0, 0, 1, 2, 3)); tricks = r.choice((0, 0, 1, 2))
    lt = dict(joined=joined, sunk=sunk, sunkany=sunk + r.randint(0, 1), lifted=0, tricks=tricks, cards=tricks + r.randint(0, 1), drawn=2, laid=0, vented=0, burned=0, eaten=0, dropcount=0, mydropped=r.choice((0, 0, 2, 3)), struckcount=0, inked=0, looks=0)
    kin = [dict(key=r.choice(list(KIN)), growth=r.choice((0, 0, 0, 1, 2)), tapped=r.random() < 0.3, stung=r.choice((0, 0, 0, 0, 2))) for _ in range(r.choice((0, 1, 1, 2, 2, 3, 4)))]
    timesjoined = {str(f['uid']): r.randint(1, 3) for f in floor if f['uid']} if any(c['key'] == 'nautilus' for c in cards) else {}
    if timesjoined:
        for u in spent + hand:
            if KIND[cards[u - 1]['key']] == 'follower' and r.random() < 0.5: timesjoined[str(u)] = r.randint(1, 3)
    return dict(hunt=r.randrange(40), turn=r.randint(2, 4), hp=400 if r.random() < 0.85 else r.randint(4, 40), cards=cards, kin=kin, floor=floor, hand=hand, deck=deck, spent=spent, sources=sources, kept=kept, food=r.choice((0, 0, 1, 2, 3, 5, 9)),
                hunterStung=r.choice((0, 0, 0, 3)), mana=dict(any=40), lays=1, ledger=dict(turn=lt, last=dict(joined=r.choice((0, 1, 3))), fight=dict(inks=r.choice((0, 0, 1, 2)), inkcards=0, mysunk=mysunk, allsunk=mysunk + r.randint(0, 3), fries=0, sourcessunk=0), timesjoined=timesjoined))
# ---- both sides
class Pair:
    def __init__(s, engine, x, log=None):
        s.e, s.x, s.log, s.step = engine, x, log, 'set'; s.did = []
        s.g = engine.ask(cmd='new', **x)
        if 'error' in s.g: raise Differs('the engine threw', 'set', '', s.g['error'])
        s.t = Ref(x); s.t.hgrow = s.g['hunter']['g']; s.sync(); s.compare()
    def sync(s):
        s.t.plan = [(w, n, tuple(f)) for w, n, f in s.g['plan']]; s.t.kdoes = {k: e['does'] for k, e in zip(s.t.kin, s.g['kin'])}
        # Which card is first among those that cost the same is nobody's rule: the twin takes the engine's order.
        for name in ('hand', 'spent'):
            mine = getattr(s.t, name); order = s.g[name]
            if len(order) == len(mine):
                if sorted(order) == sorted(c.uid for c in mine): mine.sort(key=lambda c: order.index(c.uid))
    def views(s):
        t, g = s.t, s.g
        if t.out or g['over']: return {'over': t.out}, {'over': g['over']}
        body = lambda b: dict(key=b.ek or b.key, uid=b.card.uid if b.card else None, p=t.pw(b), t=t.whole(b), g=b.g, dmg=b.dmg, new=b.new, tapped=b.tapped, stung=b.stung, young=b.young or None, more=b.more, held=sorted(c.uid for c in b.held or []))
        a = dict(over=None, turn=t.turn, hp=t.hp, floor=[body(b) for b in t.floor], food=t.food, hand=sorted(('kin ' + c.key) if c.uid == 'kin' else c.uid for c in t.hand) if not any(c.uid == 'kin' for c in t.hand) else len(t.hand), deck=[c.uid for c in t.deck], spent=sorted(c.uid for c in t.spent),
                 mana=t.manan, lays=t.lays, sources=sorted(c.uid for c in t.src), kept=[k.card.uid for k in t.kept], hunter=dict(hp=t.hhp, stung=t.H.stung, dazed=t.H.daze, g=t.hgrow),
                 kin=[dict(p=t.pw1(k), left=t.th1(k), g=k.g, stung=k.stung, dazed=k.daze, tapped=k.tapped, blocked=k.blocked) for k in t.kin], miss=t.missn,
                 turnCounts={k: t.c.get(k, 0) for k in g['turnCounts'] if k != 'struckcount'}, fight={k: t.f.get(k, 0) for k in g['fight'] if k != 'fries'})
        if isinstance(a['hand'], list): a['costs'] = {str(c.uid): t.price(c) if c.d['kind'] != 'source' else 0 for c in t.hand}
        b = {k: g[k] for k in a}; b['floor'] = [{k: (sorted(f[k]) if k == 'held' else f[k]) for k in ('key', 'uid', 'p', 't', 'g', 'dmg', 'new', 'tapped', 'stung', 'young', 'more', 'held')} for f in g['floor']]
        b['hand'] = sorted(g['hand']) if isinstance(a['hand'], list) else len(g['hand']); b['spent'] = sorted(g['spent']); b['sources'] = sorted(g['sources']); b['hunter'] = g['hunter']; b['kin'] = [{k: q[k] for k in ('p', 'left', 'g', 'stung', 'dazed', 'tapped', 'blocked')} for q in g['kin']]; b['turnCounts'] = {k: v for k, v in g['turnCounts'].items() if k != 'struckcount'}; b['fight'] = {k: v for k, v in g['fight'].items() if k != 'fries'}
        return a, b
    def compare(s):
        a, b = s.views()
        for k in a:
            if a[k] != b[k]:
                s.why = [q for q in a if a[q] != b[q]]
                raise Differs('+'.join(s.why), s.step, {q: a[q] for q in s.why}, {q: b[q] for q in s.why})
    def name(s, x):
        if x is s.t.H: return 'hunter'
        if isinstance(x, Card): return repr(x)
        return (x.ek or x.key) + ('+' if x.up else '')
    def answer(s, r):
        """Sends what was done to the engine, then answers its looks as the twin's."""
        if 'error' in s.g: raise Differs('the engine threw', s.step, '', s.g['error'])
        if 'refused' in s.g: raise Differs('refused', s.step, 'legal', s.g['refused'])
        while not s.t.out and not s.g['over'] and (s.t.looks or s.g['pending']):
            if not s.t.looks: raise Differs('a look the twin has not', s.step, None, s.g['pending'])
            if not s.g['pending']: raise Differs('no look', s.step, s.t.looks[0][:2], None)
            l = s.t.looks.pop(0); top = [c.uid for c in s.t.deck[:l[0]]]
            if top != s.g['pending']['revealed']: raise Differs('what a look shows', s.step, top, s.g['pending']['revealed'])
            u = r.choice(top); s.did.append(f'take {s.t.byuid[u]}'); s.t.one(lambda: s.t.looktake(l, u)); s.g = s.e.ask(cmd='do', a='pick', uid=u)
            if 'refused' in s.g or 'error' in s.g: raise Differs('refused', s.step, 'legal', s.g)
        if s.log: s.log(s)
        s.kincards()
        s.compare()
        if not s.t.out: s.sync()
    def kincards(s):
        # A kin that comes to her hand is a card with no number yet in the twin: it takes the engine's.
        if s.g['over']: return
        for pile in (s.t.hand, s.t.spent, s.t.deck):
            for c in pile:
                if c.uid == 'kin':
                    u = next((int(u) for u, k in sorted(s.g['cards'].items(), key=lambda x: int(x[0])) if k == c.key and int(u) not in s.t.byuid), None)
                    if u is None: raise Differs('a kin in hand the engine has not', s.step, c.key, s.g['cards'])
                    c.uid = u; s.t.byuid[u] = c
    # ---- what can be done, by the rules
    def moves(s, r, uid=None):
        t = s.t; out = []
        for c in t.hand:
            if uid is not None and c.uid != uid: continue
            if c.key not in KIND: out.append(('play', c.uid, None, (), False)); continue
            k = KIND[c.key]; face = FACES[c.key][1 if c.up else 0]; ask = face.get('ask')
            if k == 'source' and t.lays <= 0: continue
            for young in ((False, True) if c.key == 'wreckfish' else (False,)):
                if k != 'source' and t.price(c, young) > t.manan: continue
                for aim, named in s.aims(r, ask, c): out.append(('play', c.uid, aim, named, young))
        if uid is None:
            for b in t.floor:
                if not b.young and b.key in ('splitting-star', 'sea-spider') and not b.tapped and (not b.new or b.quick):
                    if b.key == 'splitting-star': out.append(('act', b, None))
                    else: out += [('act', b, x) for x in t.floor if x is not b]
            n = t.f['inks'] + 1
            if not t.c.get('inked') and len(t.hand) >= n: out.append(('ink', [(c.uid, None if c.d['colours'] else r.choice(('glow', 'drift', 'heat'))) for c in r.sample(t.hand, n)]))
        return out
    def aims(s, r, ask, c):
        t = s.t
        if ask is None: return [(None, ())]
        of, least, most = ask['of'], ask['least'], ask['most']; me = cost(c)
        pool = {'foe': [t.H] + t.kin, 'mine': t.floor, 'spent': [x for x in t.spent if x.d['kind'] == 'creature'], 'hand': [x for x in t.hand if x is not c], 'sources': t.src}[of]
        if c.key == 'argonaut': pool = [b for b in pool if (cost(b.card) if b.card else t.keycost(b)) < me]
        if most == 1:
            out = [(x, (x,)) for x in pool]
            if least == 0 or (KIND[c.key] == 'follower'): out.append((None, ()))
            return out
        xs = list(pool); r.shuffle(xs); k = r.randint(0, min(len(xs), 4)); return [(xs[0] if k else None, tuple(xs[:k]))]
    def fid(s, b): return s.g['floor'][s.t.floor.index(b)]['id']
    def kid(s, k): return 1 if k is s.t.H else s.g['kin'][s.t.kin.index(k)]['uid']
    def thing(s, x): return f'f{s.fid(x)}' if isinstance(x, B) else f's{x.uid}' if x in s.t.src else f'c{x.uid}'
    def do(s, m, r):
        t = s.t
        if m[0] == 'play':
            _, uid, aim, named, young = m; c = t.byuid[uid]; foe = aim if aim is t.H or aim in t.kin else None
            how = ('young' if young else '') ; things = '.'.join(s.thing(x) for x in named if x is not foe)
            if things: how += (';' if how else '') + things
            s.step = f"{'young ' if young else ''}{c!r}" + (' on ' + ', '.join(s.name(x) for x in named) if named else ''); s.did.append(s.step)
            target = None if foe is None else s.g['kin'][0]['uid'] - 1 if False else s.kid(foe)
            s.g = s.e.ask(cmd='do', a='play', uid=uid, target=target, how=how); t.playcard(uid, aim, named, young)
        elif m[0] == 'act':
            _, b, aim = m; s.step = f'Act of {s.name(b)}' + (f' on {s.name(aim)}' if aim else ''); s.did.append(s.step)
            s.g = s.e.ask(cmd='do', a='mech', payload=f'act:f{s.fid(b)}' + (f':f{s.fid(aim)}' if aim else '')); t.doact(b, aim)
        elif m[0] == 'ink':
            s.step = 'ink with ' + ', '.join(f'{t.byuid[u]!r}' + (f' ({c})' if c else '') for u, c in m[1]); s.did.append(s.step)
            s.g = s.e.ask(cmd='do', a='mech', payload='ink:' + '.'.join(f"c{u}{c[0] if c else ''}" for u, c in m[1])); t.doink([(t.byuid[u], c) for u, c in m[1]])
        else:
            o = m[1]; parts = []
            for b, k in o.items():
                kk, at = k if isinstance(k, tuple) else (k, None)
                parts.append(f"{s.fid(b)}:{kk}" + (f">{at if isinstance(at, str) else s.kid(at)}" if at else ''))
            s.step = 'END TURN: ' + ', '.join(f"{s.name(b)} {k if isinstance(k, str) else k[0] + ' > ' + (k[1] if isinstance(k[1], str) else s.name(k[1]))}" for b, k in o.items()); s.did.append(s.step)
            s.g = s.e.ask(cmd='do', a='end', payload=','.join(parts)); t.endturn(o)
        s.answer(r)
    def orders(s, r):
        t = s.t; o = {}; refs = [x[0] if isinstance(x[0], str) else t.kin[[k['uid'] for k in s.g['kin']].index(x[0])] for x in s.g['shown']]
        lean = r.choice(('s', 's', 'mix', 'mix', 'g'))
        for b in t.floor:
            can = []; ok = not b.tapped and (not b.new or b.quick)
            if ok: can += ['s'] * (6 if lean == 's' else 2)
            if ok and t.food > 0 and b.key != 'ghost': can.append('e')
            if refs and (not b.tapped or b.wake): can += [('g', r.choice(refs))] * (5 if lean == 'g' else 2)
            if refs and ok and b.wake: can.append(('s', r.choice(refs)))
            if b.card and (b.rise or t.has(b, 'Rise') and not b.young): can += ['r'] * 2
            if r.random() < 0.9 and can: o[b] = r.choice(can)
        return o
def run_one(e, seed, focus=None, log=None):
    """focus: 'krill+' and the like: it is let go (or stands), then the turn ends. None: random turns."""
    r = random.Random(f'{seed}/{focus}'); pair = None
    try:
        if focus:
            k, up = focus.rstrip('+'), focus.endswith('+'); where = 'floor' if KIND[k] == 'follower' and r.random() < 0.35 else 'hand'
            pair = Pair(e, scenario(r, k, up, where), log)
            if log: log(pair)
            if where == 'hand':
                ms = pair.moves(r, pair.x['hand'][0])
                if not ms: return 'none', pair, None
                pair.do(r.choice(ms), r)
                if pair.t.out: return 'same', pair, None
            else:
                for _ in range(r.randint(0, 2)):
                    ms = pair.moves(r); acts = [m for m in ms if m[0] == 'act' and m[1].key == k]
                    if ms and not pair.t.out: pair.do(r.choice(acts if acts and r.random() < 0.7 else ms), r)
            if not pair.t.out: pair.do(('end', pair.orders(r)), r)
        else:
            pair = Pair(e, scenario(r), log)
            if log: log(pair)
            for _ in range(r.randint(1, 3)):
                if _:
                    pair.g = e.ask(cmd='mana', mana=dict(any=40)); pair.t.manan = 40
                for _ in range(r.randint(2, 7)):
                    ms = pair.moves(r)
                    if not ms or pair.t.out: break
                    by = r.choice(sorted({(m[0], m[1] if m[0] == 'play' else 0) for m in ms}, key=str)); pair.do(r.choice([m for m in ms if (m[0], m[1] if m[0] == 'play' else 0) == by]), r)
                if pair.t.out: break
                pair.do(('end', pair.orders(r)), r)
                if pair.t.out: break
        return 'same', pair, None
    except Stop as q: return str(q) + (' (engine: ' + str(pair.g.get('error', 'went on, joined %s' % pair.g.get('turnCounts', {}).get('joined')))[:90] + ')' if pair and str(q) == 'endless' else ''), pair, None
    except Differs as d: return 'differs', pair, d
def tell(pair):
    t = pair.t; f = lambda b: f"{pair.name(b)}{'^%d' % b.g if b.g else ''} {t.pw(b)}/{t.whole(b)}{' -%d' % b.dmg if b.dmg else ''}{' new' if b.new else ''}{' tapped' if b.tapped else ''}{' young %d' % b.young if b.young else ''}{' stung %d' % b.stung if b.stung else ''}"
    print(f"   = food {t.food} hunter {t.hhp} mana {t.manan} hp {t.hp} | {', '.join(map(f, t.floor))} | kin {[(k.ek, t.pw1(k), t.th1(k), 'tapped' if k.tapped else '') for k in t.kin]} | hand {t.hand} | deck {t.deck[:5]} | spent {t.spent} | src {t.src} | joined {t.c['joined']} sunk {t.c['sunk']} mysunk {t.f['mysunk']} | out {t.out}")
def payable(cost, pool, seams):
    """Every way of paying, tried: each coloured point from its colour, a two-colour source or mana of any colour; the rest from whatever is left."""
    points = [c for c, n in cost['pips'].items() for _ in range(n)]
    def go(i, pool, seams):
        if i == len(points): return sum(pool.values()) + len(seams) >= cost['generic']
        c = points[i]
        for k in {c, 'any'}:
            if pool[k] > 0 and go(i + 1, dict(pool, **{k: pool[k] - 1}), seams): return True
        return any(c in x and go(i + 1, pool, seams[:j] + seams[j + 1:]) for j, x in enumerate(seams))
    return go(0, pool, seams)
def mana(e, n):
    """Random mana and two-colour sources: is each card in hand payable where a way exists, and does paying take exactly the cost?"""
    bad = tried = paid = 0
    for i in range(n):
        r = random.Random(f'mana{i}'); x = scenario(r); x['kin'] = []; x['plainMana'] = False
        for u in x['sources']: x['cards'][u - 1]['key'] = r.choice(['dim-water', 'warm-silt', 'dim-water', 'warm-silt', 'source-glow'])
        x['mana'] = {c: r.choice((0, 0, 1, 1, 2)) for c in ('glow', 'drift', 'heat', 'any')}; x['hand'] = [u for u in x['hand'] if KIND[x['cards'][u - 1]['key']] != 'source']
        g = e.ask(cmd='new', **x)
        for u, q in g['pays'].items():
            tried += 1
            if (q['why'] is None) != payable(q['cost'], g['pool'], g['open']): bad += 1; print('mana', i, u, x['cards'][int(u) - 1], q, g['pool'], g['open'])
        ok = [u for u in x['hand'] if g['pays'][str(u)]['why'] is None and KIND[x['cards'][u - 1]['key']] == 'follower' and x['cards'][u - 1]['key'] not in ('comb-jelly',)]
        if ok:
            u = r.choice(ok); q = g['pays'][str(u)]['cost']; before = sum(g['pool'].values()) + len(g['open']); a = e.ask(cmd='do', a='play', uid=u, target=None, how='')
            if 'pool' in a:
                paid += 1; after = sum(a['pool'].values()) + len(a['open'])
                if before - after != q['generic'] + sum(q['pips'].values()): print('paid', i, x['cards'][u - 1], q, g['pool'], g['open'], a['pool'], a['open'])
    print('payable cards asked', tried, 'wrong', bad, 'paid', paid)
def main():
    if sys.argv[1:2] == ['mana']: os.environ['PAYS'] = '1'; mana(Engine(), int(sys.argv[2])); return
    e = Engine(); a = sys.argv[1:]
    for k in os.environ.get('AS_ENGINE', '').split(): ref.FIX[k] = False
    if a[0] == 'one':
        def log(p):
            print('>>', p.did[-1] if p.did else 'SET'); tell(p)
        res, p, d = run_one(e, int(a[1]), a[2] if len(a) > 2 else None, log); print(res)
        if p and p.did: print('last:', p.did[-1], '\n plan', p.t.plan, p.t.kdoes)
        if d: print('DIFFERS', d.what, 'at', d.step); [print('   ', k, '\n      twin  ', d.exp[k] if isinstance(d.exp, dict) else d.exp, '\n      engine', d.got[k] if isinstance(d.got, dict) else d.got) for k in (d.exp if isinstance(d.exp, dict) else [d.what])]
        return
    jobs = [(i, k + u) for k in STEP2 for u in (('', '+') if KIND[k] != 'source' else ('',)) for i in range(int(a[1]) if len(a) > 1 else 40)] if a[0] == 'cards' else [(i, None) for i in range(int(a[2]) if len(a) > 2 else 0, (int(a[2]) if len(a) > 2 else 0) + int(a[1]))]
    n = collections.Counter(); found = []; steps = 0
    for i, k in jobs:
        p = None
        try: res, p, d = run_one(e, i, k)
        except Exception as q: res = 'BROKE'; d = None; import traceback; found.append((99, i, k, 'BROKE ' + repr(q) + traceback.format_exc()[-260:].replace('\n', ' | '), ''))
        if res not in ('same', 'differs', 'none'): found.append((98, i, k, res, p.step if p else ''))
        n[res] += 1; steps += len(p.did) if p else 0
        if d: found.append((len(p.did) if p else 0, i, k, d.what, d.step))
    print(dict(n), 'steps', steps)
    for x in sorted(found, key=lambda x: (x[0], x[1]))[:int(os.environ.get('SHOW', 40))]: print(x)
if __name__ == '__main__': main()
