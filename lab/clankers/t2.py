from toy import *
if __name__=='__main__':
    pool=mp.Pool(2); N=int(sys.argv[1]); k=sys.argv[2]
    base=dict(through=True,bays=99); b=deck(28,1.0); sw=deck(60,1.0)
    def show(name,r,a=b,c=b,**kw):
        y=match(pool,{**base,**r},a,c,N,**kw); print(f'{name:34}',y,flush=True)
    if k=='style':
        for sv in (0,1):
            r=dict(salvage=sv)
            show(f'tall v build salv{sv}',r,sa='tall'); show(f'wide v build salv{sv}',r,sa='wide'); show(f'never v build salv{sv}',r,sa='never')
    if k=='mix':
        for nc in (16,22,36,44): show(f'{nc} chassis v 28',{},a=deck(nc,1.0)); 
    if k=='len':
        for r in (dict(hp=35),dict(c0=2,hp=30),dict(c0=1,hp=30),dict(hand=5),dict(hand=5,hp=30),dict(hand=5,hp=30,salvage=1)): show(str(r),r)
