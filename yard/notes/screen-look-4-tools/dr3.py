# Look 3's client of the held page (driver.mjs, port 4835) and the Node copy (brain.ts, port 4836).
import json, os, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages/client/shots/v2/look4/"
LOOK = open(os.path.join(HERE, "look.js")).read()
LOOK2 = open(os.path.join(HERE, "look2.js")).read()
W3 = open(os.path.join(HERE, "w3.js")).read()
G4 = open(os.path.join(HERE, "g4.js")).read()


def _post(port, kw, timeout=600):
    req = urllib.request.Request(f"http://127.0.0.1:{port}/cmd", data=json.dumps(kw).encode(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode()[:2000])


def cmd(op, **kw):
    kw["op"] = op
    return _post(int(os.environ.get("DRIVER_PORT", "4837")), kw)


def brain(op, **kw):
    kw["op"] = op
    return _post(int(os.environ.get("BRAIN_PORT", "4838")), kw)


def ev(js):
    return cmd("eval", js=js).get("value")


def inject():
    ev(LOOK); ev(LOOK2); ev(W3); ev(G4)


def obs():
    return ev("window.__yard.observation()")


def idle(timeout=60000):
    try:
        cmd("idle", timeout=timeout)
    except RuntimeError as e:
        return str(e)[:200]
    return None


def settle():
    return ev("(async()=>{await window.__yard.settle(); return 1})()")


def imgs():
    ev("(async()=>{await document.fonts.ready; for(let i=0;i<100;i++){ if([...document.images].every(i=>i.complete)) break; await new Promise(r=>setTimeout(r,50))} return 1})()")


def still(name):
    imgs()
    ev("window.__yard.clock.freeze()")
    cmd("wait", ms=200)
    p = cmd("shot", name=name)
    ev("window.__yard.clock.release()")
    return p


def rect(sel, i=0):
    return ev("""((s,i)=>{const e=[...document.querySelectorAll(s)].filter(x=>x.checkVisibility())[i];if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})(%s,%d)""" % (json.dumps(sel), i))


def center(sel, i=0):
    r = rect(sel, i)
    return None if r is None else [int(r[0] + r[2] / 2), int(r[1] + r[3] / 2)]


def card_point(uid):
    """A point on the hand card with this uid that the card itself is on top at (an overlapped card shows a strip)."""
    return ev("""(u=>{const e=document.querySelector('[data-hand-uid="'+u+'"]');if(!e||!e.checkVisibility())return null;const r=e.getBoundingClientRect();
      for(const fy of [0.35,0.5,0.2,0.7]){const y=r.y+r.height*fy; for(let x=r.x+6;x<r.right-4;x+=6){const t=document.elementFromPoint(x,y); if(t&&e.contains(t)) return [Math.round(x+Math.min(14,(r.right-x)/2)),Math.round(y)]}}
      return null})(%s)""" % json.dumps(uid))


def enemy_point(uid):
    """A point on the enemy's figure, over its plate."""
    return ev("""(u=>{const e=document.querySelector('[data-enemy-uid="'+u+'"]');if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y-Math.max(40,r.height*1.5))]})(%s)""" % json.dumps(uid))


def slot_point(i):
    return center(f'[data-slot="{i}"]')
