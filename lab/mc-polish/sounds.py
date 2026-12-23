"""sounds.py <film folder>…: what is heard in a film as a whole: how many a minute, how many at once, which most, twice within 120 ms."""
import json,collections,sys
for f in sys.argv[1:]:
    s=[x for x in json.load(open(f+'/film.json'))['sounds'] if x['seconds']<10]
    T=[x['ms'] for x in s]; dur=(max(T)-min(T))/1000
    c=collections.Counter(x['name'] for x in s)
    print(f.split('/')[-1],round(dur),'s,',round(len(s)/dur*60),'a minute;',', '.join(f'{k} {n}' for k,n in c.most_common(20)))
    at=sorted((x['ms'],x['name'],x['seconds']) for x in s)
    most=max((sum(1 for b in at if b[0]<=a[0]<b[0]+b[2]*1000),a) for a in at); print('  most at once',most)
    twice=[(a[1],b[1],round(b[0]-a[0])) for a,b in zip(at,at[1:]) if b[0]-a[0]<120]; print('  within 120 ms:',collections.Counter((x[0],x[1]) for x in twice).most_common(10))
