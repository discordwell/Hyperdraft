import sys; sys.path.insert(0,'/tmp/m')
from adv import *
from concurrent.futures import ThreadPoolExecutor
D=dict(az='azorius_simulacrum_netdeck',go='golgari_midrange_netdeck',je='jeskai_control_netdeck',re='mono_red_netdeck',la='sc32_2026_02_03_1st_mono_green_landfall_netdeck',iz='sc32_2026_02_03_4th_izzet_lessons_netdeck',di='sc64_2026_02_02_7th_ub_netdeck',si='simic_ouroboroid_netdeck')
B_=lambda p:p['steps'][-1]['board']
def asks(t): return lambda p:t in ((B_(p).get('ask') or {}).get('prompt') or '')
def can(t): return lambda p:any(m['label'].startswith(t) and not m['why_not'] for m in p['moves'])
W=[('duress',asks('Duress'),'di','re'),('stock',asks('Stock Up'),'je','go'),('surveil',asks('Surveil'),'di','go'),('explores',asks('explores'),'go','si'),('search',asks('search for a creature'),'si','go'),
('spree',can('Cast Three Steps'),'je','go'),('iroh',asks("Iroh's Demon"),'iz','go'),('exp',can("Cast Nature's Rhythm"),'si','re'),
('walker',lambda p:any(B_(p)['cards'][c].get('loyalty') for w in('you','foe') for c in B_(p)[w]['others']),'az','go'),
('counter',lambda p:B_(p)['stack'] and any(m['kind']=='cast' and any(t==B_(p)['stack'][0]['id'] for t in m['targets']) for m in p['moves']),'je','go'),
('block',lambda p:p['ask']=='block' and len(B_(p)['combat']['lanes'])>=3,'go','si'),
('block2',lambda p:p['ask']=='block' and len(B_(p)['combat']['lanes'])>=2 and len(B_(p)['you']['creatures'])>=2,'go','re'),
('crowd',lambda p:p['ask']=='main' and len(B_(p)['you']['creatures'])>=7,'si','go'),
('main',lambda p:p['ask']=='main' and B_(p)['turn']>=9 and len(B_(p)['you']['creatures'])>=3 and len(B_(p)['foe']['creatures'])>=2,'go','si'),
('burn',lambda p:p['ask']=='main' and len(B_(p)['foe']['creatures'])>=2 and can('Cast Lightning')(p) or can('Cast Burst')(p) and len(B_(p)['foe']['creatures'])>=2,'re','go'),
('talent',lambda p:any('Talent' in B_(p)['cards'][c]['name'] for c in B_(p)['you']['others']) and B_(p)['turn']>8,'iz','re')]
def go(w):
    n,pr,a,b=w
    for s in range(3,9):
        try:
            i=open_(D[a],D[b],s); pg=until(i,pr,limit=200,seed=s)
            if not pg['over'] and pr(pg): return f"{n} {i} {pg['last']} {pg['ask']} t{B_(pg)['turn']}"
        except Exception as e: err=repr(e)[:150]
    return n+' none'
names=sys.argv[1:]
with ThreadPoolExecutor(5) as ex:
    from concurrent.futures import as_completed
    for f in as_completed([ex.submit(go,w) for w in W if not names or w[0] in names]): print(f.result(),flush=True)
