import base,sys,json
from base import *
U={(u['k'],u['turn']):u for l in open('gen1.jsonl') for u in json.loads(l)['turns']}
R={(r['k'],r['turn']):r for l in open('c1p.jsonl') for r in [json.loads(l)]}
def tell(s,me,line,what):
    from src.ai.clankers import exact as X
    print(what); print(show(s)); print('   hand of the mover:',', '.join(s.names[x].name for x in s.seats[me].hand if s.names[x] is not X.BLANK))
    for m in line:
        if m.startswith('whatever'):
            e=X.Exact(me,10**6); 
            if s.phase=='block':
                rows,bl=e.lanes(s); A=e.answers(s,rows,bl); L=[]
                for a in A:
                    v=C.clone(s); v.blocks=dict(a); C.do(v,('hold',)); L.append((v.seats[1-me].life,a))
                L.sort(key=lambda q:-q[0]); print('    ',len(A),'ways to block, their workshop after the best three:',[(n,{C.named(s,x):C.named(s,b) for x,b in a.items()}) for n,a in L[:3]])
                C.do(s,('hold',)) if not L else (s.blocks.update(L[0][1]), C.do(s,('hold',)))
            continue
        if parse(m) not in C.moves(s): print('     (not a move after these blocks:',m,')'); break
        print('    ',C.label(s,parse(m))); C.do(s,parse(m))
    print('     => phase',s.phase,'winner',s.winner,'lives',[q.life for q in s.seats])
from src.ai.clankers import exact as X
for a in sys.argv[1:]:
    k,t=map(int,a.split(',')); u,r=U[k,t],R[k,t]; me=u['seat']
    print('=====',k,t,r['decks'][me],'v',r['decks'][1-me]); mv=[m for i,m in u['moves'] if i==me]
    if r['win']: tell(X.sight(up(u['start']),me),me,r['win'],'SURE WIN, seat '+C.SEATS[me])
    else:
        s=up(u['start']); print(show(s)); print('  what Hard did:'); 
        for i,m in u['moves']: print('      ',C.label(s,parse(m))); C.do(s,parse(m))
        tell(X.sight(up(u['end']),me),1-me,r['dead'],'THEN '+C.SEATS[1-me]+' wins by'); print('  could have:',r['stop'])
