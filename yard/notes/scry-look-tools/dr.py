# The held page from Python: d("shot", name="x"); js("1+1"); inject() loads setup.js into the page.
import json, os, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = os.environ.get("DRIVER_PORT", "4878")


def d(op, **kw):
    kw["op"] = op
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}/", data=json.dumps(kw).encode(), method="POST")
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(e.read().decode()[:2000])


def js(code):
    return d("eval", js=code).get("value")


def inject():
    js(open(os.path.join(HERE, "setup.js")).read() + ";true")


def read():
    return js("window.__read()")


def box(sel):
    """The selector's first element's box in CSS pixels, or None."""
    return js(f"(()=>{{const e=document.querySelector({json.dumps(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); return {{x:r.x,y:r.y,w:r.width,h:r.height}};}})()")


def mid(sel):
    b = box(sel)
    return None if b is None else (b["x"] + b["w"] / 2, b["y"] + b["h"] / 2)
