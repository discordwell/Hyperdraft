import json,urllib.request as u,time,sys,statistics as st
B='http://127.0.0.1:8261/api/table'
def req(p,b=None): return json.load(u.urlopen(u.Request(B+p,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'})))
import random
from collections import Counter
decks=['golgari_midrange_netdeck','mono_red_netdeck','jeskai_control_netdeck','sc32_2026_02_03_1st_mono_green_landfall_netdeck']
for seed in range(3):
    r=random.Random(seed); a,b=r.sample(decks,2)
    d=req('',{"game":"mtg","level":sys.argv[1],"seed":seed+50,"deck":a,"foe_deck":b}); i=d['id']; waits=[]; asks=Counter()
    t0=time.time(); turns=0
    for n in range(250):
        while True:
            d=req(f'/{i}?since=999999')
            if d['over'] or d['turn']=='you': break
            time.sleep(.05)
        w=time.time()-t0
        if n: waits.append(w)
        if d['over']: break
        mv=[m for m in d['moves'] if not m.get('why_not') and m['kind'] not in('mana','stop','hold')]
        pick=next((m for k in ('play','land','cast','send_all','attack','keep') for m in mv if m['kind'].startswith(k)),None) or mv[-1]
        if pick['kind'] in('cast',) and n%2: pick=mv[-1]
        t0=time.time(); req(f'/{i}/move',{'move':pick['id'],'at':d['last']})
    waits.sort(); print(a[:10],b[:10],n,d['over'] and d['over'].get('turns'),'median',round(st.median(waits),2),'p90',round(waits[int(len(waits)*.9)],2),'max',round(waits[-1],2))
