import sys; sys.path.insert(0,'~/wt/scp')
exec(open('/tmp/scp12_t.py').read().split("if __name__")[0])
from src.ai.scp.bot import *; from src.ai.scp.port import PORT
for acts in (2,4):
  for ahead in (4,8,14):
    s=a(); s.acts=acts; thief={**quick.THIEF,'store':1.0}
    m,vs=think(s,0,random.Random(1),replace(HARD,tries=4000,ahead=(ahead,ahead)),thief=thief)
    print(acts,ahead,', '.join(f"{mv[0]}:{s.cards[mv[1]].key if len(mv)>1 and mv[0]!='heat' else ''}:{mv[-1]} {v:.3f}" for v,mv in vs[:5]),'| office:', [f"{s.cards[mv[1]].key} {v:.3f}" for v,mv in vs if mv[0]=='door' and mv[2]==0])
