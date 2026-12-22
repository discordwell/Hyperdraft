import sys,random,time,json,tempfile
sys.path.insert(0,"/tmp/look-keep")
from pathlib import Path
from src.table import store
from src.table.game import table_game
from src.table.match import Match
from tests.table.test_match import GAMES, begin, walk
out=Path(tempfile.mkdtemp(dir="/tmp/look-keep-scratch"))
J=lambda x: json.loads(json.dumps(x))
for g in GAMES:
    n=bad=un=0; t0=time.time()
    for seed in range(3):
        m=begin(g,60+seed); rng=random.Random(seed)
        while m.ended is None and len(m.moves)<120 and time.time()-t0<50:
            walk(m,rng,4)
            if m.ended: break
            store.save(m,out); f=out/f"{m.id}.json"; r=json.loads(f.read_text()); r["log"]=["zz"]; f.write_text(json.dumps(r))
            s,_=store.load(m.id,out)
            foe=next(x for x in m.seats if x!=m.you)
            un+= J(m.rules.unseen(m.game,m.you,foe))!=J(s.rules.unseen(s.game,s.you,foe))
            for a in [a for a in m.legal() if not a.disabled_reason][:12]:
                n+=1; x,y=J(m.preview(a.id)),J(s.preview(a.id))
                if x!=y: bad+=1; 
                if x!=y and bad<3: print(g,a.id,[k for k in x if x[k]!=y.get(k)], x.get("sure"),y.get("sure"))
            del_=out/f"{m.id}.json"
    print(f"{g:12} previews {n} differ {bad}, unseen differ {un}",flush=True)
