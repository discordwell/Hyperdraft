import sys, os; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
from src.ai.clankers.port import deal_hidden, parse, SEND_ALL
from src.ai.clankers import bot as B
m, ch = open_('forge', 'mirth', 11); bots(m); R = m.rules
tot = [0, 0, 0]
while m.ended is None:
    s = m.game.state; me = C.SEATS.index(ch.seat)
    if ch.worth_thinking():
        t0 = time.process_time(); lines = R.lines(m.game, ch.seat, ch.deck, 1.2, 5); tl = time.process_time() - t0
        t0 = time.process_time(); N = 60
        for k in range(N): R.try_line(m.game, ch.seat, lines[k % len(lines)], k)
        a = (time.process_time() - t0) / N
        b = B.Bot(ch.seat, B.HARD, random.Random(1)); t0 = time.process_time(); c0 = 0
        for k in range(N):
            w = C.clone(s); w.log = None; deal_hidden(w, me, random.Random(k)); b._play(w, [x.id for x in lines[k % len(lines)]]); t1 = time.process_time(); B.play_on(w, me, random.Random(k), s.turn + 4); c0 += time.process_time() - t1
        c = (time.process_time() - t0) / N
        print(s.turn, s.phase, len(lines), 'lines in %.2f s;' % tl, 'a try: harness %.2f ms, core %.2f ms, of it playing on %.2f' % (1000*a, 1000*c, 1000*c0/N))
        line = lines[0]
    else: line = [a for a in m.legal(ch.seat) if not a.disabled_reason][:1]
    ch.make([telling.short(x.id) for x in line]); bots(m)
