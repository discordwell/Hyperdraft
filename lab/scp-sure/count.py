"""TREE=t0 python count.py DIR OUT [PROCS]   for every turn of the kept matches: was there a sure win, was it taken; did a death in sight stand at its end, and could it have been stopped"""
import base, sys, glob, pickle, json, time, os, multiprocessing as mp
import exact as X
from base import *
def one(f):
    r = pickle.load(open(f, 'rb')); S = r['steps']; out = []; t0 = time.time(); i = 0
    while i < len(S):
        d = S[i][0]; turn, seat = d['turn'], d['seat']; e = i
        while e < len(S) and S[e][0]['turn'] == turn: e += 1
        mine = [n for n in range(i, e) if S[n][1] == seat]; won = e == len(S) and r['over'][0] == seat; lost = e == len(S) and not won
        u = dict(k=r['k'], decks=r['decks'], turn=turn, seat=seat, first=i, won=won, lost=lost, moves=[X.say(up(S[n][0]), S[n][2]) if S[n][1] == seat else '(' + X.say(up(S[n][0]), S[n][2]) + ')' for n in range(i, e)])
        # sure wins, at the start and at each later decision of the turn
        for n in mine:
            ok, line, short = X.sure(up(S[n][0]), seat)
            if short: u['short'] = 1
            if ok: u['win'] = n - i; u['line'] = line; break
        # their answers inside it
        for n in range(i, e):
            if S[n][1] != seat:
                ok, line, short = X.sure(up(S[n][0]), 1 - seat)
                if ok: u['answer'] = n - i; u['aline'] = line; u['atook'] = e == len(S) and r['over'][0] != seat; break
        if not won and 'win' not in u:
            a = None if lost else X.dead(X.turned(X.sight(up(S[e][0]), seat, seat), 1 - seat))
            u['dead'] = bool(a and a[0]); u['how'] = a and a[1]; last = up(S[e][0]) if not lost else None
            if lost and mine:  # by its own last move: into a lie it knew?
                w = up(S[mine[-1]][0]); w.do(S[mine[-1]][2])
                if w.over is None and w.run and w.run.place and w.cells[w.run.place].card in w.seen and X.sure(w, 1 - seat)[0] and X.stop(up(S[mine[-1]][0]), seat, 300)[0]:
                    u['dead'] = True; u['how'] = ['a known lie']; u['stop'] = mine[-1] - i; u['sline'] = ['anything else']
            for n in mine:
                now = up(S[n][0]); p = X.passed(now, seat); u['tests'] = u.get('tests', 0) + 1
                if p is None: continue
                threat = X.dead(p) if p.over is None else (p.over[0] != seat, ['at once'])
                if threat[0]:  # in sight at this decision: can it be stopped from here?
                    u.setdefault('threat', n - i); u['how'] = u['how'] or threat[1]
                    ok, line, short = X.stop(now, seat, 300)
                    if ok: u['stop'] = n - i; u['sline'] = line; break
                    if short: u['sshort'] = 1
                elif u['dead'] and 'own' not in u:  # not in sight yet: does it stand there all the same, for whoever knows what was turned up later?
                    if last is not None: now.seen |= {c.card for c in now.cells if c.card in last.seen}
                    if not X.dead(X.passed(now, seat))[0]: u['own'] = u['stop'] = n - i; u['sline'] = ['(no threat before its own moves)']; break
        out.append(u); i = e
    return dict(k=r['k'], decks=r['decks'], over=r['over'], turns=out, secs=round(time.time() - t0, 1))
def tell(R):
    U = [u for r in R for u in r['turns']]
    for name, seat in (('guards', 0), ('thieves', 1), ('both', None)):
        V = [u for u in U if seat is None or u['seat'] == seat]
        W0 = [u for u in V if u.get('win') == 0]; W = [u for u in V if 'win' in u]; T = [u for u in V if 'stop' in u]; H = [u for u in V if u.get('dead') and 'stop' not in u]
        print(f"{name}: {len(V)} turns; sure win at the start {len(W0)}, taken {sum(u['won'] for u in W0)}; at some point {len(W)}, taken {sum(u['won'] for u in W)}; death that could be stopped {len(T)}, stopped {sum(not u['dead'] and not u['lost'] for u in T)}; dead with no way found {len(H)}")
    A = [u for u in U if 'answer' in u]; print('answers in their turn that surely win', len(A), 'taken', sum(u['atook'] for u in A), '| short', sum('short' in u for u in U), 'sshort', sum('sshort' in u for u in U), '| lost in own turn', sum(u['lost'] for u in U))
if __name__ == '__main__':
    F = sorted(glob.glob(sys.argv[1] + '/*.pkl')); done = set()
    if os.path.exists(sys.argv[2]): done = {json.loads(l)['k'] for l in open(sys.argv[2])}
    F = [f for f in F if int(os.path.basename(f)[:-4]) not in done]; t0 = time.time()
    with mp.Pool(int(sys.argv[3]) if len(sys.argv) > 3 else 1) as pool, open(sys.argv[2], 'a') as o:
        for r in pool.imap_unordered(one, F): o.write(json.dumps(r) + '\n'); o.flush()
    R = [json.loads(l) for l in open(sys.argv[2])]; print(len(R), 'matches', round(time.time() - t0), 's; slowest', max(r['secs'] for r in R)); tell(R)
