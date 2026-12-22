import socket,time,json
from pathlib import Path
import os,http.client,threading
W=Path('/tmp/slide-probe-Yhpk'); P=(W/'pid').read_text().strip()
r=json.loads((W/'shelf/live.json').read_text())['games'][0]; f=W/'shelf/game'/r['version']/'build/big.js'
f.write_bytes(os.urandom(40_000_000)); Path(f'{f}.br').write_bytes(os.urandom(30_000_000))
def st(w):
    s=Path(f'/proc/{P}/status').read_text(); g=lambda k:next(l.split()[1] for l in s.splitlines() if l.startswith(k))
    t=time.time(); c=http.client.HTTPConnection('127.0.0.1',8437,timeout=20); c.request('GET','/roguelike/game/assets/index.js',headers={'Accept-Encoding':'br'}); n=len(c.getresponse().read())
    print(w,'fds',len(os.listdir(f'/proc/{P}/fd')),'RSS MB',int(g('VmRSS'))//1024,'threads',g('Threads'),'another request',n,round((time.time()-t)*1000),'ms')
st('before')
for enc in ('br','identity'):
    S=[]
    for i in range(400):
        s=socket.create_connection(('127.0.0.1',8437)); s.setsockopt(socket.SOL_SOCKET,socket.SO_RCVBUF,4096); s.sendall(f'GET /roguelike/game/big.js HTTP/1.1\r\nHost: x\r\nAccept-Encoding: {enc}\r\nRange: bytes={",".join(f"{k*100}-{k*100+1}" for k in range(99))},20000-\r\n\r\n'.encode()); S.append(s)
    time.sleep(4); st(f'400 stalled {enc}')
    [s.close() for s in S]; time.sleep(3); st('closed')
f.unlink(); Path(f'{f}.br').unlink()
# swap versions under load
import sys; sys.path[:0]=[str(W),str(W/'tests')]
from roguelike_shelf import published
stop=False; bad=[]; n=[0]
def ham():
    while not stop:
        for p in ('assets/index.js','wiki/ask.json','wiki.css',''):
            c=http.client.HTTPConnection('127.0.0.1',8437,timeout=10); c.request('GET','/roguelike/game/'+p,headers={'Accept-Encoding':'br'}); a=c.getresponse(); b=a.read(); n[0]+=1
            g=W/'shelf/game'/(a.headers['x-game-version'] or 'x')/'build'/((p or 'index.html')+('.br' if a.headers['content-encoding'] else ''))
            if a.status!=200 or b!=g.read_bytes(): bad.append((p,a.status))
T=[threading.Thread(target=ham) for _ in range(8)]; [t.start() for t in T]
for i in range(60): published.back(W/'shelf','game'); time.sleep(.1)
stop=True; [t.join() for t in T]; print('60 swaps,',n[0],'answers, wrong',len(bad),bad[:3])
