"""Another way of ranking, held against the page's own on the same questions: BM25 over a question with its ways and its answer."""
import json,sys,random,re,math,collections,pathlib
sys.path.insert(0,'.'); import run; from label import names
W='~/wt/wiki-frame/src/wiki/ways/'; G='hearthstone kindling minecraft scp mtg draft cats yugioh pokemon finance clankers depths'.split()
STOP=set("a an the and or of to in on at is are was were be been am i im me my we you your it its this that these those do does did how what whats when where which who with for from by as if then than so can could will would should may has have had get got there their they them he she his her about into some any all just only please tell show mean means".split())
NOT=set("not no nothing never none cant cannot wont dont doesnt didnt isnt arent wasnt unable".split())
bare=lambda s: re.sub(r'\[\[[^|]*\|([^\]]*)\]\]',r'\1',s)
def stem(w):
    for a,b in (('ies','y'),):
        if w.endswith(a) and len(w)>5: w=w[:-3]+b
    for e in ('ing','ed','es','s','e'):
        if len(w)>=len(e)+3 and w.endswith(e): return w[:-len(e)]
    return w
def toks(s): return ['not' if t in NOT else stem(t) for t in re.findall(r"[a-z]+|\d+",re.sub(r"['’]","",s.lower())) if t not in STOP]
class BM:
    def __init__(m,docs,k=1.2,b=.5):
        m.k,m.b=k,b; m.d={i:collections.Counter() for i in docs}
        for i,parts in docs.items():
            for w,t in parts:
                for x in toks(t): m.d[i][x]+=w
        m.len={i:sum(c.values()) for i,c in m.d.items()}; m.avg=sum(m.len.values())/len(m.len)
        df=collections.Counter(x for c in m.d.values() for x in c); n=len(docs); m.idf={x:math.log(1+(n-v+.5)/(v+.5)) for x,v in df.items()}
    def top(m,q,n=3):
        s={}
        for i,c in m.d.items():
            v=sum(m.idf[x]*c[x]*(m.k+1)/(c[x]+m.k*(1-m.b+m.b*m.len[i]/m.avg)) for x in set(toks(q)) if x in c)
            if v: s[i]=v
        return sorted(s,key=s.get,reverse=True)[:n]
def docs(e,ways,test=None,use=True,wa=.4,wq=2.):
    d={}
    for a in e['asks']:
        w=ways.get(a['q'],[]); base=[x for x in a.get('also',[]) if x not in w]
        rest=[x for x in w if not test or x!=test.get(a['q'])] if use else []
        d[a['id']]=[(wq,a['q']),(wa,bare(a['a']))]+[(1.,x) for x in base]+[(1.,x) for x in rest]
    for k,part in (('c','cards'),('t','words')):
        for x in e[part]:
            t=x.get('plain') or ' '.join(s['text'] for t in x.get('tiers',[]) for s in t['text'])
            d[f"{k}:{x['id']}"]=[(wq,x['name']),(wa,bare(str(t)))]+[(1.,y) for y in x.get('asks',[])]
    return d
if __name__=='__main__':
    random.seed(5); R=collections.Counter()
    right={}
    for l in open('held/right.txt'):
        m=re.match(r'(\w+) (\d+) (?:= (.*)|-)$',l.strip()); right[m[1],int(m[2])]=[x.strip() for x in m[3].split(' ; ')] if m[3] else []
    was=json.load(open('held/first.json'))
    for g in G:
        e=run.wiki('now',g); ways=json.load(open(W+g+'.json')) if pathlib.Path(W+g+'.json').exists() else {}
        test={q:random.choice(w) for q,w in ways.items() if len(w)>2}; own={a['q']:a['id'] for a in e['asks']}; n=names(e)
        for use in (False,True):
            b=BM(docs(e,ways,test,use)); R['loo',use,'n']+=len(test)
            for q,x in test.items(): t=b.top(x); R['loo',use,1]+=bool(t) and t[0]==own[q]; R['loo',use,3]+=own[q] in t
            b=BM(docs(e,ways,None,use))
            for i,x in enumerate(json.load(open(f'held/{g}.json')),1):
                w=right.get((g,i),[was[g][i-1]]); t=b.top(x['q']); R['held',use,1]+=bool(t) and n[t[0]] in w; R['held',use,3]+=any(n[z] in w for z in t)
            for q,ws in json.load(open(f'~/wt/wiki-frame/tests/wiki/asked/{g}.json')).items():
                for x in ws: t=b.top(x); R['asked',use,1]+=bool(t) and n[t[0]]==q; R['asked',use,'n']+=1
    for k,v in sorted(R.items(),key=str): print(k,v)
