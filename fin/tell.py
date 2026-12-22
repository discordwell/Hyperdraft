import random,sys,time
sys.path.insert(0,'~/wt/finance')
from src.table.match import Match
from src.table.game import Setup, table_game
from src.table import telling
G=table_game('finance')
seed=int(sys.argv[1]); a,b=sys.argv[2:4]
m=Match("1"*16,Setup('finance',(a,b),0,'regular',seed))
bot=G.bot('p0',a,'regular',5)
n=0
while m.mover is not None and n<400:
    n+=1
    if m.bot_to_move: m.foe_step(); continue
    moves=m.legal(); labels=[x.label for x in moves]
    assert len(set(labels))==len(labels),[l for l in labels if labels.count(l)>1]
    if m.ask()=='main' and m.game.turn in (5,9,13) and not m.game.fought and m.moves and '"end"' in str(m.steps[-1] if isinstance(m.steps,list) else ''): pass
    d=G.port.decision(m.game)
    mv=bot.decide(m.game,d,G.port)
    if n in (28,44,60):
        print(G.tell(m.board())); print()
        t=time.time(); 
        for l in G.lines(m.game,'p0',a,2.0,1): print('  LINE', '; '.join(x.label for x in l), 'chance' if l[-1].chance else '')
        print(round(time.time()-t,2))
        p=m.preview(mv.id); print('PREVIEW',mv.label,p.get('sure')); print(telling.changes(m.board(),p['board'])); G.tell(p['board'])
    m.act(mv.id) if m.act.__code__.co_argcount==2 else m.act(mv.id, None)
print(m.ended, n)
