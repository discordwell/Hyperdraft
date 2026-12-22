"""parts.py MATCHID   for each own decision of the match: seconds of sure, lines, and one try, one refuted; and what best() gives"""
import sys,os,time,json; sys.path.insert(0,os.getcwd()); sys.path.insert(0,'/tmp/sdepths')
import replay
from src.table import thinking as K
R=replay.R; mid=sys.argv[1]; seen=[0]
def stop(g,d,seat,i,log):
    if d.seat!=seat or d.kind=='block': return False
    if i<int(sys.argv[2]) or i>int(sys.argv[3]): return False
    t=time.time(); w=R.sure(g,seat,1.2,1); t1=time.time(); ls=R.lines(g,seat,'x',1.2,1); t2=time.time()
    n=0; z=time.time()
    for k in range(5):
        for l in ls[:6]: R.try_line(g,seat,l,k); n+=1
    t3=time.time(); 
    f=K.best(R,g,seat,'x',4.0,1); t4=time.time()
    print(f"i{i} turn {g.sea.turn} boats {len(g.sea.boats)} hull {g.sea.boats['f0'].left} {g.sea.boats['f1'].left} | sure {t1-t:.2f} lines {t2-t1:.2f} ({len(ls)}) try {1000*(t3-z)/max(1,n):.1f} ms | best {t4-t3:.1f} s", ' '.join(f'{100*w.mean:.0f}/{w.tries}' for w in f[:4]), flush=True)
    return False
replay.at(mid,stop,'/tmp/hd-table-8271/')
