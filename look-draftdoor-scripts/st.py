import sys,os,time,json,tempfile,logging
sys.path.insert(0,"/tmp/look-draftdoor"); os.chdir("/tmp/look-draftdoor")
from pathlib import Path
from src.table import store
from src.table.game import GAME_IDS,Setup,table_game
from src.table.match import Match,Stale
F=Path(tempfile.mkdtemp(prefix="look-draftdoor-st-")); print(F)
# 1 code file unreadable for a moment while a match is saved
store.sit("BCDF-2345",F,draft="d"*16); p=F/"BCDF-2345.json"; os.chmod(p,0); store.sit("BCDF-2345",F,match="a"*16); os.chmod(p,0o644); print("code file now:",p.read_text())
def size(m): return sum(x.stat().st_size for x in F.glob(m.id+".*"))
for n,g in enumerate(GAME_IDS):
    r=table_game(g)
    if r is None: continue
    you,foe=r.first_match(); sy=r.seat_for(you); at=sy if sy is not None else 0
    m=Match(f"{n:016x}",Setup(g,(you,foe) if at==0 else (foe,you),at,"regular",7,{},None))
    t=time.time()
    for _ in range(6):
        while m.bot_to_move and time.time()-t<15: m.foe_step()
        if m.ended or time.time()-t>15: break
        mv=[x for x in m.legal(m.you) if not x.disabled_reason]
        if not mv: break
        m.act(mv[-1].id,m.you)
    store._held=0; store.save(m,F); a=size(m); old=json.loads((F/f"{m.id}.json").read_text())
    # undo and move again, over and over
    k=0;t=time.time()
    while time.time()-t<4 and k<150:
        mv=[x for x in m.legal(m.you) if not x.disabled_reason]
        if not mv or m.bot_to_move or m.ended: break
        if m.act(mv[0].id,m.you): break
        if m.bot_to_move or m.undo(): break
        k+=1; store.save(m,F)
    b=size(m); el=time.time()-t
    # no room
    store._held=store.HELD_MOST+1; store.save(m,F); c=size(m); rec=json.loads((F/f"{m.id}.json").read_text()); store._held=0
    try: l=store.load(m.id,F); ok=l[0].log==m.log and l[0].setup==m.setup
    except Exception as e: ok=repr(e)[:80]
    print(f"{g:12} after few moves {a/1024:.0f} KB, {k} move+undo {(b-a)/1024/max(k,1):.1f} KB each in {el:.1f}s, no room {c/1024:.1f} KB keeps {sorted(rec)} opens again: {ok}",flush=True)
