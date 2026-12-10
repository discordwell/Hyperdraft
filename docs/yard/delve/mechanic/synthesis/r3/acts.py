import json,sys,math
def wil(k,n):
    z=1.96;p=k/n;d=1+z*z/n;c=(p+z*z/(2*n))/d;h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
    return 100*(c-h),100*(c+h)
base=None
for f in sys.argv[1:]:
    d=json.load(open(f)); runs=d['runs']; n=len(runs)
    def cleared(r,act):
        return any(x['won'] and x['tier']=='boss' and x['act']==act for x in r['fights'])
    a1={r['seed']:cleared(r,1) for r in runs}
    a2=sum(cleared(r,2) for r in runs); w=sum(cleared(r,3) for r in runs)
    k=sum(a1.values()); lo,hi=wil(k,n)
    pair=''
    if base is not None:
        g=sum(1 for s in a1 if a1[s] and not base.get(s,False)); l=sum(1 for s in a1 if not a1[s] and base.get(s,False)); pair=' +%d/-%d'%(g,l)
    else: base=a1
    print('%-28s n=%d a1 %.1f%% [%.0f, %.0f]%s | a2 %.1f%% | win %.1f%%'%(f.split('/')[-1][:-5],n,100*k/n,lo,hi,pair,100*a2/n,100*w/n))
