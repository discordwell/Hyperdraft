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
for d,o,t,n in [("Bull Run","Bear Raid",pl("Too Big to Fail"),"TBTF played"),("Bull Run","Bear Raid",foe("Black Swan"),"they played Swan"),("Bull Run","Old Money",foe("Elephant"),"they played Elephant"),
 ("Bull Run","Quick Money",pl("Bailout"),"Bailout"),("Bull Run","Quick Money",pl("Buyout"),"Buyout"),("Bear Raid","Old Money",foe("Elephant"),"they played Elephant"),("Bear Raid","Quick Money",pl("Grizzly"),"Grizzly"),
 ("Old Money",None,op("Golden Goose",2),"two Geese"),("Old Money",None,op("Golden Goose"),"a Goose"),("Old Money",None,ea("Monopoly"),"Monopoly by turn 3"),("Old Money",None,ea("Landlord"),"Landlord by turn 3"),("Old Money",None,op("Squirrel"),"Squirrel open"),("Old Money",None,op("Short Sale"),"Short Sale open"),
 ("Old Money","Vulture Fund",pl("Crash"),"Crash"),("Old Money","Quick Money",pl("Elephant"),"Elephant"),("Old Money","Quick Money",pl("Monopoly"),"Monopoly"),("Old Money","Bull Run",pl("Elephant"),"Elephant"),("Old Money",S,pl("Crash"),"Crash"),
 ("Quick Money","Bull Run",ea("Overdraft"),"Overdraft by turn 3"),("Quick Money","Vulture Fund",pl("After Hours"),"After Hours"),("Quick Money",S,pl("Bluff"),"Bluff"),("Quick Money",None,op("Cheetah"),"Cheetah open"),("Quick Money",None,op("Pump and Dump"),"P&D open"),("Quick Money",None,op("Umbrella"),"Umbrella open"),("Quick Money",None,op("Umbrella",2),"2 Umbrella open"),("Quick Money",None,op("Hummingbird"),"Hummingbird open"),("Quick Money",None,op("Ticker"),"Ticker open"),("Quick Money",None,op("Lone Wolf"),"Wolf open"),
 ("Vulture Fund","Bull Run",pl("Dead Cat Bounce"),"DCB"),("Vulture Fund","Bull Run",pl("Lemmings"),"Lemmings"),("Vulture Fund","Bear Raid",pl("Zombie Company"),"Zombie"),("Vulture Fund","Old Money",pl("Short Sale"),"Short Sale"),("Vulture Fund","Quick Money",pl("Crash"),"Crash"),("Vulture Fund","Quick Money",pl("Lemmings"),"Lemmings"),("Vulture Fund",S,pl("Phoenix"),"Phoenix"),("Vulture Fund",S,pl("Zombie Company"),"Zombie"),("Vulture Fund",None,op("Phoenix"),"Phoenix open"),("Vulture Fund",None,op("Chapter Eleven"),"Ch11 open"),("Vulture Fund",None,op("Magpie"),"Magpie open"),("Vulture Fund",None,op("Short Sale"),"Short Sale open"),
 (S,"Bull Run",pl("Loan Shark"),"Shark"),(S,"Bull Run",pl("Undertow"),"Undertow"),(S,"Bull Run",pl("Whale"),"Whale"),(S,"Bear Raid",pl("Audit"),"Audit"),(S,"Old Money",pl("Crocodile"),"Croc"),(S,"Quick Money",pl("Whale"),"Whale"),(S,"Quick Money",pl("Undertow"),"Undertow"),(S,"Vulture Fund",pl("Whale"),"Whale"),(S,None,op("Pike"),"Pike open"),(S,None,op("Loan Shark"),"Shark open"),(S,None,ea("Loan Shark"),"Shark by 3"),
 ("Bull Run",None,op("Stag"),"Stag open"),("Bull Run",None,op("Bull Calf"),"Calf open"),("Bull Run",None,op("Groundhog"),"Groundhog open"),("Bull Run",None,op("Umbrella"),"Umbrella open"),("Bull Run",None,op("Unicorn"),"Unicorn open"),("Bear Raid",None,op("Bear Cub"),"Cub open"),("Bear Raid",None,op("Grizzly"),"Grizzly open"),("Bear Raid",None,op("Hedgehog"),"Hedgehog open"),("Bear Raid","Old Money",pl("Downgrade"),"Downgrade"),("Bear Raid","Old Money",pl("Forced Sale"),"Forced Sale"),("Bear Raid","Bull Run",pl("Black Swan"),"Swan")]: f(d,o,t,n)
