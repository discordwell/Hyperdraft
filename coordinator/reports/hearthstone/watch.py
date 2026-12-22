"""watch.py DECK_A DECK_B seed [level_a level_b]: one match move by move."""
import sys; sys.path.insert(0,'$LEAD/reports/hearthstone')
from sim import *
from src.ai.hearthstone.port import HearthPort, Hearth
P=HearthPort(False)
a,b,seed=sys.argv[1],sys.argv[2],int(sys.argv[3]); la,lb=(sys.argv[4:6]+['hard','hard'])[:2] if len(sys.argv)>4 else('hard','hard')
bots=[B.Bot(0,la,random.Random(1)),B.Bot(1,lb,random.Random(2))]
BRIEF='brief' in sys.argv; G=[None]; T=[0,0,0]
def show(g):
    if BRIEF:
        print('   '+' || '.join(f"{s.cls[:4]} {s.life}+{s.armor} h{len(s.hand)} d{len(s.deck)} fire[{', '.join(('*' if x.down else '')+x.card.d.name+f':{max(0,x.card.d.cost-x.card.less)}' for x in s.hearth)}] board[{', '.join(f'{m.d.name} {g.attack_of(i,m)}/{m.hp}' for m in s.board)}]" for i,s in enumerate(g.sides))); return
    for i in (1,0):
        s=g.sides[i]
        print(f"   {s.cls:8} life {s.life}+{s.armor} deck {len(s.deck)} hand[{', '.join(c.d.name+(f'(-{c.less})' if c.less else '') for c in s.hand)}] hearth[{', '.join(('*' if x.down else '')+x.card.d.name for x in s.hearth)}]"+(f" weapon {s.blade}" if s.weapon else '')+(f" dim {s.dim}" if s.dim else ''))
        print('       ', ' | '.join(f"{m.d.name} {g.attack_of(i,m)}/{m.hp}" for m in s.board))
def watch(g,mv):
    if G[0]!=g.turn:
        G[0]=g.turn; print(f"--- turn {g.turn} {g.sides[g.active].cls} mana {g.sides[g.active].mana}  value {B.value(g,g.active,None):.1f}"); show(g)
    print('    >',P._label(g,mv))
t=time.time(); g=play(a,b,seed,bots,watch=watch); show(g); print('winner',g.winner,g.cause,'turns',g.turn,f'{time.time()-t:.1f}s')
