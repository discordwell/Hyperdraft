"""python abl.py DECK N 'Card:cost=3,power=1' 'Card:on=' ...   share of DECK against the other three with each change alone"""
import lite,sys,random,os,multiprocessing as mp
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import sim
def swap(d,*pairs):
    C.catalog(); dk=C.decks()[d]; l=list(dk.cards)
    for a,b in pairs: l[l.index(a)]=b
    object.__setattr__(dk,'cards',tuple(l))
def change(spec):
    if not spec or spec=='-': return
    for one in spec.split(';'):
        name,_,vals=one.partition(':')
        if name=='PY': exec(vals,{'C':C,'on':lambda n,k,f:C.card(n).on.__setitem__(k,f),'swap':swap}); continue
        if name=='SET': k,v=vals.split('='); setattr(C,k,int(v)); continue
        if name=='SWAP':  # deck/out/in
            d,a,b=vals.split('/'); dk=C.decks()[d]; l=list(dk.cards); l[l.index(a)]=b; object.__setattr__(dk,'cards',tuple(l)); continue
        c=C.card(name)
        for kv in vals.split(','):
            k,v=kv.split('=')
            object.__setattr__(c,k,{} if k=='on' else int(v))
def run(a):
    deck,n,spec,lv=a; change(spec); L=getattr(B,lv.upper()); out={}
    for o in C.decks():
        if o==deck: continue
        w=0
        for k in range(n):
            for seat in (0,1):
                r=sim.game(7000+31*k,*( (deck,o) if seat==0 else (o,deck)),L,L)[0]; w+= .5 if r is None else r==seat
        out[o]=round(w/(2*n),2)
    return spec,out,round(sum(out.values())/3,3)
if __name__=='__main__':
    deck,n=sys.argv[1],int(sys.argv[2])
    with mp.Pool(int(os.environ.get('P','2')),maxtasksperchild=1) as p:
        for r in p.imap(run,[(deck,n,x,os.environ.get('L','quickest')) for x in sys.argv[3:]],chunksize=1): print(r,flush=True)
