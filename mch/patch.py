s=open('/tmp/mch/close.py').read()
s=s.replace("""        if f and s==s0 and w.turn//2==1 and not did: did=1; force(w,s)
        for act in plan(w,s,LEVELS['regular'],r):
            if act not in C.legal(w): break
""","""        if f==1 and s==s0 and w.turn//2==1 and not did: did=1; shut(w,s)
        for act in plan(w,s,LEVELS['regular'],r):
            if act not in C.legal(w): break
            if act[0]=='end' and f==2 and s==s0 and w.turn//2==1: shut(w,s)
            if act[0]=='end' and f==3 and s==s0 and w.turn//2 in(1,2,3): shut(w,s)
""")
s=s.replace("def one(k):","""def shut(w,s):
    for a in [('craft','torch','sq3'),('craft','torch','sq5'),('craft','wall','sq1')]:
        if a in C.legal(w): C.apply(w,a)
def one(k):""").replace("for f in (0,1)]","for f in (0,1,2,3)]").replace("for f in(0,1)]","for f in(0,1,2,3)]")
open('/tmp/mch/close2.py','w').write(s)
