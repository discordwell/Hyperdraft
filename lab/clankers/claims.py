import sys,json,statistics as st
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; own=lambda t:(t+1)//2
S=[(r,i) for r in R for i in (0,1)]; won=lambda x:x[0]['win']==x[1]; deck=lambda x:x[0]['decks'][x[1]]; foe=lambda x:x[0]['decks'][1-x[1]]
def w(X): X=list(X); return f'{100*st.mean(map(won,X)):.0f} of {len(X)}' if X else '-'
def at(x,c): t=x[0]['at'][x[1]].get(c); return own(t) if t else 99
def snap(x,k): return next(((q[1+x[1]],q[2-x[1]]) for q in x[0]['snap'] if (q[0]+1)%2==x[1] and own(q[0])==k),None)
print('own turns',[sorted(own(r['turn']) for r in R)[int(len(R)*q)] for q in (.1,.25,.5,.75,.9)])
for k in (3,4,5):
    a=[x for x in S if (z:=snap(x,k)) and z[0][1]>z[1][1]]; b=[x for x in S if (z:=snap(x,k)) and z[0][1]<z[1][1]]; print(f'more power standing at own turn {k}:',w(a),' less:',w(b))
print('Anvil Drone by own turn 2, 3, later, drawn not:',w(x for x in S if deck(x)=='forge' and at(x,'Anvil Drone')<=2),w(x for x in S if deck(x)=='forge' and at(x,'Anvil Drone')==3),w(x for x in S if deck(x)=='forge' and 3<at(x,'Anvil Drone')<99))
print('Lieutenant by 2,3,later:',*[w(x for x in S if deck(x)=='bulwark' and a<=at(x,'Mortar Lieutenant')<=b) for a,b in ((1,2),(3,3),(4,20),(99,99))])
print('Line in 1, 2, later, not:',*[w(x for x in S if deck(x)=='mirth' and a<=at(x,'Mass-Production Line')<=b) for a,b in ((1,1),(2,2),(3,20),(99,99))])
print('Alpha by 3, 4, later, not:',*[w(x for x in S if deck(x)=='mirth' and a<=at(x,'Hum-Swarm Alpha')<=b) for a,b in ((1,3),(4,4),(5,20),(99,99))])
print('Core by 2, 3, later, not:',*[w(x for x in S if deck(x)=='ethos' and a<=at(x,'Subroutine Core')<=b) for a,b in ((1,2),(3,3),(4,20),(99,99))])
print('mirth: their workshop at own turn 6 over 25:',w(x for x in S if deck(x)=='mirth' and (z:=snap(x,6)) and z[1][0]>25),'20 or less:',w(x for x in S if deck(x)=='mirth' and (z:=snap(x,6)) and z[1][0]<=20))
print('ethos welds a Riot Mortar from the yard:',w(x for x in S if deck(x)=='ethos' and foe(x)=='bulwark' and 'yard:Riot Mortar' in x[0]['P'][x[1]]),'not:',w(x for x in S if deck(x)=='ethos' and foe(x)=='bulwark' and 'yard:Riot Mortar' not in x[0]['P'][x[1]]))
for d,c in (('bulwark','Containment Recall'),('mirth','Joybomb'),('bulwark','Workshop Sprinkler'),('forge','Tungsten Carapace'),('forge','Carbon-Steel Drudge'),('forge','Big Swing'),('mirth','Scout Drone'),('mirth','Affection-Bot'),('forge','Salvager-7'),('forge','Foundryman'),('ethos','Containment Scribe'),('ethos','Subroutine Cascade')):
    print(d,c,'; '.join(f"v {e} with {w(x for x in S if deck(x)==d and foe(x)==e and c in x[0]['P'][x[1]])}, without {w(x for x in S if deck(x)==d and foe(x)==e and c not in x[0]['P'][x[1]])}" for e in ('forge','ethos','mirth','bulwark') if e!=d))
for d in ('forge','ethos','mirth','bulwark'):
    print(d,'workshop, own less theirs, by own turn:',' '.join(f"{k}:{st.median(z[0][0]-z[1][0] for x in S if deck(x)==d and (z:=snap(x,k))):+.0f}" for k in range(2,9)),' power:',' '.join(f"{k}:{st.median(z[0][1]-z[1][1] for x in S if deck(x)==d and (z:=snap(x,k))):+.0f}" for k in range(2,9)))
    print('   both sides more robots (own turn 5):',w(x for x in S if deck(x)==d and (z:=snap(x,5)) and z[0][3]>=3),'fewer than 3:',w(x for x in S if deck(x)==d and (z:=snap(x,5)) and z[0][3]<3))
    W=[v for r in R for i in (0,1) if r['decks'][i]==d for v in r['wait'][i].items()]; t={}
    for c,v in W: t.setdefault(c,[]).extend(v)
    print('   at once (of all plays, share in the turn it came):',', '.join(f'{c} {sum(a==0 for a in v)/len(v):.2f}' for c,v in sorted(t.items(),key=lambda q:-sum(a==0 for a in q[1])/len(q[1])) if len(v)>20)[:700])
