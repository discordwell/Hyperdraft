"""replay.py MATCHID ROUND [NTH]  the position at the guest's turn; lines with 1,000s of tries"""
import sys,os,json,random,time; sys.path.insert(0,os.getcwd())
from src.table.game import Setup, table_game
from src.table import thinking as K
from src.ai.depths.port import move_id
R=table_game('depths')
def at(mid,stop,logs='/tmp/sdepths/logs/'):
    d=json.load(open(f'{logs}{mid}.json')); s=d['setup']; dealt=R.deal(Setup(s['game'],tuple(s['decks']),None,s['level'],s['seed'],guest=s['guest'])); g=dealt.game; seat=dealt.seats[s['guest']]
    for i,m in enumerate(d['log']):
        dec=R.port.decision(g)
        if stop(g,dec,seat,i,d['log']): return g,seat,s['decks'][s['guest']],d['log'][i:]
        a=next(a for a in R.port.legal(g,dec) if a.id==m); assert R.port.apply(g,a).ok
    return None
def ids(line): return ', '.join(m.id for m in line)
def acts(g,seat,want):
    out=[]; w=g.copied()
    for m in want:
        a=next((a for a in R.port.legal(w,R.port.decision(w)) if a.id==m),None)
        if a is None: print('no',m); break
        out.append(a); R.foresee(w,a,seat)
    return tuple(out)
if __name__=='__main__':
    mid,rnd=sys.argv[1],int(sys.argv[2])
    g,seat,deck,rest=at(mid,lambda g,d,seat,i,log:d.seat==seat and d.kind!='block' and (g.sea.turn+1)//2+(g.sea.turn%2==0 and 0)==rnd)
    print('turn',g.sea.turn,'played then:',rest[:8])
    own=[acts(g,seat,x.split()) for x in sys.argv[3:]]
    t=time.time(); f=K.best(R,g,seat,deck,float(os.environ.get('SECS','20')),5,own); print(round(time.time()-t,1),'s')
    for w in f[:8]+[w for w in f[8:] if w.line in own]: print(f'{100*w.mean:.0f}/{w.tries}','OWN' if w.line in own else '',ids(w.line))
