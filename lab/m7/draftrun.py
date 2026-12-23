"""draftrun.py begin|picks [n]|build|state : a draft played through its page (hand7.mjs), cards chosen here, every one taken with the pointer"""
import json,sys,subprocess,urllib.request as U,time
B='http://127.0.0.1:5195'
def api(p,b=None):
    r=U.Request(B+p,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'}); return json.load(U.urlopen(r))
def do(*l): return subprocess.run(['~/lab/m7/do',*l],capture_output=True,text=True).stdout.strip()
def box(sel):
    o=do(f"eval (() => {{ const e = [...document.querySelectorAll({json.dumps(sel)})].find((x) => x.getBoundingClientRect().width); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height * .4)] }})()")
    try: return json.loads(o.split('\n')[-1])
    except Exception: return None
F='/tmp/m7-run'
if sys.argv[1]=='begin':
    r=api('/api/draft',{'level':'regular','guest':False,'seed':int(sys.argv[2])}); open(F,'w').write(r['id']); print(r['id']); do(f"go /draft/draft/run/{r['id']}",'wait 1500'); sys.exit()
i=open(F).read()
if sys.argv[1]=='picks':
    n=int(sys.argv[2])
    for _ in range(n):
        r=api(f'/api/draft/{i}')
        if r['phase']!='pick': print('phase',r['phase']); break
        w=box('.dr-wrap')
        if w: do(f'click {w[0]} {w[1]}','wait 1300')
        c=r['cards']; pool=[c[x] for x in r['pool'] if x in c]; tally={}
        for x in pool:
            for k in x.get('colors') or []: tally[k]=tally.get(k,0)+x['value']
        best=sorted(tally,key=tally.get,reverse=True)[:2] if len(pool)>=6 else []
        def worth(n):
            x=c[n]; cs=x.get('colors') or []; v=x['value']
            if best and any(k not in best for k in cs): v-=40
            if 'Creature' in x.get('types',[]): v+=6
            return v
        need=min(2,len(r['pack'])); take=sorted(r['pack'],key=worth,reverse=True)[:need]
        for t in take:
            b=box(f'.dr-pack-card[data-card="{t}"]')
            if b: do(f'click {b[0]} {b[1]}','wait 450')
            else: print('no card',t)
        g=box('.dr-mine .dr-go'); do(f'click {g[0]} {g[1]}','wait 1500') if g else print('no button')
        print(r['round'],r['take'],take,best)
else:
    r=api(f'/api/draft/{i}'); print({k:r.get(k) for k in ('phase','record','matches','next','plan','prize','swap','won')}, len(r['pool']))
