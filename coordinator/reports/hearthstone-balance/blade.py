"""silly.py LEVEL N K: how often the bot does things a person would laugh at, with the places."""
import sys, os, random, collections, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from lab2 import *
from src.engine.hearthstone_core import *
def job(x):
    a, b, seed, lv = x; found = []; n = collections.Counter()
    def watch(g, mv):
        if g.phase != 'main' or g.ask: return
        i = g.seat; s, f = g.sides[i], g.sides[1 - i]; where = (a, b, seed, g.turn)
        if mv.kind == 'end':
            n['turns'] += 1
            wall = any(m.kw & TAUNT and not m.kw & STEALTH for m in f.board)
            if g.hero_ready(i) is None:
                n['weapon could'] += 1
                if not wall: found.append(('not swung: ' + s.weapon.key if s.weapon else 'no weapon, only Attack', where, list(s.blade), s.life + s.armor, f.life + f.armor, sorted(m.hp for m in f.board)))
            for m in s.board:
                if g.ready(i, m) is None and not wall and f.hero_id in g.prey(i, m):
                    if not any(x.down for x in f.hearth): found.append(('minion idle, hero open', where, m.d.name, s.life + s.armor, f.life + f.armor))
            if s.mana >= 3 and any(g.play_refusal(i, c) is None and c.d.kind == 'minion' for c in s.hand): found.append(('mana left, minion playable', where, s.mana, [c.d.name for c in s.hand], len(s.board)))
            if not s.tended and len(s.hearth) < 6 and s.hand: found.append(('no burn', where, len(s.hearth)))
        elif mv.kind == 'attack' and mv.src == s.hero_id:
            n['swung ' + (s.weapon.key if s.weapon else '-') + (' at hero' if mv.target == f.hero_id else ' at a minion')] += 1
        elif mv.kind in ('play', 'power', 'burn') and mv.target:
            own = mv.target == s.hero_id or any(m.id == mv.target for m in s.board)
            d = CARDS[s.cls] if mv.kind == 'power' else next(c.d for c in s.hand if c.id == mv.src)
            if own and (d.aim if mv.kind != 'burn' else d.ember_aim) == 'foe': found.append(('hurts its own', where, d.name))
            if not own and (d.aim if mv.kind != 'burn' else d.ember_aim) == 'own': found.append(('helps the enemy', where, d.name))
        elif mv.kind == 'play':
            d = next(c.d for c in s.hand if c.id == mv.src)
            if d.key in ('dawn','black_storm','rising_tide','all_burns','hammer_ring','cold_moon','ring_of_blades','last_one_standing','red_sky_dragon') and len(f.board) <= 1: found.append(('sweeper into ' + str(len(f.board)), where, d.name))
    g, st, tm = play(a, b, seed, lv, lv, watch)
    return found, n
if __name__ == '__main__':
    lv, n, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); r = random.Random(3); P = [('Rogue', x) for x in C if x != 'Rogue'] + [('Warrior', x) for x in C if x not in ('Warrior', 'Rogue')]; jobs = [(*P[s % len(P)], s + 500, lv) for s in range(n)]
    al = collections.defaultdict(list); N = collections.Counter()
    with Pool(k) as p:
        for f, m in p.imap_unordered(job, jobs):
            N.update(m)
            for x in f: al[x[0]].append(x[1:])
    print(n, 'matches', dict(N))
    for k, v in al.items():
        print(k, len(v))
        for x in random.Random(1).sample(v, min(7, len(v))): print('    ', x)
