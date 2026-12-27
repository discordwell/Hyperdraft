"""a.py game id|part-of-question …: the whole answer, with its ways"""
import json,re,sys
bare=lambda s:re.sub(r"\[\[[^|]*\|([^\]]*)\]\]",r"\1",s)
e=json.load(open(f'~/lab/ask18/e/{sys.argv[1]}.json'))
for k in sys.argv[2:]:
    for a in e['asks']:
        if a['id']==k or a['id'].endswith('-'+k) and k.isdigit() or (not k.isdigit() and k.lower() in a['q'].lower()):
            print(f"{a['id']} [{a['on']}] {a['q']} -> {bare(a['a'])}")
