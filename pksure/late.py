"""Turns with a sure win counted as not taken, although the match ended with that seat's win one turn on (an empty deck)."""
import json,sys
M={m['i']:m for m in map(json.loads,open(sys.argv[1]))}
R=[json.loads(l) for l in open(sys.argv[2])]
from collections import Counter
c=Counter()
for r in R:
    if r['sure']!='win': continue
    m=M[r['i']]; who=m['who'][r['me']] if 'who' in m else '-'
    late=not r['won'] and m['winner']==r['me'] and m['turns']<=r['turn']+1 and m['cause'] not in('prizes','no_pokemon')
    c[who,'taken' if r['won'] else 'by empty deck' if late else 'missed']+=1
    if not r['won']: print(who,r['i'],r['at'],r['turn'],m['turns'],m['winner']==r['me'],m['cause'],r['line'][-1][:60])
print(c)
