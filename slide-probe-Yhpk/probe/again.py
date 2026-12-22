import sys; sys.argv=['x']; exec(open('/tmp/slide-probe-Yhpk/probe/ask.py').read().split("bad=0")[0])
from pathlib import Path
sys.path[:0]=[str(W),str(W/'tests')]
from roguelike_shelf import put
put(W/'shelf','newid',{"wiki/ask.json":'{"a":1}'},formerly=['oldid'],commit='cccccccc')
print('-- dots')
for p in ('assets/../index.html','assets/..%2findex.html','assets/%2e%2e/index.html','assets/%2e%2e%2findex.html','assets/.%2e/index.html','assets/%252e%252e/index.html','assets/%252e%252e%252findex.html','assets/..%5cindex.html','assets/..','%2e%2e','assets/..%00/index.html','assets/./index.js','assets/.%2findex.js','.%2fassets/index.js','assets/%2findex.js','%2e/wiki/ask.json','assets/...%2findex.js','art/B/..%2f..%2findex.html','art/..%2fart/B/status.json','wiki..','a..b.json'):
    for m in('GET','HEAD'):
        s,h,b=ask(P+p,m,Accept_Encoding='br')
        if m=='GET' or s!=g: print(m,p,s,h.get('cache-control'),h.get('location'),len(b))
        g=s
print('-- ask / other methods')
for p in ('ask','..%2fask','%2e%2e/game/ask','wiki/..%2fask','ask/..','..%2fgame%2fask','%252e%252e/ask','..%2frunlog'):
    print(p,[(m,ask(P+p,m)[0],ask(P+p,m)[2][:50]) for m in('POST','GET','PUT')])
print('-- former id')
for p in ('/roguelike/oldid','/roguelike/oldid/','/roguelike/oldid/wiki/ask.json?a=..','/roguelike/oldid/..%2fx','/roguelike/oldid/%2e%2e/%2e%2e/x','/roguelike/oldid/%252e%252e/x','/roguelike/oldid/%2f%2fevil.com','/roguelike/oldid/%5cevil.com','/roguelike/oldid/%0d%0aX-Evil:1','/roguelike/newid/wiki','/roguelike/newid/wiki/..','/roguelike/..%2fnewid/','/roguelike/newid%2f..%2findex.html','/roguelike/%2e%2e/%2e%2e/SECRET'):
    s,h,b=ask(p,Accept_Encoding='br'); print(p,s,h.get('location'),b[:20],'x-evil' in h)
    if h.get('location'): l=ask(h['location'],Accept_Encoding='br'); print('    then',l[0],l[1].get('location'))
print('-- tags')
for name in ('wiki/ask.json','index.html','assets/index.js','wiki.css','m.wasm','audio/a.webm'):
    t={ae:ask(P+name,Accept_Encoding=ae)[1]['etag'] for ae in('identity','br')}
    out=[]
    for ae in t:
        for held in t:
            for form in ('%s','W/%s','"zz", %s'):
                s,h,b=ask(P+name,Accept_Encoding=ae,If_None_Match=form%t[held]); out.append(f'{ae}<-{held}:{s}')
                if s==304: assert not b and h['etag']==t[ae] and h['cache-control'] and ('content-encoding' not in h)
                else: assert b==(Path(f'{B/name}.br') if h.get('content-encoding') else B/name).read_bytes()
    print(name,sorted(set(out)),t if name=='wiki/ask.json' else '', ask(P+name)[1]['cache-control'])
