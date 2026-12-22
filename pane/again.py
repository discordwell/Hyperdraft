import json,sys,os
sys.path.insert(0,'~/wt/glass/scripts/art')
import outline as O
from rembg import new_session
from pathlib import Path
model=sys.argv[1]; s=new_session(model); d={}
for p in open('/tmp/pane/bad').read().split():
    try: d[Path(p).stem]=O.outline(Path(p),s)
    except Exception as e: print(p,e)
json.dump(d,open(f'/tmp/pane/m_{model}.json','w')); print(model,{k:v['part'] for k,v in d.items()})
