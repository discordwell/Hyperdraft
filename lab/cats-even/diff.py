import sys
sys.path.insert(0,'~/wt/cats-balance')
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.engine import cat_house as E
    from src.cards.cats.house import CATS,HEADS
H=int(sys.argv[1]) if len(sys.argv)>1 else 5
order="bartholomew brigadier landlord whiskers primadonna duchess mittens crumpet tufts tabitha pomf snuggles ottoman pillow loafington biscuit cinnamon marshmallow toby doctor carnage stranger eduardo earl mayhem phantom garyjunior eclipse hairball kevin unobserved inkblot twin knives pancake whispertoes shadowloaf dinners burglar delilah".split()
assert len(order)==40 and set(order)==set(CATS)
heads="karen reginald mayhem3 gary greg zoomies".split()
lines=open('dump.txt').read().split('\n');i=0;n=0;bad=0;games=0
while i<len(lines) and lines[i]:
    a=list(map(int,lines[i].split()[1:]));d=[]
    for p in range(2): d.append((HEADS[heads[a[p]-1]],tuple(CATS[order[j-1]] for j in a[3+14*p:17+14*p])))
    h=E.deal(tuple(d),0,a[2])
    for p in range(2):
        z=list(map(int,lines[i+1+p].split()[1:]));h.hand[p]=z[:H];h.library[p]=z[H:]
    h.seen=[0,0];E._look(h);h.events=[];i+=3;games+=1;ok=True
    while i<len(lines) and lines[i].startswith('M'):
        head,*pl=lines[i].split(' |');f=head.split();m=int(f[1]);i+=1
        if not ok: continue
        L=E.legal(h)
        if sorted(L).count(m)!=1 or len(L)!=int(f[2]): print('moves',games,m,L,f);ok=False;bad+=1;continue
        E.play(h,m);n+=1
        got=[h.phase,h.round,h.leader,E.score(h,0),E.score(h,1),h.next[0],h.next[1],h.seen[0],h.seen[1]]
        want=[f[3]]+list(map(int,f[4:]))
        lie=[sorted(x) for s in h.lie for x in s];wl=[sorted(map(int,x.split())) for x in pl]
        if h.phase==E.OVER: got[2]=want[2]
        if got!=want or lie!=wl:
            print('state',games,'move',m,h.cats[(m if m>=0 else 0)>>2].name,'\n got',got,lie,'\n want',want,wl, h.events[-6:]);ok=False;bad+=1
            if bad>4: sys.exit()
print(games,'games',n,'moves',bad,'bad')
