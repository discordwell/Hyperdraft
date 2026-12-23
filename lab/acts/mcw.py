import json,glob,os,math
from collections import defaultdict
WK={'builder':{"Steve's Helper","Alex's Scout","Villager Mason","Panda Forager"},'miner':{"Steve's Helper","Alex's Scout","Allay Courier"},'raider':{"Hollowed Villager"},'horrors':{"Hollowed Villager"},'compleated':{"Compleated Villager"}}
def go(lvl):
    fs=[f for f in glob.glob('/tmp/mce-out/*.jsonl') if ('regular' in f)==(lvl=='regular')]
    if lvl=='regular': fs=[f for f in fs if any(x in f for x in('base','x1.','r1.','r2','r3','x17','x7','x8'))]
    A=defaultdict(lambda:[0,0]); S=defaultdict(lambda:[0,0]); T1=defaultdict(lambda:[0,0,0])
    for f in fs:
        for l in open(f):
            try: r=json.loads(l)
            except: continue
            if r.get('over') not in(0,1) or 'cards' not in r: continue
            for s in (0,1):
                d=r['d'][s]; x=r['over']==s; op=[c for c in r['cards'] if c[1]==s and c[2]==0]; n=sum(c[0] in WK[d] for c in op); A[d,min(n,3)][0]+=x; A[d,min(n,3)][1]+=1
                for c in {c[0] for c in op}&{"Hollowed Villager","Alex's Scout","Compleated Villager"}: S[d,c,s,1][0]+=x; S[d,c,s,1][1]+=1
                for c in {"Hollowed Villager","Alex's Scout","Compleated Villager"}-{c[0] for c in op}: S[d,c,s,0][0]+=x; S[d,c,s,0][1]+=1
                for c in op:
                    if c[0] in WK[d]: 
                        z=T1[d,c[0],s]; z[0]+=1; z[1]+=c[3]==s; z[2]+=c[3] is not None and c[3]<=s+2
    print(lvl); print(' by workers in the first hand',{k:f'{100*a/b:.0f}/{b}' for k,(a,b) in sorted(A.items())})
    for d,c in (('horrors','Hollowed Villager'),('raider','Hollowed Villager'),('builder',"Alex's Scout"),('miner',"Alex's Scout"),('compleated','Compleated Villager')):
        print(' ',d,c,[f'seat {s}: with {100*S[d,c,s,1][0]/max(1,S[d,c,s,1][1]):.0f}/{S[d,c,s,1][1]} without {100*S[d,c,s,0][0]/max(1,S[d,c,s,0][1]):.0f}/{S[d,c,s,0][1]}' for s in (0,1)],'down on turn 1 / by turn 2',[f'{100*T1[d,c,s][1]/max(1,T1[d,c,s][0]):.0f}/{100*T1[d,c,s][2]/max(1,T1[d,c,s][0]):.0f}% of {T1[d,c,s][0]}' for s in (0,1)])
go('hard'); go('regular')
