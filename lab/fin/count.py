import json,sys,collections
F=json.load(open(sys.argv[1])); s=[x for x in F['sounds'] if x['seconds']<20 and x['name'] not in('street','rain','storm')]
span=(F['frames'][-1][0])/60000
c=collections.Counter(x['name'] for x in s)
print(f"{len(s)} sounds in {span:.1f} min = {len(s)/span:.0f} a minute")
for k,n in c.most_common(30):
  xs=[x for x in s if x['name']==k]; print(f"  {k:9}{n:4} {n/span:5.1f}/min  {xs[0]['seconds']*1000:5.0f} ms  gain {min(x['gain'] for x in xs):.3f}..{max(x['gain'] for x in xs):.3f}")
ev=sorted([(x['ms'],1) for x in s]+[(x['ms']+x['seconds']*1000,-1) for x in s]); n=m=0; t=collections.Counter(); last=0
for at,d in ev:
  t[n]+=at-last; last=at; n+=d; m=max(m,n)
tot=sum(t.values()); print('at once:',{k:f"{100*v/tot:.0f}%" for k,v in sorted(t.items())})
