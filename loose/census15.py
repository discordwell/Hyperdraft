import re
from src.cards.cube import CUBE, CARDS
from src.decks.served import ALL_DECKS
H=re.compile(r"\bdeals? (\d+|X|that much|twice)\b[^.]*\bdamage|\bdeals? damage equal to[^.]* to any target|\bdestroy target|\bgets? -(\d|X)|\bexile target (?!card)(?!.*\breturns?\b)|\bdoesn't untap\b|\bput target (?!card|creature card)[^.]*\bowner's library|\breturn target (?!card|creature card)[^.]*\bowner's hand|\bgain control of target", re.I)
def text(c): return (getattr(c,'text',None) or (c.get('text') if isinstance(c,dict) else '') or '')
def show(src, cards):
    hit=[];miss=[]
    for n,t in sorted(set(cards)):
        if re.search(r'\btarget\b',t) or re.search(r'^Enchant (creature|permanent)',t,re.M): (hit if H.search(t) else miss).append((n,t))
    print('==',src,'asks first:',len(hit)); print('; '.join(n for n,_ in hit)); print('-- not:'); [print(' ',n,'|',t.replace('\n',' / ')[:230]) for n,t in miss]

from src.cards.set_registry import *
import src.cards.set_registry as R
from src.decks.deck import Deck
import inspect

for n,d in ALL_DECKS.items():
    out=[]
    for e in d.mainboard:
        c=ALL_CARDS.get(e.card_name) or next((c for st in SET_TO_CARDS for k,c in get_cards_in_set(st).items() if k==e.card_name),None)
        if c is None: print('??',e.card_name); continue
        out.append((e.card_name,text(c)))
    show(n,out)
def kinds(c): return str(getattr(getattr(c,'characteristics',c),'types',''))
show('cube',[(n,text(CARDS[n])) for n in CUBE if 'CREATURE' not in kinds(CARDS[n]).upper()])
