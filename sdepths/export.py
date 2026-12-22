import sys; sys.argv=['x']+sys.argv[1:]
exec(open('/tmp/sdepths/mlp2.py').read().split("if __name__")[0])
H,wd,seeds,out=int(sys.argv[1]),float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
nets=[]; zs=[]
for q in range(seeds):
    P,z=train(H,wd,seed=q); nets.append(P); zs.append(z)
print('held out',loss(sum(zs)/seeds,yt))
cols=np.concatenate([p[0]/SD[:,None] for p in nets],1); bias=np.concatenate([p[1] for p in nets]); v=np.concatenate([p[2] for p in nets])/seeds; c=sum(p[3][0] for p in nets)/seeds
json.dump({'names':names,'in':[[round(float(x),4) for x in cols[:,j]] for j in range(cols.shape[1])],'bias':[round(float(x),4) for x in bias],'out':[round(float(x),4) for x in v],'c':round(float(c),4)},open(out,'w'))
d=json.load(open(out)); i=d['names'].index('turn'); d['bias']=[round(b+u[i],4) for b,u in zip(d['bias'],d['in'])]; d['names'].pop(i); [u.pop(i) for u in d['in']]; json.dump(d,open(out,'w'))
