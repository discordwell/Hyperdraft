"""a guest drafts through the tools, taking what is proposed, and plays its matches by the first line; prints what it reads"""
import sys,re,os; sys.path.insert(0,'.')
from pathlib import Path
import tempfile
from fastapi.testclient import TestClient
from src.table import store
from src.server import guests
from src.server.main import app
store.FOLDER=Path(tempfile.mkdtemp()); guests.GLANCE_S=float(os.environ.get('GLANCE','0.3'))
with TestClient(app) as c:
    def call(tool,**g):
        r=c.post('/mcp',headers={'accept':'application/json, text/event-stream'},json={'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':tool,'arguments':g}}).json()
        return r['result']['content'][0]['text']
    said=call('new_draft',against='regular'); print(said); code=said.split('code: ')[1].split()[0]; run=said.split('/run/')[1].split()[0]
    at=call('sit',code=code,name='Tester'); print(at); n=0; words=[len(at)]
    while 'The draft is over' not in at and n<300:
        n+=1
        if m:=re.search(r'YOUR (?:PICK|CARD).*?(\[.*?\])',at,re.S): moves=eval(m[1])
        elif 'YOUR DECK' in at: moves=['begin']
        elif m:=re.search(r'as moves: (.*)',at): moves=m[1].split(', ')
        elif 'YOUR MOVE' in at: moves=[at.split('YOUR MOVE')[1].splitlines()[1].split('  ')[0]]
        else: at=call('wait',code=code); continue
        at=call('play',code=code,moves=moves); words.append(len(at))
        if n in (1,2,9,20,21,22,23) or 'match is over' in at: print(f'=== {n} {moves}\n{at}')
    print(n,'calls, letters read',sum(words)); print(c.get(f'/api/draft/{run}').json()['record'],c.get(f'/api/draft/{run}').json()['guest'])
