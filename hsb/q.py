import pickle,json,sys
L,C,cols,w,se,S=pickle.load(open('/tmp/hsb/d3/ALL.pkl','rb')); g=lambda k:w[cols[k]] if k in cols else 0.
c,foe=sys.argv[1:3]; ks=sorted({k[2] for k in cols if k[0]=='card' and k[1]==c})
r=[]
for k in ks:
    v={x:80*(g(('card',c,k))+g(('card',c,k,x))) for x in C if x!=c}; m=sum(v.values())/8; r.append((v[foe]-m,k,v,m))
for d,k,v,m in sorted(r,reverse=True): print(f'{k:20} n{L[c].get(k,0)} rel {d:+5.1f} mean {m:+5.1f}  '+' '.join(f'{x[:4]} {v[x]:+.0f}' for x in v))
