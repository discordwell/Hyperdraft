from toy import *
N=int(sys.argv[1]); k=sys.argv[2]; pool=Ser(); base=dict(through=True,bays=99); b=deck(28,1.0); sw=deck(60,1.0)
def show(name,r,a=b,c=b,**kw):
    y=match(pool,{**base,**r},a,c,N,**kw); print(f'{name:44}',y,flush=True)
V=dict(plain={},salv=dict(salvage=1),yard1=dict(yard=1),yard0=dict(yard=1,yardcost=0,yardone=True),yard1hp35=dict(yard=1,hp=35),hand5=dict(yard=1,hand=5,hp=30),c02=dict(yard=1,c0=2,hp=30))
if k in V:
    r=V[k]; show(k+' mirror',r); show(k+' builder v swarm',r,c=sw); show(k+' never weld v build',r,sa='never'); show(k+' tall v build',r,sa='tall'); show(k+' 40 chassis v 28',r,a=deck(40,1.0)); show(k+' 20 chassis v 28',r,a=deck(20,1.0))
