# Item 10's survey: in each recorded frame that first shows an enemy, click every enemy plate and read the inspect
# panel: its pattern row (data-inspect-pattern), its wiki link, and the hover tooltip's words.
import sys
from tl import *

frames = json.loads(sys.argv[1])
d("open", w=1440, h=900); inject()
rows = []
for enemy, fid in frames.items():
    load(frame(fid)); d("wait", ms=600)
    plates = js("[...document.querySelectorAll('[data-enemy-uid]')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.enemyUid, e.dataset.tip||'', r.x+r.width/2, r.y+r.height/2, r.width]})")
    for uid, tip, x, y, w in plates:
        d("key", key="Escape"); d("wait", ms=150)
        d("click", x=x, y=y); d("wait", ms=500)
        info = js("""(()=>{const p=document.querySelector('[data-inspect-pattern]');const a=[...document.querySelectorAll('a[href*="enemies/"]')].map(a=>a.getAttribute('href'));const t=[...document.querySelectorAll('[role=tooltip]')].map(t=>t.innerText.replace(/\\n/g,' '));const h=[...document.querySelectorAll('[data-inspect-now]')].length;return {pattern:p?p.dataset.inspectPattern:null, moves:p?p.querySelectorAll('[data-pattern-move]').length:0, wiki:a, now:h, tips:t}})()""")
        rows.append((enemy, fid, uid, tip, info))
        print(enemy, uid, tip[:40], info, flush=True)
d("key", key="Escape")
