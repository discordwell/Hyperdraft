import sys,os,time,json,tempfile
sys.path.insert(0,"/tmp/look-draftdoor"); os.chdir("/tmp/look-draftdoor")
from pathlib import Path
from src.table import store
from src.table.game import Setup
from src.table.match import Match,Stale
F=Path(tempfile.mkdtemp(prefix="look-draftdoor-sw-"))
def mk(i,moves=3):
    m=Match(f"{i:016x}",Setup("draft",("WU","BR"),0,"regular",7,{},None)); t=time.time()
    for _ in range(moves):
        while m.bot_to_move and time.time()-t<10: m.foe_step()
        mv=[x for x in m.legal(m.you) if not x.disabled_reason]
        if mv: m.act(mv[0].id,m.you)
    return m
day=86400
for i,(over,age) in enumerate([(0,.5),(0,2),(0,8),(1,.5),(1,2)],1):
    m=mk(i)
    if over: m.concede()
    store.save(m,F); 
    for s in (".json",".steps"): t=time.time()-age*day; os.utime(F/f"{m.id}{s}",(t,t))
    before=json.loads((F/f"{m.id}.json").read_text()); n=store.sweep(None,F); after=json.loads((F/f"{m.id}.json").read_text())
    ok=store.load(m.id,F)[0]
    print(f"over={over} {age} days: position dropped={'steps' not in after}; setup and log kept={after['setup']==before['setup'] and after['log']==before['log']}; opens={ok.log==m.log}")
# old and broken files
(F/"00000000000000aa.json").write_text(json.dumps({"id":"x","setup":{},"moves":["a"],"over":True},separators=(",",":"))); (F/"00000000000000aa.steps").write_text("")
(F/"00000000000000bb.json").write_text(""); (F/"00000000000000bb.steps").write_text("x"); (F/"00000000000000cc.steps").write_text("x")
for x in F.glob("*"): os.utime(x,(1,1))
b=(F/"00000000000000aa.json").read_text(); store.sweep(None,F); print("old record untouched:",(F/"00000000000000aa.json").read_text()==b, sorted(x.name for x in F.glob("*[abc].*")))
# a match in play whose rules change, with and without room
m=mk(9); store.save(m,F); p=F/f"{m.id}.json"
def changed():
    r=json.loads(p.read_text()); r["log"]=r["log"]+["no-such-move"]; p.write_text(json.dumps(r,separators=(",",":")))
    try: return "goes on" if store.load(m.id,F) else "none"
    except Stale as e: return f"Stale: {e}"[:80]
print("rules changed, room:",changed()); store._held=store.HELD_MOST+1; store.save(m,F); print("rules changed, 3 GB held:",changed())
