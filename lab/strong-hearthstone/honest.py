"""honest.py FILE OUT PROCS SECS EVERY   what play-outs of several kinds say of positions of recorded matches (the end of a turn, dealt again), and who won.
Run in a compiled copy. One line a position: who won for the mover, turn, then for each kind the mean of 8 deals and the ms a try."""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import judge, Judge
from src.ai.hearthstone.port import redeal
Move = C.Move
KINDS = json.loads(os.environ.get('KINDS') or '''{"judge":[0],"q2":[1],"q4":[3],"q6":[5],"e200":[3,200,4],"e600":[3,600,4],"e300w":[3,300,8],"w2":[3,0,0,2,120],"w2e":[3,200,4,2,120],"w2s":[2,200,4,2,120]}''')
W = judge(); DEALS = int(os.environ.get('DEALS', 8))
def one(m):
    out = []; rng = random.Random(m['seed'])
    g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed'])
    for mv in m['moves']:
        mv = Move(*mv)
        if mv.kind == 'end' and g.phase == 'main' and rng.random() < 1 / EVERY:
            me = g.active; r = {}
            for k, (ahead, *more) in KINDS.items():
                t = time.process_time(); tot = 0.0
                for n in range(DEALS):
                    w = g.clone(); redeal(w, me, random.Random(n))
                    if ahead: w.do(mv); tot += (B.carried_on(w, me, W, ahead, *more) if not w.over else W.chance(w, me))
                    else: tot += W.chance(w, me)
                r[k] = (round(tot / DEALS, 4), round(1000 * (time.process_time() - t) / DEALS, 3))
            out.append(dict(seed=m['seed'], last=m['turn'], cls=(m['da'], m['db'])[me], won=float(m['w'] == me) if m['w'] is not None else .5, turn=g.turn, r=r))
        g.do(mv)
    return out
EVERY = float(sys.argv[5]) if len(sys.argv) > 5 else 4
if __name__ == '__main__':
    ms = [json.loads(l) for l in open(sys.argv[1])]; random.Random(1).shuffle(ms); end = time.time() + float(sys.argv[4])
    with Pool(int(sys.argv[3])) as p, open(sys.argv[2], 'w') as fo:
        for rows in p.imap_unordered(one, ms):
            for r in rows: fo.write(json.dumps(r) + '\n')
            fo.flush()
            if time.time() > end: p.terminate(); break
