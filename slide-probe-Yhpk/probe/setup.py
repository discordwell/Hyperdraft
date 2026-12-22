import sys, json, subprocess, os, random
from pathlib import Path
W=Path(sys.argv[1]); sys.path[:0]=[str(W),str(W/'tests')]
from roguelike_shelf import built, published
shelf=W/'shelf'; shelf.mkdir(); (shelf/'.incoming').mkdir()
def pub(gid,files,commit,**pin):
    c=shelf/'.incoming'/f't-{gid}'; b=built(c/'build',gid,files,artStyle='B')
    subprocess.run(['node',str(W/'frontend/press.mjs'),str(b)],check=True)
    s=published.described(b,{"id":gid,"commit":commit,"art":pin.get('art'),"note":pin.get('note'),"news":pin.get('news'),"date":"2026-12-21T00:00:00+00:00"})
    published.write(c/'version.json',s); published.take(shelf,gid,s['row']['version'],c); return s['row']['version']
js=lambda t:("// "+t+"\n"+"\n".join(f"export const v{i}='{t}-{i*7919%1013}';" for i in range(20000)))
common=lambda t:{"index.html":"<script src=./assets/index.js></script>"+t,"assets/index.js":js(t),"assets/small.js":"let a=1","wiki/index.html":"wiki "+t,
 "wiki/ask.json":json.dumps({"t":t,"x":[f"{t}{i}" for i in range(3000)]}),"wiki.css":"/*"+t+"*/"+"p{color:red}"*300,"pic.svg":"<svg xmlns='http://www.w3.org/2000/svg'>"+"<g/>"*600+"</svg>",
 "m.wasm":b"\0asm"+bytes(4000),"audio/a.webm":random.Random(t).randbytes(500000),"empty.txt":"", "odd.xyz":"q"*3000,"art/B/status.json":"{}","art/B/x.webp":b"RIFF"+bytes(3000),
 "only-"+t+".json":"{}", "assets/only-"+t+".js":js(t)}
evil='<img src=x onerror=alert(1)></script><script>alert(1)</script>'
print(pub('game',common('one'),'aaaaaaaa'))
print(pub('game',common('two'),'bbbbbbbb',note=evil,news={"said":evil,"at":"2026-12-22T00:00:00Z"}))
(shelf/'SECRET').write_text('TOPSECRET'); (W/'SECRET').write_text('TOPSECRET')
d=W/'frontend/dist'; (d/'assets').mkdir(parents=True); (d/'index.html').write_text('SPA'); (d/'assets/index-abc.js').write_text(js('spa')); (d/'assets/tiny-abc.js').write_text('1')
subprocess.run(['node',str(W/'frontend/press.mjs'),str(d/'assets')],check=True)
