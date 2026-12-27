import sys,collections; sys.path.insert(0,'~/wt/clankers'); sys.dont_write_bytecode=True
from src.engine import clankers_core as core; from src.ai.clankers import registry
C=core.catalog()
for d,(co,cards) in registry._decks().items():
    cnt=collections.Counter(cards); kinds=collections.Counter(C[n].kind for n in cards); print('==',d,co,C[co].core_integrity,dict(kinds))
    for k in('chassis','weapon','add_on'):
        xs=[(n,q,C[n]) for n,q in cnt.items() if C[n].kind==k]
        for n,q,c in sorted(xs,key=lambda x:(x[2].cost,x[0])):
            disc=1 if d=='CLAN_forge' and c.kind=='chassis' and c.integrity>=5 else 0
            print(f"  {k[:5]} x{q} {n:26} cost {c.cost-disc} ", f"{c.power}/{c.integrity} {c.weapon_slots}W{c.add_on_slots}A" if k=='chassis' else f"+{c.power_bonus}/+{c.integrity_bonus} slot{c.slot_cost}", '|',core.rules_text(c)[:90])
    P=lambda k,f:sum(f(C[n])*q for n,q in cnt.items() if C[n].kind==k)/max(1,sum(max(1,C[n].cost-(1 if d=='CLAN_forge' and k=='chassis' and C[n].integrity>=5 else 0))*q for n,q in cnt.items() if C[n].kind==k))
    print('  per compute: chassis',round(P('chassis',lambda c:c.power),2),'power +',round(P('chassis',lambda c:c.integrity),2),'integrity; weapon',round(P('weapon',lambda c:c.power_bonus),2),'power; add-on',round(P('add_on',lambda c:c.power_bonus),2),'power +',round(P('add_on',lambda c:c.integrity_bonus),2),'integrity')
