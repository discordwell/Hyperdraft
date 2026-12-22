import sys, os; sys.path.insert(0, os.path.expanduser('~/lab/strong-clankers')); from guest import *
m, ch = open_('bulwark', 'ethos', 11); bots(m); n = 0
while m.ended is None:
    r = ch.report(); t0 = time.time(); w = thinking.think(ch, 1.0) if ch.worth_thinking() else ''; dt = time.time() - t0
    n += len(r) + len(w); 
    if m.game.state.turn in (7, 8): print(r, '\n\n', w, round(dt, 2))
    if m.game.state.turn == 7 and m.game.state.phase == 'main': print('TRY', ch.attempt(['build c1', 'weld c10 c30', 'end']))
    line = ch.weighed[1][0].line if w else [a for a in m.legal(ch.seat) if not a.disabled_reason][:1]
    ch.make([telling.short(x.id) for x in line]); bots(m)
print(n, 'characters in all', m.ended)
