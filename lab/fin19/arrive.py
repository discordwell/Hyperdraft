"""When the steps of their turn reach the page: gaps between consecutive borrow and send steps, as the server gives them."""
import json, sys, time, urllib.request as U
B=f'http://127.0.0.1:{sys.argv[1]}/api/table'; lvl=sys.argv[2]
def req(u, b=None):
    r=U.Request(B+u, data=None if b is None else json.dumps(b).encode(), headers={'Content-Type':'application/json'}); return json.load(U.urlopen(r, timeout=60))
gaps={'borrow':[], 'send':[], 'other':[]}
for seed in range(int(sys.argv[3])):
    p=req('', dict(game='finance', level=lvl, seed=9000+seed, deck='Bull Run', foe_deck='Vulture Fund')); i=p['id']; last=p['last']; t=time.time(); prev=None; end=time.time()+70
    while not p.get('over') and time.time()<end:
        if p['turn']=='you':
            m=[x for x in p['moves'] if x['why_not'] is None]
            k=next((x for kind in ('keep','done','end') for x in m if x['kind']==kind), m[-1])
            p=req(f'/{i}/move', dict(move=k['id'], at=last))
        else: p=req(f'/{i}?since={last}&wait=20')
        now=time.time()
        for s in p['steps']:
            if s['n']<=last: continue
            if s['by']=='foe' and prev and prev[0]=='foe': gaps.get(s['kind'] if s['kind']==prev[1] else 'other', gaps['other']).append(round((now-t)*1000)); 
            prev=(s['by'], s['kind']); t=now
        last=max(last, p['last'])
for k,v in gaps.items(): v.sort(); print(lvl, k, len(v), 'median', v[len(v)//2] if v else None, 'p90', v[int(len(v)*.9)] if v else None, v[:3], v[-3:])
