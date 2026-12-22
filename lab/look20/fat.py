from base import *
# a fat board by hand: both sides many boats; costs of the calls. ROOT chooses candidate or live
which=sys.argv[1]; perside=int(sys.argv[2]); r=random.Random(int(sys.argv[3]))
def fat(a,b,shot=False,seed=11):
    m=match(a,b,seed); sea=m._game.sea
    for i in (0,1):
        side=sea.sides[i]; side.torpedoes=side.sonar=10
        pool=[h for h in side.library+side.hand if h.card.kind=="boat" or h.card.kind=="mine"]; r.shuffle(pool)
        for h in pool[:perside]:
            ds=[d for d in range(h.card.top,h.card.floor+1) if sea.has_room(i,d)]
            if not ds: continue
            for z in (side.library,side.hand):
                if h in z: z.remove(h)
            side.contacts+=1; x=C.Boat(h.id,h.card,i,r.choice(ds),side.contacts,1); x.fresh=False; x.loaded=True; sea.boats[h.id]=x
            if sea.lit[i][x.depth] : x.known=True
            if r.random()<.3: x.found=x.known=True
    sea._gather_auras(); sea.turn=9 if sea.active==0 else 10
    m._listed=m._list(); m._publish()
    return m
for a,b in (("wolfpack","silent"),("silent","deep"),("carrier","silent"),("deep","wolfpack")):
    m=fat(a,b); 
    if m.mover!=m.guest: m.act("end",m.mover)
    s=Seat(m,Guest("AAAA-BBBB")); 
    if not s.mine: print("not mine"); continue
    out=[a,b,"legal",len(m.legal(s.seat)),"shapes","-"]
    def t(k,f):
        x=time.time()
        try: v=f()
        except Exception as e: v=None; out.append("RAISED "+repr(e)); 
        out.append((k,round(time.time()-x,2))); return v
    t("report",lambda:s.report(True)); t("hidden",s.hidden)
    t("lines 1.2s",lambda:G.lines(m.game,s.seat,a,1.2,1))
    t("think 4s",lambda:thinking.think(s,4.0))
    # a long line: as many moves as go
    line=[];here=[x for x in m.legal(s.seat) if not x.disabled_reason and x.kind!="end"];w=None
    while here and len(line)<40:
        x=r.choice(here); line.append(x.id); here,w=m.next_moves(x.id,s.seat,w); here=[y for y in here if not y.disabled_reason and y.kind!="end"]
    out.append(("line",len(line)))
    t("try",lambda:s.attempt(line))
    x=next((q for q in m.legal(s.seat) if q.kind=="end"),None)
    print(which,*out,flush=True)
