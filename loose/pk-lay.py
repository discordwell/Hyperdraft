import sys, json, uuid
from pathlib import Path
r = json.loads(Path('/tmp/pk-21.json').read_text()); cut = r['marks'][-1][0]; id = uuid.uuid4().hex[:16]
Path(f'/tmp/hd-table-8472/{id}.json').write_text(json.dumps({'id': id, 'setup': r['setup'], 'guest': None, 'log': r['log'][:cut], 'moves': r['log'][:cut], 'over': False}))
print(id)
