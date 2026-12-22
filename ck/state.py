import sys,json; sys.path.insert(0,'~/Hyperdraft')
from src.engine import clankers_core as C
cat=C.catalog()
def build(turn,active,me,op,mi=17,oi=14,comp=8,scrap=(2,3)):
    fill=['Heavy Spike']*60
    s=C.new_game(5,[('me','FORGE-Δ',fill),('op','MIRTHBOT-1',fill)])
    ids={}
    for sid,spec in (('me',me),('op',op)):
        seat=s.seats[sid]
        for o in list(seat.hand): seat.hand.remove(o)
        for n in spec.get('hand',[]):
            o=C._new_obj(s,n,sid,C.HAND); seat.hand.append(o); ids[n]=o
        for n,parts,cnt in spec['floor']:
            o=C._new_obj(s,n,sid,C.FLOOR); seat.floor.append(o); ids[sid+n]=o; s.objects[o].counters=dict(cnt)
            for p in parts:
                q=C._new_obj(s,p,sid,C.FLOOR); seat.floor.append(q); s.objects[q].host=o; s.objects[o].parts.append(q)
    s.turn=turn; s.active=active; s.phase=C.ASSEMBLE; s.waiting=[]; s.attackers=[]; s.temps=[]
    s.seats['me'].integrity=mi; s.seats['op'].integrity=oi; s.seats[active].compute=comp
    s.seats['me'].scrap,s.seats['op'].scrap=scrap
    return s,ids
def show(s):
    for sid in ('me','op'):
        st=s.seats[sid]; print(sid,'core',st.integrity,'compute',st.compute,'scrap',st.scrap)
        for o in st.floor:
            ob=s.objects[o]
            if ob.host is None:
                w=C.is_unit(s,o)
                print('  ',ob.card, [s.objects[p].card for p in ob.parts], (C.effective_power(s,o),C.effective_integrity(s,o)-ob.damage) if w else 'structure')
        print('   hand',[(s.objects[h].card,C.price(s,sid,h)) for h in st.hand])
FL=[('Heavy Forge',[],{}),('Ironclad Foreman',['Thick Hide'],{}),('Smelter Frame',['Anvil Drone'],{C.COUNTER_INTEGRITY:1}),('Salvager-7',[],{})]
OP=[('Conga Constructor',['Magenta Coil','Speedlink'],{}),('Magenta Buzzer',[],{}),('Joyful Walker',['Glee Plating'],{})]
HAND=['Modular Railgun','BUZZSAW MK-III','Brace Plate','Tungsten Walker','Hammer-On','Big Swing']
s,ids=build(7,'me',{'floor':FL,'hand':HAND},{'floor':OP,'hand':[]})
print('--- moment 1'); show(s)
a=[x for x in C.legal_actions(s,'me') if x.disabled_reason is None]
print(len(a),[x.label for x in a if 'Railgun' in x.label])
act=[x for x in a if 'Railgun' in x.label and 'Foreman' in x.label][0]
r=C.apply(s,act); print(r.ok,r.reason); print('--- moment 2'); show(s)
def go(s,pred,seat):
    x=[y for y in C.legal_actions(s,seat) if y.disabled_reason is None and pred(y)]
    if not x: print('none:',[ (y.label,y.disabled_reason) for y in C.legal_actions(s,seat)][:20]); raise SystemExit
    r=C.apply(s,x[0]); print('  >',x[0].label,r.ok); return r
s2=C.clone(s)
print([ (y.label) for y in C.legal_actions(s,'me') if 'ombat' in y.label or 'ttack' in y.label or 'nd' in y.label][:10])
go(s2,lambda y:y.label=='End Assemble','me')
go(s2,lambda y:'Foreman' in y.label,'me'); print(C.pending(s2),[y.label for y in C.legal_actions(s2,'me')][:8])
print([(y.kind,y.label) for y in C.legal_actions(s2,'me')])
r=go(s2,lambda y:y.kind!='declare' and 'Smelter' not in y.label and 'Salvager' not in y.label and 'Foreman' not in y.label,'me')
print([(y.kind,y.label) for y in C.legal_actions(s2,'op')][:12])
go(s2,lambda y:'Conga' in y.label,'op'); r=go(s2,lambda y:'Conga' not in y.label and 'Buzzer' not in y.label and 'Walker' not in y.label,'op')
for e in r.events: print('   ',e)
print('--- moment 4 after'); show(s2)
# moment 3
OP3=[('Conga Constructor',['Magenta Coil','Speedlink'],{}),('Magenta Buzzer',['Tickle-Saw'],{}),('Joyful Walker',['Glee Plating'],{}),('Sparkbot',[],{})]
FL3=[('Heavy Forge',[],{}),('Ironclad Foreman',['Thick Hide','Modular Railgun'],{}),('Smelter Frame',['Anvil Drone'],{C.COUNTER_INTEGRITY:1}),('Salvager-7',[],{})]
s3,_=build(8,'op',{'floor':FL3,'hand':[]},{'floor':OP3,'hand':[]},comp=6); print('--- moment 3'); show(s3)
from collections import OrderedDict
names="Ironclad Foreman|Smelter Frame|Salvager-7|Modular Railgun|BUZZSAW MK-III|Brace Plate|Tungsten Walker|Hammer-On|Big Swing|Thick Hide|Anvil Drone|Heavy Forge|FORGE-Δ|MIRTHBOT-1|Conga Constructor|Magenta Coil|Speedlink|Magenta Buzzer|Joyful Walker|Glee Plating|Tickle-Saw|Sparkbot|Forge-Cannon|Apex Coilgun|Iron Spire".split('|')
out={}
for n in names:
    c=cat[n]; out[n]=dict(kind=c.kind,cost=c.cost,p=c.power or c.power_bonus,i=c.integrity or c.integrity_bonus or c.core_integrity,ws=c.weapon_slots,as_=c.add_on_slots,sc=c.slot_cost,text=C.rules_text(c),rem=C.reminder_text(c))
json.dump(out,open('/tmp/ck/cards.json','w'),ensure_ascii=False,indent=0); print(json.dumps(out,ensure_ascii=False,indent=0))
