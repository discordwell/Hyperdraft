import sys; sys.path.insert(0,'/tmp/mc/proto')
from run import *
from concurrent.futures import ProcessPoolExecutor
def job(a):
    name,d0,d1,n,r0,r1,s=a
    return name,batch(d0,d1,n,r0,r1,s)
def show(name,parts):
    st=collections.Counter(); W=[0,0,0]; L=[]; F=0; cv=collections.defaultdict(list)
    for p in parts:
        st.update(p[0]); W=[x+y for x,y in zip(W,p[1])]; L+=p[2]; F+=p[3]
        for t,x in p[4].items(): cv[t]+=x
    n=sum(W); L.sort()
    g=lambda k: st.get(k,0)/n
    tot=max(1e-9,g("dmg_surface")+g("dmg_tunnel"))
    print(f"{name:34s} n={n} win {W[0]/n:.2f}/{W[1]/n:.2f} cap {W[2]/n:.2f} first {F/max(1,n-W[2]):.2f} len {L[n//10]}/{L[n//2]}/{L[9*n//10]} | tunnel dmg {g('dmg_tunnel')/tot:.2f} dark dmg {g('dmg_by_dark')/tot:.2f} night dmg {g('dmg_night')/tot:.2f} | dig {g('dig'):.1f} wall {g('wall'):.1f} torch {g('torch'):.1f} out {g('torch_out'):.1f} punch {g('punch'):.1f} fights {g('fights'):.1f} bash {g('bash'):.1f} burn {g('burned'):.1f} fade {g('fade'):.1f} mons {g('play_dark'):.1f} (tun {g('monster_in_tunnel'):.1f}) folk {g('play_light'):.1f} picks {g('pick2'):.1f}/{g('pick3'):.1f}/{g('pick4'):.1f}")
    if "-c" in sys.argv:
        for t in range(0,24,3):
            if cv[t]: xs=cv[t]; print("   t",t,"n",len(xs)," dark %.1f blocks %.1f hp %.1f %.1f mobs %.1f"%tuple(sum(x[i] for x in xs)/len(xs) for i in (0,1,2,3,5)))
def run(jobs,n=200,k=4):
    todo=[(name,d0,d1,n//k,r0,r1,1000*i) for name,d0,d1,r0,r1 in jobs for i in range(k)]
    res=collections.defaultdict(list)
    with ProcessPoolExecutor(3) as ex:
        for name,b in ex.map(job,todo):
            res[name].append(b)
            if len(res[name])==k: show(name,res[name]); sys.stdout.flush()

if __name__=="__main__":
    R=Rules()
    import dataclasses as D
    ds=["night","village","mix"]; V=D.replace
    which=sys.argv[1]; J=[]
    if which=="var":
        for nm,r in (("fade",R),("cap",V(R,hold="cap")),("budget",V(R,hold="budget")),("fade+doors",V(R,folk_anywhere=False))):
            J+=[(nm+f" {a} v {b}",a,b,r,r) for a,b in (("night","night"),("night","village"),("village","village"),("mix","mix"))]
    if which=="stall":
        B=V(R,folk_half=True)
        for nm,r in (("half",B),("+wall0",V(B,wall_back=False)),("+hp16",V(B,wall_back=False,hp=16)),("+chest",V(B,wall_back=False,hp=16,chest=True)),("+draw2",V(B,wall_back=False,hp=16,draw=2))):
            J+=[(nm+f" {a} v {b}",a,b,r,r) for a,b in (("night","village"),("village","village"),("mix","mix"))]
    if which=="wrong":
        r=V(R,folk_anywhere=False)
        J+=[("blind (night) v sees","night","night",V(r,blind=True),r),("blind (mix) v sees","mix","mix",V(r,blind=True),r),
        ("no torches (mix) v torches","mix","mix",V(r,torches=False),r),("no torches (village) v night","village","night",V(r,torches=False),r),("torches (village) v night","village","night",r,r)]
    run(J,int(sys.argv[2]))
