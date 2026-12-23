import sys
sys.path.insert(0,'.')
from src.table.game import Setup, table_game
from src.table.match import Match
rules=table_game('pokemon'); you,foe=rules.first_match(); mine,theirs=rules.seat_for(you),rules.seat_for(foe); print(mine,theirs)
for seed in range(1,4):
    at=mine if mine is not None else 1-theirs if theirs is not None else seed%2
    m=Match('x',Setup('pokemon',(you,foe) if at==0 else (foe,you),at,'regular',seed))
    for _ in range(9):
        while m.bot_to_move: m.foe_step()
        b=m.board(); L=[x for x in m.legal() if not x.disabled_reason]
        print(seed,'turn',b['turn'],b['phase'],'hand',[b['cards'][i]['name'] for i in b['you']['hand']],'act',b['you']['active'] and b['cards'][b['you']['active']]['name'])
        for x in L[:14]: print('    ',x.kind,x.id,x.label,x.source,x.targets,x.placement)
        ps=[x for x in L if x.kind in('pick','part','bench','energy')] or L[-1:]
        m.act(ps[0].id)
