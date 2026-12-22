"""random and quick players over drafted decks in the compiled tree: which calls does the compiler's typing refuse?"""
import sys,random,time,traceback,collections; sys.path[:0]=['.','scripts/cube']
from play import drafted, whole
from src.ai.draft import quick
from src.engine import draft_core as D
rng=random.Random(int(sys.argv[2])); bad=collections.Counter(); n=0; until=time.time()+float(sys.argv[1]); hard=len(sys.argv)>3
from src.ai.draft.player import Player
while time.time()<until:
    pods=[whole(a,b) for a,b,_ in drafted(rng.getrandbits(30),14,2,1.5,(rng.choice(('hard','regular')),))]
    for _ in range(12):
        g=D.new_game(tuple(rng.sample(pods,2)),rng.getrandbits(40)); n+=1; p=rng.random()*.6
        ps=[Player(i,'regular',random.Random(1),time.monotonic) for i in (0,1)]
        try:
            while g.over is None and g.turn<60:
                a=g.ask
                if rng.random()<p and a.kind not in('attack','block'):
                    ms=D.moves(g); m=rng.choice(ms)
                else: m=ps[a.seat].move(g) if hard else quick.move(g,rng)
                D.apply(g,m)
        except Exception as e:
            tb=traceback.extract_tb(e.__traceback__); bad[(type(e).__name__,str(e)[:90],' < '.join(f'{f.filename.split("/")[-1]}:{f.lineno}' for f in tb[::-1][:3]))]+=1
print(n,'matches'); [print(v,k) for k,v in bad.most_common(20)]
