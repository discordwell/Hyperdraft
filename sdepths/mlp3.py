import sys
exec(open('/tmp/sdepths/mlp2.py').read().split("if __name__")[0])
def cal(z,y):
    p=1/(1+np.exp(-z)); return ' '.join(f'{100*p[m].mean():.0f}:{100*y[m].mean():.0f}' for lo in range(0,10,2) for m in [(p>=lo/10)&(p<lo/10+.2)] if m.sum())
for use in (True,False):
    z=[train(16,.2,seed=q,use=use)[1] for q in range(4)]
    for k in (1,2,4): m=sum(z[:k])/k; print('on the judge' if use else 'alone',k,'nets','%.4f right %.1f'%loss(m,yt),cal(m,yt),flush=True)
print('judge',cal(Ot,yt))
for ep,lr in ((12,2e-3),(48,1e-3)):
    z=[train(16,.2,seed=q,epochs=ep,lr=lr)[1] for q in range(2)]; print(ep,lr,'%.4f'%loss(sum(z)/2,yt)[0],flush=True)
