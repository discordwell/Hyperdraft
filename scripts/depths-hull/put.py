"""Puts a newly painted boat into the water of Depths: cut out of its plain ground, floated at its waterline, measured for its black shape and its size.

    python scripts/depths-hull/put.py                    every picture that has come to assets/card_art/depths/fleet/ and is not in the water yet
    python scripts/depths-hull/put.py wolf_at_the_door   these, whatever their age
    python scripts/depths-hull/put.py --sheet OUT.png    all boats beside each other as they float, and as black shapes
    python scripts/depths-hull/put.py --look OUT.png KEY what it would become, and changes nothing

A boat that has no new picture keeps its old hull, so the game is whole at any moment. The picture is the boat from the side, its bow to the right, on one flat light ground.
Needs numpy and Pillow."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from collections.abc import Callable
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

TOP = Path(__file__).resolve().parents[2]
CAME = Path(os.environ.get("HYPERDRAFT_PICTURES", TOP)) / "assets/card_art/depths/fleet"  # orders: docs/cards/orders/depths-boats.json
HULLS = TOP / "frontend/src/table/games/depths/hulls"
FIGURES = HULLS / "hulls.json"
SUB, SHIP, FLIES = "sub", "ship", "flies"
# Its length against an ordinary boat's, and how it lies when it is up: a submarine with its deck just out, a ship on two thirds of her hull, an aircraft over the waves.
BOATS: dict[str, tuple[float, str]] = {
    "u_boat_wolf_cub": (0.46, SUB), "pack_runner": (0.78, SUB), "echo_repeater": (0.68, SUB), "coastal_raider": (0.76, SHIP), "iron_coffin_veteran": (1.06, SUB), "frogman_squad": (0.9, SUB),
    "bottom_crawler_probe": (0.52, SUB), "diesel_whisper": (0.8, SUB), "decoy_buoy": (0.54, SUB), "pilot_cadet": (0.58, SUB), "u_class_stalker": (0.86, SUB),
    "wolf_at_the_door": (1.26, SUB), "saber_strike_drone": (0.46, FLIES), "patrol_bomber": (0.56, FLIES), "escort_frigate": (0.68, SHIP), "light_carrier_shoho": (0.92, SHIP),
    "heavy_cruiser_escort": (0.94, SHIP), "fleet_carrier_hiryu": (1.16, SHIP), "coastguard_cutter": (1.0, SHIP), "anti_sub_drone": (0.44, SUB), "salvage_diver": (0.8, SUB),
    "submersion_veteran": (0.78, SUB), "black_sea_veteran": (0.9, SUB), "steam_pinnace": (1.0, SUB),
}
LINE = {SUB: 0.3, SHIP: 0.5, FLIES: None}  # how far down the hull (without what stands on it) the water cuts it


def near(of: np.ndarray, reach: int, how: Callable) -> np.ndarray:
    """What `how` makes of every point and those up to `reach` beside it."""
    for axis in (0, 1):
        pad = [(reach, reach) if k == axis else (0, 0) for k in (0, 1)]
        wide, n = np.pad(of, pad, mode="edge"), of.shape[axis]
        out = np.take(wide, range(n), axis)
        for by in range(1, 2 * reach + 1):
            out = how(out, np.take(wide, range(by, by + n), axis))
        of = out
    return of


def around(mask: np.ndarray, reach: int) -> np.ndarray:
    """How many of the points up to `reach` beside each are in it."""
    return near(mask.astype(int), reach, np.add)


def main_part(mask: np.ndarray, step: int = 8) -> np.ndarray:
    """The largest connected part of it, looked for coarsely: a wire that breaks off for a few points still belongs to the boat."""
    h, w = -(-mask.shape[0] // step), -(-mask.shape[1] // step)
    coarse = np.zeros((h * step, w * step), bool)
    coarse[: mask.shape[0], : mask.shape[1]] = mask
    small = coarse.reshape(h, step, w, step).any(axis=(1, 3))
    part, best, n = np.zeros((h, w), int), (0, 0), 0
    for start in zip(*np.nonzero(small)):
        if part[start]:
            continue
        n, todo, size = n + 1, [start], 0
        part[start] = n
        while todo:
            y, x = todo.pop()
            size += 1
            for near in ((y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)):
                if 0 <= near[0] < h and 0 <= near[1] < w and small[near] and not part[near]:
                    part[near] = n
                    todo.append(near)
        best = max(best, (size, n))
    return np.kron(part == best[1], np.ones((step, step), bool))[: mask.shape[0], : mask.shape[1]]


def came(key: str) -> Path | None:
    return next((p for p in (CAME / f"{key}{end}" for end in (".png", ".webp")) if p.exists()), None)


def cut(picture: Path) -> Image.Image:
    """The boat alone. What differs from the ground is boat; ground that shows between masts and wires goes too; and the light of the ground is taken out of its edge."""
    rgb = np.asarray(Image.open(picture).convert("RGB")).astype(float)
    edge = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    ground = np.median(edge, axis=0)
    if np.abs(edge - ground).max(axis=1).mean() > 14:
        sys.exit(f"{picture.name}: its ground is not one flat colour")
    far = np.sqrt(((rgb - ground) ** 2).sum(axis=2))
    plain = far < 16
    plain &= around(plain, 2) >= 6  # a pale speck in the paint is no hole, a gap between two rails is
    # Where boat and ground meet, a point is as much boat as it is as far from the ground's colour as the boat is there: a wire is half of each, and stood in a white seam.
    most = near(far, 3, np.maximum)
    alpha = np.where(around(plain, 2) > 0, np.clip((far - 8) / np.maximum(most - 8, 24), 0, 1), 1.0)
    alpha[plain] = 0
    alpha[~main_part(alpha > 0.4)] = 0  # specks beside it
    a = alpha[..., None]
    own = np.where(a > 0.04, (rgb - ground * (1 - a)) / np.maximum(a, 0.04), 0)
    out = Image.fromarray(np.dstack([np.clip(own, 0, 255), alpha * 255]).astype("uint8"), "RGBA")
    return out.crop(Image.fromarray((alpha * 255).astype("uint8")).point(lambda v: 255 * (v > 24)).getbbox())


def measured(boat: Image.Image, long: float, lies: str) -> tuple[Image.Image, dict]:
    w = min(900, max(320, round(long * 760)))
    boat = boat.resize((w, round(w * boat.height / boat.width)), Image.LANCZOS)
    full = np.asarray(boat)[..., 3] > 128
    h = full.shape[0]
    wide = full.sum(axis=1)
    hull = np.flatnonzero(wide > 0.5 * wide.max())  # rows as long as a hull is, and no tower
    first, last = hull[0] / h, (hull[-1] + 1) / h
    mid, share = (first + last) / 2, LINE[lies]
    parts = [full[:, round(i * w / 8):round((i + 1) * w / 8)].any(axis=1) for i in range(8)]
    ends = [np.flatnonzero(p) if p.any() else np.array([round(mid * h)]) for p in parts]
    return boat, {"w": w, "h": h, "long": long, "mid": round(mid, 3), "line": round(first + (last - first) * share, 3) if share is not None else round(last + 0.3, 3),
                  "top": [round(e[0] / h, 3) for e in ends], "foot": [round((e[-1] + 1) / h, 3) for e in ends]}


def sheet(to: Path, figures: dict, only: dict[str, Image.Image] | None = None) -> None:
    keys = [k for k in figures if only is None or k in only]
    across, cw, ch = 5, 500, 250
    page = Image.new("RGB", (cw * across, ch * -(-len(keys) // across)), (38, 96, 112))
    draw, font = ImageDraw.Draw(page), ImageFont.load_default(15)
    for i, key in enumerate(keys):
        x, y, f = i % across * cw, i // across * ch, figures[key]
        boat = (only or {}).get(key) or Image.open(HULLS / f"{key}.webp").convert("RGBA")
        w = max(8, round(f["long"] * 230))
        boat = boat.resize((w, max(4, round(w * f["h"] / f["w"]))))
        line = f["line"] if f["line"] is not None else f["mid"] - 0.12
        draw.line([x + 4, y + 130, x + cw - 4, y + 130], fill=(150, 210, 210))
        page.paste(boat, (x + 10, round(y + 130 - line * boat.height)), boat)
        dark = Image.new("RGBA", boat.size, (4, 12, 18, 255)).resize((round(w * 0.6), max(3, round(boat.height * 0.6))))
        page.paste(dark, (x + cw - 10 - dark.width, y + 175 - dark.height // 2), boat.resize(dark.size))
        draw.text((x + 6, y + 4), f"{key}  {f['long']}", fill="white", font=font)
        draw.rectangle([x, y, x + cw, y + ch], outline=(20, 50, 60))
    page.save(to)


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("keys", nargs="*"), p.add_argument("--sheet", type=Path), p.add_argument("--look", type=Path)
    args = p.parse_args()
    figures = json.loads(FIGURES.read_text())
    if args.sheet:
        return sheet(args.sheet, figures)
    here = {k: p for k in args.keys or BOATS if (p := came(k))}
    prints = {k: hashlib.sha1(p.read_bytes()).hexdigest()[:10] for k, p in here.items()}
    made = {}
    for key, print_ in prints.items():
        if not args.keys and figures.get(key, {}).get("of") == print_:
            continue
        if here[key].stat().st_size < 1000:
            sys.exit(f"{key}: only its pointer is here (git lfs pull)")
        made[key], figures[key] = measured(cut(here[key]), *BOATS[key])
        figures[key]["of"] = print_
    if args.look:
        return sheet(args.look, figures, made)
    for key, boat in made.items():
        boat.save(HULLS / f"{key}.webp", quality=88, method=6)
        print(key, {k: figures[key][k] for k in ("w", "h", "long", "mid", "line")})
    if made:
        FIGURES.write_text(json.dumps(figures, separators=(",", ":")))


if __name__ == "__main__":
    main()
