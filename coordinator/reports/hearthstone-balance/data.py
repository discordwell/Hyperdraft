"""data.py LEVEL N K OUT: plays N random pairings, writes features of every end of turn with who won."""
import sys, os, random, pickle, time
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import *
from src.engine.hearthstone_core import CARDS, SHIELD, TAUNT, WINDFURY, LIFESTEAL, POISON, STEALTH
from src.ai.hearthstone import bot as B
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lab import level
C = sorted(decks.CLASSES)

def side(g, i, own):
    s = g.sides[i]; L = s.life + s.armor; f = {}
    f['life_low'] = min(L, 10); f['life_mid'] = min(max(L - 10, 0), 10); f['life_high'] = min(max(L - 20, 0), 25)
    bodies = s.board
    f['n'] = len(bodies); f['atk'] = f['hp'] = f['shield'] = f['shield_atk'] = f['taunt'] = f['wind'] = f['steal'] = f['poison'] = f['stealth'] = f['frozen'] = f['worth'] = f['loud'] = f['zero'] = f['aura'] = f['big'] = 0
    for m in bodies:
        d = m.d; f['atk'] += m.atk; f['hp'] += m.hp; k = m.kw
        f['aura'] += g.attack_of(i, m) - m.atk
        if k & SHIELD: f['shield'] += 1; f['shield_atk'] += m.atk
        if k & TAUNT: f['taunt'] += 1
        if k & WINDFURY: f['wind'] += m.atk
        if k & LIFESTEAL: f['steal'] += m.atk
        f['poison'] += bool(k & POISON); f['stealth'] += bool(k & STEALTH); f['frozen'] += m.atk if m.frozen else 0
        f['worth'] += d.worth; f['loud'] += d.spell_damage; f['zero'] += m.atk == 0 and not d.worth
    n = len(s.hearth)
    for k in range(9): f[f'st{k+1}'] = n > k
    f['trap'] = sum(x.down for x in s.hearth); f['glow'] = sum(not x.down and (x.card.d.glow is not None or x.card.d.glow_aura is not None) for x in s.hearth)
    f['hcost'] = sum(x.card.d.cost for x in s.hearth); f['hless'] = sum(min(x.card.less, x.card.d.cost) for x in s.hearth)
    f['hand'] = min(len(s.hand), 8); f['hand_over'] = max(0, len(s.hand) - 8)
    if own:
        f['cardcost'] = sum(min(c.d.cost, 9) for c in s.hand); f['handless'] = sum(c.less for c in s.hand)
        f['late'] = sum(max(0, c.d.cost - c.less - n - 2) for c in s.hand); f['heldtrap'] = sum(c.d.is_trap for c in s.hand)
    f['weapon'] = s.blade[0] * min(s.blade[1], 3) if s.weapon else 0
    f['dim'] = min(s.dim, n); f['decklow'] = max(0, 8 - len(s.deck)); f['decklow4'] = max(0, 4 - len(s.deck)); f['tired'] = s.tired
    return f

def rows(g, me):
    a, b = side(g, me, True), side(g, 1 - me, False)
    x = {'me_' + k: float(v) for k, v in a.items()}; x.update({'foe_' + k: float(v) for k, v in b.items()})
    hit = B.reach(g, 1 - me); left = g.sides[me].life + g.sides[me].armor - hit
    x['dead'] = float(left <= 0); x['near'] = float(max(0, 7 - left)) if left > 0 else 0.0
    hit = B.reach(g, me); left = g.sides[1 - me].life + g.sides[1 - me].armor - hit
    x['kill'] = float(left <= 0); x['close'] = float(max(0, 7 - left)) if left > 0 else 0.0
    x['turn'] = float(g.turn)
    for c in C: x['my' + c] = float(g.sides[me].cls == c); x['his' + c] = float(g.sides[1 - me].cls == c)
    x['value'] = B.value(g, me, frozenset(c.id for c in g.sides[me].hand))
    return x

def job(x):
    a, b, seed, lv = x
    g = new_game((decks.deck(a), decks.deck(b)), seed); bots = [B.Bot(i, level(lv), random.Random(seed * 7 + i)) for i in (0, 1)]; out = []
    while not g.over and g.turn < 120:
        i = g.seat; mv = bots[i].move(g)
        if mv.kind == 'end' and g.phase == 'main': out.append((i, rows(g, i)))
        g.do(mv)
    return seed, [(r, float(g.winner == i)) for i, r in out if g.winner is not None]
if __name__ == '__main__':
    lv, n, k, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    r = random.Random(77); jobs = [(*r.sample(C, 2), 500000 + s, lv) for s in range(n)]; t = time.time(); R = []
    with Pool(k) as p:
        for x in p.imap_unordered(job, jobs, 2):
            R.append(x)
            if time.time() - t > 500: break
        pickle.dump(R, open(out, 'wb')); print(len(R), 'games', sum(len(x[1]) for x in R), 'rows', time.time() - t); sys.stdout.flush(); os.system(f'pkill -9 -P {os.getpid()}')
