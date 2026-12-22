"""watch.py ROWS PAIR(Bull+Vulture) N [skip]: replays matches of ROWS move by move (same seed, same thinking), short"""
import sys, json, os
rows, pair, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); skip = int(sys.argv[4]) if len(sys.argv) > 4 else 0; sys.argv = ['x']
sys.path.insert(0, '/tmp/fineven'); import ev
from ev import C, F, D, SHORT, mind
def row(f, s):
    return ' '.join(f"[{p.card.name} {f.attack(p)}/{f.health(p)}" + (f" D{p.debt}/{p.credit}" if p.credit or p.debt else '') + (' z' if p.spent else '') + (' new' if p.new else '') + ''.join('+' + g[1].name for g in p.gear) + ']' for p in s.floor + s.fixtures) + (' FACEDOWN:' + ','.join(h.card.name for h in s.hidden) if s.hidden else '')
want = {SHORT[x] for x in pair.split('+')}
rs = [r for r in map(json.loads, open(rows)) if 'err' not in r and {r['da'], r['db']} == want][skip:skip + n]
for r in rs:
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])), r['first']); f.log = []; ms = [mind(r['A'], 0, r['seed'] * 2 + 1)[0], mind(r['B'], 1, r['seed'] * 2 + 2)[0]]; last = None; nm = [r['da'].split()[0], r['db'].split()[0]]
    print(f"######## seed {r['seed']} {r['da']} v {r['db']}, {nm[r['first']]} begins, winner {nm[r['w']]} on turn {r['turn']}")
    while f.winner is None and f.turn < 120:
        i = C.to_move(f); mv = ms[i].move(f, None)
        if f.phase == 'main' and last != f.turn:
            last = f.turn; print(f"== t{f.turn} {nm[i]} rate {f.rate(i)} tape {f.tape[f.day:f.day + 4]}")
            for j in (0, 1): s = f.seats[j]; print(f"   {nm[j]}: {s.capital} cash {s.cash} hand {[c.name for _, c in s.hand]}\n      {row(f, s)}")
        names = {p.id: p.card.name for s in f.seats for p in s.floor + s.fixtures + s.hidden}; names.update({x: c.name for s in f.seats for x, c in s.hand + s.discard})
        def w(x): return names.get(x, x) if isinstance(x, str) else ('(' + ','.join(str(w(y)) for y in x) + ')' if isinstance(x, tuple) else str(x))
        if mv[0] not in ('swap',): print('    ', nm[i], ' '.join(w(x) for x in mv), end='')
        why = C.apply(f, mv); assert why is None
        if mv[0] != 'swap': print('  ->' + '; '.join(f"{nm[e['seat']]} {e['n']} {names.get(e['why'], e['why'])}" for e in f.log if e['what'] == 'capital') if any(e['what'] == 'capital' for e in f.log) else '')
        f.log = []
    print('WINNER', nm[f.winner], f.turn, [s.capital for s in f.seats])
