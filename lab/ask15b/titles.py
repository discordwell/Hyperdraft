"""titles.py game: the questions that are not made for every card"""
import sys,re; from lib import *
from collections import Counter
g=sys.argv[1]; e=wiki('now',g); names=[c['name'] for c in e['cards']]
gen=Counter(re.sub('|'.join(map(re.escape,sorted(names,key=len,reverse=True))),'X',a['q']) for a in e['asks'])
print(' | '.join(a['q'] for a in e['asks'] if gen[re.sub('|'.join(map(re.escape,sorted(names,key=len,reverse=True))),'X',a['q'])]<4))
