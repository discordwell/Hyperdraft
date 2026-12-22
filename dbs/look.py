"""look.py A B seed level WORD: play like watch.py until a move's words hold WORD; then show how every option was weighed"""
import sys,random; sys.argv_=sys.argv[:]
sys.path.insert(0,'~/wt/draft-balance')
from src.engine import draft_core as D
from src.ai.draft.player import Player
from src.ai.draft.bot import Mind,LEVELS
from src.ai.draft.words import Words
from src.cards.cube.decks import listed
a,b,seed,lv,word=sys.argv[1:6]
g=D.new_game((listed(a),listed(b)),int(seed)); ps=[Player(s,LEVELS[lv],random.Random(int(seed)*2+s)) for s in (0,1)]; last=None
while g.over is None and g.turn<60:
    q=g.ask.seat; m=ps[q].move(g); w=Words(g,q).move(m)
    if word in w or word in str(m):
        print(g.turn,g.step,g.ask.kind,g.ask.prompt,g.ask.window,'chose',w)
        mind=Mind(g,q,LEVELS[lv],random.Random(1))
        for v,x in mind.ranked(D.moves(g) if g.ask.kind not in('attack','block') else [m]): print(round(v,2),Words(g,q).move(x))
        h=mind.after(mind.root,m); print(h.ask, [h.obj[i].card.name+('*' if h.obj[i].tapped else '') for i in h.bf if h.obj[i].ctl==q and not h.obj[i].card.land])
    g.log=[]; D.apply(g,m)
