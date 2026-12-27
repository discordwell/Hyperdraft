exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
import itertools
S=['+landlord +loafington -delilah -kevin','+landlord +snuggles -delilah -kevin','+landlord +loafington -delilah -phantom','+landlord +loafington -delilah -eclipse','+landlord +tufts -delilah -kevin','+inkblot +landlord -delilah -dinners','+inkblot +landlord -delilah -kevin','+landlord +loafington -delilah -dinners','+landlord -delilah','+doctor +landlord -delilah -kevin','+landlord +loafington -delilah -knives','+landlord +loafington -eclipse -kevin','+landlord +loafington -delilah -mayhem','+landlord +doctor -delilah -mayhem','+landlord +doctor +tufts -delilah -mayhem -dinners','+landlord +loafington +tufts -delilah -mayhem -dinners']
GG=['+burglar +tabitha -biscuit -brigadier','+burglar +tabitha -biscuit -hairball','+burglar -hairball','+burglar +tabitha -biscuit -inkblot']
TT=['+crumpet -duchess','+crumpet -cinnamon','+pillow -duchess']; NN=['','+tufts -landlord','+pancake -phantom']; CC=['+twin -biscuit','+twin -snuggles','']; RR=['+landlord -eduardo','+landlord +garyjunior -eduardo -carnage' ]
sides=[Side(f,T,1),Side(g,T2,1)]; memo={}
def part(d,t):
    if (d,t) not in memo:
        x={c:1 for c in G.BEFORE[d].split()}
        for y in t.split():
            if y[0]=='+': assert y[1:] not in x,(d,t); x[y[1:]]=1
            else: del x[y[1:]]
        dl={c:x.get(c,0)-G.DECKS[d].get(c,0) for c in {**x,**G.DECKS[d]} if x.get(c,0)!=G.DECKS[d].get(c,0)}
        memo[d,t]=(frozenset(x),dl,[s.part(d,dl,{}) for s in sides])
    return memo[d,t]
out=[]
for ch in itertools.product(CC,TT,RR[:1],S,GG,NN):
    ps=[part(d,t) for d,t in zip(D,ch)]; n={c:sum(c in p[0] for p in ps) for c in G.CATS}
    if min(n.values())<1 or max(n.values())>4: continue
    z=[1/(1+np.exp(-(s.base+sum(p[2][i] for p in ps)))) for i,s in enumerate(sides)]; o=[abs(x-.5) for x in z]; m=[abs(x.mean(0)-.5).max()*100 for x in z]
    out.append((o[0].max(1).mean()+.3*o[0].mean()+.35*(o[1].max(1).mean()+.3*o[1].mean())+.002*sum(t.count('+') for t in ch),m,ch))
out.sort(key=lambda x:x[0])
for s,m,ch in out[:25]: print(round(s,4),f'Hard {50+m[0]:.0f} Regular {50+m[1]:.0f}',' | '.join(ch))
print()
for q in out[:3]: go(Couch=q[2][0],Tyrants=q[2][1],Snack=q[2][2],Shadow=q[2][3],Greg=q[2][4],Denial=q[2][5])
