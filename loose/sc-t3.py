import sys, os; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
from collections import Counter
from src.ai.core.fork import fork_for_seat
m, ch = open_('forge', 'bulwark', 7); bots(m)
port = m.rules.port; seed = 123
for t in range(3):
    t0=time.time(); print(thinking.think(ch, 4.0)[:1500]); print(round(time.time()-t0,2),'s')
    s = m.game.state; me = C.SEATS.index(ch.seat)
    print('true hand', sorted(s.names[x].name for x in s.seats[1-me].hand))
    line = ch.weighed[1][0].line
    for n in range(3):
        w = fork_for_seat(m.game, ch.seat, port, random.Random(seed+n)); print('  dealt', sorted(w.state.names[x].name for x in w.state.seats[1-me].hand))
        m.rules.play_line(w, ch.seat, line); d = port.decision(w); foe = C.SEATS[1-me]
        made = thinking.play_on(m, w, foe, m.rules.bot(foe, 'bulwark', 'regular', seed+n), time.monotonic()+5) if d and d.seat==foe else []
        print('     ', [x.label for x in made])
    ch.make([telling.short(x.id) for x in line])
    while m.mover == ch.seat and m.ended is None: ch.make([telling.short(x.id) for x in thinking.best(m.rules, m.game, ch.seat, ch.deck, 1.0, 5)[0].line])
    bots(m)
