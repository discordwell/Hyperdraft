import os, random, sys, time
tree="~/wt/printed-draft"; sys.path[:0]=[tree,"/tmp/pd/duel"]; os.chdir(tree)
from src.engine import draft_core as D
from src.cards.cube.decks import DECKS
from src.ai.draft import registry
from src.ai.draft.player import Player as New
from oldbot.player import Player as Old
names=list(DECKS); t0=time.time(); k=0; T=[0.,0.]; n=0; g_n=0
while time.time()-t0<240:
    k+=1; r=random.Random(k+77000); g=D.new_game([registry.deck_list(r.choice(names)),registry.deck_list(r.choice(names))],k); N=[New(s,"hard",random.Random(k)) for s in(0,1)]; O=[Old(s,"hard",random.Random(k)) for s in(0,1)]; g_n+=1
    while g.over is None and g.turn<60:
        s=g.ask.seat; pair=[(0,N),(1,O)]; pair=pair if n%2 else pair[::-1]; got={}
        for w,P in pair:
            t=time.process_time(); got[w]=P[s].move(g); T[w]+=time.process_time()-t
        n+=1; D.apply(g, got[0])
print(g_n,"matches",n,"moves; ms a move new %.1f old %.1f"%(1000*T[0]/n,1000*T[1]/n))
