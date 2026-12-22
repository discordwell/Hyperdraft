import random, sys
sys.path.insert(0,'~/wt/draft')
from multiprocessing import Pool
from tests.draft.scene import Scene
from src.engine import draft_core as D
from src.ai.draft import quick
LIB=("Flickerwisp Raise-the-Alarm Lightning-Bolt Goblin-Instigator Attended-Knight Boros-Charm Hero-of-Bladehold Seeker-of-the-Way Legion-Warboss").replace('-',' ').split('  ')
def run(k):
    out=[]
    for att in (True,False):
        s=Scene(mine=("Figure of Destiny",), theirs=("Baleful Strix",), colours="WR", lands=2, their_lands=2,
          hand=("Flickerwisp","Raise the Alarm","Mountain","Plains","Goblin Instigator"), their_hand=("Doom Blade","Mulldrifter","Vampire Nighthawk","Looter il-Kor"))
        g=s.g
        wr=["Flickerwisp","Raise the Alarm","Lightning Bolt","Goblin Instigator","Attended Knight","Boros Charm","Hero of Bladehold","Seeker of the Way","Legion Warboss","Goblin Bushwhacker","Adanto Vanguard","Burst Lightning"]
        ub=["Doom Blade","Mulldrifter","Vampire Nighthawk","Looter il-Kor","Man-o'-War","Terminate","Ravenous Chupacabra","Cloudkin Seer","Pestermite","Night's Whisper","Phantasmal Dragon","Fallen Shinobi"]
        r=random.Random(k)
        for seat,names,b in ((0,wr,("Plains","Mountain")),(1,ub,("Island","Swamp"))):
            cards=names*2; r.shuffle(cards); cards=cards[:15]+list(b)*6; r.shuffle(cards)
            for oid,n in zip(g.lib[seat],cards):
                g.obj[oid]=D.Obj(oid,D.card_named(n),seat,"lib")
        g.life=[20,20]
        # alternate lands for the other seat
        w=D.clone(g); w.log=None; w.quiet=0
        ls=[i for i in w.bf if w.obj[i].card.name=="Island" and w.obj[i].ctl==1]
        o=w.obj[ls[0]]; n=w.obj[ls[0]]=D.Obj(ls[0],D.card_named("Swamp"),1,"bf"); n.since=1
        while w.ask.kind!="attack": D.apply(w,D.PASS)
        D.apply(w,("attack",(s.id("Figure of Destiny"),) if att else ()))
        out.append(quick.play_out(w,0,random.Random(k),60))
    return out
if __name__=='__main__':
    with Pool(6) as p: R=p.map(run,range(int(sys.argv[1])),chunksize=10)
    n=len(R); a=sum(x[0] for x in R)/n; b=sum(x[1] for x in R)/n
    sd=(sum((x[0]-x[1]-(a-b))**2 for x in R)/n)**.5/n**.5
    print('attack',round(a,3),'stay',round(b,3),'diff',round(a-b,3),'+-',round(sd,3),n)
