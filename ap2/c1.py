from real import *
def go(t,you,foe,label,n=6,pick=None,**k):
    print("---",t); r=Laid(you,foe,quiet=False,**k)
    r.do(next(l for l in r.labels() if label in l))
    for _ in range(n):
        k=r.m.board()["ask"]["kind"]
        if k=="main": break
        print("  ?",r.m.board()["ask"]["prompt"], r.labels()[:8])
        ls=[m.label for m in r.m.legal(0) if not m.disabled_reason]
        r.do(next((l for p in (pick or []) for l in ls if p in l and not l.startswith("Do not")),next((l for l in ls if l.startswith("Done")),ls[0])))
    r.show()
go("copy Regent",dict(hand=["Three Steps Ahead"],board=["Island"]*4+["Marang River Regent"]),dict(board=["Demon Wall","Gran-Gran"]),"Cast Three Steps Ahead on your Marang",pick=["Choose their Demon Wall"])
go("copy Unagi",dict(hand=["Three Steps Ahead"],board=["Island"]*4+["The Unagi of Kyoshi Island"]),dict(),"Cast Three Steps Ahead on your The Unagi")
go("copy animated Anchorage",dict(hand=["Three Steps Ahead"],board=["Island"]*6+["Plains","Restless Anchorage"]),dict(),"Restless Anchorage: ")
