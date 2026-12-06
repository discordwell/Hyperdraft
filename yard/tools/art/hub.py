#!/usr/bin/env python3
"""The pixel work of the hub's composites (hub.ts, hubspots.ts); every number comes from catalog/B/hub.json.

  hub.py guides HUB.json RAW_DIR          parts/map.harrow.guide.png and parts/office.base.guide.png: flat layout plans
                                          drawn from the design's polygons, passed to the map's and the office's calls
  hub.py tilerefs HUB.json RAW_DIR KEY    parts/<stem>.tileref.<n>.png: each tile's part of the whole, enlarged to the canvas
  hub.py compose HUB.json RAW_DIR KEY     the composite's raw image (raw/B/<file>.png) from its parts
  hub.py compose HUB.json RAW_DIR all     every composite whose parts are all there

Composites (hub.json `composites`):
- tiled (the map, the office): the whole, cut to 16:10 from the canvas's middle rows and enlarged to the size, is the
  colour and the layout; each tile, registered onto it by optical flow, gives its detail (the tile less its own blur),
  feathered into its neighbours where they overlap. With `key`, the pixels near that colour become clear.
- lights (the map's per act): the act's night painting, registered onto the whole, keeps only its lit points inside the
  act's regions, enlarged to the size with a soft glow, on a clear layer.
- glass (the door's visitors): the painted figure, blurred and softened as if behind frosted glass, set into the door
  glass's box, its head near the top.
Nothing is written over a painted part; each composite's raw image is made again from its parts.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GUIDE_SKY = "#CFE3BE"
GUIDE_LAKE = "#1F6E82"


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def load(spec_path):
    return json.loads(Path(spec_path).read_text())


# ---------------------------------------------------------------------------------------------------------------
# Guides.

def map_guide(spec, out):
    """The design's map as a flat plan on the 1536 x 1024 canvas, its 16:10 area in the middle rows."""
    W, H = spec["canvas"]
    cut = spec["cutRows"]
    mh = H - 2 * cut
    d = spec["design"]["map/harrow"]
    col = spec["colours"]

    def P(x, y):
        return (x * W, cut + y * mh)

    im = Image.new("RGB", (W, H), GUIDE_SKY)
    dr = ImageDraw.Draw(im)
    # land: a neutral under the districts, then the lake along the bottom eighth
    dr.rectangle([0, P(0, 0.07)[1], W, P(0, 0.88)[1]], fill="#6F6A62")
    dr.rectangle([0, P(0, 0.88)[1], W, H], fill=GUIDE_LAKE)
    for did, dd in d["districts"].items():
        dr.polygon([P(*p) for p in dd["poly"]], fill=col[did]["fill"])
    # each district's accent: blocks of its second colour, a texture of roofs or lawns, inside its polygon
    rng = np.random.default_rng(7)
    for did, dd in d["districts"].items():
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon([P(*p) for p in dd["poly"]], fill=255)
        m = np.array(mask) > 0
        ys, xs = np.nonzero(m)
        second = col[did]["second"]
        n = int(m.sum() / 2600)
        for _ in range(n):
            i = rng.integers(len(xs))
            x, y = xs[i], ys[i]
            w, h = rng.integers(10, 26), rng.integers(7, 15)
            if m[min(H - 1, y + h), min(W - 1, x + w)]:
                dr.rectangle([x, y, x + w, y + h], fill=second)
    lm = d["landmarks"]
    dark = "#24202A"
    # the viaduct: a heavy dark line of arches
    via = [P(*p) for p in lm["kessler_viaduct"]["line"]]
    dr.line(via, fill=dark, width=14)
    for (x0, y0), (x1, y1) in zip(via, via[1:]):
        for t in np.linspace(0.1, 0.9, 4):
            cx, cy = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            dr.arc([cx - 18, cy - 4, cx + 18, cy + 30], 180, 360, fill=dark, width=5)
    # the trench: a wide ochre cut with an indigo shadow
    cut_line = [P(*p) for p in lm["crown_line"]["line"]]
    dr.line(cut_line, fill="#2E3478", width=46)
    dr.line(cut_line, fill="#D9BC58", width=26)
    # Pier Nine: a long grey pier into the lake, two short ones beside it, cranes as dark marks
    px, py = P(*lm["pier_nine"]["line"][0])
    qx, qy = P(*lm["pier_nine"]["line"][1])
    dr.rectangle([px - 12, py, qx + 12, qy + 40], fill="#8C9290")
    for off in (-110, 110):
        dr.rectangle([px + off - 8, P(0, 0.86)[1], px + off + 8, P(0, 0.93)[1]], fill="#8C9290")
    for k in range(3):
        cy = py + 20 + k * 28
        dr.line([(px + 12, cy), (px + 44, cy - 30)], fill=dark, width=5)

    def mark(name, kind, r=12, fill=dark):
        x, y = P(*lm[name]["at"])
        if kind == "tower":
            dr.rectangle([x - r * 0.4, y - r * 3.2, x + r * 0.4, y + r], fill=fill)
            dr.rectangle([x - r * 0.8, y - r * 2.4, x + r * 0.8, y - r * 1.6], fill="#ECE4CC")
        elif kind == "dome":
            dr.pieslice([x - r * 1.6, y - r * 1.6, x + r * 1.6, y + r * 1.6], 180, 360, fill=fill)
            dr.rectangle([x - r * 2.4, y, x + r * 2.4, y + r * 1.2], fill="#ECE4CC")
        elif kind == "round":
            dr.ellipse([x - r, y - r, x + r, y + r], fill=fill)
        elif kind == "stilts":
            dr.ellipse([x - r, y - r * 2, x + r, y - r * 0.6], fill=fill)
            dr.line([(x - r * 0.7, y - r), (x - r, y + r)], fill=fill, width=3)
            dr.line([(x + r * 0.7, y - r), (x + r, y + r)], fill=fill, width=3)
        elif kind == "block":
            dr.rectangle([x - r, y - r * 0.8, x + r, y + r * 0.8], fill=fill)
        elif kind == "tall":
            dr.rectangle([x - r * 0.6, y - r * 2, x + r * 0.6, y + r], fill=fill)
        elif kind == "mouth":
            dr.pieslice([x - r * 1.4, y - r * 1.2, x + r * 1.4, y + r * 1.6], 180, 360, fill="#141428")

    mark("water_tower", "stilts", 12)
    mark("gasholder", "round", 18, "#4E5A6A")
    mark("ragman_loft", "block", 12, "#5A3A30")
    x, y = P(*lm["jungle"]["at"])
    dr.ellipse([x - 7, y - 7, x + 7, y + 7], fill="#F3E9A0")
    mark("anchor", "block", 10, "#3E5A44")
    mark("fish_market", "block", 16, "#6E7C78")
    x, y = P(*lm["bell_sign"]["at"])
    dr.ellipse([x - 11, y - 11, x + 11, y + 11], fill="#B98B2E")
    mark("ledger_building", "tall", 13, "#4A3A3A")
    mark("bank", "block", 14, "#E2DACB")
    mark("union_hall", "block", 13, "#5A4A3A")
    mark("sluice_gate", "block", 9, "#4A4A5A")
    mark("tunnel_mouth", "mouth", 16)
    mark("clock_tower", "tower", 16, "#E8E2D2")
    mark("athenaeum", "dome", 14, "#E6E0EC")
    mark("ashworth_house", "block", 15, "#F2EEF4")
    mark("hill_trolley", "block", 7, "#4A3E5A")
    # the switchback road up the hill, with its lamp posts as dots
    road = [P(0.74, 0.84), P(0.92, 0.74), P(0.70, 0.62), P(0.93, 0.50), P(0.72, 0.40), P(0.90, 0.30), P(0.80, 0.18)]
    dr.line(road, fill="#9A8CB2", width=4)
    for (x0, y0), (x1, y1) in zip(road, road[1:]):
        for t in np.linspace(0, 1, 7)[1:]:
            dr.ellipse([x0 + (x1 - x0) * t - 3, y0 + (y1 - y0) * t - 3, x0 + (x1 - x0) * t + 3, y0 + (y1 - y0) * t + 3], fill="#3A2E48")
    # the days off's buildings and the office's boot sign, as small distinct marks at their design spots
    for bid, b in d["buildings"].items():
        xs = [p[0] for p in b["poly"]]
        ys = [p[1] for p in b["poly"]]
        x, y = P((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)
        dr.rectangle([x - 9, y - 8, x + 9, y + 8], fill="#3A3434")
        dr.rectangle([x - 5, y - 14, x + 5, y - 8], fill="#C9A23C")
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)


def office_guide(spec, raw_dir, out):
    """The design's office as a flat plan, with the guide map shrunk onto the wall map's paper."""
    W, H = spec["canvas"]
    cut = spec["cutRows"]
    mh = H - 2 * cut
    hs = spec["design"]["office/base"]["hotspots"]

    def P(x, y):
        return (x * W, cut + y * mh)

    def box(name):
        p = hs[name]
        xs = [q[0] for q in p]
        ys = [q[1] for q in p]
        return min(xs), min(ys), max(xs), max(ys)

    def rect(b, fill):
        dr.rectangle([*P(b[0], b[1]), *P(b[2], b[3])], fill=fill)

    im = Image.new("RGB", (W, H), "#7E9A7C")  # sage wallpaper
    dr = ImageDraw.Draw(im)
    rect((0, 0.88, 1, 1.2), "#6A4A34")  # floorboards
    rect((0, -0.1, 1, 0.02), "#6E8A6C")  # the ceiling's edge
    x0, y0, x1, y1 = box("door")
    rect((x0, y0, x1, y1 + 0.04), "#5E3E2A")
    rect((x0 + 0.015, y0 + 0.05, x1 - 0.015, y0 + 0.38), "#DCDCD2")  # frosted glass
    rect((x0 + 0.035, y1 - 0.07, x1 - 0.035, y1 - 0.055), "#C9A23C")  # the letter slot
    rect((x1 + 0.012, 0.18, x1 + 0.018, 0.86), "#3E2A1E")  # the coat rack
    x0, y0, x1, y1 = box("wall_map")
    rect((x0, y0, x1, y1), "#E6DCC2")
    mp = Path(raw_dir) / "parts" / "map.harrow.guide.png"
    if mp.exists():
        m = Image.open(mp).convert("RGB").crop((0, cut, W, H - cut))
        a, b = P(x0 + 0.01, y0 + 0.015), P(x1 - 0.01, y1 - 0.015)
        im.paste(m.resize((int(b[0] - a[0]), int(b[1] - a[1])), Image.LANCZOS), (int(a[0]), int(a[1])))
    x0, y0, x1, y1 = box("calendar")
    rect((x0, y0, x1, y1), "#F0ECE0")
    rect((x0, y0, x1, y0 + 0.05), "#2E5A8A")
    x0, y0, x1, y1 = box("window")
    rect((x0, y0, x1, y1), "#6A4A34")
    t = 0.012
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    for bx in ((x0 + t, y0 + t, mx - t / 2, my - t / 2), (mx + t / 2, y0 + t, x1 - t, my - t / 2), (x0 + t, my + t / 2, mx - t / 2, y1 - t), (mx + t / 2, my + t / 2, x1 - t, y1 - t)):
        rect(bx, "#FF00FF")
    x0, y0, x1, y1 = box("cot")
    rect((x0, y0 + 0.06, x1, y0 + 0.16), "#7A7E84")  # blanket
    rect((x0, y0 + 0.16, x1, y1), "#3E4A3E")  # frame and shadow
    rect((x1 - 0.06, y0 + 0.04, x1 - 0.005, y0 + 0.09), "#E6E2D6")  # pillow
    # the desk: its top from the lamp to the telephone, its front below
    rect((0.16, 0.62, 0.73, 0.86), "#7A5638")
    rect((0.16, 0.86, 0.73, 1.2), "#5A3E28")
    x0, y0, x1, y1 = box("lamp_books")
    rect((x0 + 0.02, y0 + 0.02, x0 + 0.03, y1 - 0.02), "#8E9496")  # stem
    dr.pieslice([*P(x0, y0 - 0.02), *P(x0 + 0.06, y0 + 0.08)], 180, 360, fill="#2E8A4A")  # shade
    rect((x0 + 0.045, y0 + 0.1, x1, y1 - 0.02), "#4A3A5A")  # books
    rect(box("deck"), "#F0ECE0")
    rect((0.35, 0.645, 0.45, 0.725), "#2E6A44")  # the blotter, bare
    rect(box("notebook"), "#ECE6D4")
    rect(box("case_file"), "#D8B868")
    x0, y0, x1, y1 = box("telephone")
    rect((x0 + 0.02, y0, x0 + 0.035, y1 - 0.02), "#1E1E24")
    rect((x0 + 0.005, y1 - 0.03, x1 - 0.005, y1), "#1E1E24")
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)


# ---------------------------------------------------------------------------------------------------------------
# Tiles and composites.

def cut16x10(im, cut):
    w, h = im.size
    return im.crop((0, cut, w, h - cut))


def tilerefs(spec, raw_dir, key):
    c = spec["composites"][key]
    whole = cut16x10(Image.open(Path(raw_dir) / c["whole"]).convert("RGB"), spec["cutRows"])
    W, H = whole.size
    for (x, y, w, h), ref in zip(spec["tiles"], c["refs"]):
        part = whole.crop((round(x * W), round(y * H), round((x + w) * W), round((y + h) * H)))
        part.resize(tuple(spec["canvas"]), Image.LANCZOS).save(Path(raw_dir) / ref)
        print(ref)


def gray(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def blur(a, sigma):
    from scipy.ndimage import gaussian_filter
    if a.ndim == 2:
        return gaussian_filter(a, sigma)
    return np.stack([gaussian_filter(a[..., i], sigma) for i in range(a.shape[2])], axis=-1)


def local_norm(g, sigma=8):
    """Grey with its local mean taken off and its local contrast evened, so a night painting matches its dusk one."""
    from scipy.ndimage import gaussian_filter
    m = gaussian_filter(g, sigma)
    s = np.sqrt(gaussian_filter((g - m) ** 2, sigma)) + 0.02
    return (g - m) / s


def register(moving, fixed, down=2, norm=False):
    """Warps `moving` onto `fixed` (float RGB arrays of one size) by TV-L1 optical flow at 1/down size, on grey; with
    `norm`, grey locally normalized: plain grey sent the flow 50 px astray between the dusk map and its night repaints,
    while between a tile and its whole (one light) plain grey fits closer (95th percentile 4 px against 12)."""
    from skimage.registration import optical_flow_tvl1
    from skimage.transform import warp, resize
    h, w = fixed.shape[:2]
    small = (h // down, w // down)
    f = resize(gray(fixed), small, anti_aliasing=True)
    m = resize(gray(moving), small, anti_aliasing=True)
    if norm:
        f, m = local_norm(f), local_norm(m)
    v, u = optical_flow_tvl1(f, m, attachment=12, tightness=0.4, num_warp=8, num_iter=12)
    # A painting's flat wall has nothing to match, and its flow wanders: smooth it and cap it (the office's first
    # composite smeared the wall's strokes into ghost streaks where the flow ran 45 px on a plain wall).
    from scipy.ndimage import gaussian_filter
    v, u = gaussian_filter(v, 4), gaussian_filter(u, 4)
    mag = np.hypot(u, v)
    cap = 12 / down
    k = np.where(mag > cap, cap / np.maximum(mag, 1e-6), 1.0)
    v, u = v * k, u * k
    v = resize(v, (h, w)) * down
    u = resize(u, (h, w)) * down
    rr, cc = np.meshgrid(np.arange(h), np.arange(w), indexing="ij")
    out = np.stack([warp(moving[..., i], np.array([rr + v, cc + u]), mode="edge", order=1) for i in range(moving.shape[2])], axis=-1)
    return out, float(np.median(np.hypot(u, v))), float(np.percentile(np.hypot(u, v), 95))


def feather(h, w, x, y, W, H, ramp):
    """A tile's weight: 1 inside, falling to 0 over `ramp` px toward each edge that is not the picture's edge."""
    wy = np.ones(h)
    wx = np.ones(w)
    if y > 0:
        wy[:ramp] = np.linspace(0, 1, ramp)
    if y + h < H:
        wy[-ramp:] = np.minimum(wy[-ramp:], np.linspace(1, 0, ramp))
    if x > 0:
        wx[:ramp] = np.linspace(0, 1, ramp)
    if x + w < W:
        wx[-ramp:] = np.minimum(wx[-ramp:], np.linspace(1, 0, ramp))
    return np.outer(wy, wx)


def compose_tiled(spec, raw_dir, key, c, report):
    W, H = c["size"]
    cut = spec["cutRows"]
    whole = cut16x10(Image.open(Path(raw_dir) / c["whole"]).convert("RGB"), cut).resize((W, H), Image.LANCZOS)
    base = np.asarray(whole, dtype=np.float32) / 255
    sigma = spec.get("detailSigma", 3.0)
    low = blur(base, sigma)
    acc = np.zeros_like(base)
    wsum = np.zeros((H, W), dtype=np.float32)
    for (bx, by, bw, bh), tile in zip(spec["tiles"], c["tiles"]):
        x, y = round(bx * W), round(by * H)
        w, h = round((bx + bw) * W) - x, round((by + bh) * H) - y
        t = np.asarray(Image.open(Path(raw_dir) / tile).convert("RGB").resize((w, h), Image.LANCZOS), dtype=np.float32) / 255
        warped, med, p95 = register(t, base[y:y + h, x:x + w])
        detail = warped - blur(warped, sigma)
        # Trust a tile's detail only where its own colour, blurred, agrees with the whole's: where the tile painted
        # something else or its flow failed, the whole's own paint stays.
        diff = np.abs(blur(warped, 4) - blur(base[y:y + h, x:x + w], 4)).mean(-1)
        conf = np.clip(1 - (diff - 0.05) / 0.08, 0, 1)
        wt = feather(h, w, x, y, W, H, round(0.1 * min(W, H))) * blur(conf, 3)
        acc[y:y + h, x:x + w] += detail * wt[..., None]
        wsum[y:y + h, x:x + w] += wt
        report.append({"tile": tile, "flow_median_px": round(med, 2), "flow_p95_px": round(p95, 2), "trusted": round(float(conf.mean()), 3)})
    detail = acc / np.maximum(wsum, 1e-6)[..., None]
    out = np.clip(low + detail * np.clip(wsum, 0, 1)[..., None] + (base - low) * (1 - np.clip(wsum, 0, 1))[..., None], 0, 1)
    rgb = (out * 255 + 0.5).astype(np.uint8)
    if "key" in c:
        k = np.array(hexrgb(c["key"]), dtype=np.float32)
        dist = np.sqrt(((rgb.astype(np.float32) - k) ** 2).sum(-1))
        alpha = np.clip((dist - 60) / 60, 0, 1)
        # the panes: big enclosed key areas only, so a stray magenta stroke elsewhere stays
        from scipy.ndimage import label, binary_opening
        keyed = binary_opening(dist < 90, iterations=2)
        lab, n = label(keyed)
        sizes = np.bincount(lab.ravel())
        big = np.isin(lab, [i for i in range(1, n + 1) if sizes[i] > 0.002 * W * H])
        a = np.where(big, 0.0, 1.0)
        a = np.minimum(np.maximum(a, alpha), 1.0)
        # despill: the fringe left by the key keeps no magenta cast
        r, g, b = rgb[..., 0].astype(np.float32), rgb[..., 1].astype(np.float32), rgb[..., 2].astype(np.float32)
        spill = np.maximum(0, np.minimum(r, b) - g)
        edge = (a < 1) | (blur(big.astype(np.float32), 2) > 0.01)
        r = np.where(edge, r - spill * 0.9, r)
        b = np.where(edge, b - spill * 0.9, b)
        rgba = np.dstack([np.clip(r, 0, 255), g, np.clip(b, 0, 255), a * 255]).astype(np.uint8)
        report.append({"keyed_share": round(float(big.mean()), 4)})
        return Image.fromarray(rgba, "RGBA")
    return Image.fromarray(rgb, "RGB")


def tophat(L, size):
    from scipy.ndimage import grey_opening
    return L - grey_opening(L, size=(size, size))


def region_mask(spec, regions, w, h):
    spots = spec.get("spots", {}).get("map/harrow")
    src = spots if spots else None
    d = spec["design"]["map/harrow"]
    m = Image.new("L", (w, h), 0)
    dr = ImageDraw.Draw(m)
    for did in regions["districts"]:
        poly = src["districts"][did] if src else d["districts"][did]["poly"]
        dr.polygon([(x * w, y * h) for x, y in poly], fill=255)
    for pid in regions["partial"]:
        poly = src["partial"][pid] if src else d["partial"][pid]
        dr.polygon([(x * w, y * h) for x, y in poly], fill=255)
    for x, y, bw, bh in regions["boxes"]:
        dr.rectangle([x * w, y * h, (x + bw) * w, (y + bh) * h], fill=255)
    return np.asarray(m.filter(ImageFilter.MaxFilter(9)), dtype=np.float32) / 255


def compose_lights(spec, raw_dir, key, c, report):
    W, H = c["size"]
    cut = spec["cutRows"]
    whole = np.asarray(cut16x10(Image.open(Path(raw_dir) / c["whole"]).convert("RGB"), cut), dtype=np.float32) / 255
    night = np.asarray(cut16x10(Image.open(Path(raw_dir) / c["night"]).convert("RGB"), cut), dtype=np.float32) / 255
    warped, med, p95 = register(night, whole, norm=True)
    h, w = warped.shape[:2]
    L = gray(warped)
    th = tophat(L, 9)
    bright = np.clip((L - 0.45) / 0.35, 0, 1)
    # A light is what the night lit and the dusk did not: white smoke, white stone and pale paper are bright in both
    # (the first lights layers kept the Flats' chimney smoke and the Hill's white fronts as lights).
    gain = (L + 0.02) / (gray(whole) + 0.02)
    # ...or what the night turned warm: a clock face pale at dusk and lamp-yellow at night.
    warm = lambda a: (a[..., 0] + a[..., 1]) / 2 - a[..., 2]
    warmer = warm(warped) - warm(whole)
    lit = np.maximum(np.clip((gain - 0.95) / 0.35, 0, 1), np.clip((warmer - 0.12) / 0.15, 0, 1))
    core = np.clip((th - 0.10) / 0.25, 0, 1) * bright * lit * region_mask(spec, c["regions"], w, h)
    report.append({"night": c["night"], "flow_median_px": round(med, 2), "flow_p95_px": round(p95, 2), "lit_share": round(float((core > 0.2).mean()), 5)})
    # colour: the night's own, lifted toward white at the centre of each light
    col = np.clip(warped * 1.15 + 0.08, 0, 1)
    big = lambda a: np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), dtype=np.float32) / 255
    a_core = big(core)
    rgb = big(col)
    glow = blur(a_core, 10) * 1.8
    a = np.clip(np.maximum(a_core, np.clip(glow, 0, 0.55)), 0, 1)
    rgba = np.dstack([rgb, a])
    return Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA")


def compose_glass(spec, raw_dir, key, c, report):
    if c["size"] is None:
        raise SystemExit(f"{key}: the door glass is not measured yet (hubspots.ts office/base doorGlass)")
    W, H = c["size"]
    fig = Image.open(Path(raw_dir) / c["part"]).convert("RGBA")
    box = fig.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    fig = fig.crop(box)
    # the figure from the head to the waist fills the pane from a tenth below its top down past its foot, its shoulders
    # running off the pane's sides as a body close behind a door's glass would (the first look, fitted to the pane's
    # width, stood the heads in the pane's lower half)
    s = 0.85 * H / fig.height
    fig = fig.resize((max(1, round(fig.width * s)), max(1, round(fig.height * s))), Image.LANCZOS)
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    canvas.paste(fig, ((W - fig.width) // 2, round(0.16 * H)), fig)
    a = np.asarray(canvas, dtype=np.float32) / 255
    rgb, al = a[..., :3], a[..., 3]
    # frosted: blurred, its colours greyed and darkened toward a shadow, its alpha softened
    # blurred enough that a face is only light and dark, the hair, hat and shoulders still the person's
    r = max(2.0, 0.035 * W)
    al_b = blur(al, r)
    pre = blur(rgb * al[..., None], r)
    rgb_b = pre / np.maximum(al_b, 1e-4)[..., None]
    g = gray(rgb_b)[..., None]
    rgb_b = np.clip((rgb_b * 0.4 + g * 0.6) * 0.5, 0, 1)
    out = np.dstack([rgb_b, np.clip(al_b * 0.78, 0, 1)])
    report.append({"glass": key, "size": [W, H], "scale": round(s, 3)})
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), "RGBA")


KINDS = {"tiled": compose_tiled, "lights": compose_lights, "glass": compose_glass}


def compose(spec, raw_dir, key):
    keys = list(spec["composites"]) if key == "all" else [key]
    for k in keys:
        c = spec["composites"][k]
        parts = [c[p] for p in ("whole", "night", "part") if p in c] + c.get("tiles", [])
        missing = [p for p in parts if not (Path(raw_dir) / p).exists()]
        if missing:
            print(json.dumps({"key": k, "skipped": "parts missing", "missing": missing}))
            if key != "all":
                raise SystemExit(1)
            continue
        if c["kind"] == "glass" and c["size"] is None:
            print(json.dumps({"key": k, "skipped": "door glass not measured"}))
            continue
        report = []
        im = KINDS[c["kind"]](spec, raw_dir, k, c, report)
        out = Path(raw_dir) / c["out"]
        im.save(out)
        print(json.dumps({"key": k, "out": str(out), "size": list(im.size), "mode": im.mode, "report": report}))


def main():
    cmd, spec_path, raw_dir, *rest = sys.argv[1:]
    spec = load(spec_path)
    raw = Path(raw_dir)
    if cmd == "guides":
        map_guide(spec, raw / "parts" / "map.harrow.guide.png")
        office_guide(spec, raw, raw / "parts" / "office.base.guide.png")
        print("guides written")
    elif cmd == "tilerefs":
        tilerefs(spec, raw, rest[0])
    elif cmd == "compose":
        compose(spec, raw, rest[0])
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
