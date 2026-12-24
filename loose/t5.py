exec(open('/tmp/t4.py').read().split("for n in range")[0])
B.EFFORTS["hard"]=new
for n,s in ((2,0),(3,0),(4,0),(4,1)):
    g=pos(n); b=Bot("p1","hard",random.Random(s))
    print("==",n,s)
    while not g.over and g.turn==9 and C.mover(g)==0:
        m=b.move(g); print(" ",words(g,0,m))
        for t in b.tried[:7]:
            if t.won and len(b.tried)>1: print('       %.3f %.3f %d %s'%(t.mean,t.prior,len(t.won),words(g,0,t.move)))
        C.make(g,m)
