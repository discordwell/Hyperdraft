"""Round trip: play with bots, at each move write, read back, write again; compare text, board, moves. Time and size."""
import sys, time, json, random, tempfile, statistics as st
from pathlib import Path
from src.table import keep, store
from src.table.match import Match
from src.table.game import Setup, table_game
from tests.table.test_match import begin, enabled
from src.engine import faults
games=sys.argv[2].split(',') if len(sys.argv)>2 else ("cats", "hearthstone", "yugioh", "draft", "depths", "scp", "clankers", "pokemon", "finance", "minecraft", "kindling","mtg")
tmp=Path(tempfile.mkdtemp())
for g in games:
    rules=table_game(g); w=[];r=[];z=[];sv=[]; un=0; bad=0; n=0; kinds=set()
    t=time.time(); shared=rules.printed() and rules._shared; tp=time.time()-t
    for seed in range(int(sys.argv[1])):
        m=begin(g,seed); m.id='%016x'%seed; rng=random.Random(seed)
        for _ in range(60):
            if m.ended is not None: break
            if m.bot_to_move: m.foe_step()
            else: m.act(rng.choice(enabled(m)).id)
            t=time.perf_counter(); store.save(m,tmp); sv.append(time.perf_counter()-t)
            n+=1
            t=time.perf_counter(); p=rules.position(m.game); w.append(time.perf_counter()-t)
            if not p['position']:
                un+=1; continue
            z.append(len(p['position']))
            for k in json.loads(p['position'])[0]: kinds.add(k[1])
            t=time.perf_counter(); back=keep.read(p['position'],shared,m.game); rules.stood(back); r.append(time.perf_counter()-t)
            if rules.position(back)['position']!=p['position']: bad+=1; print('DIFFERENT',g,seed,n)
            for s in m.seats:
                if rules.board(back,s)!=rules.board(m.game,s): print('BOARD',g,seed,n); bad+=1
    files=[f.stat().st_size for f in tmp.glob('*.steps')]; js=[f.stat().st_size for f in tmp.glob('*.json')]
    for f in tmp.glob('*'): f.unlink()
    ms=lambda x: f"{1000*st.mean(x):5.1f}/{1000*max(x):5.1f}ms" if x else '-'
    print(f"{g:12} moves {n:5} unkept {un:4} bad {bad} index {tp*1000:4.0f}ms write {ms(w)} read {ms(r)} save {ms(sv)} position {max(z or [0])/1000:.0f}K json {max(js)/1000:.0f}K steps {max(files)/1000:.0f}K  {sorted(kinds)}",flush=True)
