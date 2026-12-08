# The tidy look's helpers over dr.py: a recorded frame's save, loading an edited save, a shot with its greyscale twin.
import json, os
from dr import d, js, inject, box, mid

YARD = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
SHOTS = os.path.join(YARD, "packages/client/shots/tidy-look")


def frame(fid):
    for line in open(os.path.join(YARD, "loops/frames.jsonl")):
        f = json.loads(line)
        if f["id"] == fid:
            return f["save"]
    raise KeyError(fid)


def load(save, place=None):
    js("window.__tlSave = " + json.dumps(save) + "; true")
    js("window.__yard.loadSave(window.__tlSave, {save: true})")
    if place:
        js("window.__yard.place(" + json.dumps(place) + ")")
    js("window.__yard.settled()")


def shot(name, grey=False, clip=None):
    kw = {"name": name}
    if clip:
        kw["clip"] = clip
    d("shot", **kw)
    if grey:
        from PIL import Image
        p = os.path.join(SHOTS, name + ".png")
        Image.open(p).convert("L").save(os.path.join(SHOTS, name + "-grey.png"))
    return os.path.join(SHOTS, name + ".png")


def crop(name, box_, out, scale=2, grey=False):
    from PIL import Image
    im = Image.open(os.path.join(SHOTS, name + ".png"))
    c = im.crop(box_)
    if grey:
        c = c.convert("L")
    c = c.resize((int(c.width * scale), int(c.height * scale)), Image.LANCZOS)
    c.save(os.path.join(SHOTS, out + ".png"))


def buttons():
    return js('[...document.querySelectorAll("button")].map(b=>{const r=b.getBoundingClientRect();return (b.getAttribute("aria-label")||b.textContent.trim()).slice(0,50)+" "+[r.x,r.y,r.width,r.height].map(Math.round)})')


def faces():
    """Every drawn card face: its card, rarity, whether it carries a corner mark, and its box."""
    return js("""[...document.querySelectorAll('[data-rarity]')].map(e=>{const r=e.getBoundingClientRect();const m=e.querySelector('[data-rarity-mark]');return [e.dataset.card,e.dataset.rarity,m?m.dataset.rarityMark:null,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})""")


def notes():
    """The coach's notes drawn now, with their boxes."""
    return js("""[...document.querySelectorAll('[data-note],.margin-note,[class*=note]')].filter(e=>e.offsetParent&&e.textContent.trim()).map(e=>{const r=e.getBoundingClientRect();return [e.className.toString().slice(0,30),e.textContent.trim().slice(0,60),Math.round(r.x),Math.round(r.y),Math.round(r.right),Math.round(r.bottom)]})""")
