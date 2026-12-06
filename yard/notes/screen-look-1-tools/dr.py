import json, sys, urllib.request, os
HERE = os.path.dirname(os.path.abspath(__file__))
LOOK = open(os.path.join(HERE, "look.js")).read()

def cmd(op, **kw):
    kw["op"] = op
    req = urllib.request.Request("http://127.0.0.1:4832/cmd", data=json.dumps(kw).encode(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode())

def ev(js):
    return cmd("eval", js=js).get("value")

def inject():
    return ev(LOOK)

def look(fn, *args):
    inject()
    a = ",".join(json.dumps(x) for x in args)
    return ev(f"window.__look.{fn}({a})")

def load(ref, speed="instant"):
    ev(f"(async()=>{{window.__yard.setSpeed('{speed}'); await window.__yard.load({{reference:'{ref}'}}); await window.__yard.settle(); return 1}})()")
    ev("(async()=>{await document.fonts.ready; for(let i=0;i<100;i++){ if([...document.images].every(i=>i.complete)) break; await new Promise(r=>setTimeout(r,50))} return 1})()")
    cmd("wait", ms=600)

def settle():
    return ev("(async()=>{await window.__yard.settle(); return 1})()")

def still(name):
    ev("window.__yard.clock.freeze()")
    cmd("wait", ms=200)
    p = cmd("shot", name=name)
    ev("window.__yard.clock.release()")
    return p

def shot(name):
    return cmd("shot", name=name)

def obs():
    return ev("window.__yard.observation()")

if __name__ == "__main__":
    op = sys.argv[1]
    kw = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    print(json.dumps(cmd(op, **kw), indent=1))

import subprocess
def idle():
    return cmd("idle")

def snap(game, ref, name, text=True):
    """Settle, photograph, read the screen, lockstep with Node. Prints problems and the text game."""
    cmd("idle")
    cmd("wait", ms=250)
    still(name)
    inject()
    d = {"obs": obs(), "shown": ev("window.__look.read()")}
    json.dump(d, open(f"{HERE}/dom-{game}.json", "w"))
    r = subprocess.run(["node", f"{HERE}/lock.ts", ref, f"{HERE}/keys-{game}.json", f"{HERE}/dom-{game}.json"], capture_output=True, text=True)
    out = r.stdout + r.stderr
    if not text:
        out = out.split("----- text game -----")[0]
    print(out)
    with open(f"{HERE}/log-{game}.txt", "a") as f:
        f.write(f"=== {name}\n{out}\n")
    return d

def card_at(name):
    """Center of the visible hand card whose name matches (first)."""
    return ev("""(n=>{for(const e of document.querySelectorAll('[data-hand-uid]')){if(!e.checkVisibility())continue;const t=e.innerText.toUpperCase();if(t.includes(n.toUpperCase())){const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height*0.4)]}}return null})(%s)""" % json.dumps(name))

def enemy_at(uid):
    """A point on the enemy figure: above its plate."""
    return ev("""(u=>{const e=document.querySelector('[data-enemy-uid="'+u+'"]');if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y-r.height*1.5)]})(%s)""" % json.dumps(uid))

def slot_at(i):
    return ev("""(i=>{const e=document.querySelector('[data-slot="'+i+'"]');if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})(%s)""" % json.dumps(i))

def play(name, uid=None):
    c = card_at(name)
    if c is None: raise RuntimeError(f"no card {name}")
    to = enemy_at(uid) if uid is not None else [int(ev("innerWidth")*0.45), int(ev("innerHeight")*0.4)]
    cmd("move", x=to[0], y=50); cmd("wait", ms=150)
    cmd("drag", **{"from": c, "to": to, "steps": 6, "hold": 60})
    cmd("idle"); cmd("wait", ms=200)
    cmd("move", x=to[0], y=50); cmd("wait", ms=150)

def stage(name, i):
    c = card_at(name)
    if c is None: raise RuntimeError(f"no card {name}")
    to = slot_at(i)
    cmd("drag", **{"from": c, "to": to})
    cmd("wait", ms=250); cmd("move", x=to[0], y=50); cmd("wait", ms=200)

def end_turn():
    p = ev("""(()=>{const e=document.querySelector('[data-region=end-turn] button, [data-action-key^="endTurn"]');const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()""")
    cmd("click", x=p[0], y=p[1])

def tbutton(rx):
    import re
    btn = ev('''[...document.querySelectorAll("button")].filter(b=>b.checkVisibility() && %s.test(b.innerText)).map(b=>{const r=b.getBoundingClientRect();return [b.innerText, r.x,r.y,r.width,r.height]})''' % rx)
    if not btn: raise RuntimeError(f"no button {rx}")
    b = btn[0]
    cmd("tap", x=int(b[1]+b[3]/2), y=int(b[2]+b[4]/2)); cmd("idle"); cmd("wait", ms=350)

def _sel(name):
    sel = ev("""(n=>{const e=document.querySelector('[data-selected=true]');return !!e && e.innerText.toUpperCase().includes(n.toUpperCase())})(%s)""" % json.dumps(name))
    if not sel:
        c = card_at(name); cmd("tap", x=c[0], y=c[1]); cmd("wait", ms=350)

def tplay(name):
    _sel(name); tbutton("/PLAY/")

def tspend(name):
    _sel(name); tbutton("/SPEND ▸/")
