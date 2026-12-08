#!/usr/bin/env python3
"""Round 3's pulls (T6, The Buried Sun): the figures the composed screens stand, pulled again for two faults of the pictures.

  python3 pull.py            writes ../pulls/jobs.json, sheets.json and recut.json (for yard/tools/art/codex_image.py
                             batch, -j 3; sheets before recut, whose jobs pass the new sheets)
  python3 pull.py --check    fails if a prompt carries a word that pulls one game's look, or names a flame
  python3 pull.py measure    writes ../pulls/measure.json: each pull beside the kept figure (edges inside, chroma)
  python3 pull.py matte      mattes ../pulls/raw/*.png into ../pulls/sprites (codex_image.py matte) and rewrites each
                             sidecar's paths from the repository's root

Every block is draft-1's (style/draft-1/scripts/jobs.py), word for word, except the two style blocks below.

  calm   F2 (round 2's referee): the Salt and the Noon Hall fights are busier than any screen the owner accepted, and
         the figures' own interiors carry it. The style block loses its grain-and-gouge clause and its "faint grain",
         and every figure takes the closing round 2's probe tested on a creature.
  plain  the same, with no model sheet passed: does the hatched sheet carry the hatching into the pose?
  recut  a person's idle from a calm model sheet (sheets.json), after the first two showed the sheet carries the
         hatching.
  full   F3: the step further could not be told from the pick, because no picture moved. The calm block with the
         "soft and a little chalky" sentence replaced by full-strength inks (packet section 13).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKT = HERE.parent
G = HERE.parents[4]  # the repository's root
CODEX = G / "yard" / "tools" / "art" / "codex_image.py"
sys.path.insert(0, str(PKT.parent / "draft-1" / "scripts"))
import jobs as D1  # noqa: E402  draft-1's blocks, unchanged

GRAIN = ", with the paper's grain and small gouge marks showing through them"
CHALKY = "the inks are soft and a little chalky, as an old hand-pulled print's are"
FAINT = " with a faint grain"
assert GRAIN in D1.STYLE and CHALKY in D1.STYLE and FAINT in D1.STYLE

CLOSING = "One strong ink on each large part, small parts plain: few cut-lines, no hatching and no small marks inside a shape."
STYLE_CALM = D1.STYLE.replace(GRAIN, "").replace(FAINT, "") + " " + CLOSING
STYLE_FULL = STYLE_CALM.replace(CHALKY, "the inks are printed solid and at their full strength, each a clear strong colour")
STYLES = {"calm": STYLE_CALM, "plain": STYLE_CALM, "full": STYLE_FULL}

KELD = D1.KELD.replace("resting on her shoulder;", "resting on her shoulder: two long iron arms hinged near their jaws, never a spanner or a wrench;")
assert KELD != D1.KELD
WREN_FULL = D1.WREN.replace("faded, chalky azure", "azure")
assert WREN_FULL != D1.WREN

# (name, the sheet's word or None for a creature, appearance, facing, the idle's words, the sun line)
FIGURES = {
    "wren": ("girl", D1.WREN, "right", D1.POSES_WREN["idle"], True),
    "stowe": ("old man", D1.STOWE, "left", D1.POSES_STOWE["idle"], False),
    "stone": (None, D1.STONE, "left", "Standing still, hunched forward, arms hanging to the ground, its eye-hollows turned toward the viewer's left.", False),
    "eel": (None, D1.EEL, "left", "Swaying in place, raised in its S-curve, head low and watchful, mouth closed.", False),
    "hungry": (None, D1.HUNGRY, "left", "Crawling slowly, low to the ground, its feelers spread, sniffing the air ahead.", False),
}
PULLS = [("wren", "calm"), ("stowe", "calm"), ("stowe", "plain"), ("wren", "plain"), ("eel", "calm"), ("hungry", "calm"), ("stone", "calm"),
         ("wren", "full"), ("stone", "full"), ("eel", "full"), ("hungry", "full"), ("stowe", "full")]


def job(name, variant):
    who, block, facing, words, sun = FIGURES[name]
    if variant == "full" and name == "wren":
        block = WREN_FULL
    sheet = who is not None and variant != "plain"
    face = f"Facing {facing}."
    if sheet and facing == "left":  # the sheet's profile faces right, and both first pulls of Stowe copied it
        face = "Facing LEFT: he looks toward the left edge of the picture, his beard and the toes of his boots pointing left, his tied-back hair behind him to the right."
    parts = ([D1.reference(who)] if sheet else []) + [D1.FIGURE, f"{face} {words}", block, STYLES[variant]]
    if sun:
        parts.append(D1.SUN)
    parts.append(D1.SPRITE_BG)
    j = {"out": f"raw/{name}.idle.{variant}.png", "prompt": " ".join(parts), "transparent": True}
    if sheet:  # the full strength is pulled from the calm sheet (sheets.json): the kept sheet carries its hatching
        j["refs"] = [f"raw/sheet.{name}.calm.png" if variant == "full" else f"../../draft-1/raw/sheet.{name}.png"]
    return j


RESHEET = ("The reference image is a character model sheet of one {who}. Draw that same character again as a new model "
           "sheet, matching the face, hair, clothes, props, colours and proportions exactly, and print it plainer than the "
           "reference: flat inks, with no hatching, no grain and no small marks inside a shape. This is a new image, not an "
           "edit of the reference.")


def resheet(name):
    """A person's model sheet cut again, calm, from the kept sheet: the sheet carries its hatching into every pose
    (wren.idle.calm read 46.3% edges inside the figure against the kept 46.1%; wren.idle.plain, no sheet, 34.7%)."""
    who, block, _, _, sun = FIGURES[name]
    parts = [RESHEET.format(who=who),
             f"A character model sheet of one {who}, shown three times side by side at the same height: from the front, in "
             f"three-quarter view, and in profile facing right; full figure, standing in a neutral pose, arms relaxed.",
             block, STYLE_CALM] + ([D1.SUN] if sun else []) + [D1.SHEET_BG]
    return {"out": f"raw/sheet.{name}.calm.png", "prompt": " ".join(parts), "refs": [f"../../draft-1/raw/sheet.{name}.png"]}


def recut(name):
    """The idle pulled from the calm sheet."""
    j = job(name, "calm")
    j["out"] = f"raw/{name}.idle.recut.png"
    j["refs"] = [f"raw/sheet.{name}.calm.png"]
    return j


def jobs(stage=None):
    if stage == "sheets":
        return [resheet("wren"), resheet("stowe")]
    if stage == "recut":
        return [recut("wren"), recut("stowe"), job("wren", "full"), job("stowe", "full")]
    out = [job(n, v) for n, v in PULLS if not (v == "full" and FIGURES[n][0] is not None)]
    # Keld, the bystander: the kept picture holds a spanner; the packet's tongs clause, untested until now
    out.append({"out": "raw/keld.idle.calm.png", "transparent": True,
                "prompt": " ".join([D1.FIGURE, "Facing right, in three-quarter view. Standing firm and steady, watching, a little smile.", KELD, STYLE_CALM, D1.SPRITE_BG])})
    return out


BANNED = re.compile(r"\b(block(y|ish)?|voxels?|cubes?|cubic|pixels?|pixelated|minecraft|lego|torch(es)?|flames?|candles?)\b", re.I)


def check(js):
    bad = [(j["out"], m.group(0)) for j in js for m in [BANNED.search(j["prompt"])] if m]
    for out, word in bad:
        print(f"{out}: '{word}' is a word no prompt carries", file=sys.stderr)
    return 1 if bad else 0


def rel(p):
    """A path from the repository's root, or from the home folder as ~ (the repository is public)."""
    p = str(p)
    if p.startswith(str(G)):
        return p[len(str(G)) + 1:]
    home = str(Path.home())
    return "~" + p[len(home):] if p.startswith(home) else p


def matte():
    raw, out = PKT / "pulls" / "raw", PKT / "pulls" / "sprites"
    out.mkdir(parents=True, exist_ok=True)
    rows = {}
    for p in sorted(raw.glob("*.png")):
        r = subprocess.run([sys.executable, str(CODEX), "matte", str(p), str(out / p.name)], capture_output=True, text=True)
        rows[p.name] = json.loads(r.stdout) if r.returncode == 0 else {"error": (r.stderr or r.stdout).strip()}
        for k in ("src", "dst"):
            if k in rows[p.name]:
                rows[p.name][k] = rel(rows[p.name][k])
    for side in sorted(raw.rglob("*.png.json")):  # every sidecar, the set-aside pulls' too
        d = json.loads(side.read_text())
        for k in ("session_rollout", "raw_saved_path"):
            if k in d:
                d[k] = rel(d[k])
        d["out"] = rel(side.with_suffix(""))
        for ref in d.get("refs", []):
            ref["path"] = rel(ref["path"])
        side.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
    for log in sorted((PKT / "pulls").glob("*.log")):  # the batch's own logs name each out by its whole path
        log.write_text(log.read_text().replace(str(G) + "/", ""))
    (PKT / "pulls" / "matte.json").write_text(json.dumps(rows, indent=1) + "\n")
    print(f"{len(rows)} matted, {sum('error' in v for v in rows.values())} failed")
    return 1 if any("error" in v for v in rows.values()) else 0


def measure():
    """Each pull beside draft-1's kept figure, by the art check's own measure: the edge share inside the figure (the
    busyness a figure brings to a screen), chroma, strong colour, red plus orange."""
    import screen_measure as S

    def one(path):
        r = S.M.measure({"path": str(path), "kind": "figure"})
        c = r["colour"]
        return {"figure_edge": r["edges"]["edge_share"], "chroma": c["chroma"], "strong": c["saturated"],
                "red_orange": round(c["bands"]["red"] + c["bands"]["orange"], 4), "top_band": c["top_band"]}

    rows = {}
    for who in list(FIGURES) + ["keld"]:
        rows[f"{who} kept (draft-1)"] = one(PKT.parent / "draft-1" / "sprites" / f"{who}.idle.png")
        for v in ("calm", "plain", "recut", "full"):
            q = PKT / "pulls" / "sprites" / f"{who}.idle.{v}.png"
            if q.exists():
                rows[f"{who} {v}"] = one(q)
    (PKT / "pulls" / "measure.json").write_text(json.dumps(rows, indent=1) + "\n")
    for k, v in rows.items():
        print(f"{k:22s} edges inside {100 * v['figure_edge']:.1f}%  chroma {v['chroma']:.1f}  strong {100 * v['strong']:.1f}%  red plus orange {100 * v['red_orange']:.1f}%")
    return 0


def main():
    if sys.argv[1:] == ["matte"]:
        return matte()
    if sys.argv[1:] == ["measure"]:
        return measure()
    stages = {"jobs": jobs(), "sheets": jobs("sheets"), "recut": jobs("recut")}
    bad = max(check(js) for js in stages.values())
    if bad or "--check" in sys.argv:
        return bad
    (PKT / "pulls").mkdir(exist_ok=True)
    for name, js in stages.items():
        (PKT / "pulls" / f"{name}.json").write_text(json.dumps(js, indent=1, ensure_ascii=False) + "\n")
        print(f"{name}: {len(js)} jobs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
