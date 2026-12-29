"""which.py ROWS..: which cards are in Quick Money's ends from 24+ by its 4th turn, and in its turns of 20+ by then."""
import json, sys
from collections import Counter
rows=[r for f in sys.argv[1:] for r in map(json.loads, open(f)) if 'err' not in r and 'Quick Money' in (r['a'],r['b'])]
for least in (24,20):
    C=Counter(); n=0; st=[0,0]
    for r in rows:
        i=0 if r['a']=='Quick Money' else 1
        for T in r['T']:
            c=T['c']; ok=(T is r['T'][-1] and r['w']==i and c[1-i]>=24) if least==24 else c[1-i]-max(0,c[3-i])>=20
            if T['s']==i and ok and (T['t']+1)//2<=4 and 'was' in T:
                n+=1; pl=[m[2] for m in T['m'] if m[0]==i and m[1]=='play']; C.update(set(pl)); C['TICKER BEFORE']+='Ticker' in T['was'][i]['fix']; C['2 TICKERS BEFORE']+=T['was'][i]['fix'].count('Ticker')>1; C['AH+PD']+='After Hours' in pl and 'Pump and Dump' in pl; C['AH or PD']+='After Hours' in pl or 'Pump and Dump' in pl; C['foe '+(r['b'] if i==0 else r['a'])]+=1
                for x in ('After Hours','Pump and Dump','Overdraft','Stock Split'): C['2 '+x]+=pl.count(x)>1
    print(least, n, 'of', len(rows), ', '.join(f'{k} {v}' for k,v in C.most_common()))
