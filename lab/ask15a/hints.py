"""hint(game, ask, answer, *also): adds advice to src/wiki/hints/<game>.json, or replaces the one of that name. more(game, ask, *also)"""
import json,pathlib
W=pathlib.Path('~/wt/wiki-frame/src/wiki/hints')
def _w(g,h): (W/f'{g}.json').write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
def hint(g,ask,answer,*also):
    h=json.loads((W/f'{g}.json').read_text()); h['asks']=[q for q in h['asks'] if q['ask']!=ask]+[{'ask':ask,'answer':answer,'also':list(also)}]; _w(g,h)
def more(g,ask,*also,answer=None):
    h=json.loads((W/f'{g}.json').read_text()); q=next(q for q in h['asks'] if q['ask']==ask); q['also']=[*q.get('also',[]),*(a for a in also if a not in q.get('also',[]))]
    if answer: q['answer']=answer
    _w(g,h)
