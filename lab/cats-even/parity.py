"""the twin's lists (spec20.txt) against the served ones, names by diff.py's order"""
import sys,re; sys.path.insert(0,'~/wt/cats-balance')
from src.cards.cats.house import CATS,DECKS
from src.engine import cat_house as E
order="bartholomew brigadier landlord whiskers primadonna duchess mittens crumpet tufts tabitha pomf snuggles ottoman pillow loafington biscuit cinnamon marshmallow toby doctor carnage stranger eduardo earl mayhem phantom garyjunior eclipse hairball kevin unobserved inkblot twin knives pancake whispertoes shadowloaf dinners burglar delilah".split()
src=open('lab.h').read(); sp=re.findall(r'\{"(\w+)",(\d+),(SLEEK|FLUFFY|SCRAPPY|SNEAKY),',src); assert len(sp)==40
tw={n:k for (n,_,_),k in zip(sp,order)}
for (n,num,br),k in zip(sp,order):
    c=CATS[k]
    if c.number!=int(num) or c.breed.lower()!=br.lower(): print('differs',n,num,br,k,c.number,c.breed)
decks={'Couch':'Couch Empire','Naptime':'Naptime Tyrants','Snack':'Snack Rush','Shadow':'Shadow Cats','Greg':"Greg's Diary",'Denial':'Naptime Denial'}
for l in open('spec20.txt'):
    _,d,h,*cs=l.split(); D=DECKS[decks[d]]; print(d, h==D.head.key, sorted(tw[c] for c in cs)==sorted(c.key for c in D.cats))
print('hand',getattr(E,'HAND',None),{k:v for k,v in vars(E).items() if k.isupper() and isinstance(v,(int,tuple))})
