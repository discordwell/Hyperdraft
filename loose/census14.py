import re
from src.cards.cube import CUBE, CARDS
from src.decks.served import ALL_DECKS
H=re.compile(r"\bdeals? (\d+|X|that much|twice)\b[^.]*\bdamage|\bdestroy target|\bgets? -(\d|X)|\bexile target (?!card)(?!.*\breturns?\b)", re.I)
def text(c): return (getattr(c,'text',None) or (c.get('text') if isinstance(c,dict) else '') or '')
def show(src, cards):
    hit=[];miss=[]
    for n,t in sorted(set(cards)):
        if re.search(r'\btarget\b',t) or re.search(r'^Enchant (creature|permanent)',t,re.M): (hit if H.search(t) else miss).append((n,t))
    print('==',src,'asks first:',len(hit)); print('; '.join(n for n,_ in hit)); print('-- not:'); [print(' ',n,'|',t.replace('\n',' / ')[:230]) for n,t in miss]
kinds=lambda c: str(getattr(getattr(c,'characteristics',c),'types',''))
def cube():
    for n in CUBE:
        c=CARDS[n]; yield n, text(c), kinds(c)
rows=list(cube()); print(rows[0][:3])
show('cube', [(n,t) for n,t,k in rows if 'CREATURE' not in k.upper()])
