from base import *
exec(open("~/lab/look20/fat.py").read().split("for a,b in ((")[0].split("which=")[0]); 
src=open("~/lab/look20/fat.py").read(); a0=src.index("def fat"); a1=src.index("for a,b in ((")
perside=int(sys.argv[2]); r=random.Random(int(sys.argv[3])); exec(src[a0:a1])
# the guest is asked to guard on a fat board: lines() has no clock inside answers()
worst=(0,); end=time.time()+40
while time.time()<end:
    m=fat(r.choice(DECKS),r.choice(DECKS),seed=r.randrange(10**6))
    if m.mover==m.guest: m.act("end",m.mover)
    if m.ended: continue
    for _ in range(8):
        f=[x for x in m.legal(m.mover) if x.kind=="fire" and not x.disabled_reason] if m.mover!=m.guest else []
        if not f: break
        m.act(r.choice(f).id,m.mover)
    s=Seat(m,Guest("AAAA-BBBB"))
    if not s.mine: continue
    t=time.time(); G.lines(m.game,s.seat,s.deck,1.2,1); d=time.time()-t
    t=time.time(); thinking.think(s,4.0); e=time.time()-t
    if e>worst[0]: worst=(round(e,2),"think 4s; lines 1.2s took",round(d,2),m.ask(s.seat),len(m.legal(s.seat)),m.setup.decks)
print(sys.argv[1],worst)
