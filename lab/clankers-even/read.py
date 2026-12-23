"""read.py ROWS.jsonl DECKA DECKB N [skip]   N matches of a pairing from the rows, played again and told in words, short"""
import json, sys, types
sys.path.insert(0, '$LEAD/reports/even')
import clankers as G
C = G.C
def floor(s, i):
    q = s.seats[i]; ps = C.powers(s, i)
    return f"{q.core.ai:8}{q.life:3} | " + '; '.join(f"{r.card.name} {p}/{C.body(r)}{'' if r.ready else 'x'}" + (f"[{', '.join(f'{x.card.name}' for x in r.parts)}]" if r.parts else '') for r, p in zip(q.floor, ps)) + (' + ' + ', '.join(m.card.name for m in q.machines) if q.machines else '')
T = [None]
def do(s, m):
    i, k = C.to_move(s)
    if k == 'mulligan':
        if m[0] == 'keep': print(f"{s.seats[i].core.ai} keeps", ', '.join(s.names[x].name for x in s.seats[i].hand))
        return C.do(s, m)
    if T[0] != (id(s), s.turn):
        T[0] = (id(s), s.turn); a = s.active; q = s.seats[a]
        print(f"\nturn {s.turn} {q.core.ai} compute {q.compute}; hand {', '.join(s.names[x].name for x in q.hand)}\n  {floor(s, 0)}\n  {floor(s, 1)}" + (f"\n  yard: {', '.join(p.card.name for p in s.yard)}" if s.yard else ''))
    if m[0] not in ('send', 'end'): print('   ', '' if i == s.active else '  < ', C.label(s, m), end='')
    life = [q.life for q in s.seats]; C.do(s, m)
    if m[0] not in ('send', 'end'): print(''.join(f"  [{s.seats[j].core.ai} {life[j]}->{s.seats[j].life}]" for j in (0, 1) if s.seats[j].life != life[j]))
G.C = types.SimpleNamespace(**{k: getattr(C, k) for k in dir(C) if not k.startswith('__')}); G.C.do = do
f, a, b, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); skip = int(sys.argv[5]) if len(sys.argv) > 5 else 0
R = [r for r in map(json.loads, open(f)) if {r['a'], r['b']} == {a, b}][skip:skip + n]
for r in R:
    print('\n' + '=' * 30, r['seed'], r['a'], 'v', r['b'], 'begins', r['a'] if r['first'] == 0 else r['b'])
    x = G.play(r['seed'], ((r['a'], G.listed(r['a'], r['da']) if hasattr(G, 'listed') else G.DECKS[r['a']]), (r['b'], G.DECKS[r['b']])), {}, r['first'], r['level'])
    print('WON', r['a'] if x['w'] == 0 else r['b'], 'turn', x['turn'], x['cause'], x['life'], '(before:', 'same' if x['w'] == r['w'] else 'the other', ')')
