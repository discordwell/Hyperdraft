import sys,time,json
sys.path.insert(0,'~/wt/draft')
from tests.draft.scene import Scene
from src.ai.draft.port import DraftGame, HAND, SEATS
from src.table.games import _draft_board as view
from src.table.games.draft import GAME
from src.engine import draft_core as D
sc=json.load(open('/tmp/d/scenes.json'))
def game(n):
    sp=dict(sc[str(n)]); sp.pop('note'); tt=sp.pop('their_turn',0); script=sp.pop('script',[]); s=Scene(**sp); g=s.g
    for name,at in script:
        s.cast(name); s._unblocked(); s.do(('pick',s.id(at))) if g.ask.kind!='main' else None
        while g.stack or g.ask.kind!='main': D.apply(g,D.PASS)
   
    if tt: g.active,g.step,g.ask,g.passed=1,'main1',None,0; D.advance(g)
    return DraftGame(g,(0,))
def legal(G): d=HAND.decision(G); return {a.id:a for a in HAND.legal(G,d)}
def do(G,id): 
    a=legal(G)[id]; assert not a.disabled_reason,a.disabled_reason; r=GAME.hand.apply(G,a); assert r.ok,r
    return [ (h.kind,h.label,h.board and h.board['foe']['life']) for h in G.told.pop('p1',[])] if hasattr(G,'told') else None
if __name__=='__main__':
    for n in (2,3,6,8):
        G=game(n); do(G,'send_all'); t=time.time(); b=view.board(G,SEATS[0]); print(n,round((time.time()-t)*1000,1),'ms',b['combat']['result'],[ {k:v for k,v in l.items() if k not in('at',)} for l in b['combat']['lanes']])
        print(do(G,'go:attack')); print({k:(v.label,v.disabled_reason) for k,v in legal(G).items()})
        b=view.board(G,SEATS[0]); print(b['combat'] and b['combat']['result'])
