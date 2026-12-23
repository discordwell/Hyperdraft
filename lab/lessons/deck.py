import sys, os, json, collections; sys.path.insert(0, os.getcwd())
from src.table.match import Match
from src.table.game import Setup, table_game
g=sys.argv[1]; r=table_game(g); y,f=r.first_match(); print(y,f)
m=Match('x',Setup(g,(y,f),0,'regular',1)); 
seen=collections.Counter()
for s in range(1,40):
    m=Match('x',Setup(g,(y,f),0,'regular',s)); b=m.board()
    for i in (b['you'].get('hand') or []):
        c=b['cards'][i]; seen[(c['name'],str({k:v for k,v in c.items() if k in('kind','type','cost','power','body','health','mounts','text','attack','feeds')})[:260])]+=1
for (n,t),k in sorted(seen.items()): print(k,n,t)
