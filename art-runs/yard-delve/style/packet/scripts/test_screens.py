#!/usr/bin/env python3
"""Round 3's regression tests for the composed screens and the kept style (T6, round 2's referee F4 and F5, and the
gate's art.no-pick). Each fails without its fix.

  python3 test_screens.py     exits 1 and names each failure

The two lines of the screens (hues with the row left out, F4; the figure band, F2) are held by measure_screens.py,
which exits 1 on a fault; this file holds what that measure does not read.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
G = HERE.parents[4]  # the repository's root
sys.path.insert(0, str(HERE))
import kit  # noqa: E402
import screens  # noqa: E402

FAILS = []


def check(name, ok, why=""):
    print(f"{'pass' if ok else 'FAIL'}: {name}" + (f": {why}" if why and not ok else ""))
    if not ok:
        FAILS.append(name)


def one_health():
    """F5: Wren's health is one number on a screen. Round 2's top bar said 38/50 while her bar said 31/50 on the
    Salt and 42/50 on the Noon Hall."""
    for strength in kit.STRENGTHS:
        kit.set_strength(strength)
        screens.CAST["strength"] = strength
        for act in (1, 2, 3):
            pl, _ = screens.fight(act, 1440, 900, strength)
            hers = sorted({t for t in map(str, pl.texts) if re.fullmatch(rf"\d+/{screens.WREN_HP[1]}", t)})
            check(f"Wren's health is one number on act {act}'s fight, {strength}", hers == [f"{screens.WREN_HP[0]}/{screens.WREN_HP[1]}"], f"the screen says {hers}")
    kit.set_strength("picked")
    screens.CAST["strength"] = "picked"


def row_out_is_the_same_place():
    """F4: the measure with the row of cards left out reads the same fight, less the row: nothing above the row's
    top moves."""
    for act in (1, 2, 3):
        W, H = 1440, 900
        with_row = np.asarray(screens.fight(act, W, H, "picked")[0].done(grain=0))
        without = np.asarray(screens.fight(act, W, H, "picked", row=False)[0].done(grain=0))
        top = int(H - 1.4 * 132 - 8) - 6  # the row's top, less the card's own margin
        check(f"act {act}: with the row left out, the screen above the row is the same", np.array_equal(with_row[:top], without[:top]))
        check(f"act {act}: the row is gone", not np.array_equal(with_row[top:], without[top:]))


def references_named_by_path():
    """The gate's art.no-pick (round 2's verdict): the manifest named a bare file in the harness's folder, which
    records no picked style, so the floor of strong colour was never read."""
    art = json.loads((G / "yard/games/delve/game.json").read_text())["art"]
    named = art["references"]
    check("game.json names the style's references by path", named == "docs/yard/delve/style/references.json", f"it names {named}")
    refs = json.loads((G / named).read_text())
    picked = refs.get("picked")
    check("the references record the picked style and its floor", picked is not None and picked["style"] == art["style"] and 0 < picked["saturated"]["floor"] < 1)


def pose_plan():
    """LN18: the pose plan as data, from packet section 8 (the harness's parsePosePlan reads it)."""
    plan = json.loads((G / "yard/games/delve/style/poses.json").read_text())
    check("the pose plan paints idle, attack and hit for every enemy", plan["painted"] == ["idle", "attack", "hit"])
    check("the villain, who carries a pick, has a painted contact frame", plan["enemies"].get("villain") == ["contact"])
    check("recover and defeat are made in code, and nothing is both", plan["code"] == ["recover", "defeat"] and not set(plan["code"]) & set(plan["painted"] + plan["enemies"]["villain"]))
    plants = json.loads((G / "art-runs/yard-delve/plants.json").read_text())
    check("the dull plant reads delve's own dull batch", (G / "art-runs/yard-delve" / plants["art.discarded-dull"]).is_dir())


def kept_and_shown():
    """The kept finals are the table's, and the stop's page has the screens where it reads them."""
    r = subprocess.run([sys.executable, str(HERE.parents[1] / "synthesis" / "scripts" / "keep.py"), "--check"], capture_output=True, text=True)
    check("final/print matches keep.py's table", r.returncode == 0, r.stdout.strip())
    shown = sorted(p.name for p in (G / "art-runs/yard-delve/style/print/screens").glob("*.jpg"))
    for group, n in (("print-as-picked", 5), ("print-one-step-further", 5), ("tabletop-the-alternative", 5)):
        check(f"style/print/screens holds {n} screens of {group}", sum(s.startswith(group) for s in shown) == n, f"it holds {len(shown)} in all")


def no_home_paths():
    """The repository is public: no sidecar or log of round 3's pulls holds a path from a home folder."""
    home = str(Path.home())
    bad = [str(p.relative_to(G)) for p in (HERE.parent / "pulls").rglob("*") if p.suffix in (".json", ".log") and home in p.read_text()]
    check("no pull's sidecar or log holds a home folder's path", not bad, ", ".join(bad))


if __name__ == "__main__":
    one_health()
    row_out_is_the_same_place()
    references_named_by_path()
    pose_plan()
    kept_and_shown()
    no_home_paths()
    print(f"{len(FAILS)} failed" if FAILS else "all pass")
    sys.exit(1 if FAILS else 0)
