import sys,os,re; sys.path.insert(0,os.getcwd())
from tests.table import lesson_play as L
for s in map(int,sys.argv[2:]):
    out=[]
    for lv in ('regular','hard'):
        t=[]; r=L.play(sys.argv[1],lv,s,t.append); x='\n'.join(t)
        out.append((r is None, sum(' you: ' in l for l in t), bool(re.search(r'(?s)ooks? at.*?fires at.*?dives.*?Launch [^\n]* at (Mid|Deep).*?End the turn',x)), len(re.findall('you: End the turn',x))))
    print(s,out,flush=True)
