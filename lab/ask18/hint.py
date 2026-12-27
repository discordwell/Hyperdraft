import json
W='~/wt/wiki-frame/src/wiki/hints/'
def load(g): return json.loads(open(f'{W}{g}.json',encoding='utf-8').read())
def save(g,h,): open(f'{W}{g}.json','w',encoding='utf-8').write(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
def ask(g,q,a,*also):
    h=load(g); had=next((x for x in h['asks'] if x['ask']==q),None)
    if had: had['answer']=a; had['also']=[*dict.fromkeys([*had['also'],*also])]
    else: h['asks'].append({'ask':q,'answer':a,'also':[*also]})
    save(g,h)
def also(g,q,*ways):
    h=load(g); x=next(x for x in h['asks'] if x['ask']==q); x['also']=[*dict.fromkeys([*x['also'],*ways])]; save(g,h)
