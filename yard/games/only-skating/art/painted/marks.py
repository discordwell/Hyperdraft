#!/usr/bin/env python3
"""What each of the four gods leaves on Scuff, taken out of her sheets with all of it on her (RAW/gods-N.png, the same as her own but for
that) and told apart by what it is and where it sits, so that each lies over her by itself while she has it:

  python3 marks.py RAW [--look FILE]

the Kick (flip) blackens her eyes, the Catch (hands) draws out her fingers, the Carver (spin) cracks one arm, the Scab (grind) crusts an
elbow and a knee. Written: cutouts/scuff-<kind>.webp, one picture a god with only what is his, and the rows "scuff-<kind>" that
lay.py adds to client/skin/cutouts/sheets.ts (`MARKS`): each pose where it lies, and her own foot in it, so that it is moved as she is.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from cut import bleed, cuts

HERE = Path(__file__).resolve().parent
KINDS = ("spin", "grind", "hands", "flip")
LUM = np.array([.3, .59, .11])


def aligned(was, new, got, pad=48):
    """`new` with each figure moved to where it stands in `was`: painted anew, one of them may have slid a little by itself."""
    a, b = (np.asarray(i).astype(float) for i in (was, new)); out = b.copy(); H, W = a.shape[:2]; owner = np.full((H, W), -1); far = np.full((H, W), 1e9); g = lambda q: q[..., :3].mean(-1) * (q[..., 3] > 128)
    for i, (*_, m) in enumerate(got):
        d = ndimage.distance_transform_edt(~(m & (a[..., 3] > 24))); near = d < far; owner[near] = i; far[near] = d[near]
    for i, (x0, y0, x1, y1, m) in enumerate(got):
        X0, Y0, X1, Y1 = max(0, x0 - pad), max(0, y0 - pad), min(W, x1 + pad), min(H, y1 + pad); p, q = (g(a) * m)[Y0:Y1, X0:X1], g(b)[Y0:Y1, X0:X1]
        f = np.fft.ifft2(np.fft.fft2(p - p.mean()) * np.conj(np.fft.fft2(q - q.mean()))).real; dy, dx = np.unravel_index(f.argmax(), f.shape); dy, dx = (dy - f.shape[0] if dy > f.shape[0] // 2 else dy), (dx - f.shape[1] if dx > f.shape[1] // 2 else dx)
        if max(abs(dx), abs(dy)) > pad: dx = dy = 0
        out[owner == i] = np.roll(b, (dy, dx), (0, 1))[owner == i]
    return out, owner


def pieces(on, least):
    """The pieces of a mask that are large enough to be meant."""
    lab, n = ndimage.label(on, np.ones((3, 3))); size = ndimage.sum_labels(on, lab, range(1, n + 1)); return np.isin(lab, [i + 1 for i, s in enumerate(size) if s >= least])


def told_apart(a, b, mine):
    """For one of her figures: where on the sheet each god's change is. `a` her as she is, `b` her with all of it, `mine` where she stands."""
    clear, there = a[..., 3] < 60, b[..., 3] > 140; soft = lambda q: ndimage.gaussian_filter(q, (1, 1, 0)); A, B = soft(a[..., :3]), soft(b[..., :3])
    la, lb = (A * LUM).sum(-1), (B * LUM).sum(-1); grey = B.max(-1) - B.min(-1); hue = A.max(-1) - A.min(-1); far = np.abs(A - B).max(-1)
    changed = mine & there & (clear | (far > 26)); ys, xs = np.where(mine & ~clear); top, foot = ys.min(), ys.max(); tall = foot - top
    # Old stone: pale and without colour where she had cloth.
    pale = changed & (grey < 44) & (lb > 70) & (clear | (far > 20) & (lb > la + 4)); full = ndimage.uniform_filter(pale.astype(float), 13) > .22
    crust = pieces(ndimage.binary_closing(pale & full, iterations=5), .0016 * tall * tall); crust = ndimage.binary_fill_holes(ndimage.binary_dilation(crust, iterations=4)) & there & (ndimage.uniform_filter((far > 16).astype(float), 9) > .3)
    # No stone on her face, her helmet or a hand.
    lab, n = ndimage.label(crust); flesh = ~clear & (A[..., 0] > A[..., 2] + 40) & (la > 92)
    for i, box in enumerate(ndimage.find_objects(lab), 1):
        on = lab[box] == i
        if flesh[box][on].mean() > .45 or on.sum() < .0016 * tall * tall: crust[box] &= ~on
    dark = changed & ~crust & (lb < 74) & (lb < la - 12) | changed & clear & ~crust
    # Skin: what is warm and light on her, in pieces as large as a hand or a face; the face is the one under her goggles, so the highest that has eyes in it.
    skin = ~clear & (A[..., 0] > A[..., 2] + 34) & (A[..., 0] > A[..., 1] + 12) & (la > 86); near = ndimage.binary_dilation(skin, iterations=3)
    # Her fingers: whatever is where there was nothing, and what is dark on the skin right beside it.
    beyond = pieces(changed & clear & ~crust, 14); hand = ndimage.binary_dilation(beyond, iterations=max(6, round(tall * .055))) & changed & ~crust & (near | clear | beyond); hand = pieces(hand, 14)
    # Her eyes: small, black, with skin round them, and no hand beside.
    eyes = np.zeros_like(dark); lab, n = ndimage.label(ndimage.binary_dilation(changed & (lb < 62) & (lb < la - 10) & ~hand & ~crust, iterations=1))
    for i, box in enumerate(ndimage.find_objects(lab), 1):
        on = lab[box] == i; size = on.sum(); y0, x0 = max(0, box[0].start - 5), max(0, box[1].start - 5); ring = np.s_[y0:box[0].stop + 5, x0:box[1].stop + 5]
        if size < 8 or size > .0045 * tall * tall or max(on.shape) > .085 * tall: continue
        if skin[ring].mean() > .3 and (box[0].start - top) < .62 * tall and not ndimage.binary_dilation(hand, iterations=14)[box].any(): eyes[box] |= on
    cracks = pieces(dark & ~hand & ~ndimage.binary_dilation(eyes, iterations=3) & ~near | dark & ~hand & near & ~ndimage.binary_dilation(eyes, iterations=4), 26)
    return {"spin": cracks, "grind": crust, "hands": hand, "flip": eyes}


def main(raw, out, look=None):
    fig = json.loads((HERE / "plan.json").read_text())["figures"]["scuff"]; unit = fig["unit"]; drawn = {k: [] for k in KINDS}; seen = []
    for n, sheet in enumerate(fig["sheets"], 1):
        new = raw / f"gods-{n}.png"
        if not new.exists(): continue
        was = Image.open(raw.parent.parent / sheet["file"]).convert("RGBA"); got = cuts(was, len(sheet["poses"]), sheet.get("rows", 1)); a = np.asarray(was).astype(float); b, owner = aligned(was, Image.open(new).convert("RGBA").resize(was.size), got); k = 1 / sheet.get("size", 1)
        whole = Image.new("RGBA", was.size, (150, 154, 166, 255)); whole.alpha_composite(was)
        for i, (pose, (x0, y0, x1, y1, mask)) in enumerate(zip(sheet["poses"], got)):
            part = a[y0:y1, x0:x1, 3] * mask[y0:y1, x0:x1]; h, w = part.shape; low = np.where((part[-max(4, h // 14):] > 128).any(0))[0]; foot = [(low.min() + low.max() + 1) / 2, float(h)]
            if pose in sheet.get("foot", {}): foot = [sheet["foot"][pose][0] * w, sheet["foot"][pose][1] * h]
            for kind, on in told_apart(a, b, owner == i).items():
                if not on.any(): continue
                ys, xs = np.where(ndimage.binary_dilation(on, iterations=3)); X0, Y0, X1, Y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
                soft = np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(on, iterations=1).astype(float), .9) * 1.25, 0, 1) * np.minimum(1, b[..., 3] / 200); px = np.dstack([b[..., :3], soft * 255])[Y0:Y1, X0:X1]; im = Image.fromarray(bleed(px.clip(0, 255).astype("uint8")))
                whole.alpha_composite(im, (int(X0), int(Y0))); size = (max(1, round(im.width * k)), max(1, round(im.height * k))); drawn[kind].append((pose, im.resize(size, Image.LANCZOS), ((x0 + foot[0] - X0) * k, (y0 + foot[1] - Y0) * k)))
                # The golden board is over her wide side to us: of this one only the hand goes over it, and nothing of the wooden one's wheels.
                if (kind, pose) == ("hands", "raises"):
                    _, one, (fx, fy) = drawn[kind][-1]; box = tuple(round(v * s) for v, s in zip((0, .056, .29, .245), one.size * 2)); drawn[kind].append(("golden", one.crop(box), (fx - box[0], fy - box[1])))
        seen.append(whole.convert("RGB"))
    rows = []
    for kind, poses in drawn.items():
        if not poses: continue
        x = y = shelf = 0; at = {}; most = 1024
        for pose, im, _ in sorted(poses, key=lambda q: -q[1].height):
            if x + im.width + 8 > most: x, y, shelf = 0, y + shelf, 0
            at[pose] = (x + 4, y + 4); x += im.width + 8; shelf = max(shelf, im.height + 8)
        page = Image.new("RGBA", (most, y + shelf))
        for pose, im, _ in poses: page.paste(im, at[pose])
        page.save(out / f"scuff-{kind}.webp", quality=84, method=5, alpha_quality=92, exact=True)
        rows.append(f"  {kind}: {{ wide: {most}, high: {y + shelf}, unit: {unit}, cuts: {{ " + ", ".join(f"{json.dumps(p)}: [{at[p][0]}, {at[p][1]}, {im.width}, {im.height}, {fx:.1f}, {fy:.1f}, 0, 0]" for p, im, (fx, fy) in poses) + " } },")
        print(kind, len(poses), "poses,", (out / f"scuff-{kind}.webp").stat().st_size // 1024, "KB")
    if look and seen:
        cols = 2; s = Image.new("RGB", (seen[0].width * cols, seen[0].height * ((len(seen) + 1) // cols)))
        for i, im in enumerate(seen): s.paste(im, (i % cols * im.width, i // cols * im.height))
        s.thumbnail((3000, 4000)); s.save(look, quality=88)
    return "\n/** What each god leaves on her (art/painted/marks.py), by his kind of trick: the poses it is seen in. */\nexport const MARKS: Readonly<Partial<Record<string, Sheet>>> = {\n" + "\n".join(rows) + "\n};\n"


if __name__ == "__main__":
    from lay import OUT
    main(Path(sys.argv[1]).resolve(), OUT, sys.argv[sys.argv.index("--look") + 1] if "--look" in sys.argv else None)
