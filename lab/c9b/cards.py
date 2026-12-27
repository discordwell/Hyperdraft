import json,sys
w=json.load(open('/tmp/wiki-%s.json'%sys.argv[1])); q=[a.lower() for a in sys.argv[2:]]
for c in w['cards']:
    f=c['face']
    if not q or any(x in f['name'].lower() for x in q): print(f"{f['name']} | {f.get('cost')} | {f.get('type_line')} | {'/'.join(str(s['value']) for s in f.get('stats') or [])} | {','.join(f.get('icons') or [])} | {c['rules_text']}")
