import sys,statistics as S
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'~/wt/draft/scripts/cube')
from src.ai.draft.drafter import Drafter,best_deck,rating,COLOURS
from src.cards.cube import CUBE,colour_of
from src.engine import draft_run as R
inn=0;n=0;gain=[];able=[];first=[];took={}
two=0
for seed in range(int(sys.argv[1])):
    seats=[Drafter(f"{seed} {k}") for k in range(4)]
    t=R.Pod(R.deal_packs(seed,CUBE,colour_of,14),seats[1:],2)
    while not t.done:
        got=seats[0].choose(t.pack,2,t.part,t.number); t.pick(got)
        for x in got: seats[0].take(x)
    decks=[best_deck(s.pool) for s in seats]
    me=decks[0]; pool=list(seats[0].pool)
    for k in (1,2,3):
        n+=1
        pair=''.join(me[1])
        c=[x for x in decks[k][0] if set(COLOURS[x])<=set(pair)]
        able.append(len(c))
        best=max(decks[k][0],key=lambda x:(best_deck(pool+[x])[2]))
        d=best_deck(pool+[best])
        g=d[2]-me[2]; gain.append(g); inn+= best in d[0]
        took[best]=took.get(best,0)+1
        # how much would the median of the possible be worth
        gs=sorted((best_deck(pool+[x],pair)[2]-me[2] for x in c),reverse=True)
        first.append(sum(1 for x in gs if x>=0.8*gs[0] and x>0.2) if gs else 0)
print('goes into the deck',round(100*inn/n),'% gain in worth',round(S.mean(gain),2),'min',round(min(gain),2),'of worth',round(S.mean(d[2] for d in decks),1),'cards of theirs in my colours',round(S.mean(able),1),'close choices',round(S.mean(first),1))
print(sorted(took.items(),key=lambda t:-t[1])[:20])
