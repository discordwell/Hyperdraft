import json,sys,subprocess,os
s=open('/tmp/pk4/wiki.json').read(); s=s[s.index('{'):]
d,_=json.JSONDecoder().raw_decode(s)
mons=[c for c in d['cards'] if c['group']=='Pokémon']
print(len(mons)); print([(c['key']['name'],c['art']) for c in mons])
