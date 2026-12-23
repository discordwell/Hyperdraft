"""Cut the running figures from their idle paintings.

The polygons below are read from the supplied grids.  A cut includes a short,
hidden end inside the body so a mesh can move through a joint without exposing
the edge of the original painting.  The body is filled from neighbouring fur
before the cuts are laid over it.  The last part of this file checks the rest
composite against the source painting, which catches a changed painting or a
bad polygon before a sheet is published.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image

from horses import Cutter, curve, over, rim, flat, maximum_filter

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
RIM_PX = 5.4


def _mask(c: Cutter, points):
    # The source itself is anti-aliased.  Partitioning on a hard polygon edge
    # gives every source pixel to exactly one piece, so the rest proof has no
    # one-pixel alpha seams.
    return (c.inside(points) > 0.5).astype(float)


def _line_in(c: Cutter, rgb, points, width, where):
    """Paint a carried outline only in a hole, so the rest proof is unchanged."""
    return over(np.zeros_like(c.im), rgb, c.line(points, width) * where)


def _body(c: Cutter, masks, lines=(), *, torso=None, fillable=None):
    """Make the stationary part with a filled torso behind moving pieces.

    A full copy of the painting here would leave the old legs behind when a
    cut swings away.  Pixels outside the torso are removed from the body, and
    only the soft upper part of a leg is filled behind the carried outline.
    """
    union = np.clip(np.maximum.reduce(masks), 0, 1)
    if torso is None:
        torso = np.zeros_like(union)
    if fillable is None:
        fillable = union
    body = c.im.copy()
    fill = c.paint_about(np.maximum(fillable, torso), 24)
    # A soft mask can fall wholly in transparent antialiasing at a cut edge.
    # Keep the source colour as the fallback so the carried torso never turns
    # into a black patch when its alpha is retained behind a moving limb.
    fill = np.where((fill.sum(-1) > 1e-6)[..., None], fill, c.im[..., :3])
    body[..., :3] = np.where(((fillable > 0) | ((torso > 0) & (c.im[..., 3] < .95)))[..., None], fill, body[..., :3])
    # Keep a soft upper end in the torso, while lower legs and separately
    # moving head pieces are transparent in this mesh.
    # Keep the whole painted torso behind a moving leg. Its colours are filled
    # from nearby fur where a cut removed the original limb, and the carried
    # chest or rump line closes the silhouette when the limb lifts away.
    keep = np.clip((1 - union) + torso, 0, 1)
    body[..., 3] *= keep
    for rgb, points, width in lines:
        body = over(body, rgb, c.line(points, width) * torso)
    return body


def _split(c: Cutter, named, order):
    """Return disjoint source-coloured masks in draw order."""
    used = np.zeros((c.h, c.w), float)
    out = {}
    for name in order:
        raw = np.clip(named[name], 0, 1) * (1 - used)
        out[name] = c.cut(raw)
        used = np.maximum(used, raw)
    return out


def _restore_uncovered(c, pieces, order, fill_region):
    """Set the body alpha so overlapping antialiased cuts still match source."""
    before = np.zeros((c.h, c.w), float)
    after = np.zeros((c.h, c.w), float)
    seen = False
    for part in order:
        if part == "body":
            seen = True
            continue
        if not seen:
            before = 1 - (1 - before) * (1 - pieces[part][..., 3])
        else:
            after = 1 - (1 - after) * (1 - pieces[part][..., 3])
    middle = np.clip((c.im[..., 3] - after) / np.maximum(1e-7, 1 - after), 0, 1)
    required = np.clip((middle - before) / np.maximum(1e-7, 1 - before), 0, 1)
    body = pieces["body"]
    body[..., :3] = np.where((required > body[..., 3])[..., None], c.im[..., :3], body[..., :3])
    # Opaque torso paint remains behind a moving leg. Only the antialiased edge
    # needs the solved alpha to avoid brightening the rest composite.
    body[..., 3] = np.maximum(required, fill_region)
    pieces["body"] = body
    return pieces


def _heeler():
    c = Cutter("heeler", flat((73, 61, 81)))
    # Each boundary follows the dark outline in grid-heeler and its two 20 px
    # close-ups.  The final points run up into the drawing as hidden fur.
    far_fore = _mask(c, [
        (372, 454), (345, 470), (328, 485), (318, 510), (298, 526),
        (294, 545), (302, 558), (325, 565), (342, 560), (362, 543),
        (370, 524), (385, 517), (412, 515), (428, 511),
        (420, 450), (395, 442), (372, 454),
    ])
    near_fore = _mask(c, [
        (533, 485), (526, 503), (535, 522), (533, 540), (524, 560),
        (500, 572), (488, 590), (487, 600), (500, 608), (540, 610),
        (580, 608), (585, 580), (600, 560), (615, 535), (627, 515),
        (650, 495), (672, 470), (681, 440), (680, 415),
        (650, 420), (625, 430), (600, 440), (565, 455), (533, 485),
    ])
    far_hind = _mask(c, [
        (731, 510), (738, 525), (728, 545), (700, 552), (682, 565),
        (677, 578), (685, 590), (760, 590), (772, 575), (800, 547),
        (806, 530), (805, 510), (822, 494), (825, 492), (815, 486),
        (790, 481), (765, 488), (740, 503), (700, 520), (731, 510),
    ])
    near_hind = _mask(c, [
        (805, 470), (830, 492), (860, 508), (900, 518), (920, 518),
        (945, 533), (955, 550), (938, 562), (934, 580), (945, 592),
        (1000, 592), (1018, 575), (1022, 530), (1000, 505), (985, 472),
        (965, 457), (950, 435), (949, 400), (930, 410), (900, 420),
        (870, 430), (840, 445), (805, 470),
    ])
    far_fore, near_fore, far_hind, near_hind = [
        maximum_filter(m, 9) for m in (far_fore, near_fore, far_hind, near_hind)
    ]

    # The head, boot, and tag are separate so the collar can nod without
    # dragging the jaw's boot or the ring's tag through the body.
    head = _mask(c, [(4, 250), (80, 210), (270, 205), (355, 170), (500, 145),
                     (585, 205), (620, 290), (605, 370), (570, 430),
                     (500, 445), (420, 430), (360, 400), (300, 365),
                     (220, 350), (120, 370), (20, 345), (4, 250)])
    boot = _mask(c, [(4, 285), (45, 270), (150, 292), (245, 315), (350, 340),
                     (430, 370), (430, 450), (350, 470), (265, 450),
                     (180, 420), (90, 390), (15, 360), (4, 285)])
    tag = _mask(c, [(445, 390), (480, 375), (515, 395), (520, 475),
                    (495, 510), (455, 500), (438, 455), (445, 390)])
    ears = _mask(c, [(320, 70), (430, 62), (535, 78), (600, 160), (595, 270),
                     (525, 285), (470, 230), (410, 205), (350, 190), (320, 70)])

    legs = {"farFore": far_fore, "farHind": far_hind, "nearFore": near_fore, "nearHind": near_hind}
    # Body lines that the legs hide are carried on behind the moving pieces.
    ink = c.ink
    chest = curve([(356, 408), (362, 435), (372, 456), (388, 476), (404, 494),
                   (420, 506), (432, 513), (460, 525), (490, 532), (535, 533)])
    belly = curve([(535, 533), (580, 533), (618, 533), (700, 520), (760, 510), (828, 491)])
    rump = curve([(949, 400), (948, 435), (950, 470), (965, 500), (940, 510),
                  (900, 500), (865, 492), (828, 491)])
    torso = c.inside([(450, 280), (540, 240), (650, 255), (760, 275), (880, 270),
                      (960, 300), (1010, 360), (1020, 430), (1005, 490),
                      (960, 520), (900, 500), (828, 491), (760, 520),
                      (650, 540), (535, 533), (470, 500), (430, 445),
                      (420, 370)])
    nonleg = np.maximum.reduce([head, boot, tag, ears])
    body = _body(c, [far_fore, far_hind, near_fore, near_hind],
                 [(ink, chest, 5), (ink, belly, 5), (ink, rump, 5)],
                 torso=torso * (1 - nonleg),
                 fillable=np.maximum.reduce([far_fore, far_hind, near_fore, near_hind]))
    raw = {"farFore": far_fore, "farHind": far_hind, "nearFore": near_fore,
           "nearHind": near_hind, "body": 1 - np.maximum.reduce([far_fore, far_hind, near_fore, near_hind, head, boot, tag, ears]),
           "head": head, "ears": ears, "boot": boot, "tag": tag}
    pieces = _split(c, {**raw, "body": np.maximum(raw["body"], 0)},
                    ["farFore", "farHind", "body", "nearHind", "nearFore", "head", "ears", "boot", "tag"])
    # `_split` expects the body to be a source mask, while the body image has
    # already been filled and cut.  Keep its fill and its carried outlines.
    pieces["body"] = body
    pieces = _restore_uncovered(c, pieces, ["farFore", "farHind", "body", "nearHind", "nearFore", "head", "ears", "boot", "tag"],
                                torso * (c.im[..., 3] > 0.95))
    return c, pieces, ["farFore", "farHind", "body", "nearHind", "nearFore", "head", "ears", "boot", "tag"]


def _outrider():
    c = Cutter("outrider", flat((69, 48, 98)))
    far_fore = _mask(c, [(513, 533), (505, 546), (470, 552), (400, 565),
        (372, 568), (350, 585), (320, 603), (270, 625), (250, 642),
        (215, 652), (188, 672), (169, 690), (178, 700), (230, 697),
        (246, 680), (262, 662), (290, 660), (320, 635), (350, 617),
        (385, 612), (410, 600), (440, 601), (483, 607), (513, 533)])
    near_fore = _mask(c, [(528, 585), (483, 607), (440, 618), (417, 622),
        (400, 640), (370, 660), (330, 682), (310, 690), (290, 705),
        (262, 715), (238, 735), (228, 746), (234, 753), (290, 748),
        (301, 730), (314, 714), (335, 712), (352, 698), (395, 671),
        (425, 665), (450, 652), (520, 646), (575, 639), (605, 642),
        (622, 628), (600, 610), (560, 595), (528, 585)])
    near_hind = _mask(c, [(1163, 545), (1170, 570), (1185, 582), (1205, 582),
        (1242, 572), (1270, 592), (1320, 625), (1370, 643), (1385, 650),
        (1406, 665), (1440, 653), (1475, 670), (1492, 694), (1482, 703),
        (1440, 703), (1400, 692), (1365, 690), (1330, 668), (1270, 635),
        (1240, 627), (1220, 618), (1190, 625), (1130, 642), (1080, 632),
        (1050, 610), (1030, 597), (1085, 565), (1130, 550), (1163, 545)])
    far_hind = _mask(c, [(962, 602), (985, 611), (1005, 625), (1035, 648),
        (1065, 655), (1130, 645), (1175, 658), (1195, 668), (1230, 677),
        (1270, 703), (1300, 725), (1330, 728), (1360, 747), (1395, 751),
        (1406, 744), (1388, 714), (1362, 703), (1345, 710), (1328, 694),
        (1300, 688), (1240, 650), (1222, 632), (1192, 628), (1160, 620),
        (1100, 600), (1030, 570), (962, 602)])
    far_fore, near_fore, far_hind, near_hind = [
        maximum_filter(m, 9) for m in (far_fore, near_fore, far_hind, near_hind)
    ]
    # The rider and cloth remain a rigid foreground piece.  The cloth is kept
    # out of the horse's near thigh, as it is in the painting.
    front = _mask(c, [(470, 160), (760, 160), (940, 245), (1000, 470),
                      (950, 610), (820, 635), (700, 620), (610, 580),
                      (500, 560), (450, 420), (470, 160)])
    scarf = _mask(c, [(675, 215), (850, 170), (1110, 190), (1260, 250),
                      (1180, 340), (980, 360), (760, 320), (675, 215)])
    lasso = _mask(c, [(560, 75), (700, 55), (1140, 55), (1240, 80),
                      (1250, 145), (1120, 175), (760, 175), (610, 145), (560, 75)])
    masks = [far_fore, far_hind, near_fore, near_hind, front, scarf, lasso]
    belly = curve([(528, 585), (560, 598), (600, 612), (625, 630)])
    rump = curve([(1163, 545), (1150, 575), (1135, 605), (1130, 625), (1080, 632), (1030, 610), (1000, 597)])
    torso = c.inside([(500, 420), (650, 400), (820, 390), (1000, 410),
                      (1145, 430), (1210, 480), (1240, 550), (1210, 605),
                      (1130, 625), (1000, 597), (900, 625), (760, 640),
                      (625, 630), (540, 600), (500, 540)])
    nonleg = np.maximum.reduce([front, scarf, lasso])
    body = _body(c, [far_fore, far_hind, near_fore, near_hind], [(c.ink, belly, 5), (c.ink, rump, 5)],
                 torso=torso * (1 - nonleg),
                 fillable=np.maximum.reduce([far_fore, far_hind, near_fore, near_hind]))
    raw = {"farFore": far_fore, "farHind": far_hind, "nearFore": near_fore,
           "nearHind": near_hind, "front": front, "scarf": scarf, "lasso": lasso,
           "body": 1 - np.maximum.reduce(masks)}
    pieces = _split(c, raw, ["farFore", "farHind", "body", "nearHind", "nearFore", "front", "scarf", "lasso"])
    pieces["body"] = body
    pieces = _restore_uncovered(c, pieces, ["farFore", "farHind", "body", "nearHind", "nearFore", "front", "scarf", "lasso"],
                                torso * (c.im[..., 3] > 0.95))
    return c, pieces, ["farFore", "farHind", "body", "nearHind", "nearFore", "front", "scarf", "lasso"]


def _proof(c, pieces, order, name):
    comp = np.zeros_like(c.im)
    for part in order:
        comp = over(comp, pieces[part][..., :3], pieces[part][..., 3])
    alpha = c.im[..., 3] > 0.02
    diff = np.abs(comp - c.im)
    mean = float(diff[alpha].mean()) if np.any(alpha) else 0
    silhouette = float(np.max(np.abs(comp[..., 3] - c.im[..., 3])))
    print(f"{name}: rest mean {mean:.6f}, alpha max {silhouette:.6f}")
    if mean >= 1 / 255 or silhouette > 0.1:
        raise RuntimeError(f"{name} pieces do not cover the painting")
    # Show the stationary body with the head and rider restored, but leave all
    # four leg cuts out. This is the drawing that must still read while airborne.
    preview = np.zeros_like(c.im)
    leg_names = [p for p in order if p.lower().startswith("far") or p.lower().startswith("near")]
    for part in order:
        if part not in leg_names:
            preview = over(preview, pieces[part][..., :3], pieces[part][..., 3])
    Image.fromarray((np.clip(preview, 0, 1) * 255 + .5).astype("uint8")).save(Path("/tmp/dogs-b") / f"{name}-body.png")
    for part in order:
        if part == "body":
            continue
        Image.fromarray((np.clip(pieces[part], 0, 1) * 255 + .5).astype("uint8")).save(Path("/tmp/dogs-b") / f"{name}-{part}.png")


def _pack(name, c, pieces, order):
    width = 2048
    sheet = Image.new("RGBA", (width, 4096), (0, 0, 0, 0))
    items = []
    for part in order:
        piece = pieces[part]
        pad = np.pad(piece, ((12, 12), (12, 12), (0, 0)))
        paint = Image.fromarray((np.clip(pad, 0, 1) * 255 + .5).astype("uint8"))
        rim_pixels = np.asarray(rim(pad), dtype=float)
        if rim_pixels.max() > 1:
            rim_pixels /= 255
        rims = Image.fromarray((np.clip(rim_pixels, 0, 1) * 255 + .5).astype("uint8"))
        # The sent figure is smaller than its painting.  A little downsampling
        # here keeps each bespoke sheet under the act's budget while `k` puts
        # every mesh vertex back in painting pixels.
        for kind, original, base_k in (("paint", paint, 1), ("rim", rims, 2)):
            scale = 0.65
            image = original.resize((max(1, round(original.width * scale)), max(1, round(original.height * scale))), Image.Resampling.LANCZOS)
            k = base_k / scale
            a = np.asarray(image)[..., 3]
            ys, xs = np.where(a > 1)
            if len(xs) == 0:
                continue
            x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            items.append((part, kind, image.crop((x0, y0, x1, y1)), [int(x0 * k - 12), int(y0 * k - 12), k]))
    items.sort(key=lambda x: -x[2].height)
    cuts = {}
    x = y = row = 0
    for part, kind, image, lies in items:
        if x + image.width + 4 > width:
            x, y, row = 0, y + row + 4, 0
        sheet.paste(image, (x + 2, y + 2))
        cuts.setdefault(part, {})[kind] = [x + 2, y + 2, image.width, image.height, *lies]
        x += image.width + 4
        row = max(row, image.height)
    out = ART / f"gear/run-{name}.webp"
    # The sheets are sent at less than their painting size.  WebP quality 34
    # keeps the dark outline clean while keeping each act's sheet small.
    sheet.crop((0, 0, width, y + row + 4)).save(out, quality=34, method=6, exact=False)
    print(f"{out.name}: {out.stat().st_size / 1024:.1f} KiB, {sheet.size[0]}x{y + row + 4}")
    return cuts


def save():
    Path("/tmp/dogs-b").mkdir(parents=True, exist_ok=True)
    all_cuts = {}
    for name, build in (("heeler", _heeler), ("outrider", _outrider)):
        c, pieces, order = build()
        _proof(c, pieces, order, name)
        all_cuts[name] = {"painting": [c.w, c.h], "pieces": _pack(name, c, pieces, order)}
    code = "// Generated by art/runners.py. Cuts are measured in the idle painting's own pixels.\n"
    code += "export type RunnerCut = readonly [number, number, number, number, number, number, number];\n"
    code += "export type RunnerPieces = { readonly painting: readonly [number, number]; readonly pieces: Readonly<Record<string, { readonly paint: RunnerCut; readonly rim: RunnerCut }>> };\n"
    code += "export const RUNNERS = " + json.dumps(all_cuts, separators=(",", ":")) + " as const;\n"
    (GAME / "client/rail/runner-cuts.ts").write_text(code)


if __name__ == "__main__":
    save()
