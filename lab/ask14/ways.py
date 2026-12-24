"""ways/<game>.json of the writers into src/wiki/ways/<game>.json: no unknown question, and no way that stands under two."""
import json,re,sys,pathlib,collections
sys.path.insert(0,'~/wt/wiki-frame')
from src.wiki import entries as E
from src.server.routes.wiki import entries_text
L=pathlib.Path('~/lab/ask14'); W=pathlib.Path('~/wt/wiki-frame/src/wiki/ways'); W.mkdir(exist_ok=True)
plain=lambda s:' '.join(re.findall(r"[a-z]+|\d+",re.sub(r"['’]","",s.lower())))
for g in sys.argv[1:]:
    E.WAYS.pop(g,None); entries_text.cache_clear() if hasattr(entries_text,'cache_clear') else None
    wiki=json.loads(entries_text(g)); said=json.loads((L/'ways'/f'{g}.json').read_text())
    if (L/'ways'/f'{g}.more.json').exists():
        for q,w in json.loads((L/'ways'/f'{g}.more.json').read_text()).items(): said.setdefault(q,[]).extend(w)
    qs={a['q']:a for a in wiki['asks']}; lost=[q for q in said if q not in qs]
    taken={plain(x) for a in wiki['asks'] for x in (a['q'],*a.get('also',[]))}|{plain(n) for part in ('cards','words','decks','pages') for x in wiki[part] for n in (x['name'],*x.get('asks',[]))}
    often=collections.Counter(plain(w) for q,ws in said.items() if q in qs for w in {plain(w):w for w in ws}.values())
    out={}; n=cut=0
    for q in qs:
        keep=[w for w in said.get(q,[]) if plain(w) and plain(w) not in taken and often[plain(w)]==1]
        cut+=len(said.get(q,[]))-len(keep); n+=len(keep)
        if keep: out[q]=keep
    (W/f'{g}.json').write_text('{\n'+',\n'.join(f' {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in out.items())+'\n}\n')
    print(g,len(out),'questions',n,'ways',cut,'cut; unknown:',lost)
