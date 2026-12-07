# Walks a Hard run from the title to the Fence at one window size and zoom, by real clicks on what the page shows,
# recording every control that moves on (moveon.js) and photographing each screen. Fights go through the test hook's
# driveTo('reward') once their first turn is recorded. Usage: python3 walk.py W H ZOOM TAG
import json, os, sys
from dr import d, js, HERE

W, H, Z, TAG = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
rows = []
MOVERS = open(os.path.join(HERE, "moveon.js")).read() + ";true"


def wait_idle():
    try:
        d("idle", timeout=20000)
    except Exception:
        pass
    d("wait", ms=900)


def record(label):
    js(MOVERS)
    m = js("window.__movers()")
    shot = f"sw-{TAG}-{len(rows):02d}-{label}"
    d("shot", name=shot)
    rows.append({"label": label, "shot": shot, **m})
    bad = [c for c in m["controls"] if not c["inert"] and not c["disabled"] and (not c["whole"] or c["hits"] < 5)]
    print(f"{label:14s} {m['view']:9s} " + ", ".join(f"{c['key']}{'' if c['whole'] else ' CUT'}{'' if c['hits'] == 5 else ' hits' + str(c['hits'])}" for c in m["controls"]), "<- CHECK" if bad else "")
    return m


def click_sel(sel):
    b = js(f"(()=>{{const e=document.querySelector({json.dumps(sel)}); if(!e) return null; const r=e.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]}})()")
    if b is None:
        return False
    d("click", x=b[0], y=b[1])
    wait_idle()
    return True


def center():
    vw, vh = js("[innerWidth, innerHeight]")
    d("key", key="Escape")
    d("click", x=vw / 2, y=vh * 0.5)
    wait_idle()


r = d("open", w=W, h=H, zoom=Z)
js("localStorage.clear(); true")
r = d("open", w=W, h=H, zoom=Z)
print("viewport", r["viewport"], "zoom", Z)
record("title")
click_sel("button:has-text('NEW RUN')") if False else d("click", sel="button:has-text('NEW RUN')")
wait_idle()
record("difficulty")
d("click", sel="button:has-text('HARD')")
wait_idle()

fights = 0
seen_office = 0
fence = False
for step in range(80):
    js(MOVERS)
    view = js("(() => { try { return window.__yard.observation().screen.view; } catch { return 'none'; } })()")
    m = js("window.__movers()")
    keys = [c["key"] for c in m["controls"]]
    if view == "encounter":
        end = [c for c in m["controls"] if c["key"] == "end-turn"]
        overlay = js("!!document.querySelector('[data-cover]')")
        if end and end[0]["hits"] == 5 and not overlay:
            record(f"fight{fights}")
            fights += 1
            js("window.__yard.driveTo('reward')")
            wait_idle()
        else:
            if step < 30 and len([x for x in rows if x["label"].startswith("story")]) < 6:
                record("story")
            center()
    elif view == "reward":
        record("reward")
        if not click_sel("[data-move-on=take]"):
            click_sel("[data-move-on=skip]")
    elif view == "fence":
        record("fence")
        fence = True
        break
    elif view == "board":
        if "next-page" in keys:
            record("office-page")
            click_sel("[data-move-on=next-page]")
        elif "go-out" in keys:
            record("office")
            seen_office += 1
            if seen_office == 2:
                # Study and Rest as looks (a day off looked at first), each left by its BACK, the day unspent.
                for off in ("study", "rest"):
                    if click_sel(f"[data-ask-off={off}]"):
                        record(f"{off}-look")
                        click_sel("[data-move-on=back]")
            click_sel("[data-move-on=go-out]")
        elif "follow" in keys:
            record("lead")
            click_sel("[data-move-on=follow]")
        elif "back" in keys and js("!!document.querySelector('[data-district-name]')"):
            record("map")
            if seen_office >= 2 and js("!!document.querySelector('[data-ask-off=fence]')"):
                click_sel("[data-ask-off=fence]")
                record("fence-look")
                fence = True
                break
            else:
                pin = js("(()=>{const e=[...document.querySelectorAll('[data-pin]')].find(e=>e.dataset.elite!=='true'); return e? e.dataset.pin : null})()")
                click_sel(f"[data-pin={pin}]")
        else:
            # A story passage over the case's picture, or the close scene: let it type, then press anywhere.
            d("wait", ms=5000)
            record("passage")
            center()
    elif view == "over":
        record("over")
        break
    else:
        record(view)
        center()

json.dump(rows, open(os.path.join(OUT, f"walk-{TAG}.json"), "w"), indent=1)
print("fence reached" if fence else "fence NOT reached", "rows", len(rows), "errors", d("errors", clear=True)["errors"][:5])
