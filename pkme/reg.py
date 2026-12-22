"""How Regular plays: reg.py OUT --other hard|regular|... [--bot regular[:deals=..]] [--seconds 55] [--procs 6] [--pairs all]
   reg.py --sum OUT...      The subject is seat x of each row."""
import sys, os, json, time, random, itertools, argparse, multiprocessing as mp
from collections import Counter, defaultdict
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts'))
sys.argv, ARGV = sys.argv[:1], sys.argv[1:]
import pokemon_lab as L
from src.ai.core.seeds import seed_for
from src.engine import pokemon_core as C
PORT, SEATS = L.PORT, L.SEATS

def looks(g, i):
    """What a card can have changed: hands without order, everything in play, the stadium."""
    def side(k):
        s = g.seats[k]
        return (sorted(s.hand), [(m.id, tuple(m.cards), tuple(m.energy), m.tool, m.damage, m.status, m.marks) for m in s.mons()], s.boost, len(s.deck))
    return side(i), side(1 - i), g.stadium

def one(a, b, seed, x, bots):
    match = L.registry.build_match(seed, a, b, *bots)
    g = match.game
    r = dict(a=a, b=b, seed=seed, x=x, dealt=0, taken=0, tm=0, tm_lost=0, nothing=Counter(), pulled=0, pulled_lost=0, turns_own=0, noatt=0, bare=0, bare_could=0, end_idle=0, played=Counter(), refuge=0, t1=Counter())
    f = 1 - x
    pend = None
    pulled = attacked = False
    first_att = None
    while (d := PORT.decision(g)) is not None and g.turn < L.LAST_TURN:
        i = SEATS.index(d.seat)
        if pend is not None and i == x and (g.asked is None or g.over) and g.mover == x:
            name, before = pend
            now = looks(g, x)
            if now == before: r['nothing'][name] += 1
            pend = None
        act = match.bots[d.seat].decide(g, d, PORT)
        mv = act.id.split('|')
        turn = g.turn
        s = g.seats[x]
        if i == x and g.asked is None:
            if mv[0] == 'play':
                n = g.cards[mv[1]].name
                r['played'][n] += 1
                if turn <= 2: r['t1'][n] += 1
                before = looks(g, x); before[0][0].remove(mv[1])
                pend = (n, before)
                if n.startswith('Technical'): r['tm'] += 1
                if n in ("Boss's Orders", 'Counter Catcher', 'Prime Catcher'): pulled = True
            if mv[0] == 'attack': attacked = True; first_att = first_att or turn
            if mv[0] in ('end', 'attack') and g.turn > 0:
                r['turns_own'] += 1
                if mv[0] == 'attack' and g.attacks(s.active)[int(mv[1])].name == 'Evolution': r['tm_used'] = r.get('tm_used', 0) + 1
                if mv[0] == 'end':
                    if not g.again: r['noatt'] += turn > 2
                    if pulled: r['pulled_lost'] += 1
                    if any(m[0] == 'attack' for m in C.moves(g)) and not g.again: r['end_idle'] += 1
                if not s.bench and turn > 1:
                    r['bare'] += 1
                    if any(m[0] == 'bench' or m[0] == 'play' and g.cards[m[1]].name in ('Nest Ball', 'Buddy-Buddy Poffin', 'Ultra Ball', 'Arven') for m in C.moves(g)): r['bare_could'] += 1
                if pulled: r['pulled'] += 1
                pulled = False
        PORT.apply(g, act)
        if pend is not None and (g.mover != x or g.over): pend = None
        for k in g.beats:
            if k['do'] in ('damage', 'counters') and 'on' in k:
                mine = k['on'] in g.seats[x].discard or any(k['on'] in m.cards for m in g.seats[x].mons())
                r['taken' if mine else 'dealt'] += k['n']
    r |= dict(won=None if g.winner is None else int(g.winner == x), cause=g.cause, turns=g.turn, prizes=6 - len(g.seats[x].prizes), theirs=6 - len(g.seats[f].prizes), first=int(g.first == x), att=first_att)
    return r

def work(ask, k):
    from src.ai.pokemon import bot as B
    if 'company' in ask.without: B.company = B.fetched = lambda *a, **k: None
    if 'waste' in ask.without: B.Bot.wasted = lambda self, g, m: False
    X, Y = L.maker(ask.bot), L.maker(ask.other)
    pairs = [(a, b) for a in L.D.DECKS for b in L.D.DECKS if a != b] if ask.pairs == 'all' else [tuple(p.split(':')) for p in ask.pairs.split(',')]
    random.Random(5).shuffle(pairs)
    until = time.time() + ask.seconds
    with open(ask.out, 'a') as out:
        i = k + ask.start
        while time.time() < until:
            a, b = pairs[(i // 2) % len(pairs)]
            seed, x = seed_for(23, 'reg', i // 2), i % 2
            i += ask.procs
            bots = (X(seed), Y(seed + 1)) if x == 0 else (Y(seed), X(seed + 1))
            out.write(json.dumps(one(a, b, seed, x, bots)) + '\n'); out.flush()

def add(files, by=True):
    M = [json.loads(l) for f in files for l in open(f)]
    groups = {'all': M}
    if by:
        for m in M: groups.setdefault((m['a'], m['b'])[m['x']], []).append(m)
    print(f"{'':11}  n  won% nopkm% dealt taken prizes theirs turns 1stAtt noAtt/t bare/t could/t TM TMused pull lost  idle   nothing a match")
    for name, G in groups.items():
        n = len(G); S = lambda k: sum(m.get(k) or 0 for m in G)
        T = S('turns_own')
        no = Counter()
        for m in G: no.update(m['nothing'])
        print(f"{name:11}{n:4}{100*S('won')/n:5.0f}{100*sum(m['cause']=='no_pokemon' and not m['won'] for m in G)/n:7.0f}{S('dealt')/n:6.0f}{S('taken')/n:6.0f}{S('prizes')/n:6.1f}{S('theirs')/n:6.1f}{S('turns')/n:7.1f}"
              f"{sum((m['att'] or m['turns']) for m in G)/n:6.1f}{S('noatt')/T:7.2f}{S('bare')/T:7.2f}{S('bare_could')/T:7.2f}{S('tm')/n:6.2f}{S('tm_used')/n:6.2f}{S('pulled')/n:6.2f}{S('pulled_lost')/n:5.2f}{S('end_idle')/n:6.2f}   {sum(no.values())/n:.2f} " + ', '.join(f'{k} {v/n:.2f}' for k, v in no.most_common(5)))
    print('low damage (<=60):', f"{100*sum(m['dealt']<=60 for m in M)/len(M):.1f} of 100; over by turn 8 and lost: {100*sum(m['turns']<=8 and not m['won'] for m in M)/len(M):.1f}")

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('out', nargs='*'); p.add_argument('--sum', action='store_true')
    p.add_argument('--bot', default='regular'); p.add_argument('--other', default='hard'); p.add_argument('--pairs', default='all')
    p.add_argument('--seconds', type=float, default=55); p.add_argument('--procs', type=int, default=6); p.add_argument('--start', type=int, default=0); p.add_argument('--without', default='')
    ask = p.parse_args(ARGV)
    if ask.sum: add(ask.out)
    else:
        ask.out = ask.out[0]; open(ask.out, 'w').close()
        ws = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
        [w.start() for w in ws]; [w.join() for w in ws]
        add([ask.out])
