"""Keeps the look's pictures: copies the working renders of the kept style `vigil` to where the game keeps them.

  python3 art-runs/yard-only-skating/style/vigil/keep.py [--check]

The renders are made by yard/games/only-skating/client/skin/render/render.ts into style/vigil/render/ (not committed).
This script copies, and draws nothing:

  render/final/char.*, bg.*, relic.*
        -> final/vigil/<name>.webp          the kept finals, named as the catalog names them; never over a painting
                                            (arrived.json names those: the story's pictures, cards, parts)
  render/final/panel.lineup, panel.no_pass, panel.changes, panel.changes_fight, panel.gods
        -> style/vigil/proof/<name>.png     the cast at the stage's scale; a fight drawn with no pass over the frame;
                                            Scuff with each god's change on her, close and at a fight's size at
                                            1024 x 768; the four gods' shapes in the dark
  render/screens/<n>-*.png (and masks/ of the kept screens)
        -> style/vigil/screens/             the composed screens the theme stop shows; screens.json lists them
  render/scenes/*.png
        -> style/vigil/scenes/              the scenes shown whole

Screens 1 to 5, 9 and 10 are the kept style's own (9 the Last Park's fight and 10 the gods' offer in the pump room,
Act 4's, T6 r5). Screens 6 to 8 and 11 are the same look one step beyond (L138): shown, not kept, so they carry no mask
and set no line. Every screen at 1280 x 720, where the fight's words are drawn smallest, is shown
for reading in style/vigil/sizes/ and listed apart ("sizes"): no mask, no line. --check changes nothing and exits 1 when a kept file differs from its render.
"""
import hashlib
import json
import os
import shutil
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
RUN = os.path.dirname(os.path.dirname(HERE))
RENDER = os.path.join(HERE, "render")
FINAL = os.path.join(RUN, "final", "vigil")
PROOF = {"panel.lineup", "panel.no_pass", "panel.changes", "panel.changes_fight", "panel.gods"}
# The kept style's own composed screens, by their numbers; every other screen is the look one step beyond.
OWN = {"1", "2", "3", "4", "5", "9", "10"}
# Whatever a painter made: a render left over from before never takes its place.
PAINTED = set(json.load(open(os.path.join(RUN, "arrived.json"))))
CHECK = "--check" in sys.argv[1:]
stale = []


def same(a, b):
    return os.path.exists(b) and hashlib.sha256(open(a, "rb").read()).digest() == hashlib.sha256(open(b, "rb").read()).digest()


def copy(src, dst):
    if same(src, dst):
        return
    if CHECK:
        stale.append(os.path.relpath(dst, RUN))
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)


def webp(src, dst):
    """A render as a final: WebP at quality 92 with its alpha kept exact; made again only when the render is newer."""
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        return
    if CHECK:
        stale.append(os.path.relpath(dst, RUN))
        return
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src)
    im.save(dst, "WEBP", quality=92, method=6, exact=True, alpha_quality=100)


def pngs(folder):
    return sorted(f for f in os.listdir(folder) if f.endswith(".png")) if os.path.isdir(folder) else []


# The twelve parties' portraits (T7 r5 fixer) are working renders for reading their Theatre rigs: the 2D fallback keeps
# their stand-ins (T7 r5 architect, decision 2), so they are not kept as finals.
WORKING = tuple(f"char.{p}." for p in ("provost", "marshal", "sister", "wright", "shrine_walker", "crawler", "swarm_mother", "bought", "privateer", "huntsman", "mummer", "seer"))

finals = []
for f in pngs(os.path.join(RENDER, "final")):
    name = f[:-4]
    if name.startswith(WORKING) or name in PAINTED:
        continue
    if name in PROOF:
        copy(os.path.join(RENDER, "final", f), os.path.join(HERE, "proof", f))
    else:
        webp(os.path.join(RENDER, "final", f), os.path.join(FINAL, name + ".webp"))
        finals.append(name)

# Screens at a size shown for reading only (render/sizes.ts SHOWN_ONLY: 1280 x 720, where the fight's words are drawn
# smallest) set no line and carry no mask: they go to sizes/, beside screens/, where the art check of the screens does
# not read them.
SHOWN_ONLY = (".1280x720.png",)
lists = {"kept": [], "beyond": [], "sizes": []}
for f in pngs(os.path.join(RENDER, "screens")):
    if f.endswith(SHOWN_ONLY):
        lists["sizes"].append(f)
        copy(os.path.join(RENDER, "screens", f), os.path.join(HERE, "sizes", f))
        continue
    own = f.split("-")[0] in OWN
    lists["kept" if own else "beyond"].append(f)
    copy(os.path.join(RENDER, "screens", f), os.path.join(HERE, "screens", f))
    mask = os.path.join(RENDER, "screens", "masks", f)
    if own and os.path.exists(mask):
        copy(mask, os.path.join(HERE, "screens", "masks", f))
for f in pngs(os.path.join(RENDER, "scenes")):
    copy(os.path.join(RENDER, "scenes", f), os.path.join(HERE, "scenes", f))

listed = json.dumps({"by": "art-runs/yard-only-skating/style/vigil/keep.py", **lists}, indent=1) + "\n"
at = os.path.join(HERE, "screens", "screens.json")
if not (os.path.exists(at) and open(at).read() == listed):
    if CHECK:
        stale.append(os.path.relpath(at, RUN))
    else:
        os.makedirs(os.path.dirname(at), exist_ok=True)
        open(at, "w").write(listed)

print(f"keep: {len(finals)} finals in final/vigil, {len(lists['kept'])} kept screens, {len(lists['beyond'])} one step beyond, {len(lists['sizes'])} at 1280x720, {len(pngs(os.path.join(RENDER, 'scenes')))} scenes" + (f"; {len(stale)} differ: {', '.join(stale[:8])}" if stale else ""))
sys.exit(1 if stale else 0)
