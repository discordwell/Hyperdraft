import sys, os, json; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
from src.ai.core.fork import fork_for_seat
from src.ai.core.seeds import seed_for
raw = open('/tmp/sc-m100.txt').read(); d = json.loads(raw[raw.index('{'):])
print(d.keys()); st = d['setup']; print(st)
m = Match("1"*16, Setup(st['game'], tuple(st['decks']), None, st['level'], st['seed'], st.get('options') or {}, st['guest']))
for mv in d['moves']:
    s = m.mover
    if s == m.guest and m.rules.hand.decision(m.game).kind != 'x':
        seed = seed_for(m.setup.seed, f"think:{len(m.log)}", 0); me = C.SEATS.index(s); g = m.game.state
        print(len(m.log), 'true', sorted(g.names[x].name for x in g.seats[1-me].hand))
        for n in range(3):
            w = fork_for_seat(m.game, s, m.rules.port, random.Random(seed+n)); print('     ', n, sorted(w.state.names[x].name for x in w.state.seats[1-me].hand))
    m.act(mv, s)
