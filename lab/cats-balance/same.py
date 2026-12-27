import sys,re;sys.path.insert(0,'~/wt/cats-balance')
from src.cards.cats.house import DECKS,CATS
lab=re.findall(r'\{"([A-Za-z]+)",\d+,(?:SLEEK|FLUFFY|SCRAPPY|SNEAKY),',open('~/lab/cats-balance/lab.h').read())
order="bartholomew brigadier landlord whiskers primadonna duchess mittens crumpet tufts tabitha pomf snuggles ottoman pillow loafington biscuit cinnamon marshmallow toby doctor carnage stranger eduardo earl mayhem phantom garyjunior eclipse hairball kevin unobserved inkblot twin knives pancake whispertoes shadowloaf dinners burglar delilah".split()
m=dict(zip(lab,order))
for l,d in zip(open(sys.argv[1]),DECKS.values()):
    f=l.split();print(d.name,{m[x] for x in f[3:]}=={c.key for c in d.cats},f[2]==d.head.key)
print('in no deck:',set(CATS)-{c.key for d in DECKS.values() for c in d.cats})
