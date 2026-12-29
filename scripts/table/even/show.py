"""show.py ROWS.jsonl DECK [n] [least=24] [own<=4]: the turns with which DECK takes much at once: what stood, what was seen, what it did."""
import json, sys
f, deck, n, least, by = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
def side(x, hand): return ' '.join(f"{a}{'+' + '+'.join(g) if g else ''} {b}/{c}{f' D{d}' if d else ''}{' spent' if s else ''}{' new' if e else ''};" for a, b, c, d, s, e, g in x['floor']) + (f" [{', '.join(x['fix'])}]" if x['fix'] else '') + (f" hidden {len(x['hid'])}" if x['hid'] else '') + (f" | hand: {', '.join(x['hand'])}" if hand else f" | {len(x['hand'])} cards")
k = 0
for r in map(json.loads, open(f)):
    if 'err' in r or deck not in (r['a'], r['b']): continue
    i = 0 if r['a'] == deck else 1
    for T in r['T']:
        c = T['c']; fell = c[1 - i] - max(0, c[3 - i])
        if T['s'] == i and fell >= least and (T['t'] + 1) // 2 <= by and 'was' in T:
            k += 1
            if k > n: continue
            print(f"\n#{r['seed']} against {(r['a'], r['b'])[1 - i]}, own turn {(T['t'] + 1) // 2}, Rate {T['r']}, cash {T['was'][i]['cash']}: they {c[1 - i]} -> {c[3 - i]}, it {c[i]} -> {c[2 + i]}{' WON' if r['w'] == i else ' lost'} (match ends turn {(r['turn'] + 1) // 2})")
            print('  it  :', side(T['was'][i], True)); print('  they:', side(T['was'][1 - i], False))
            print('  does:', ', '.join(('' if m[0] == i else 'THEY ') + ' '.join(map(str, m[1:])) for m in T['m']))
print('\n', k, 'such turns')
