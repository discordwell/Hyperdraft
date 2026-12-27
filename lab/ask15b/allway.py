"""allway.py game < 'title | way | way': puts ways behind a row wherever it stands: about/, the manual, hints or the shared questions"""
import sys,json,re,pathlib,subprocess
g=sys.argv[1]; L=pathlib.Path('~/lab/ask15b'); W=pathlib.Path('~/wt/hints'); lines=[l for l in sys.stdin.read().splitlines() if l.strip()]
def run(tool,ls): return subprocess.run([sys.executable,str(L/tool),g],input='\n'.join(ls),capture_output=True,text=True).stdout
out=run('way.py',lines); miss={l.split('NOT FOUND ')[1].strip() for l in out.splitlines() if l.startswith('NOT FOUND')}
left=[l for l in lines if l.split(' | ')[0].strip() in miss]
h=json.loads((W/f'src/wiki/hints/{g}.json').read_text()); asks={a['ask'] for a in h.get('asks',[])}
hint=[l for l in left if l.split(' | ')[0].strip() in asks]
if hint: print(run('hway.py',hint),end='')
left=[l for l in left if l not in hint]
p=W/'src/wiki/questions.json'; raw=p.read_text(); d=json.loads(raw)
for l in left:
    t,*ways=[x.strip() for x in l.split(' | ')]
    t2=t.replace('’',"'")
    id=next((i for i,a in d['asks'].items() if a['q'].replace('’',"'")==t2),None)
    if not id: print('NOT FOUND',t); continue
    al=d['asks'][id]['also']; al+=[w for w in ways if w not in al]
    raw,n=re.subn(rf'^    "{id}": \{{.*?\}}(,?)$',lambda m: f'    "{id}": '+json.dumps(d['asks'][id],ensure_ascii=False)+m[1],raw,count=1,flags=re.M); assert n==1
assert json.loads(raw)==d; p.write_text(raw)
