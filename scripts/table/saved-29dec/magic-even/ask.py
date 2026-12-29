import fit
D,A,S,C,W,B,H='Doomsday Excruciator','Insatiable Avarice','Stock Up','Deadly Cover-Up','Demon Wall','Deep-Cavern Bat','Harvester of Misery'
for d in ({D:-1,A:-1,S:-1,C:-1,W:2,B:2},{D:-1,A:-1,S:-1,C:-1,W:2,B:2,'Swamp':1},{D:-1,A:-1,S:-1,W:1,B:2},{D:-1,A:-1,S:-1,C:-1,W:1,B:3},{D:-1,A:-1,S:-1,C:-1,W:3,B:1},{D:-1,A:-1,S:-1,C:-1,W:4},{D:-1,A:-1,S:-1,C:-1,B:4}): fit.show(d)
R=[r for r in fit.R if 'delta' in r]
# what the matches themselves say, without the fit: by how many swaps were in force
from table import share
for f in fit.FOES:
    for l in fit.LEVELS:
        out=[]
        for lo,hi in ((0,1),(2,4),(5,7)):
            rs=[r for r in R if r['level']==l and f in (r['a'],r['b']) and lo<=sum(n for c,n in r['delta'].items() if n>0 and c!='Swamp')<=hi]
            if rs: p,m,n=share(rs, 0 if rs[0]['a']=='dimir' else 1); out.append(f'{lo}-{hi} swaps {100*p:.0f} ±{100*m:.0f} ({n})')
        print(f,l,'; '.join(out))
