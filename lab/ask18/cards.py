import json,re,sys
bare=lambda s:re.sub(r"\[\[[^|]*\|([^\]]*)\]\]",r"\1",s)
for g in sys.argv[1:]:
    e=json.load(open(f'e/{g}.json'))
    for c in e['cards']:
        t=c['tiers'][0]
        print(f"{c['name']} [{c['kind']}|{t.get('cost','')}|{' '.join(str(s['value']) for s in c.get('stats',[]))}|{c.get('group','')}] {bare(' / '.join(x['text'] for x in t['text']))}")
