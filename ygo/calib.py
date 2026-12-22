"""how often a watched face-down card is what the bot believes: per kind of card, weight now against truth"""
import sys,random,collections,json; sys.path.insert(0,'/tmp')
import y3
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
from src.ai.yugioh import sense as S
N,tries,s0=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); ks=list(DECKS)
pred=collections.Counter(); true=collections.Counter(); n=0; claim=collections.Counter(); got=collections.Counter()
def kind(c,seen):
    a='plain' if not c.answers else c.kind
    w=sum(1 for k,z in seen if k in c.answers and (z>=1500 or k=='end')); v=sum(1 for k,z in seen if k in c.answers)-w
    return f"{a} big{min(w,3)} small{min(v,3)}"
for g in range(N):
    a,b=random.Random(s0+g).sample(ks,2)
    ps=[y3.mk({"tries":tries,"ahead":2},g*2+1+s0),y3.mk({"tries":tries,"ahead":2},g*2+2+s0)]
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),s0+g); d.silent=frozenset((0,1))
    while d.over is None and d.turn<60:
        if d.ask.kind=='main' and d.phase=='main':
            me=d.ask.seat
            for x in d.back[1-me]:
                if x is None or x.up or x.id in d.known: continue
                n+=1; names=Y.could_hide(d,1-me)
                w={m:S.guess(d,Y.CARDS[m],x)*Y.unseen(d,1-me,m) for m in names}; t=sum(w.values()) or 1
                for m,v in w.items(): pred[kind(Y.CARDS[m],x.seen)]+=v/t
                true[kind(x.card,x.seen)]+=1
                if x.seen:
                    p=S.odds(d,me,x); best=max(p,key=p.get); claim[best]+=1; got[best]+=Y.guessed_right(x.card,best); pred['P '+best]+=p[best]
        Y.take(d,ps[d.ask.seat](d))
print('cards',n)
for k in sorted(set(true)|set(k for k in pred if k[0]!='P')): print(f"{k:28s} believed {pred[k]:7.1f} true {true[k]:5d}  x{true[k]/max(pred[k],.1):.2f}")
for k in claim: print('best claim',k,claim[k],'believed %.2f true %.2f'%(pred['P '+k]/claim[k],got[k]/claim[k]))
