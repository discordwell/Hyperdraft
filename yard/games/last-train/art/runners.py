"""Cut the heeler's idle painting into one body and four moving legs.

The line below is the closed underside of the idle painting. The body keeps the
paint above it, while each leg owns the pixels below it. The two far legs come
from the connected paint components in the supplied close-up. The near legs
use broad polygons because their shoulders disappear into the coat.
"""
from pathlib import Path
import json
import numpy as np
from scipy.ndimage import binary_closing, binary_dilation, binary_fill_holes, distance_transform_edt, label
from PIL import Image, ImageDraw

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
OUT = ART / "gear"

UNDERSIDE = [
    (356, 408), (362, 435), (372, 456), (388, 476), (404, 494),
    (420, 506), (432, 513), (460, 525), (490, 532), (535, 534),
    (576, 535), (618, 533), (660, 531), (700, 520), (740, 503),
    (765, 488), (790, 481), (828, 491), (862, 500), (898, 494),
    (928, 462), (946, 420), (948, 395),
]

LEG_POLYGONS = {
    # The two near legs have a generous shoulder. It is hidden by the body at
    # rest, and the weights in runner.ts keep that shoulder at the fixed hip.
    "nearFore": [(535, 390), (690, 380), (715, 460), (680, 535), (650, 616),
                  (450, 616), (455, 555), (500, 475), (520, 420)],
    "nearHind": [(805, 330), (915, 325), (970, 390), (1035, 500), (1045, 616),
                  (855, 616), (810, 540), (790, 445)],
}

LEG_SEEDS = {
    "farFore": ((330, 530), (390, 490)),
    "farHind": ((720, 575), (780, 520)),
}


def polygon_mask(size, points):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return np.asarray(m, dtype=bool)


def line_y(width):
    """The underside y at each x, held at the end points outside the curve."""
    out = np.empty(width, dtype=float)
    pts = np.asarray(UNDERSIDE, dtype=float)
    for x in range(width):
        if x <= pts[0, 0]:
            out[x] = pts[0, 1]
        elif x >= pts[-1, 0]:
            out[x] = pts[-1, 1]
        else:
            j = int(np.searchsorted(pts[:, 0], x))
            x0, y0 = pts[j - 1]
            x1, y1 = pts[j]
            out[x] = y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return out


def nearest_non_ink(im):
    alpha = im[..., 3] > 0
    ink = (im[..., :3].mean(axis=2) < 70) & alpha
    _, indices = distance_transform_edt(ink, return_distances=True, return_indices=True)
    return im[indices[0], indices[1], :3]


def clean_body(im):
    h, w = im.shape[:2]
    alpha = im[..., 3] > 0
    yline = line_y(w)
    yy, xx = np.mgrid[0:h, 0:w]
    # The boot, spur and left end of the mouth are left whole. The short
    # exception is bounded so the first fore paw cannot leak into the body.
    boot_spur = ((xx < 300) & (yy < 475)) | ((xx >= 300) & (xx < 330) & (yy < 470))
    # Everything in the lower/right side of the closed line belongs to a moving
    # leg. The line itself is added below, so four pixels of its outside edge
    # are allowed to remain opaque.
    keep = boot_spur | (yy <= yline[xx])
    body = im.copy()
    body[..., 3] = np.where(alpha & keep, im[..., 3], 0)

    # The old leg contours cut through the coat above the line. Replace only
    # dark ink there with the neighbouring flat fur colour, with no blur.
    # The anti-aliased purple edge is part of the old leg contour too. Grow the
    # dark core before rubbing so no dotted half-line survives in the body.
    ink_core = (im[..., :3].mean(axis=2) < 82) & (im[..., 3] > 0)
    ink = binary_dilation(ink_core, iterations=3)
    # Pick genuinely flat neighbouring fur, rather than a dark painted shadow
    # or the anti-aliased edge we are removing.
    flat_ok = (im[..., 3] > 0) & ~binary_dilation(ink_core, iterations=5)
    _, flat_indices = distance_transform_edt(~flat_ok, return_distances=True, return_indices=True)
    flat = im[flat_indices[0], flat_indices[1], :3]
    rub = np.zeros((h, w), dtype=bool)
    rub[365:536, 525:706] = True
    rub[300:520, 790:971] = True
    rub &= ink & (body[..., 3] > 0)
    body[rub, :3] = flat[rub]

    # Draw the two new closed parts of the underside in the painting's own ink.
    # The existing outline colour is sampled from the image, so this remains the
    # artist's plum rather than a second, invented line.
    dark = im[(im[..., 3] > 0) & ink, :3]
    colour = tuple(np.median(dark, axis=0).astype(np.uint8).tolist()) if len(dark) else (70, 12, 50)
    rgba = Image.fromarray(body, "RGBA")
    draw = ImageDraw.Draw(rgba)
    for a, b in ((535, 618), (828, 948)):
        pts = [(x, int(round(yline[x]))) for x in range(a, b + 1)]
        draw.line(pts, fill=colour + (255,), width=5, joint="curve")
    body = np.asarray(rgba).copy()
    # Keep the proof literal even at the rounded endpoint of the line.
    outside = (~boot_spur) & (np.indices((h, w))[0] > yline[np.indices((h, w))[1]] + 4)
    body[outside, 3] = 0

    # Tiny detached antialias islands become pale ghosts when the rim is grown.
    # Keep the body as one clean connected drawing.
    connected, count = label(body[..., 3] > 0, structure=np.ones((3, 3), dtype=np.uint8))
    sizes = np.bincount(connected.ravel(), minlength=count + 1)
    small = (connected > 0) & (sizes[connected] < 400)
    body[small, 3] = 0
    return body


def leg_masks(im):
    h, w = im.shape[:2]
    alpha = im[..., 3] > 0
    ink = (im[..., :3].mean(axis=2) < 70) & alpha
    non_ink = alpha & ~ink
    components, count = label(non_ink, structure=np.ones((3, 3), dtype=np.uint8))
    yline = line_y(w)
    yy, xx = np.mgrid[0:h, 0:w]
    masks = {}
    for name, seeds in LEG_SEEDS.items():
        found = []
        ys, xs = np.where(non_ink)
        for sx, sy in seeds:
            if len(xs):
                d = (xs - sx) ** 2 + (ys - sy) ** 2
                j = int(np.argmin(d))
                found.append(int(components[ys[j], xs[j]]))
        component = np.isin(components, found) & (components > 0)
        grown = binary_dilation(component, iterations=6)
        # The far leg is hidden behind the coat at rest. A short fur-coloured
        # bridge above the old component keeps its two ink sides attached when
        # the paw swings clear of the belly.
        if name == "farFore":
            bridge = polygon_mask((w, h), [(338, 405), (397, 405), (425, 456), (300, 456)])
        else:
            bridge = polygon_mask((w, h), [(718, 435), (790, 435), (815, 487), (681, 487)])
        # Keep the hidden bridge as a real piece too. Its transparent pixels
        # are filled from neighbouring fur when the sheet is written.
        masks[name] = (grown | bridge).astype(float)
        if name == "farFore":
            # The spur belongs to the boot in the body, not this far limb.
            masks[name][(xx < 330) & (yy < 500)] = False
    for name, poly in LEG_POLYGONS.items():
        poly_mask = polygon_mask((w, h), poly)
        if name == "nearFore":
            bridge = polygon_mask((w, h), [(535, 390), (690, 390), (705, 450), (650, 530), (600, 600), (475, 600), (495, 520), (520, 440)])
        else:
            bridge = polygon_mask((w, h), [(805, 330), (920, 330), (970, 400), (995, 500), (1030, 600), (865, 600), (810, 520), (790, 430)])
        raw = (alpha & poly_mask) | (bridge & poly_mask)
        # The old belly removal can leave a narrow transparent notch at the
        # knee. Close and fill that notch before it is bent, otherwise the
        # joint opens into a pale wedge in flight.
        raw = binary_fill_holes(binary_closing(raw, iterations=5))
        # The shoulder is the same fur as the coat. Fade only its top forty px
        # so it lies into the body without a hard seam.
        top = 390 if name == "nearFore" else 330
        fade = np.clip((yy - top) / 40.0, 0, 1)
        # The underside line belongs to the body. Remove its dark bar from the
        # leg before the body draws its single closed line.
        belly_ink = binary_dilation((im[..., :3].mean(axis=2) < 82) & alpha, iterations=2)
        belly = (np.abs(yy - yline[xx]) <= 8) & belly_ink
        mask = raw.astype(float) * fade
        mask[belly] = 0
        if name == "nearHind":
            # The tail stub and the old black belly spike stay with the body.
            mask[(xx >= 900) & (yy < 380)] = 0
            mask[(xx >= 790) & (xx <= 835) & (yy >= 390) & (yy <= 530) & belly_ink] = 0
        masks[name] = mask
    return masks


def crop_piece(im, mask):
    out = im.copy()
    out[..., 3] = np.where(mask, out[..., 3], 0)
    ys, xs = np.where(out[..., 3] > 0)
    if len(xs) == 0:
        raise RuntimeError("empty heeler piece")
    pad = 12
    x0, y0 = max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad)
    x1, y1 = min(im.shape[1], int(xs.max()) + pad + 1), min(im.shape[0], int(ys.max()) + pad + 1)
    return out[y0:y1, x0:x1].copy(), (x0, y0)


def rim_piece(piece, name, at, painting_width):
    a = piece[..., 3] > 0
    # Only the outside of the grown alpha is rim. Keeping the interior clear
    # prevents a moving leg's rim from showing as a pale second limb through a
    # soft shoulder or a bent joint.
    grown = binary_dilation(a, iterations=4)
    ring = (grown & ~a).astype(np.uint8) * 255
    if name != "body":
        yy, xx = np.mgrid[0:piece.shape[0], 0:piece.shape[1]]
        source_x = np.clip(xx + at[0], 0, painting_width - 1)
        # The coat's rim owns the hidden side of a leg. A leg gets its own
        # steel edge only once it has crossed the closed underside line.
        ring[(yy + at[1]) < (line_y(painting_width)[source_x] + 4)] = 0
    return np.dstack([np.full_like(ring, 255), np.full_like(ring, 255), np.full_like(ring, 255), ring])


def save():
    OUT.mkdir(exist_ok=True)
    source = np.asarray(Image.open(ART / "char.heeler.idle.webp").convert("RGBA")).copy()
    h, w = source.shape[:2]
    body = clean_body(source)
    masks = leg_masks(source)
    pieces = {"body": body}
    pieces.update({name: source.copy() for name in masks})
    # A filled notch may have no source pixel after the underside cut. Borrow
    # the nearest opaque fur pixel so the moving piece stays solid at the joint.
    source_alpha = source[..., 3] > 0
    _, opaque_indices = distance_transform_edt(~source_alpha, return_distances=True, return_indices=True)
    nearest_rgba = source[opaque_indices[0], opaque_indices[1]]
    for name, mask in masks.items():
        if mask.dtype != bool:
            missing = (mask > 0) & ~source_alpha
            pieces[name][missing] = nearest_rgba[missing]
        if mask.dtype == bool:
            pieces[name][..., 3] = np.where(mask, pieces[name][..., 3], 0)
        else:
            pieces[name][..., 3] = np.round(pieces[name][..., 3].astype(float) * mask).astype(np.uint8)

    items = []
    for name in ("body", "farFore", "nearFore", "farHind", "nearHind"):
        piece, at = crop_piece(pieces[name], pieces[name][..., 3] > 0)
        items.append((name, "paint", piece, at))
        items.append((name, "rim", rim_piece(piece, name, at, w), at))

    sheet = Image.new("RGBA", (2048, 2048), (0, 0, 0, 0))
    x = y = row = wide = 2
    cuts = {}
    for name, kind, piece, at in items:
        if x + piece.shape[1] + 4 > sheet.width:
            x = 2
            y += row + 4
            row = 0
        sheet.alpha_composite(Image.fromarray(piece, "RGBA"), (x, y))
        cuts.setdefault(name, {})[kind] = [x, y, piece.shape[1], piece.shape[0], at[0], at[1], 1]
        x += piece.shape[1] + 4
        wide = max(wide, x)
        row = max(row, piece.shape[0])
    out = sheet.crop((0, 0, min(sheet.width, wide + 2), min(sheet.height, y + row + 2)))
    out.save(OUT / "run-heeler.webp", quality=88, method=6)

    code = "// Generated by art/runners.py. The cuts are measured in the idle painting's own pixels.\n"
    code += "export type Cut = readonly [number, number, number, number, number, number, number];\n"
    code += "export type RunnerCuts = Readonly<Record<string, { readonly paint: Cut; readonly rim: Cut }>>;\n"
    code += f"export const RUNNER_SIZE: Readonly<Record<string, readonly [number, number]>> = {{ heeler: [{w}, {h}] }} as const;\n"
    code += "export const RUNNERS: Readonly<Record<string, RunnerCuts>> = {\n  heeler: {\n"
    for name in ("body", "farFore", "nearFore", "farHind", "nearHind"):
        code += f"    {name}: {{ paint: {json.dumps(cuts[name]['paint'])}, rim: {json.dumps(cuts[name]['rim'])} }},\n"
    code += "  },\n};\n"
    (GAME / "client/rail/runner-cuts.ts").write_text(code)

    # Strict proof requested by the brief. The source coordinate is used for
    # every row, and only the boot/spur/tag exception is left outside the line.
    alpha = body[..., 3] > 0
    yy, xx = np.mgrid[0:h, 0:w]
    allowed = xx < 330
    bad = alpha & ~allowed & (yy > line_y(w)[xx] + 4)
    labels, count = label(alpha, structure=np.ones((3, 3), dtype=np.uint8))
    areas = [int((labels == i).sum()) for i in range(1, count + 1) if (labels == i).any()]
    proof = f"opaque_more_than_4_below_line={int(bad.sum())}\nconnected_regions={len(areas)}\nsmallest_region={min(areas) if areas else 0}\n"
    print("heeler", (w, h), out.size, proof.strip().replace("\n", " "))


if __name__ == "__main__":
    save()
