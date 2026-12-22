"""Run from the worktree, with PyPy (py.sh does that):
  lab.py pairs LEVEL N K [Class,Class]   every pairing (or those with these), N deals from both seats, K processes
  lab.py vs LA LB N K [Class,..]         LA against LB, N deals over random pairs of decks, both seats
  extra words: mod=a,b (mods.py, always in)  lot=c,d (each in half of the deals)  pairs=A-B,C-D
  lab.py show A B SEED LA LB             one match move by move
A level: a name, or name:field=value,field=value. Prints a table, cards, hands, and time per move."""
import sys, os, time, random, collections, math, dataclasses
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move, CARDS, HAND_MAX
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, judge
from pathlib import Path
C = sorted(decks.CLASSES)
import src.engine.hearthstone_core as CORE
for x in sys.argv:
    if x.startswith('core.'): k, v = x[5:].split('=', 1); setattr(CORE, k, eval(v))

class Quick:
    def __init__(s, i): s.i = i
    def move(s, g): raise NotImplementedError

class Old:
    """old/hard: the bot as it stood in old_bot.py beside this file (or name/hard: name_bot.py)."""
    def __init__(s, x):
        import importlib.util
        who, s.level = x.split('/', 1); s.mod = MODS.get(who)
        if s.mod is None:
            spec = importlib.util.spec_from_file_location(who + '_bot', os.path.join(os.path.dirname(os.path.abspath(__file__)), who + '_bot.py'))
            s.mod = MODS[who] = importlib.util.module_from_spec(spec); sys.modules[who + '_bot'] = s.mod; spec.loader.exec_module(s.mod)
MODS = {}
JUDGES = {}
def bot(x, i, rng):
    if '/' in x.split(':')[0]: o = Old(x); return o.mod.Bot(i, level_old(o.level, o.mod), rng)
    name, _, more = x.partition(':'); kv = dict(p.split('=') for p in more.split(',') if p)
    lot = kv.pop('lot', None); j = kv.pop('judge', None)
    if j and j not in JUDGES: JUDGES[j] = Judge.load(Path(j))
    lv = B.LEVELS[name]; lv = dataclasses.replace(lv, **{k: type(getattr(lv, k))(eval(v)) for k, v in kv.items()})
    b = B.Bot(i, lv, rng, JUDGES.get(j)); return Lot(b, rng) if lot else b
class Lot:
    """The bot, but which card it burns is drawn by lot; whether and when it burns, and all else, it chooses."""
    def __init__(s, b, rng): s.b, s.rng = b, rng
    def move(s, g):
        mv = s.b.move(g)
        if mv.kind != 'burn': return mv
        s.b.queue = []
        pick = s.rng.choice(sorted({m.src for m in g.legal() if m.kind == 'burn'})); best = None
        for m in B.moves(g):
            if m.kind == 'burn' and m.src == pick:
                w = g.clone(); w.do(m); v = B.worth(w, s.b.seat, s.b.weigh)
                if best is None or v > best[0]: best = (v, m)
        return best[1] if best else next(m for m in g.legal() if m.kind == 'burn' and m.src == pick)
def level_old(x, B):
    name, _, more = x.partition(':'); lv = B.LEVELS[name]
    return dataclasses.replace(lv, **{k: type(getattr(lv, k))(eval(v)) for k, v in (p.split('=') for p in more.split(','))}) if more else lv

def play(a, b, seed, la, lb, watch=None):
    g = new_game((decks.deck(a), decks.deck(b)), seed); g.log = []
    bots = [bot((la, lb)[i], i, random.Random(seed * 7 + i)) for i in (0, 1)]
    st = [collections.defaultdict(collections.Counter) for _ in (0, 1)]; key = {}
    for s in g.sides:
        for c in [*s.hand, *s.deck]: key[c.id] = c.key
    born = [{}, {}]
    told = []; times = [[], []]; early = [{'dealt': [], 'tossed': [], 'burns': [], 'plays': []} for _ in (0, 1)]
    while not g.over and g.turn < 120:
        i = g.seat
        if g.phase != 'main' and not early[i]['dealt']: early[i]['dealt'] = [c.key for c in g.sides[i].hand]
        t = time.process_time()
        mv = bots[i].move(g)
        times[i].append(time.process_time() - t)
        if watch: watch(g, mv)
        s = g.sides[i]
        if g.phase == 'main' and mv.kind == 'end':
            told.append((i, round(bots[i].weigh.value(g, i), 2)))
            x = st[i]['_']; x['turns'] += 1; x['hand'] += len(s.hand); x['mana_left'] += s.mana; x['idle'] += not s.tended
            x['stones'] += len(s.hearth); x['full8'] += len(s.hand) >= 9
        for c in s.hand: key[c.id] = c.key
        for z in s.hearth: key[z.card.id] = z.card.key
        g.log = []
        turn = g.turn
        g.do(mv)
        for q in (0, 1):
            for c in g.sides[q].hand:
                key[c.id] = c.key; born[q].setdefault(c.id, g.turn)
        if mv.kind in ('play', 'burn', 'take'): st[i][key[mv.src]][mv.kind] += 1
        if mv.kind == 'toss' and mv.src: early[i]['tossed'].append(key[mv.src])
        if mv.kind in ('burn', 'play') and turn <= 8: early[i][mv.kind + 's'].append((key[mv.src], turn))
        if mv.kind == 'play': st[i][key[mv.src]]['held'] += (turn - born[i].pop(mv.src, turn)) // 2
        if mv.kind == 'burn': born[i].pop(mv.src, None)
        if mv.kind == 'power': st[i]['_']['power'] += 1
        for e in g.log:
            if e['what'] == 'full': st[e['seat']][key.get(e['card'], '?')]['lost'] += 1; st[e['seat']]['_']['lost'] += 1
            if e['what'] == 'burn' and mv.kind != 'burn': st[e['seat']][key.get(e['card'], '?')]['burnby'] += 1
            if e['what'] == 'tired': st[e['seat']]['_']['tired'] += e['n']
    for q in (0, 1):
        for c in g.sides[q].hand: st[q][c.key]['stuck'] += 1
        st[q]['_']['decked'] += not g.sides[q].deck
        st[q]['_']['games'] += 1
    st[0]['early'], st[1]['early'] = early; early[0]['told'] = told
    return g, st, times

import mods as M
ON = next((x[4:].split(',') for x in sys.argv if x.startswith('mod=')), [])  # always in
BY = next((x[4:].split(',') for x in sys.argv if x.startswith('lot=')), [])  # each in by lot, half of the deals
def job(x):
    a, b, seed, la, lb = x
    M.reset(); dice = random.Random(seed * 13 + 5); on = [m for m in BY if dice.random() < .5]
    for m in ON + on: M.MODS[m][1]()
    x = (*x, [m for m in ON + on if M.MODS[m][0] in (a, b, '')])
    if 'flat' in x[-1]: la = lb = la + (',' if ':' in la else ':') + 'judge=' + os.path.join(os.path.dirname(os.path.abspath(__file__)), 'flat.json')
    g, st, tm = play(a, b, seed, la, lb)
    return x, g.winner, g.turn, g.first, g.cause, [{k: dict(v) for k, v in s.items()} for s in st], [(len(t), sum(t), max(t, default=0)) for t in tm]

def pct(w, n): return f'{100*w/max(1,n):.0f}% +-{100*1.96*math.sqrt(max(.05, w/max(1,n)*(1-w/max(1,n)))/max(1,n)):.0f}'

def cards(R):
    tot = collections.defaultdict(lambda: collections.defaultdict(collections.Counter)); n = collections.Counter(); won = collections.Counter()
    for (a, b, *_), w, t, f, c, st, _ in R:
        for i, x in enumerate((a, b)):
            n[x] += 1; won[x] += w == i
            for k, v in st[i].items():
                if k != 'early': tot[x][k].update(v)
                if k == 'early': continue
                if k != '_':
                    for what in ('play', 'burn'):
                        if v.get(what): tot[x][k]['g' + what] += 1; tot[x][k]['w' + what] += w == i
    for x in C:
        if not n[x]: continue
        z = tot[x]['_']; T = z['turns'] or 1; sh = won[x] / n[x]
        print(f"{x}: {pct(won[x], n[x])} of {n[x]}  at end of turn: hand {z['hand']/T:.1f} (9+ {100*z['full8']/T:.0f}%) mana left {z['mana_left']/T:.2f} stones {z['stones']/T:.1f} no burn/take {100*z['idle']/T:.0f}% power {z['power']/T:.2f}; lost to full hand {z['lost']/n[x]:.2f} a match, deck empty {100*z['decked']/n[x]:.0f}%")
        rows = []
        for key, copies in decks.LISTS[x].items():
            v = tot[x][key]; m = n[x] * copies
            f = lambda k: v[k] / m
            rows.append((f('play'), f"  {key}: played {f('play'):.2f} burned {f('burn')+f('burnby'):.2f} taken {f('take'):.2f} stuck {f('stuck'):.2f} lost {f('lost'):.2f} held {v['held']/max(1,v['play']):.1f}  win when played {100*(v['wplay']/max(1,v['gplay'])-sh):+.0f}, burned {100*(v['wburn']/max(1,v['gburn'])-sh):+.0f}"))
        for _, r in sorted(rows): print(r)

def report(R, jobs):
    global how, la, lb, t0
    N = len(R)
    print(f"{N} of {len(jobs)} matches in {time.time()-t0:.0f}s; turns {sum(r[2] for r in R)/N:.1f}; first wins {pct(sum(r[1]==r[3] for r in R), N)}; {dict(collections.Counter(r[4] for r in R))}")
    mv = sum(x[0] for r in R for x in r[6]); print(f"seconds: a match {sum(x[1] for r in R for x in r[6])/N:.2f}, a turn {sum(x[1] for r in R for x in r[6])/sum(r[2] for r in R):.3f}, slowest move {max(x[2] for r in R for x in r[6]):.2f}")
    if how == 'vs':
        w = sum(r[1] is not None and (r[0][3], r[0][4])[r[1]] == la for r in R); print(la, 'v', lb, w, 'of', N, pct(w, N))
        by = collections.defaultdict(lambda: [0, 0])
        for r in R:
            i = 0 if r[0][3] == la else 1; d = by[r[0][i]]; d[1] += 1; d[0] += r[1] == i
        print('  ' + '  '.join(f'{c[:5]} {100*by[c][0]/by[c][1]:.0f}/{by[c][1]}' for c in C if by[c][1]))
    else:
        W = collections.defaultdict(lambda: [0, 0])
        for (a, b, *_), w, *_ in R:
            for i, (x, y) in enumerate(((a, b), (b, a))): W[x, y][1] += 1; W[x, y][0] += w == i; W[x][1] += 1; W[x][0] += w == i
        order = sorted((c for c in C if W[c][1]), key=lambda c: -W[c][0] / W[c][1])
        print('           all  ' + ' '.join(c[:5].rjust(5) for c in order))
        for x in order: print(f'{x:9} {100*W[x][0]/W[x][1]:4.0f}  ' + ' '.join('   . ' if not W[x, y][1] else f'{100*W[x,y][0]/W[x,y][1]:5.0f}' for y in order))
        print('beyond 60:', [f'{x}>{y} {100*W[x,y][0]/W[x,y][1]:.0f}' for x in order for y in order if W[x, y][1] and W[x, y][0] / W[x, y][1] > .6])
        import json; print('RAW', json.dumps([[a, b, w, f == w, t, x[-1]] for (a, b, *x), w, t, f, c, *_ in R]))
        print('TOLD', json.dumps([[a, b, w, st[0]['early'].pop('told', []), x[-1]] for (a, b, *x), w, t, f, c, st, _ in R]))
        if '-cards' in sys.argv:
            print('EARLY', json.dumps([[a, b, w, st[0]['early'], st[1]['early'], [{k: [v.get('play', 0), v.get('burn', 0) + v.get('burnby', 0), v.get('take', 0)] for k, v in q.items() if k not in ('_', 'early')} for q in st], x[-1]] for (a, b, *x), w, t, f, c, st, _ in R])); cards(R)


if __name__ == '__main__':
    how, rest = sys.argv[1], sys.argv[2:]
    rng = random.Random(5); t0 = time.time()
    if how == 'show':
        a, b, seed, la, lb = rest[:5]
        from src.ai.hearthstone.port import HearthPort
        P = HearthPort(False); G = [None]
        def show(g):
            for i, s in enumerate(g.sides):
                print(f"   {s.cls[:4]} {s.life}+{s.armor} deck {len(s.deck)} hand {len(s.hand)}[{', '.join(c.d.name+f':{g.cost(i,c)}' for c in s.hand)}]\n        fire[{', '.join(('*' if x.down else '')+x.card.d.name+f':{max(0,x.card.d.cost-x.card.less)}' for x in s.hearth)}]\n        board[{', '.join(f'{m.d.name} {g.attack_of(i,m)}/{m.hp}' for m in s.board)}]" + (f' weapon {s.blade}' if s.weapon else ''))
        def watch(g, mv):
            if G[0] != g.turn and g.phase == 'main':
                G[0] = g.turn; print(f"--- turn {g.turn} {g.sides[g.active].cls} mana {g.sides[g.active].mana}  chance {judge().chance(g, g.active):.2f}"); show(g)
            print('    >', P._label(g, mv))
        g, st, tm = play(a, b, int(seed), la, lb, watch); show(g); print('winner', g.winner, g.cause, 'turns', g.turn, [round(max(t), 2) for t in tm], [round(sum(t), 1) for t in tm]); sys.exit()
    only = None
    if how == 'vs':
        la, lb, n, k = rest[0], rest[1], int(rest[2]), int(rest[3]); only = rest[4].split(',') if len(rest) > 4 and rest[4][0].isupper() else None
        jobs = []; off = next((int(x[4:]) for x in sys.argv if x.startswith('off=')), 0); rng = random.Random(1 + off) if off else rng
        for s in range(n):
            a, b = rng.sample(C, 2)
            if only: a = rng.choice(only); b = rng.choice([c for c in C if c != a])
            if 'mirror' in sys.argv: a = b = C[s % len(C)]
            jobs += [(a, b, s + off, la, lb), (a, b, s + off, lb, la)]
    else:
        la = lb = rest[0]; n, k = int(rest[1]), int(rest[2]); only = rest[3].split(',') if len(rest) > 3 and rest[3][0].isupper() else None
        pairs = next(({frozenset(y.split('-')) for y in x[6:].split(',')} for x in sys.argv if x.startswith('pairs=')), None)
        off = next((int(x[4:]) for x in sys.argv if x.startswith('off=')), 0)
        jobs = [(x, y, (s + off) * 1000 + i, la, la) for s in range(n) for i, a in enumerate(C) for b in C[i + 1:] if (not only or a in only or b in only) and ('-within' not in sys.argv or a in only and b in only) and (not pairs or frozenset((a, b)) in pairs) for x, y in ((a, b), (b, a))]
    R = []
    limit = next((float(x[4:]) for x in sys.argv if x.startswith('max=')), 540)
    with Pool(k) as p:
        it = p.imap_unordered(job, jobs, 1); pids = {w.pid for w in p._pool}
        while len(R) < len(jobs) and time.time() - t0 < limit:
            try: R.append(it.next(timeout=3))
            except TimeoutError: pass
            except __import__('multiprocessing').TimeoutError: pass
            except StopIteration: break
            now = {w.pid for w in p._pool}
            if now != pids: print('a worker died', flush=True); pids = now
        import threading; threading.Timer(25, lambda: os._exit(0)).start(); report(R, jobs)
        sys.stdout.flush(); p._worker_handler._state = 'TERMINATE'; time.sleep(.5); os.system(f'pkill -9 -P {os.getpid()}'); os._exit(0)
