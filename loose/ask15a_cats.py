import sys; sys.path[:0]=['.','tests/cards/cats','tests/wiki/about']
from test_cat_house import fight
from src.wiki.about.cats import beaten
from src.cards.cats.house import CATS
for name in beaten():
    k,c=next((k,c) for k,c in CATS.items() if c.name==name); n=c.number
    led=[]; ans=[]
    for m in range(0,14):
        try: led.append(fight(k,f"sneaky:{m}"))
        except Exception as e: led.append(repr(e)[:30])
        try: ans.append(fight(f"sneaky:{m}",k))
        except Exception as e: ans.append(repr(e)[:30])
    w=[m for m,x in enumerate(led) if x==1]; v=[m for m,x in enumerate(ans) if x==0]
    print(name,n,c.breed,'beats it when it leads',w,'when leading',v)
