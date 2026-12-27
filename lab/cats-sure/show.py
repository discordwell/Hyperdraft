import sys, json
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.engine import cat_house as E
import exact
src, counted = sys.argv[1:3]; only = int(sys.argv[3]) if len(sys.argv) > 3 else 0
ms = [json.loads(l) for l in open(src)]
def nm(h, m):
    if h.phase == E.PLACE: return E.PLACES[m]
    if m == E.PASS: return 'pass'
    s = h.cats[m >> 2]; return f"{s.name}({s.number}{s.breed[:3]})" + ('' if h.phase == E.ANSWER else '>' + E.PLACES[m & 3])
n = 0
for l in open(counted):
    r = json.loads(l)
    bad = r['sure'] and r['move'] not in r['sure']
    badd = r['alive'] and r['move'] not in r['alive']
    if not (bad or badd): continue
    if only and r['round'] < only: continue
    m = ms[r['match']]; h = R.build_match(m['seed'], m['a'], m['b'], lambda s: None, lambda s: None).game
    for mv in m['moves'][:r['ply']]: E.play(h, mv)
    me = r['me']; n += 1
    print(f"--- match {r['match']} ply {r['ply']} round {r['round']} {r['phase']} me={me} ({[m['a'], m['b']][me]} v {[m['a'], m['b']][1-me]}) score {E.score(h, me)}:{E.score(h, 1-me)} better {E.better(h, me)}:{E.better(h, 1-me)} next {h.next[me]}:{h.next[1-me]} final {m['score'][me]}:{m['score'][1-me]}", 'SURE missed' if bad else 'DEAD')
    for s, who in ((me, 'mine'), (1 - me, 'their')):
        print('  ', who, [[h.cats[c].name for c in p] for p in h.lie[s]], 'holds', E.holds(h, s))
    print('   hand', [f"{h.cats[c].name}({h.cats[c].number}{h.cats[c].breed[:3]})" for c in h.hand[me]], '| theirs', [h.cats[c].name + ('' if h.seen[me] >> c & 1 else '?') for c in h.hand[1 - me]], '| pool', [f"{h.cats[c].name}({h.cats[c].number}{h.cats[c].breed[:3]})" for c in E.unknown(h, me)])
    if h.trick.lead is not None: print('   lead', h.cats[h.trick.lead].name, E.PLACES[h.trick.place], 'answer', h.trick.answer and h.cats[h.trick.answer].name)
    print('   sure', [nm(h, x) for x in r['sure']], '\n   PLAYED', nm(h, r['move']))
    # how much of all deals and plays of theirs does the played move win against? random deals, both open and best
    w = tot = 0
    for d in exact.deals(h, me):
        v = d.copy(); E.play(v, r['move'])
        def winning(h):
            if h.phase == E.OVER: return E.score(h, me) > E.score(h, 1 - me)
            mine = E.to_move(h) == me
            for q in E.legal(h):
                x = h.copy(); E.play(x, q)
                if winning(x) == mine: return mine
            return not mine
        if r['round'] < 9 and tot >= 12: break
        w += winning(v); tot += 1
    print('   played move wins in', w, 'of', tot, 'open deals')
print(n)
