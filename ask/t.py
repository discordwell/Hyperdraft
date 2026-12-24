import sys; sys.path.insert(0,'~/wt/wiki-frame')
from src.cards.cats.house import CATS,DECKS,HEADS
from src.engine import cat_house as E
def fresh(d0='Couch Empire',d1="Greg's Diary"):
    a,b=DECKS[d0],DECKS[d1]; return E.deal(((a.head,a.cats),(b.head,b.cats)),1,0)
def setc(h,i,key): h.cats=dict(h.cats); h.cats[i]=CATS[key]
def trick(lead,ans,place,pre=(),d=('Couch Empire',"Greg's Diary"),leader=0):
    h=fresh(*d); h.events=[]; h.leader=leader
    n=50
    for s,p,k in pre: setc(h,n,k); h.lay(n,s,p); n+=1
    setc(h,90,lead); setc(h,91,ans); h.hand[leader].append(90); h.hand[1-leader].append(91)
    E.play(h,4*90+place); E.play(h,4*91)
    f=[e for e in h.events if e['kind']=='fight'][0]
    print(lead,'v',ans,E.PLACES[place],'numbers',f['numbers'],f['why'],'winner',f['winner'],'phase',h.phase,'next leader',h.leader,'next',h.next,'score',E.score(h,0),E.score(h,1))
    for s in(0,1): print('   ',s,[[h.cats[c].key for c in p] for p in h.lie[s]],'gone',[h.cats[c].key for c in h.gone])
    return h
Z=('Naptime Denial','Naptime Denial')
trick('brigadier','shadowloaf',2,d=Z); trick('shadowloaf','brigadier',2,d=Z)
trick('phantom','brigadier',2,d=Z)
trick('brigadier','knives',0,d=Z); trick('knives','pomf',0,d=Z)
trick('kevin','phantom',0,pre=[(1,0,'twin'),(1,0,'ottoman')],d=Z)
trick('stranger','phantom',1,d=Z); trick('snuggles','brigadier',2,d=Z)
trick('eduardo','brigadier',2,d=Z); trick('whiskers','eduardo',2,d=Z)
trick('eduardo','shadowloaf',2,d=Z)
trick('primadonna','tufts',1); trick('tufts','brigadier',1,leader=1)
trick('dinners','phantom',2,pre=[(1,2,'biscuit')]*4,d=Z)
trick('biscuit','brigadier',1,d=Z); trick('pomf','phantom',1,pre=[(0,1,'biscuit')]*2,d=Z)
trick('tabitha','landlord',2,d=Z)
trick('mayhem','burglar',2,pre=[(0,2,'biscuit')]+[(1,2,'biscuit')]*3,d=Z)
trick('mayhem','shadowloaf',2,pre=[(0,2,'biscuit')]+[(1,2,'biscuit')]*3,d=Z)
trick('eclipse','phantom',1,pre=[(1,1,'biscuit')]*2,d=Z)
trick('crumpet','brigadier',2,d=Z); trick('crumpet','pomf',2,d=Z)
trick('doctor','brigadier',1,pre=[(0,2,'biscuit')]*5,d=('Couch Empire','Couch Empire'))
trick('carnage','phantom',0,pre=[(1,0,'twin'),(1,0,'ottoman')],d=Z)
