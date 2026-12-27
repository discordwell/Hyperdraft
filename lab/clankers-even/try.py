"""try.py SNAP PAIR[,PAIR] MODES N SEED PROCS LEVEL key=value ..   Workshop Sprinkler tried out.
MODES: once,never,free (once/never: decided at the first turn on which it could be laid; only matches where that came count)
key=value: water=3 guards=1 cost=3 value=38 ; list.DECK=Card-1/Card+1 ; card.NAME.field=number"""
import sys, os, random, json, time
from collections import Counter, defaultdict
from dataclasses import replace
from multiprocessing import Pool
snap, pairs, modes, n, seed0, procs, lv = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/') + snap)
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
from src.table import patience
patience.time = type('T', (), {'monotonic': staticmethod(time.process_time)})
N = 'Workshop Sprinkler'; opts = [a.split('=', 1) for a in sys.argv[8:]]
C.catalog(); numbers = json.loads(J.FILE.read_text()); on = dict(C.card(N).on)
for k, v in opts:
    if k in ('water', 'refills', 'guards'): on[k] = int(v)
    elif k == 'wets': on.pop('guards', None); on.pop('water', None); on['wets'] = int(v)
    elif k == 'burn':
        c = C.card('Burnout Protocol'); old = c.on['run']; n_ = int(v)
        def burn(s, i, target, old=old, n=n_):
            old(s, i, target)
            for j, r in C.robots(s): C.strike(s, j, r, n)
        C._CARDS[c.name] = replace(c, on={**c.on, 'run': burn})
    elif k == 'rep':
        c = C.card('Repair Subroutine'); n2 = int(v)
        def rep(s, i, target, n=n2):
            C.repair(s, C.find(s, target)[1])
            for r in list(s.seats[1 - i].floor):
                if not C.flag_on(r, 'sealed'): C.strike(s, 1 - i, r, n)
        C._CARDS[c.name] = replace(c, on={**c.on, 'run': rep})
    elif k == 'burncost': C._CARDS['Burnout Protocol'] = replace(C.card('Burnout Protocol'), cost=int(v))
    elif k == 'cost': C._CARDS[N] = replace(C.card(N), cost=int(v))
    elif k == 'value': numbers[f'on.{N} against mirth'] = float(v)
    elif k == 'flat': numbers[f'on.{N}'] = float(v)
    elif k.startswith('list.'):
        d = C.DECKS[k[5:]]; have = Counter(d.cards)
        for ch in v.replace('_', ' ').split('/'): have[ch[:-2]] += int(ch[-2:])
        assert sum(have.values()) == len(d.cards) and min(have.values()) >= 0, have
        C.DECKS[d.id] = replace(d, cards=tuple(c for c, m in have.items() for _ in range(m)))
    elif k.startswith('card.'):
        _, name, field = k.replace('_', ' ').split('.'); C._CARDS[name] = replace(C.card(name), **{field: int(v)})
    elif k.startswith('judge.'): numbers[k[6:]] = float(v)
C._CARDS[N] = replace(C.card(N), on=on)
JUDGE = J.Judge(numbers); B.JUDGE = JUDGE
VAL = {k[:-3]: J.Judge({**numbers, f'on.{N} against mirth': float(v)}) for k, v in opts if k in ('bulwarkval', 'mirthval')}
clocked = lv.startswith('@'); LV = getattr(B, lv.lstrip('@').upper())
def one(job):
    seed, a, b, mode = job; swap = seed % 2; decks = (b, a) if swap else (a, b)
    s = C.new_game(seed, *decks); s.log = None; bots, clocks = [], []
    for i in (0, 1):
        x = B.Bot(C.SEATS[i], LV, random.Random(seed * 2 + 1 + i), VAL.get(decks[i], JUDGE)); c = patience.Patience(lv[1:]) if clocked else None; x.clock = c; bots.append(x); clocks.append(c)
    last = None; could = None; laid = 0; never = False; power = {}; k = 0
    while (who := C.to_move(s)) is not None and k < 4000:
        i = who[0]; k += 1
        if i != last and clocks[i]: clocks[i].begin()
        last = i; m = None
        if who[1] == 'main' and s.turn not in power: power[s.turn] = [[q.life, sum(C.powers(s, j)), len(q.floor)] for j, q in enumerate(s.seats)]
        if mode != 'free' and who[1] == 'main' and decks[i] == 'bulwark' and not s.asks and could is None:
            hit = next((q for q in C.moves(s) if q[0] == 'set up' and s.names[q[1]].name == N), None)
            if hit:
                could = s.turn
                if mode == 'once': m = hit
                else: never = True
        if never:   # its copies are blanks from here on
            for j, q in enumerate(s.seats):
                if decks[j] == 'bulwark':
                    for x in [x for x in q.hand if s.names[x].name == N]: s.names = {**s.names, x: BLANK}
        if m is None: m = bots[i].move(s)
        C.do(s, m)
        if m[0] == 'set up' and s.names[m[1]].name == N: laid += 1
    w = s.winner; won = .5 if w is None else float((w == 0) != bool(swap))
    return dict(a=a, b=b, mode=mode, seed=seed, won=won, turn=s.turn, could=could, laid=laid, power=power if not swap else {t: p[::-1] for t, p in power.items()})
BLANK = replace(C.card(N), cost=99)
if __name__ == '__main__':
    t0 = time.time(); out = open(os.path.expanduser(f'~/lab/clankers-even/out/{os.environ["OUT"]}.jsonl'), 'a') if os.environ.get('OUT') else None
    with Pool(procs) as pool:
        for pair in pairs:
            a, b = pair.split('-'); said = []
            for mode in modes:
                rows, seed = [], seed0
                while len(rows) < n and seed < seed0 + 6 * n:
                    for r in pool.map(one, [(seed + j, a, b, mode) for j in range(min(n, 2 * (n - len(rows)) + 8))], chunksize=1):
                        if mode == 'free' or r['could']: rows.append(r)
                        seed = max(seed, r['seed'] + 1)
                rows = rows[:n]
                if out: out.writelines(json.dumps(r) + '\n' for r in rows)
                w = sum(r['won'] for r in rows) / len(rows)
                said.append(f"{mode} {100*w:.0f}+-{100*(w*(1-w)/len(rows))**.5:.0f} of {len(rows)} ({sum(r['turn'] for r in rows)/len(rows):.1f} t, laid {sum(r['laid'] for r in rows)/len(rows):.2f})")
            print(' '.join(sys.argv[8:]) or 'as it is', lv, f'{a} v {b}, {a} wins:', '; '.join(said), f'{time.time()-t0:.0f} s', flush=True)
