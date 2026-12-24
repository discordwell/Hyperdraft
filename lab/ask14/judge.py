"""judge.py <folder> which…: for each question what stands on top (with its answer, and the next two) in each state, shuffled, for a judge who does not know which state is which."""
import json,sys,random,re
sys.path.insert(0,'~/lab/ask14'); import run
G='hearthstone kindling minecraft scp mtg draft cats yugioh pokemon finance clankers depths'.split(); d,*which=sys.argv[1:]; random.seed(3)
bare=lambda s: re.sub(r'\[\[[^|]*\|([^\]]*)\]\]',r'\1',str(s))
def said(e):
    a={x['id']:(x['q'],bare(x['a'])) for x in e['asks']}
    for k,part in (('c','cards'),('d','decks'),('t','words'),('u','pages')):
        for x in e[part]:
            t=[s['text'] for t in x.get('tiers',[]) for s in t['text']] or [x.get('line',''),x.get('plain',''),x.get('short','')] if k!='u' else x['text']
            a[f"{k}:{x['id']}"]=(x['name'],' '.join(bare(y) for y in t if y))
    return a
key={}
for part,games in (('a',G[:6]),('b',G[6:])):
    out=[]
    for g in games:
        qs=json.load(open(run.L/d/f'{g}.json')); es=[run.wiki(w,g) for w in which]; fs=run.search([(e,[x['q'] for x in qs]) for e in es]); S=[said(e) for e in es]
        for i,x in enumerate(qs):
            cands=[]
            for w,f,s in zip(which,fs,S):
                for r,z in enumerate(f[i][:3]):
                    if z in s: cands.append((w,r,s[z]))
            uniq=list(dict.fromkeys(c[2] for c in cands)); random.shuffle(uniq)
            id=f'{g}-{i+1}'; key[id]={'q':x['q'],'top':{w:[uniq.index(c[2]) for c in cands if c[0]==w] for w in which}}
            out.append(f"## {id}\nTyped: {x['q']}\nNeeds: {x['want']}\n"+'\n'.join(f"  [{n}] {a} -- {b[:420]}" for n,(a,b) in enumerate(uniq)))
    (run.L/d/f'judge-{part}.txt').write_text('\n'.join(out)+'\n')
(run.L/d/'key.json').write_text(json.dumps(key))
