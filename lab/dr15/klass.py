"""klass.py <out> <secs> <procs> <from>: Hard against Hard with drafted decks. Every attack after which the attacker had lost more than the other side and stood there
with at most one creature, although it had two or more: played on 60 times by the quick player from the attack and from no attack, in the same deals."""
import sys, json, os, random, time, multiprocessing as mp
sys.path.insert(0, os.environ.get('TREE', os.getcwd())); sys.path.insert(0, os.path.join(sys.path[0], 'scripts/cube'))
from play import drafted, whole, R
from src.engine import draft_core as D
from src.ai.draft import quick, combat
from src.ai.draft.player import Player
END = time.time() + float(sys.argv[2])
def side(g, s):
    vw = D.view(g)
    return {u.id: round(u.worth, 2) for u in combat.units(g, [i for i in g.bf if g.obj[i].ctl == s and i in vw and g.obj[i].card.creature])}
def chance(g, seat, group, n=60):
    won = 0.0
    for k in range(n):
        w = D.clone(g); w.log = None; w.quiet = seat
        D.redeal(w, seat, random.Random(k)); D.apply(w, ('attack', group))
        won += quick.play_out(w, seat, random.Random(k), 40)
    return won / n
def job(seed):
    if time.time() > END: return None
    decks = [whole(*d[:2]) for d in drafted(seed, R.SIZE, R.TAKE)]; i, j = random.Random(seed).sample(range(4), 2)
    g = D.new_game((decks[i], decks[j]), seed, (None, None))
    ps = [Player(s, 'hard', random.Random(seed * 2 + s), time.process_time) for s in (0, 1)]
    out, at, attacks = [], None, 0
    while g.over is None and g.turn < 100:
        a = g.ask; s = a.seat; m = ps[s].move(g)
        if at and (g.turn != at['turn'] or a.kind == 'main'):
            was, now = at['sides'], [side(g, 0), side(g, 1)]; me = at['seat']
            lost = [sum(v for k, v in was[x].items() if k not in g.bf or g.obj[k].ctl != x) for x in (0, 1)]
            hit = at['life'][1 - me] - g.life[1 - me]
            mine = len([k for k in was[me] if k in g.bf])
            row = {'seed': seed, 'turn': at['turn'], 'group': at['names'], 'lost': round(lost[me], 2), 'took': round(lost[1 - me], 2), 'hit': hit, 'left': mine, 'had': len(was[me]), 'theirs': len(was[1 - me]), 'life': at['life']}
            if len(was[me]) >= 2 and mine <= 1 and lost[me] > lost[1 - me]:
                row['chance'] = [round(chance(at['g'], me, at['group']), 3), round(chance(at['g'], me, tuple(D.must_attack(at['g']))), 3)]
            out.append(row); at = None
        if a.kind == 'attack' and m[0] == 'attack' and m[1]:
            h = D.clone(g); h.log = None
            at = {'g': h, 'turn': g.turn, 'seat': s, 'group': tuple(m[1]), 'names': [g.obj[i].card.name for i in m[1]], 'sides': [side(g, 0), side(g, 1)], 'life': list(g.life)}
        g.log = []
        D.apply(g, m)
    return out
if __name__ == '__main__':
    n = int(sys.argv[4])
    with mp.Pool(int(sys.argv[3])) as p, open(sys.argv[1], 'w') as f:
        for rows in p.imap_unordered(job, range(n, n + 400)):
            if rows is None: continue
            f.write(json.dumps(rows) + '\n'); f.flush()
