"""claims.py files: facts for the deck pages"""
import sys,json,collections
R=[json.loads(l) for p in sys.argv[1:] for l in open(p) if l.endswith('}\n')]; R=[r for r in R if r['d'][0]!=r['d'][1] and r['won'] is not None]
sys.path.insert(0,'~/wt/kin-balance')
from src.cards.kindling import BOOK,DECKS
size=lambda f: BOOK.cards[f].size
pc=lambda a:f"{100*sum(a)/len(a):.0f}%({len(a)})" if a else '-'
print('all matches',len(R))
def side(r,z): return dict(win=r['won']==z,foe=r['d'][1-z],first=z==0,opened=r['opened'][z],grew=r['grew'][z],foegrew=r['grew'][1-z],drew=r['drew'][z],got=r['got'][z],fed=r['fed'][z],turns=r['turns'],track=[t[z] for t in r['track']],foetrack=[t[1-z] for t in r['track']],cause=r['cause'],candles=r['candles'][z])
S=collections.defaultdict(list)
for r in R:
    for z in(0,1): S[r['d'][z]].append(side(r,z))
own=lambda t,first:(t+1)//2
for d,L in S.items():
    print('\n==',d,pc([x['win'] for x in L]),'begins',pc([x['win'] for x in L if x['first']]),'second',pc([x['win'] for x in L if not x['first']]))
    o=collections.defaultdict(list)
    for x in L: o[x['opened']].append(x['win'])
    print(' first in front:',' '.join(f"{BOOK.cards[k].name} {pc(v)}" for k,v in sorted(o.items(),key=lambda t:-sum(t[1])/len(t[1]))))
    for z,n in((2,'grown'),(3,'vast')):
        b=collections.defaultdict(list)
        for x in L:
            t=next((own(g[0],0) for g in x['grew'] if size(g[1])==z),99); b[min(t,9) if t<99 else 'never'].append(x['win'])
        print(f' first {n} by own turn:',' '.join(f"{k}:{pc(v)}" for k,v in sorted(b.items(),key=lambda t:str(t[0]))))
        fw=collections.defaultdict(list)
        for x in L:
            mine=next((g[0] for g in x['grew'] if size(g[1])==z),99); his=next((g[0] for g in x['foegrew'] if size(g[1])==z),99)
            fw['first' if mine<his else 'second' if his<mine else 'neither'].append(x['win'])
        print(f'   {n} before them:',' '.join(f"{k} {pc(v)}" for k,v in fw.items()))
    f=collections.defaultdict(list)
    for x in L:
        for g in {g[1] for g in x['grew']}: f[g].append(x['win'])
    print(' forms:',' '.join(f"{BOOK.cards[k].name} {len(v)/len(L):.2f} {pc(v)}" for k,v in sorted(f.items(),key=lambda t:-len(t[1])) if len(v)>.04*len(L)))
    print(' length: short(<=10)',pc([x['win'] for x in L if x['turns']<=10]),'mid',pc([x['win'] for x in L if 10<x['turns']<=18]),'long(>18)',pc([x['win'] for x in L if x['turns']>18]),'median',sorted(x['turns'] for x in L)[len(L)//2],'ends by empty deck, lost',f"{100*sum(x['cause']=='the deck was empty' and not x['win'] for x in L)/len(L):.0f}% won {100*sum(x['cause']=='the deck was empty' and x['win'] for x in L)/len(L):.0f}%")
    print(' versus:',' '.join(f"{e} {pc([x['win'] for x in L if x['foe']==e])}" for e in DECKS if e!=d))
    c=[(sum(x['win'] for x in L if x['got'].get(k))/max(1,sum(1 for x in L if x['got'].get(k)))-sum(x['win'] for x in L if x['drew'].get(k) and not x['got'].get(k))/max(1,sum(1 for x in L if x['drew'].get(k) and not x['got'].get(k))),k) for k in DECKS[d].counts]
    print(' won when played less when drawn and not played:',' '.join(f"{BOOK.cards[k].name}{100*v:+.0f}" for v,k in sorted(c,reverse=True)))
    print(' behind at 3 or fewer first:',pc([x['win'] for x in L if next((a<b for a,b in zip(x['track'],x['foetrack']) if min(a,b)<=3 and a!=b),False)]))
