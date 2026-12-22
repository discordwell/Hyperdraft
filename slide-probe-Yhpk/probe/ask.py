import http.client, sys, re, subprocess, socket, mimetypes
from pathlib import Path
W=Path('/tmp/slide-probe-Yhpk'); import json
rows=json.loads((W/'shelf/live.json').read_text())['games'][0]
B=W/'shelf/game'/rows['version']/'build'; OLD=W/'shelf/game'/rows['was'][0]['version']/'build'
P='/roguelike/game/'
def ask(path,m='GET',**h):
    c=http.client.HTTPConnection('127.0.0.1',8437,timeout=10); c.putrequest(m,path,skip_accept_encoding=True)
    for k,v in h.items():
        for one in (v if isinstance(v,list) else [v]): c.putheader(k.replace('_','-'),one)
    c.endheaders(); r=c.getresponse(); b=r.read(); c.close(); return r.status,{k.lower():v for k,v in r.getheaders()},b
bad=0
def chk(ok,*w):
    global bad
    if not ok: bad+=1; print('FAULT',*w)
print('== every file x encoding x method')
n=0
for f in sorted(B.rglob('*')):
    if not f.is_file(): continue
    name=f.relative_to(B).as_posix(); br=Path(f'{f}.br')
    ident=ask(P+name,Accept_Encoding='identity')
    for ae in ('identity','gzip, deflate, br, zstd','br;q=0','br;q=0.000','BR','x-br','br;q=0.001','*',['gzip','br'],''):
        for m in ('GET','HEAD'):
            s,h,b=ask(P+name,m,Accept_Encoding=ae); n+=1
            takes=ae in('gzip, deflate, br, zstd','BR','br;q=0.001')
            want=(br if takes and br.exists() else f).read_bytes()
            if name=='art/B/status.json': continue
            chk(s==200 and (b==want if m=='GET' else b==b'') and int(h['content-length'])==len(want),name,ae,m,s,h.get('content-length'),len(want))
            chk((h.get('content-encoding')=='br')==(takes and br.exists()),'enc',name,ae)
            chk(('Accept-Encoding' in h.get('vary',''))==br.exists(),'vary',name,h.get('vary'))
            chk(h['content-type']==ident[1]['content-type'],'type',name,h['content-type'],ident[1]['content-type'])
            s2,h2,b2=ask(P+name,m,Accept_Encoding=ae,If_None_Match='W/'+h['etag'])
            chk(s2==304 and b2==b'' and h2.get('vary')==h.get('vary') and h2['etag']==h['etag'],'304',name,s2)
            if br.exists() and not takes and not name.endswith(('.html','.json')): chk(h['etag']!=ask(P+name,Accept_Encoding='br')[1]['etag'],'etag same for both encodings',name)
print(n,'answers')
for x in ('assets/index.js.br','wiki/ask.json.br','odd.xyz','odd.xyz.br','pic.svg.br'):
    s,h,b=ask(P+x,Accept_Encoding='br'); print(x,s,h.get('content-type'),h.get('content-encoding'),h.get('cache-control'),len(b))
print('== outside the build')
enc=['..','%2e%2e','%2E.','.%2e','%252e%252e','..%00','%c0%ae%c0%ae']; sep=['/','%2f','%5c','\\\\','//']
hits=0;t=0
for base in ('','assets/','art/B/','wiki/','index.html/','assets/index.js/'):
  for e in enc:
    for sp in sep:
      for k in range(1,7):
        for tail in ('SECRET','live.json','version.json','etc/passwd','version.json%00.js'):
          for ae in ('br','identity'):
            t+=1; s,h,b=ask(P+base+(e+sp)*k+tail,Accept_Encoding=ae)
            if b'TOPSECRET' in b or b'root:' in b or b'saveKey' in b or s>=500: hits+=1; print('HIT',base,e,sp,k,tail,s,b[:60])
for p in ('/etc/passwd','%2fetc%2fpasswd','//etc/passwd','%2f%2fetc/passwd','x%00','a'*250+'.js','a'*254,'%ff%fe','x%0d%0aSet-Cookie:a=b','wiki%0d%0aX-Evil:1','.','..','%20','index.js?..%2f','assets','assets/','assets/index.js/'):
    s,h,b=ask(P+p,Accept_Encoding='br'); t+=1; print(repr(p[:30]),s,h.get('location'),b[:30],'x-evil' in h)
print(t,'paths',hits,'hits')
print('== dot path inside')
for p in ('assets/..%2findex.html','assets/%2e%2e/wiki/ask.json','assets/..%2fonly-one.json','only-one.json','assets/only-one.js','wiki/../index.html'):
    s,h,b=ask(P+p,Accept_Encoding='identity'); print(p,s,h.get('cache-control'),h.get('etag'),h.get('x-game-version'),b[:40])
print('== ranges')
for name in ('assets/index.js','wiki/ask.json','m.wasm','audio/a.webm','empty.txt'):
  f=B/name; br=Path(f'{f}.br')
  for ae in ('br','identity'):
    src=(br if ae=='br' and br.exists() else f).read_bytes(); L=len(src)
    for r,w in (('bytes=0-',(0,L)),('bytes=5-9',(5,10)),('bytes=-7',(max(L-7,0),L)),('bytes=0-999999999',(0,L)),(f'bytes={L}-',None),('bytes=9-5',None),('bytes=x',None),('lines=1-2',None),('bytes=-0',None),('bytes='+'9'*6000+'-',None),('bytes=0-'+','*3000,None),('bytes=0-1,3-4,'+'0-,'*2000,None)):
      s,h,b=ask(P+name,Accept_Encoding=ae,Range=r)
      if w and L: chk(s==206 and b==src[w[0]:w[1]] and h['content-range']==f'bytes {w[0]}-{w[1]-1}/{L}' and (h.get('content-encoding')=='br')==(ae=='br' and br.exists()),'range',name,ae,r,s,h)
      else: chk(s in(200,206,400,416),name,r[:30],s); print(name,ae,r[:24],s,len(b),h.get('content-encoding')) if name in('assets/index.js','empty.txt') else 0
    if L>10:
      s,h,b=ask(P+name,Accept_Encoding=ae,Range='bytes=0-1,5-6,8-9'); chk(s==206 and int(h['content-length'])==len(b),'multi',name,ae,s); print('multi',name,ae,s,h['content-type'][:30],h.get('content-encoding'))
print('== If-Range across encodings')
for name in ('assets/index.js','wiki/ask.json','wiki.css'):
    s,h,b=ask(P+name,Accept_Encoding='identity',Range='bytes=0-999'); tag=h['etag']
    s2,h2,b2=ask(P+name,Accept_Encoding='gzip, br',Range='bytes=1000-',If_Range=tag)
    print(name,s2,h2.get('content-encoding'),h2.get('content-range'),'joined == file:',b+b2==(B/name).read_bytes(),'| etag plain',tag,'br',ask(P+name,Accept_Encoding='br')[1]['etag'])
print('== spa');
for p in ('/assets/index-abc.js','/assets/tiny-abc.js','/assets/index-abc.js.br','/assets/..%2findex.html','/assets/%2e%2e/%2e%2e/%2e%2e/SECRET','/%2e%2e/%2e%2e/SECRET','/assets/'):
  for ae in('br','gzip'):
    s,h,b=ask(p,Accept_Encoding=ae); print(p,ae,s,h.get('content-type'),h.get('content-encoding'),h.get('vary'),h.get('cache-control'),len(b), ask(p,Accept_Encoding=ae,If_None_Match=h.get('etag','x'))[0], b'TOPSECRET' in b)
print('news:',ask('/roguelike/games.json')[1]['content-type'],ask('/roguelike/games.json')[2][:900])
for m in('POST','PUT','OPTIONS','DELETE','TRACE'): print(m,ask(P+'assets/index.js',m)[0],end=' ')
print('\nbad',bad)
