"""ask.py : pieces of facts for the guides"""
import json,sys
exec(open('/tmp/finb2/pairs.py').read().split("print(len(rows)")[0])
def f(d,opp,test,name):
    a=[0,0];b=[0,0]
    for r in rows:
        for i,x in ((0,r['da']),(1,r['db'])):
            y=r['db'] if i==0 else r['da']
            if x!=d or (opp and y!=opp): continue
            t=test(r,i); q=a if t else b; q[0]+=1; q[1]+=r['w']==i
    print(f"{d} v {opp or 'all'}: {name}: yes {a[1]/max(1,a[0]):.2f} ({a[0]}) no {b[1]/max(1,b[0]):.2f} ({b[0]})")
pl=lambda c:(lambda r,i:c in r['played'][i]); foe=lambda c:(lambda r,i:c in r['played'][1-i]); ea=lambda c:(lambda r,i:c in r['early'][i]); op=lambda c,n=1:(lambda r,i:r['open'][i].count(c)>=n)
S='The Deep End'
for d,cs in {"Quick Money":["Hare","Grasshopper","Hummingbird","Fox","Lone Wolf","Ticker","Overdraft","Bluff","Hot Tip","After Hours","Short Sale","Cheetah","Pump and Dump","Umbrella","Stock Split"],"Vulture Fund":["Magpie","Cockroach","Hyena","Vulture","Short Sale","Phoenix","Chapter Eleven","Crash","Estate Sale","Dead Cat Bounce"],S:["Loan Shark","Pilot Fish","Poison Pill","Undertow","Pike","Dark Pool","Tripwire"]}.items():
    for c in cs: f(d,None,op(c),c+" open")
f("Vulture Fund","Bull Run",pl("Dead Cat Bounce"),"DCB"); f("Vulture Fund","Bull Run",pl("Lemmings"),"Lem"); f("Vulture Fund","Quick Money",pl("Crash"),"Crash"); f(S,"Vulture Fund",pl("Whale"),"Whale"); f(S,"Bear Raid",pl("Audit"),"Audit")
