import sys; sys.path.insert(0,'/tmp/slide-probe-Yhpk')
from pathlib import Path; import os
from fastapi import FastAPI; from starlette.testclient import TestClient
from src.server.cache_headers import HashedFiles
r=Path('/tmp/slide-probe-Yhpk/t/a'); a=FastAPI(); a.mount('/assets',HashedFiles(directory=str(r))); c=TestClient(a)
def g(p,ae):
    with c.stream('GET',p,headers={'accept-encoding':ae}) as x: return x.status_code,x.headers.get('content-encoding'),b''.join(x.iter_raw())[:30]
print('br',c.get('/assets/x.json').status_code,g('/assets/x.json','br'),'plain',g('/assets/x.json','gzip'))
(r/'y.js').write_text('1'); (r/'y.js.br').symlink_to('/etc/hostname'); (r/'z.js').symlink_to('/etc/hostname')
print('br symlink out',g('/assets/y.js','br'),'plain symlink out',g('/assets/z.js','br'))
