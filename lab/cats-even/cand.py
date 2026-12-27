"""cand.py: fits once (kept in fits.pkl), then searches with several weights for Regular; prints each pick as changes from what was served before"""
import sys,os,pickle,json,numpy as np
sys.argv=['x']; exec(open('fit.py').read().split("if __name__ == '__main__':")[0].replace("q.add_argument('game')","q.add_argument('--game')").replace("q.add_argument('rows', nargs='+')","q.add_argument('--rows')"))
G=game(os.path.expanduser('$LEAD/reports/even/cats.py')); D=list(G.DECKS)
def rows(*fs): return [r for f in fs for r in map(json.loads,open(f)) if r['w'] in (0,1)]
if not os.path.exists('fits.pkl') or os.environ.get('NEW'):
    M=os.environ.get('MAIN','in3/pr2.jsonl in3/pr1.jsonl in3/p1.jsonl in3/h1.jsonl').split()
    like=Fit(G,rows('in3/c2.jsonl','in3/q6b.jsonl','in3/c1.jsonl','in3/q6.jsonl','out/q6c.jsonl'),'600'); f=Fit(G,rows(*M),'10000',like=like); g=Fit(G,rows('in3/rg3.jsonl','in3/rg1.jsonl','in3/rg2.jsonl','in3/q0.jsonl','out/rgc.jsonl'),'0')
    f.G=g.G=None; f.like=None; print('sd',f.sd,'share',f.raw[-2:],'evidence',f.best,file=sys.stderr); pickle.dump((f,g,f.draws(400,1),g.draws(200,1)),open('fits.pkl','wb'))
f,g,T,T2=pickle.load(open('fits.pkl','rb')); f.G=g.G=G
def vs(pick):      # as changes from BEFORE
    out=[]
    for d in D:
        now={c for c in G.CATS if G.DECKS[d].get(c,0)+pick['decks'].get(d,{}).get(c,0)>0}; was=set(G.BEFORE[d].split())
        out.append(d.split()[0]+': +'+' +'.join(sorted(now-was))+' -'+' -'.join(sorted(was-now)) if now!=was else d.split()[0]+': as it was')
    return '; '.join(out)
def pick_from(**want):      # deck word -> "+a -b" from BEFORE
    p={}
    for d in D:
        x={c:1 for c in G.BEFORE[d].split()}; 
        for t in want.get(d.split()[0].strip("'s") if d[0]!='S' and d!="Greg's Diary" else ('Greg' if d[0]=='G' else d.split()[0]),'').split(): 
            if t[0]=='+': x[t[1:]]=1
            else: del x[t[1:]]
        assert len(x)==14,(d,x); p[d]={c:x.get(c,0)-G.DECKS[d].get(c,0) for c in {**x,**G.DECKS[d]} if x.get(c,0)!=G.DECKS[d].get(c,0)}
    return dict(decks={d:x for d,x in p.items() if x},numbers={})
def show(pick,full=True):
    print('\n###',G.cost(pick['decks']),vs(pick))
    for F,Z,n in ((f,T,'Hard'),(g,T2,'Regular')):
        P,p=F.table(Z,pick); m=p.mean(0); two={}
        for i,x in enumerate(P): two[x]=m[i]; two[x[::-1]]=1-m[i]
        print(f'  {n:8}worst {50+100*abs(m-.5).max():.0f} (expected {50+100*abs(p-.5).max(1).mean():.0f}), mean off {100*abs(m-.5).mean():.1f}; decks',' '.join(f"{d.split()[-1][:6]} {100*np.mean([two[d,e] for e in D if e!=d]):.0f}" for d in D),'|',' '.join(f"{a.split()[-1][:2]}{b.split()[-1][:2]} {100*v:.0f}" for (a,b),v in zip(P,m)))
