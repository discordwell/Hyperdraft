"""random acts and the quick player over all decks on the compiled core: which calls does the compiler's typing refuse?"""
import sys,random,time,traceback,collections; sys.path.insert(0,'.')
from src.ai.minecraft import bot as B, registry as R
from src.engine import minecraft_core as C
D=sorted({p[0] for p in R.pairings()}); rng=random.Random(int(sys.argv[2])); bad=collections.Counter(); n=0; until=time.time()+float(sys.argv[1])
while time.time()<until:
    a,b=rng.choice(D),rng.choice(D); w=C.new_world((R.deck_list(a),R.deck_list(b)),rng.getrandbits(30)); n+=1; p=rng.random()
    try:
        while w.over is None and w.turn<70:
            if w.ask or rng.random()<p: C.apply(w,rng.choice(C.legal(w)))
            else:
                (B.quick if rng.random()<.7 else B.answer)(w)
            B.value(w,0)
    except Exception as e:
        tb=traceback.extract_tb(e.__traceback__); bad[(type(e).__name__,str(e)[:90],' < '.join(f'{f.filename.split("/")[-1]}:{f.lineno}' for f in tb[::-1][:3]))]+=1
print(n,'matches'); [print(v,k) for k,v in bad.most_common(20)]
