"""The measures of every final and every composed screen, by the art check's own functions, unchanged: measure.py's
colour for a picture (inside its alpha for a figure; a model sheet keyed from its border) and screen.py's measure for a
screen (its colour, the hues it holds, its figure band's edges, and each masked figure's outline).

  python3 measures.py     writes ../measure/table.md and ../measure/screens.jsonl

Beside the game's references (yard/tools/art/check/references/only-skating.json, 52 references): red plus orange
9.8%, chroma 6.6 to 22.9 (p10 to p90), near-black 32.2%, figure-band edges 7.8% to 42.0% (research look.md 9).
"""
import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DRAFT = HERE.parent
LANE = HERE.parents[4]
CHECK = LANE / "yard/tools/art/check"
_spec = importlib.util.spec_from_file_location("yard_art_measure", CHECK / "measure.py")
M = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(M)


def pct(x):
    return f"{x * 100:.1f}%"


def main():
    out = DRAFT / "measure"
    out.mkdir(exist_ok=True)
    rows = ["| Picture | Kind | Red + orange | Near-black | Saturated | Dominant hue (share of all pixels) | Chroma | Mean L* |", "|---|---|---|---|---|---|---|---|"]
    for f in sorted((DRAFT / "final").glob("*.png")):
        name = f.stem
        kind = name.split(".")[0]
        im, alpha = M.open_image(f)
        c = M.colour(M.colour_pixels(im, alpha, (0, 1, 0, 1), kind == "sheet"))
        top = max(c["bands"], key=c["bands"].get)
        rows.append(f"| `{name}` | {kind} | {pct(c['bands']['red'] + c['bands']['orange'])} | {pct(c['black'])} | {pct(c['saturated'])} | {top} ({pct(c['bands'][top])}) | {c['chroma']:.1f} | {c['L_mean']:.0f} |")
    jobs = []
    for f in sorted((DRAFT / "screens").glob("*.png")):
        m = DRAFT / "screens" / "masks" / f.name
        jobs.append({"path": str(f), **({"mask": str(m)} if m.exists() else {})})
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as t:
        json.dump(jobs, t)
    res = subprocess.run([sys.executable, str(CHECK / "screen.py"), "measure", t.name, "-j", "2"], capture_output=True, text=True, check=True)
    Path(t.name).unlink()
    lines = [json.loads(x) for x in res.stdout.splitlines() if x.strip()]
    (out / "screens.jsonl").write_text("".join(json.dumps({**r, "path": Path(r["path"]).name}) + "\n" for r in lines))
    rows += ["", "| Screen | Red + orange | Near-black | Strong colour | Lead hue | Hues held | Figure band edges | Figures: outline median (weakest), share of edge under 10 |", "|---|---|---|---|---|---|---|---|"]
    for r in lines:
        c = r["colour"]
        figs = r.get("figures") or []
        weakest = min(figs, key=lambda x: x["median"]) if figs else None
        fig = f"{len(figs)}: {weakest['median']:.1f}, {pct(weakest['under'])}" if weakest else "none"
        rows.append(f"| `{Path(r['path']).name}` | {pct(c['bands']['red'] + c['bands']['orange'])} | {pct(c['black'])} | {pct(c['saturated'])} | {r['hues']['lead']} | {r['hues']['held']:.2f} | {pct(r['edges']['edge_share_band'])} | {fig} |")
    (out / "table.md").write_text("\n".join(rows) + "\n")
    print("wrote measure/table.md:", len(rows), "rows")


if __name__ == "__main__":
    main()
