# The day-5 office walk at one window size: office (pages cleared), Study by its plaque, back, Rest by its plaque,
# back, the map, the Fence (Sorkin's), back: a shot and the coach notes drawn at each stop.
import sys
from tl import *

w, h = int(sys.argv[1]), int(sys.argv[2])
d("open", w=w, h=h); inject()
load(frame("run/expert/regular/1056003/29"))
for i in range(5):
    if any(b.startswith("Next page") for b in buttons()):
        d("click", sel='button[aria-label="Next page"]'); d("wait", ms=250)
d("wait", ms=400)


def plaque(label):
    return js("""(()=>{const b=[...document.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||'').startsWith(%s));const l=b&&b.querySelector('.hot-label');if(!l)return null;const r=l.getBoundingClientRect();const R=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,below:r.top>=R.bottom-1}})()""" % json.dumps(label))


def stop(name):
    shot(f"w-{w}x{h}-{name}")
    print(name, notes())


stop("01-office")
p = plaque("Study"); print("study plaque", p); d("click", x=p["x"], y=p["y"]); d("wait", ms=900); stop("02-study")
d("click", sel='button:has-text("BACK")'); d("wait", ms=900); stop("03-office-back")
p = plaque("Rest"); print("rest plaque", p); d("click", x=p["x"], y=p["y"]); d("wait", ms=900); stop("04-rest")
d("click", sel='button:has-text("BACK")'); d("wait", ms=900)
p = plaque("Case file"); print("case file plaque", p); d("click", x=p["x"], y=p["y"]); d("wait", ms=900); stop("05-casefile")
d("click", sel='button:has-text("THE OFFICE")'); d("wait", ms=900)
d("click", sel='button[aria-label="The map"]'); d("wait", ms=1200); stop("06-map")
d("click", sel='button:has-text("Sorkin")'); d("wait", ms=1200); stop("07-fence")
d("click", sel='button:has-text("BACK")'); d("wait", ms=900); stop("08-map-back")
print("errors", d("errors", clear=True))
