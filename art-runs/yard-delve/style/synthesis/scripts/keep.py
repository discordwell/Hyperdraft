"""The kept style, `print`: draft-1's kept pictures under the catalog's names, in `final/print/`.

The art check reads a game's kept finals at `<art run>/final/<style>` (yard/harness/checks/art/run.ts) and takes a
picture's kind from its file name (yard/tools/art/check/batch.ts parseName). Draft-1 named its files for itself
(`wren.idle.png`, `ground_fell.1440x900.png`), which the check reads as "other". This copies them, unchanged, under
the names the check reads: `sheet.<id>`, `char.<id>.<pose>`, `person.<id>`, `bg.<place>.<id>`, `card.<id>`,
`relic.<id>`, `panel.<id>`. People take the story bible's ids (yard/games/delve/bible/story.ts); creatures the
story's names. Figures are the matted sprites (codex_image.py matte), as draft-1 measured them, except the eight
round 3 pulled again (CALM). The three grounds are the block grounds (style/packet/screens/picked), drawn in code.

It generates nothing and changes no pixel. Run again, it converges: a picture in final/print that is not in the
table is removed.

    python3 keep.py            copy, and print what was kept
    python3 keep.py --check    exit 1 when final/print differs from the table
"""

import filecmp
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
RUN = HERE.parents[2]  # art-runs/yard-delve
D1 = RUN / "style" / "draft-1"
OUT = RUN / "final" / "print"

PEOPLE = {"wren": "player", "stowe": "villain"}
CREATURES = {"stone": "risen_stone", "eel": "salt_eel", "hungry": "heat_hungry"}
PULLS = RUN / "style" / "packet" / "pulls"
CALM = {
    "sheet.player.png": "raw/sheet.wren.calm.png", "sheet.villain.png": "raw/sheet.stowe.calm.png",
    "char.player.idle.png": "sprites/wren.idle.recut.png", "char.villain.idle.png": "sprites/stowe.idle.recut.png",
    "char.risen_stone.idle.png": "sprites/stone.idle.calm.png", "char.salt_eel.idle.png": "sprites/eel.idle.calm.png",
    "char.heat_hungry.idle.png": "sprites/hungry.idle.calm.png", "person.smith.png": "sprites/keld.idle.calm.png",
}


def table() -> dict[str, Path]:
    """Each kept picture's catalog file name, and the draft-1 file it is."""
    t: dict[str, Path] = {}
    for short, bid in PEOPLE.items():
        t[f"sheet.{bid}.png"] = D1 / "raw" / f"sheet.{short}.png"
        for pose in ("idle", "attack", "contact", "hit"):
            t[f"char.{bid}.{pose}.png"] = D1 / "sprites" / f"{short}.{pose}.png"
    for short, cid in CREATURES.items():
        for pose in ("idle", "attack", "hit"):
            t[f"char.{cid}.{pose}.png"] = D1 / "sprites" / f"{short}.{pose}.png"
    t["person.smith.png"] = D1 / "sprites" / "keld.idle.png"
    # Round 3 (round 2's referee, F2): the figures the composed screens stand, pulled again with the calm style block
    # (style/packet/scripts/pull.py). A person's kept sheet carried its hatching into every pose, so both sheets were
    # cut again, calm, and the idles pulled from them. The other poses are as draft-1 pulled them until batch 1.
    for name, src in CALM.items():
        t[name] = PULLS / src
    for card in ("lampstone", "bluesilver_pick", "salt_wall", "roots_edge"):
        t[f"card.{card}.png"] = D1 / "raw" / f"card.{card}.png"
    for relic in ("moss_lamp", "shell_pearl"):
        t[f"relic.{relic}.png"] = D1 / "sprites" / f"relic.{relic}.png"
    t["panel.intro_well.png"] = D1 / "raw" / "intro.well.png"
    t["panel.down_the_throat.png"] = D1 / "raw" / "panel.down_the_throat.png"
    # Each place's ground is the block ground of round 2 (LN16 (1)), as picked, drawn in code by
    # style/packet/scripts/screens.py: draft-1's flat bands are no longer the ground.
    for place in ("fell", "salt", "noon"):
        t[f"bg.{place}.ground.png"] = RUN / "style" / "packet" / "screens" / "picked" / f"ground_{place}.1440x900.png"
    # T7 (the slice, 2026-12-09): the Starving Wolf, the first fight's foe, one batch through the art tool, passed by the
    # art check (batches/t7-wolf/check.json).
    for pose in ("idle", "attack", "hit"):
        t[f"char.delve_wolf.{pose}.png"] = RUN / "batches" / "t7-wolf" / "sprites" / f"char.delve_wolf.{pose}.png"
    return t


def main() -> int:
    t = table()
    missing = [str(src) for src in t.values() if not src.exists()]
    if missing:
        print("missing sources:\n  " + "\n  ".join(missing))
        return 1
    check = "--check" in sys.argv[1:]
    differs = []
    OUT.mkdir(parents=True, exist_ok=True)
    for f in sorted(OUT.iterdir()):
        if f.is_file() and f.name not in t:
            differs.append(f"extra {f.name}")
            if not check:
                f.unlink()
    for name, src in sorted(t.items()):
        dst = OUT / name
        if dst.exists() and filecmp.cmp(src, dst, shallow=False):
            continue
        differs.append(f"{'stale' if dst.exists() else 'absent'} {name}")
        if not check:
            shutil.copyfile(src, dst)
    if check:
        print("final/print matches the table" if not differs else "final/print differs:\n  " + "\n  ".join(differs))
        return 1 if differs else 0
    print(f"final/print: {len(t)} pictures ({len(differs)} written or removed)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
