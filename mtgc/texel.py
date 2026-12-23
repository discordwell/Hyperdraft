"""texel.py FILE.. : how the parts of a position's worth foretell the winner: logistic fit over the starts of turns, matches weighted alike. Which part counts too much or too little?"""
import json,sys,math,re,numpy as np
from collections import Counter
N={"mono_red":"Red","golgari":"Golg","simic":"Simic","mono_g":"Green","izzet":"Izzet","7th_ub":"Dimir","azorius":"Azor","jeskai":"Jesk"}
sh=lambda x: next(v for k,v in N.items() if k in x); SLOW={"Izzet","Azor","Jesk"}
KILL={"Get Lost","Lightning Helix","Combustion Technique","Burst Lightning","Firebending Lesson","Shock","Lightning Strike","Sear","Bitter Triumph","Requiting Hex","Shoot the Sheriff","The End","Aang's Iceberg","Seam Rip","Iroh's Demonstration","Maelstrom Pulse"}
CTR={"No More Lies","Spell Snare","Three Steps Ahead","Negate","Disdainful Stroke"}; SWEEP={"Day of Judgment","Ultima","Deadly Cover-Up"}; DRAW={"Stock Up","Consult the Star Charts","Insatiable Avarice"}
sys.path.insert(0,'/tmp/mtgc'); LANDS=set("Floodfarm Verge|Hallowed Fountain|Island|Meticulous Archive|Plains|Restless Anchorage|Demolition Field|Mountain|Soulstone Sanctuary|Ba Sing Se|Escape Tunnel|Fabled Passage|Forest|Promising Vein|Blooming Marsh|Multiversal Passage|Overgrown Tomb|Restless Cottage|Swamp|Wastewood Verge|Gloomlake Verge|Restless Reef|Undercity Sewers|Watery Grave|Agna Qel'a|Riverpyre Verge|Spirebluff Canal|Steam Vents|Elegant Parlor|Mistrise Village|Sunbillow Verge|Thundering Falls|Botanical Sanctum|Breeding Pool|Willowrush Verge".split("|"))
WHO=sys.argv[1]; rows=[];Y=[];G=[];base=[]
for f in sys.argv[2:]:
    for l in open(f'/tmp/mtgc/f/{f}.jsonl'):
        r=json.loads(l)
        if 'crash' in r or r['win'] is None or 'pos' not in r: continue
        for s in (0,1):
            d=sh((r['a'],r['b'])[s])
            if WHO=='slow' and (d not in SLOW) or WHO=='fast' and d in SLOW or WHO in N.values() and d!=WHO: continue
            for p in r['pos']:
                if p['t']<2 or abs(p['v'][s][0])>500: continue
                v,fight,mine,theirs,held,lm,lt=p['v'][s]; h=p['hand'][s]; own=[c[0] for c in p['bf'][s]]; foe=[c[0] for c in p['bf'][1-s]]
                nl=lambda b: sum(n in LANDS for n in b)
                x=dict(one=1,turn=1.0*(p['act']==s),rest=v-fight-mine+theirs-held,fight=fight,mine=mine,theirs=-theirs,held=held,
                       life=p['life'][s]/5,foelife=-p['life'][1-s]/5,lands=nl(own),foelands=-nl(foe),hland=nl(h),kill=sum(c in KILL for c in h),ctr=sum(c in CTR for c in h),sweep=sum(c in SWEEP for c in h),draw=sum(c in DRAW for c in h),
                       big=sum(c not in LANDS|KILL|CTR|SWEEP|DRAW for c in h),foehand=-len(p['hand'][1-s]),foepower=-sum(c[1] for c in p['bf'][1-s] if len(c)>1),power=sum(c[1] for c in p['bf'][s] if len(c)>1),pawn=0)
                rows.append(x); Y.append(1.0 if r['win']==s else 0.0); G.append(1.0/len(r['pos'])); base.append(v)
def fit(cols,ridge=1e-3):
    X=np.array([[x[c] for c in cols] for x in rows],float); y=np.array(Y); g=np.array(G)*np.mean(1/np.array(G)); w=np.zeros(len(cols))
    for _ in range(40):
        q=1/(1+np.exp(-np.clip(X@w,-30,30))); H=X.T@(X*(g*q*(1-q))[:,None])+ridge*np.eye(len(cols)); w+=np.linalg.solve(H,X.T@(g*(y-q))-ridge*w)
    q=1/(1+np.exp(-np.clip(X@w,-30,30))); ll=-np.average(y*np.log(q+1e-9)+(1-y)*np.log(1-q+1e-9),weights=g); se=np.sqrt(np.diag(np.linalg.inv(H)))*3.2
    return w,se,ll
for x,v in zip(rows,base): x['v']=v
w0,_,l0=fit(['one','v']); print(len(rows),'positions; whole worth: swing %.0f, log loss %.4f'%(1/w0[1],l0))
for cols in (['one','turn','fight','mine','theirs','held','rest'],['one','turn','v','life','foelife','lands','foelands','hland','kill','ctr','sweep','draw','big','foehand','power','foepower']):
    w,se,l=fit(cols); print('log loss %.4f'%l); k=1/w0[1]
    print('  '+'  '.join(f'{c} {a*k:+.2f}({s*k:.2f})' for c,a,s in zip(cols,w,se)))
