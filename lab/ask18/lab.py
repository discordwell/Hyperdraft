"""lab.py dump [game…]        entries of each game into e/<game>.json (parallel, plain python)
lab.py judge [game…]         the 180 questions: top three with answers
lab.py ask game "q" "q"      any question
lab.py test [game…]          the asked/*.json questions: which miss"""
import importlib.util, json, subprocess, sys, os, time
from concurrent.futures import ThreadPoolExecutor
W=os.environ.get('WT', os.path.expanduser('~/wt/wiki-frame')); L=os.path.expanduser('~/lab/ask18'); E=os.environ.get('E', L+'/e')
ALL="depths cats yugioh kindling mtg draft scp minecraft clankers finance hearthstone pokemon".split()
PY=os.path.expanduser('~/venv/bin/python')
def dump(g):
    t=time.time()
    r=subprocess.run([PY,'-c',f"import sys;from src.server.routes.wiki import entries_text;open(sys.argv[1],'w').write(entries_text('{g}'))",f'{E}/{g}.json'],cwd=W,capture_output=True,text=True)
    return g, r.returncode, r.stderr[-1500:], time.time()-t
def ask(g,qs):
    ent=open(f'{E}/{g}.json').read()
    r=subprocess.run(['node',W+'/frontend/ask-wiki.mjs'],input='{"entries":%s,"asks":%s}\n'%(ent,json.dumps(qs)),capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr[-2000:])
    return json.loads(r.stdout), json.loads(ent)
def text(w,id):
    for a in w['asks']:
        if a['id']==id: return a['q'], a['a']
    k={'c':'cards','d':'decks','t':'words','u':'pages'}.get(id[0])
    for x in w.get(k,[]):
        if f"{id[0]}:{x['id']}"==id:
            return x['name'], x.get('short') or x.get('line') or (' '.join(t['text'] for tier in x['tiers'] for t in tier['text']) if 'tiers' in x else ' '.join(x.get('text',[]))[:300])
    return id,''
def judge():
    q=json.load(open(os.path.expanduser('~/lab/ask15/judge1/q.json')))
    out={g:[x['q'] for x in q[g]['first']+q[g]['second']] for g in q}
    s=importlib.util.spec_from_file_location('q',os.path.expanduser('~/lab/ask15/judge2/q.py')); m=importlib.util.module_from_spec(s); s.loader.exec_module(m)
    return out|{g:m.Q[g] for g in m.Q}
def show(g,qs,n=3,most=600):
    r,w=ask(g,qs)
    for i,(q,f) in enumerate(zip(qs,r)):
        print(f'## {g}{i+1}: {q}')
        for id in f[:n]:
            h,a=text(w,id); print(f'   - [{id}] {h} -> {a[:most]}')
if __name__=='__main__':
    what,*a=sys.argv[1:]; os.makedirs(E,exist_ok=True)
    if what=='dump':
        with ThreadPoolExecutor(6) as p:
            for g,c,err,t in p.map(dump,a or ALL): print(g,'ok' if not c else err,round(t,1))
    elif what=='judge':
        J=judge()
        for g in a or ALL: show(g,J[g])
    elif what=='ask': show(a[0],a[1:])
    elif what=='test':
        for g in a or ALL:
            d=json.load(open(f'{W}/tests/wiki/asked/{g}.json')); right={}
            for k,v in d.items():
                for q in v: right.setdefault(q,set()).add(k)
            r,w=ask(g,[*right]); bad=[(q,text(w,f[0])[0] if f else 'nothing',right[q]) for q,f in zip(right,r) if not f or text(w,f[0])[0] not in right[q]]
            print(g,len(bad),'of',len(right)); [print('  ',b) for b in bad]
