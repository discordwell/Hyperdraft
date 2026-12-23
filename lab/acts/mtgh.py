"""Opening hand effect per card in Magic: Hard rows of two labs, the lists of both joined by deck, with the seat (begins or not) held fixed."""
import json,glob,os,math
from collections import defaultdict
M={'azorius_simulacrum_netde':'Azorius','sc64_2026_02_02_7th_ub_n':'Dimir','mono_red_netdeck':'Red','golgari_midrange_netdeck':'Golgari','sc32_2026_02_03_4th_izze':'Izzet','simic_ouroboroid_netdeck':'Simic','sc32_2026_02_03_1st_mono':'Landfall','jeskai_control_netdeck':'Jeskai'}
B=defaultdict(lambda:[0,0]);W=defaultdict(lambda:[0,0]);U=defaultdict(lambda:[0,0]);n=0
L=[(f,0) for f in glob.glob(os.path.expanduser('~/lab/mtg-design/out/*.jsonl'))]+[(f,1) for f in glob.glob('/tmp/mtgb/f/*.jsonl')]
for f,k in L:
    for l in open(f):
        try: r=json.loads(l)
        except: continue
        if 'hand' not in r or 'casts' not in r: continue
        w=r.get('win' if k else 'w')
        if w not in(0,1): continue
        if k and not(r['A']==r['B']=='hard'): continue
        if not k and not str(r['level']).startswith('hard'): continue
        n+=1
        for s in(0,1):
            d=(r['a'],r['b'])[s][:24]; d=M.get(d,d); g=(d,r.get('first')==s); x=w==s; B[g][0]+=x;B[g][1]+=1
            for c in set(r['hand'][s]): W[g,c][0]+=x;W[g,c][1]+=1;U[d,c][0]+=1;U[d,c][1]+=c in r['casts'][s]
E_=defaultdict(list)
for ((d,f),c),(a,m) in W.items():
    b,t=B[d,f]
    if m<8 or t-m<8: continue
    p=a/m;q=(b-a)/(t-m);E_[d,c].append((p-q,max(p*(1-p),.05)/m+q*(1-q)/(t-m),m,f))
out=[]
for k,z in E_.items():
    s=sum(1/v for _,v,_,_ in z); out.append((sum(x/v for x,v,_,_ in z)/s,1/math.sqrt(s),k,sum(m for *_,m,_ in z),z))
out=[o for o in out if o[3]>=60]; out.sort(key=lambda o:-o[0])
print(n,'matches',{d:f'{100*sum(B[d,f][0] for f in(0,1))/sum(B[d,f][1] for f in(0,1)):.0f}/{sum(B[d,f][1] for f in(0,1))}' for d in {d for d,_ in B}})
for o in out[:22]+out[-8:]: print(f'{o[2][0]:9} {o[2][1][:30]:30} {100*o[0]:+5.1f} +-{200*o[1]:4.1f} ({o[3]}) cast {100*U[o[2]][1]/U[o[2]][0]:.0f}%  '+' '.join(f'{"begins" if f else "second"} {100*x:+.0f}' for x,v,m,f in o[4]))
