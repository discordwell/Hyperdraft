import sys,random,time,json,tempfile,logging
sys.path.insert(0,"/tmp/look-keep")
from pathlib import Path
from src.table import store
from src.table.game import table_game
from tests.table.test_match import GAMES, begin, walk
out=Path(tempfile.mkdtemp(dir="/tmp/look-keep-scratch"))
for g in GAMES:
    m=begin(g,3); rng=random.Random(1); ts=[]; big=0
    t0=time.time()
    while m.ended is None and len(m.moves)<400 and time.time()-t0<60:
        walk(m,rng,5)
        t=time.perf_counter(); store.save(m,out); ts.append(time.perf_counter()-t)
        big=max(big,(out/f"{m.id}.json").stat().st_size)
    print(f"{g:12} moves {len(m.moves):4} steps {sum(len(s) for s in m.seen.values()):4} json max {big/1e3:7.1f}K steps {(out/(m.id+'.steps')).stat().st_size/1e3:7.1f}K save mean {1e3*sum(ts)/len(ts):6.1f} max {1e3*max(ts):6.1f} ms over={m.ended is not None} posnone={json.loads((out/(m.id+'.json')).read_text())['position'] is None}",flush=True)
