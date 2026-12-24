import importlib,sys
sys.path.insert(0,'.')
w=importlib.import_module("src.wiki.hearthstone").build()
import json
d=w.model_dump()
print(d.keys())
for k,v in d.items():
    if k!='cards' : print(k, json.dumps(v,ensure_ascii=False)[:9000]); print()
json.dump(d,open('/tmp/nf.json','w'),ensure_ascii=False)
