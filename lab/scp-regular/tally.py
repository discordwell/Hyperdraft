"""tally.py FILE... : the brief's numbers out of a table's output"""
import sys,re
for f in sys.argv[1:]:
    t=open(f).read(); L=t.split('\n'); n=int(re.search(r'of (\d+)',t)[1]); v=dict((k,float(x)) for k,x in re.findall(r'([A-Za-z ]+?) (\d+\.\d+), ',t))
    rows=[]
    for l in L[1:]:
        m=re.match(r'(\S+)((?:\s+\d+%)+)\s*$',l)
        if m: x=[int(q) for q in re.findall(r'(\d+)%',m[2])]; rows.append((m[1],x[:-1],x[-1]))
    allg=re.search(r'(\d+)%  of',t)[1]; cells=[c for _,x,_ in rows for c in x]
    print(f"{f.split('/')[-1]:10} n={n} guards {allg}  decks "+' '.join(f'{a[:2]}{m}' for a,_,m in rows)+f"  cells {min(cells)}-{max(cells)}  lies opened {v.get('open lie',0):.1f}  thrown {v.get('T drop',0):.1f}  runs {v.get('runs',0):.1f}  rounds come {100*v.get('T came',0)/(v['half']/2):.0f}%  rounds {v['half']/2:.1f}  lies laid {v.get('laid lie',0):.1f} true {v.get('laid true',0):.1f} opened {v.get('open true',0):.1f}  T draw {v.get('T draw',0):.1f} gain {v.get('T gain',0):.1f}")
