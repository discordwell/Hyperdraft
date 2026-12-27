import json,subprocess,sys,pathlib,re
L=pathlib.Path('~/lab/ask15b'); W=pathlib.Path('~/wt/hints'); OPEN=pathlib.Path('~/lab/ask15/open')
G='scp minecraft clankers finance hearthstone pokemon'.split()
def make(which,games):
    code="import sys,pathlib\nfrom src.server.routes.wiki import entries_text\nfor g in sys.argv[2:]: pathlib.Path(sys.argv[1],g+'.json').write_text(entries_text(g))"
    r=subprocess.run([sys.executable,'-c',code,str(L/which),*games],cwd=W,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[-3000:])
def wiki(which,g): return json.load(open(L/which/f'{g}.json'))
def qs(g):
    d=json.load(open(OPEN/f'{g}.json')); return [(k[0],x) for k in d for x in d[k]]
def search(pairs):
    s=''.join(json.dumps({'entries':e,'asks':a})+'\n' for e,a in pairs)
    r=subprocess.run(['node',f'{W}/frontend/ask-wiki.mjs'],input=s,capture_output=True,text=True)
    if r.returncode: sys.exit(r.stderr[-1500:])
    return [json.loads(x) for x in r.stdout.splitlines()]
bare=lambda s: re.sub(r'\[\[[^|]*\|([^\]]*)\]\]',r'\1',str(s))
def said(e):
    a={x['id']:(x['q'],bare(x['a'])) for x in e['asks']}
    for k,part in (('c','cards'),('d','decks'),('t','words'),('u','pages')):
        for x in e[part]:
            t=[s['text'] for t in x.get('tiers',[]) for s in t['text']] or [x.get('line',''),x.get('plain',''),x.get('short','')] if k!='u' else x['text']
            a[f"{k}:{x['id']}"]=(('' if k=='a' else {'c':'CARD ','d':'DECK ','t':'WORD ','u':'PAGE '}[k])+x['name'],' '.join(bare(y) for y in t if y))
    return a
