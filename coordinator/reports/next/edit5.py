import os
from pathlib import Path
p = Path('~/wt/next/scripts/table/lead/serve.sh')
t = p.read_text()
a = 'cp -rn "$was/frontend/dist/assets/." "$at/frontend/dist/assets/"  #'
assert t.count(a) == 1
t = t.replace(a, 'cp -rn "$was/frontend/dist/assets/." "$at/frontend/dist/assets/" 2> /dev/null || true  #')
n = p.with_suffix('.new'); n.write_text(t); n.chmod(0o755); os.replace(n, p)
