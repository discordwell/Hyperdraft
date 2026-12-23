import json,sys,collections
d=json.load(open(sys.argv[1])); S=[s for s in d['sounds'] if s['ms']>=0]; end=max(d['frames'][-1][0],1); beds={'hall','creak'}
V=[s for s in S if s['name'] not in beds]; c=collections.Counter(s['name'] for s in V); m=end/60000
print(f"{end/1000:.0f} s, {len(V)/m:.0f} sounds a minute"); 
for n,k in c.most_common(): x=[s for s in V if s['name']==n]; print(f"  {n:9} {k:3}  {k/m:5.1f}/min  {sum(s['seconds'] for s in x)/k:.2f} s")
ev=sorted([(s['ms'],1) for s in V]+[(s['ms']+s['seconds']*1000,-1) for s in V]); n=0; best=0; last=0; t=collections.Counter()
for a,b in ev: t[n]+=a-last; last=a; n+=b; best=max(best,n)
print('at once at most',best,{k:f'{v/end*100:.0f}%' for k,v in sorted(t.items())})
V.sort(key=lambda s:s['ms'])
for a,b in zip(V,V[1:]):
    if b['ms']-a['ms']<70 and a['name']!=b['name'] or (a['name']==b['name'] and b['ms']-a['ms']<350): print(f"  close {a['ms']/1000:.2f}s {a['name']} + {b['name']} after {b['ms']-a['ms']:.0f} ms", [m['say'] for m in d['marks'] if m['ms']<=a['ms']][-1:])
