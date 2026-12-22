import sys, io, contextlib; sys.path.insert(0,"."); sys.path.insert(0,"scripts")
import yardstick as Y, importlib
for g,ch in (("finance","nodes=77,capital=.5"),("depths","worlds=7"),("minecraft","beam=5"),("scp","tries=99"),("clankers","beam=4,life=9"),("hearthstone",""),("yugioh","tries=9"),("pokemon",""),("mtg","seconds=1.5")):
    with contextlib.redirect_stdout(io.StringIO()):
        reg=importlib.import_module(f"src.ai.{g}.registry"); d=reg.pairings()[0][0]
        b=Y.maker(reg,"hard:"+(ch or "zzz=1"))(1,d)
        seats=__import__(f"src.ai.{g}.port",fromlist=["x"]); st=list(getattr(seats,"SEATS",("p1","p2")))[0]
        b=b(st) if not hasattr(b,"decide") else b
    try: b._set(); print(g,ch,"ok",[ (k,v) for p in (b.bot,getattr(b.bot,"mind",None),getattr(b.bot,"thinker",None)) for k,v in getattr(p,"__dict__",{}).items() if Y._fields(v)][:2])
    except SystemExit as e: print(g,e)
