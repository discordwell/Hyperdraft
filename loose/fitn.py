import sys; sys.argv=['x','/tmp/clk-never.jsonl']
import json
src=open('~/lab/mend2-clankers/twelve/fit.py').read().split("B=[r for r")[0]; exec(src)
S=rows; print(len(S))
for name,sel in (('mirth',lambda r:r['foe']=='mirth'),('forge',lambda r:r['foe']=='forge'),('ethos',lambda r:r['foe']=='ethos'),('dies 0',lambda r:r['dies']==0),('dies 1',lambda r:r['dies']==1),('dies 2+',lambda r:r['dies']>=2),('layer 0',lambda r:r['layer']==0),('layer 1',lambda r:r['layer']==1),('layer 2+',lambda r:r['layer']>=2)):
    a=[r['won'] for r in S if sel(r) and r['lay']]; b=[r['won'] for r in S if sel(r) and not r['lay']]
    if a and b: print(f"  {name}: laid {sum(a)/len(a):.3f} of {len(a)}, never {sum(b)/len(b):.3f} of {len(b)}")
print('points lay const, lay*layer', fit([[r['lay']*1.0,r['lay']*r['layer'],1.0,r['layer']] for r in S],[r['won'] for r in S],[r['worth']/20 for r in S]))
print('points lay const, lay*dies, lay*(layer-dies)', fit([[r['lay']*1.0,r['lay']*r['dies'],r['lay']*(r['layer']-r['dies']),1.0,r['dies'],r['layer']-r['dies']] for r in S],[r['won'] for r in S],[r['worth']/20 for r in S]))
