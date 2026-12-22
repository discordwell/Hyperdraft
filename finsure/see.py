"""see.py SNAP MATCHES COUNT sure|dead [n] [skip]   prints missed turns: the position, what was played, the line that was there"""
import sys, json
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance.port import names, label
def fz(m): return tuple(fz(x) for x in m) if isinstance(m, list) else m
def show(f, seat):
    print(f"  turn {f.turn}, rate today {f.rate(seat)} tape {f.tape[f.day:f.day+4]}")
    for i in (seat, 1 - seat):
        s = f.seats[i]; a = f.auras()
        print('   ', 'ME  ' if i == seat else 'FOE ', f"capital {s.capital} cash {s.cash} lib {len(s.library)}", '| floor:', ', '.join(f"{p.card.name} {f.attack(p,a)}/{f.health(p,a)} debt {p.debt}/{p.credit}{' spent' if p.spent else ''}{' new' if p.new else ''}{' '+'+'.join(p.words) if p.words else ''}" for p in s.floor), '| fix:', ', '.join(f"{p.card.name}{p.mark or ''}" for p in s.fixtures), '| down:', ', '.join(h.card.name for h in s.hidden), '| hand:' , ', '.join(c.name for _, c in s.hand) if i == seat else len(s.hand))
def said(f, line, seat):
    g = f.copy(); out = []
    for step in line:
        if step[0] == 'EACH OF': out.append(f'<of {step[1]} answers, e.g.>'); 
        steps = [step] if step and isinstance(step[0], str) and step[0] != 'EACH OF' else step
        if step[0] == 'EACH OF':
            for st in step[2]:
                for m in st: out.append(nm(g, m) if m[0] != 'EACH OF' else '...')
            break
        for m in step:
            out.append(label(g, seat, m, names(g, seat)) if m in [x for x, _ in C.legal(g)] else str(m)); C.apply(g, m)
    return '; '.join(out)
def nm(g, m):
    ids = {}
    for s in g.seats:
        for p in s.floor + s.fixtures: ids[p.id] = p.card.name
        for i, c in s.hand + s.discard + s.library: ids.setdefault(i, c.name)
    return ' '.join(str(ids.get(x, x)) if not isinstance(x, tuple) else '>' + ','.join(ids.get(y, y) for y in x) for x in m)
if __name__ == '__main__':
    M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(sys.argv[2]))}
    kind = sys.argv[4]; n = int(sys.argv[5]) if len(sys.argv) > 5 else 5; skip = int(sys.argv[6]) if len(sys.argv) > 6 else 0
    for r in map(json.loads, open(sys.argv[3])):
        if not (kind == 'sure' and r['sure'] and not r['won'] or kind == 'dead' and r.get('stop')): continue
        if skip: skip -= 1; continue
        if n == 0: break
        n -= 1
        m = M[r['seed'], r['da'], r['db'], r['A']]
        f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
        for x in m['moves'][:r['at']]: C.apply(f, fz(x))
        seat = r['seat']; print('=====', r['seed'], r['da'], 'v', r['db'], 'seat', seat, 'winner of the match', r['w'], 'nodes', r['n'], 'far', r['far']); show(f, seat)
        if r['sure']: print('  SURE:', said(f, fz(r['sure']), seat))
        if r.get('stop'): print('  STOP:', said(f, fz(r['stop']), seat))
        print('  PLAYED:', end=' ')
        for x in m['moves'][r['at']:r['to']]:
            x = fz(x); w = C.to_move(f); print(('' if w == seat else 'THEY ') + label(f, w, x, names(f, w)), end='; '); C.apply(f, x)
        print(); print('  AFTER:'); 
        show(f, seat)
        if r.get('dead'): print('  THEY THEN:', said(f, fz(r['dead']), 1 - seat) if r['dead'] not in (['over'], ['by mine']) else r['dead'])
