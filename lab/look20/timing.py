from base import *
# worst single costs over random play: hidden, redeal, lines, worlds; ROOT may be live
r=random.Random(int(sys.argv[1])); end=time.time()+45; worst={}
def clock(k,f,info):
    t=time.time()
    try: v=f()
    except Exception as e: print("RAISED",k,repr(e),info); traceback.print_exc(); return
    d=time.time()-t
    if d>worst.get(k,(0,))[0]: worst[k]=(round(d,3),info)
    w=tot.setdefault(k,[0,0]); w[0]+=d; w[1]+=1
tot={}
while time.time()<end:
    a,b=r.choice(DECKS),r.choice(DECKS); m=match(a,b,r.randrange(10**6)); s=Seat(m,Guest("AAAA-BBBB"))
    for _ in range(r.randrange(10,90)):
        if m.ended: break
        if s.mine and r.random()<.1:
            info=(a,b,m.setup.seed,len(m.log),len(T.shapes_of(m.game.sea,1-SIDE[s.seat])),len(m.legal(s.seat)))
            clock("hidden",s.hidden,info)
            clock("lines.3s",lambda:G.lines(m.game,s.seat,a,0.3,1),info)
            if hasattr(type(G),"_shared"): clock("worlds",lambda:G.worlds(m.game,s.seat),info)
            clock("report",lambda:s.report(True),info)
        quick(m,r,.5)
for k in worst: print(k,worst[k],"mean",round(tot[k][0]/tot[k][1],4),tot[k][1])
