# The paintings stage's numbers (notes/motion.notes.md): for each move that changed, what a player sees in the owner's
# build, at light and at lively, read from capture.ts's records. Usage, from yard/:
#   python3 notes/motion-tools/anim/measure.py <capture root with owner/ light/ lively/>
import json, os, sys

sys.path.insert(0, os.path.dirname(__file__))
from flow import scene  # noqa: E402

ROWS = ["owner", "light", "lively"]
STRIKES = {"attack", "attack1", "attack2", "contact"}


def load(root, row, name):
    p = f"{root}/{row}/{name}.jsonl"
    return [json.loads(l) for l in open(p) if l.strip()] if os.path.exists(p) else None


def fig(r, pred):
    return next((f for f in r["figures"] if pred(f)), None)


def augie(r):
    return fig(r, lambda f: f["who"] == "augie")


def number_frames(rows):
    """Frames on which a new number shows on the page."""
    out, was = [], 0
    for i, r in enumerate(rows):
        if len(r["pops"]) > was:
            out.append(i)
        was = len(r["pops"])
    return out


def contact(rows, who):
    """The striker's painting on its blow's number frame, and on the frame before."""
    for i in number_frames(rows):
        f = fig(rows[i], lambda f: f["id"] == who and f["kind"] == "fighter")
        if f is not None and f["pose"] in STRIKES:
            before = fig(rows[i - 1], lambda f: f["id"] == who and f["kind"] == "fighter")
            return f"{before['pose'] if before else '?'} then {f['pose']}"
    return "no blow"


def poses_on_numbers(rows, pred):
    return ", ".join(sorted({augie(rows[i])["pose"] for i in number_frames(rows) if pred(rows[i])}))


def fall(rows, who):
    i = next((i for i, r in enumerate(rows) if (f := fig(r, lambda f: f["id"] == who and f["kind"] == "fighter")) and f["leaving"]), None)
    if i is None:
        return "no kill"
    f = fig(rows[i], lambda f: f["id"] == who)
    lit = sum(1 for r in rows[i:] if (g := fig(r, lambda f: f["id"] == who and f["kind"] == "fighter")) and g["leaving"] and not g["ink"])
    gone = next((j for j in range(i, len(rows)) if fig(rows[j], lambda f: f["id"] == who and f["kind"] == "fighter") is None), len(rows))
    return f"{f['pose']}, {lit} frames in colour, gone after {gone - i}"


def stills(root, row, name):
    p = f"{root}/{row}/{name}.jsonl"
    if not os.path.exists(p):
        return "-"
    return str(sum(1 for o in scene(p) if o[0] == "pause" and not o[1]))


root = sys.argv[1]
moves = [(f"contact-{w}", f"{w}: painting before, then on its number", lambda rows, w=w: contact(rows, w)) for w in ["yard_bull", "flatfoot", "benny_lusk", "picket_captain", "sandhog", "bootlegger", "hale"]]
moves += [
    ("sal-blocked", "Duck, then a blow Block stops whole: Augie's paintings", lambda rows: f"Duck: {augie(rows[next(i for i, r in enumerate(rows) if r['label'] == 'play duck') + 4])['pose']}; blocked: {poses_on_numbers(rows, lambda r: 'BLOCKED' in ''.join(p['text'] for p in r['pops']))}"),
    ("stagger", "a hit of 15 or more: Augie's painting on its number", lambda rows: poses_on_numbers(rows, lambda r: any(p["text"].startswith("-") and int(''.join(c for c in p["text"].split()[0][1:] if c.isdigit()) or 0) >= 15 for p in r["pops"]))),
    ("loss", "a loss: Augie's last painting", lambda rows: augie(rows[-1])["pose"]),
    ("ashworth", "Ashworth's blows, in turn", lambda rows: ", ".join(fig(rows[i], lambda f: f["id"] == "ashworth")["pose"] for i in number_frames(rows) if (f := fig(rows[i], lambda f: f["id"] == "ashworth")) and f["pose"] in STRIKES)),
]
moves += [(f"kill-{w}", f"{w} killed: painting as it falls", lambda rows, w=w: fall(rows, w)) for w in ["big_sal", "peacoat", "ashworth", "ragman", "goon"]]

print("| Move | " + " | ".join(ROWS) + " |")
print("|---|" + "---|" * len(ROWS))
for name, title, fn in moves:
    cells = []
    for row in ROWS:
        rows = load(root, row, name)
        cells.append("-" if rows is None else fn(rows))
    print(f"| {title} | " + " | ".join(cells) + " |")
print()
names = sorted({f[:-6] for row in ROWS if os.path.isdir(f"{root}/{row}") for f in os.listdir(f"{root}/{row}") if f.endswith(".jsonl")})
print("| Figures standing still mid-move, 133 ms or more (hit pauses and the loss's end left out) | " + " | ".join(ROWS) + " |")
print("|---|" + "---|" * len(ROWS))
for n in names:
    print(f"| {n} | " + " | ".join(stills(root, row, n) for row in ROWS) + " |")
