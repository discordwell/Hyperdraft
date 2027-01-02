#!/usr/bin/env python3
"""The pictures of the won fights (client/win-print.tsx): one a fight, its place, whoever is beaten there and Scuff, as the graphic under a skateboard.

  python3 wins.py order RAW JOBS.json [FIGHT ...]   the orders, for every fight of wins.json whose picture is not in RAW yet
  python3 wins.py lay RAW                            RAW/FIGHT.png, looked at and found good, become final/vigil/wins/FIGHT.webp

Of a picture that has been looked at wins.json says from where to where down it whoever is beaten and she lie ("seen", in shares): all of that is on the
page, however wide it is (client/win-print.tsx).

An order has three pictures with it. RAW/photos/SPOT.png and SPOT.near.png are photographs of the spot's empty stage and of its ground alone, 1536 by
1024, its floor half way down: of them goes what stands there, near to, with what is far as sharp as it was painted (RAW/../PLACE.png, as lay.py
cuts it). Then everybody who is beaten, as he stands and as he is struck, out of the game's own sheets. Then RAW/style.jpg, the hand.
"""
import json, re, sys
from pathlib import Path
from PIL import Image
import lay

HERE = Path(__file__).resolve().parent
OUT = lay.OUT.parent / "wins"
SEEN_TS = HERE.parents[1] / "client/win-seen.ts"
#: What of the photograph is shown, px: its floor lies two thirds down, and what is ridden on still comes in from the left.
SEEN = (372, 0, 1524, 768)
ORDER = (
    "Redraw the place of the FIRST picture WHOLE as the printed graphic on the underside of a skateboard deck, in exactly the manner of the THIRD picture: screen print, three or four flat loud inks and cream paper, thick wobbly black outlines, "
    "big simple shapes, no shading, no gradient, no texture of paint or stone. It is the same place from the same spot: every large thing of the first picture stands where it stands there and is known again at once, only now it is a loud skate graphic "
    "from edge to edge, with nothing of the old dark colours left. The whole background is drawn; it is not a pattern of rays behind figures. The place: {place}. Inks: {inks}. "
    "In it, in the same print, large, in the middle and right of the middle: the enemies of the SECOND picture, just beaten{many}: {beaten}. It is slapstick: nobody is hurt, and everybody is very much surprised. "
    "On the left the skater of the third picture, a grown woman, smaller than they are, in the same print, her hair black, her parka teal, her bag and her board yellow: {she}. "
    "THE PICTURE IS CUT to a wider one later: whoever is beaten and the skater are whole between a sixth and five sixths of its height, and the top sixth and the lowest sixth have only sky, roof or ground. "
    "Nobody is tied to a post, there is no fire under anybody, no horned figure has a long or hooked nose. No letters, numbers, emblems, no blood, no skull, no skeleton; every person is a grown adult. Landscape, three wide to two high, filling the frame, no border."
)


#: Of one of the gods' daemons, who are met wherever somebody else was to stand: no place, but what there is anywhere.
NOWHERE = (
    "Make one picture in exactly the manner of the SECOND picture, the printed graphic on the underside of a skateboard deck: screen print, three or four flat loud inks and cream paper, thick wobbly black outlines, "
    "big simple shapes, no shading, no gradient, no texture of paint or stone. Take from it only how it is drawn and who the skater is: no pattern of rays behind the figures, no star. The background is one large flat loud sky and {place}; along the foot runs a long level stone kerb. Inks: {inks}. "
)
#: Spots whose place is laid of several pictures: the photograph is all there is of them.
POOLS = {"pool", "hung", "deep"}
#: Who is a machine, and what its head is then: the tool makes a skull of every robot that is thin.
STEEL = {"attendant", "crater_attendant", "deep_attendant", "mummer", "critic", "framer"}
HELMETS = " Each robot's head is a closed round steel helmet with one dark slit across it and two small green or yellow lamps in the slit: no face, no teeth, no nose, nothing like a skull; and they are plainly machines, of pipes, rods, rivets and round joints, not of bones."


def place(raw, spot):
    """The empty stage of a spot, as sharp as its painting."""
    im, near = (Image.open(raw / f"photos/{spot}{q}.png").convert("RGBA") for q in ("", ".near")); far = None if spot in POOLS else lay.together(raw.parent, json.loads((HERE / "places.json").read_text()), spot)
    if far: im = far[0].convert("RGBA").resize(im.size, Image.LANCZOS); im.alpha_composite(near)
    flat = Image.new("RGB", im.size); flat.paste(im, (0, 0), im); return flat.crop(SEEN).resize((1536, 1024), Image.LANCZOS)


def people(who):
    """Each kind of them once: as he stands, and as he is struck (or lies, where nobody has seen him struck)."""
    table = {m[1]: {q: [float(v) for v in c.split(",")] for q, c in re.findall(r'"(\w+)": \[([^\]]*)\]', m[2])} for m in re.finditer(r'  "([\w-]+)": \{ wide: \d+, high: \d+, unit: [\d.]+, cuts: \{(.*)\} \},', lay.TS.read_text())}
    kinds = list(dict.fromkeys(who)); page = Image.new("RGB", (1536, 1024), (150, 148, 144)); wide = 1536 // len(kinds)
    for i, kind in enumerate(kinds):
        cuts = table[kind]; poses = [q for q in ("stands", "hit", "lies") if q in cuts][:2]; sheet = Image.open(lay.OUT / f"{kind}.webp").convert("RGBA"); across = len(kinds) < 3
        box = (wide // (len(poses) if across else 1) - 30, 1024 // (1 if across else len(poses)) - 40)
        for j, q in enumerate(poses):
            x, y, w, h = cuts[q][:4]; one = sheet.crop((round(x), round(y), round(x + w), round(y + h))); k = min(box[0] / one.width, box[1] / one.height); one = one.resize((round(one.width * k), round(one.height * k)), Image.LANCZOS)
            at = (i * wide + (j * (box[0] + 30) if across else 0) + (box[0] + 30 - one.width) // 2, (0 if across else j * 512) + box[1] + 20 - one.height); page.paste(one, at, one)
    return page


def order(raw, jobs, only):
    out = []; (raw / "refs").mkdir(parents=True, exist_ok=True)
    for key, w in json.loads((HERE / "wins.json").read_text())["wins"].items():
        if only and key not in only or (raw / f"{key}.png").exists(): continue
        a, b = raw / f"refs/{w['spot']}.jpg", raw / f"refs/{key}.who.jpg"; people(w["who"]).save(b, quality=93); said = ORDER
        if w["spot"]: place(raw, w["spot"]).save(a, quality=93)
        else: said = NOWHERE + ORDER[ORDER.index("In it, in the same print"):].replace("of the SECOND picture", "of the FIRST picture").replace("of the third picture", "of the second picture")
        said = said.replace("{place}", w["place"]).replace("{inks}", w["inks"]).replace("{beaten}", w["beaten"]).replace("{she}", w["she"]).replace("{many}", ", all of them in one heap, the biggest in front" if w.get("heap") else "")
        if STEEL & set(w["who"]): said = said.replace(" It is slapstick:", HELMETS + " It is slapstick:")
        out.append({"out": str(raw / f"{key}.png"), "refs": [*([str(a)] if w["spot"] else []), str(b), str(raw / "style.jpg")], "key": False, "same": "One hand on purpose; each has a place, a fall and inks of its own.", "prompt": said})
    jobs.write_text(json.dumps(out, indent=1)); print(f"{len(out)} to order: {jobs}")


def main(raw):
    OUT.mkdir(exist_ok=True); all_ = json.loads((HERE / "wins.json").read_text())["wins"]
    for key in all_:
        f = raw / f"{key}.png"
        if f.exists(): Image.open(f).convert("RGB").resize((1536, 1024), Image.LANCZOS).save(OUT / f"{key}.webp", quality=82, method=6)
    SEEN_TS.write_text("// Written by art/painted/wins.py: do not edit. From where to where down a won fight's picture whoever is beaten and she lie, in shares of its height.\n\nexport const SEEN: Readonly<Record<string, readonly [from: number, to: number]>> = {\n" + "".join(f'  "{k}": [{w["seen"][0]}, {w["seen"][1]}],\n' for k, w in all_.items() if (OUT / f"{k}.webp").exists()) + "};\n")
    here = sorted(OUT.glob("*.webp")); print(f"{len(here)} won fights have their picture, {sum(f.stat().st_size for f in here) / 1e6:.1f} MB; the largest {max(f.stat().st_size for f in here) // 1024} KB")


if __name__ == "__main__":
    what, raw, *more = sys.argv[1:]; raw = Path(raw).resolve()
    if what == "order": order(raw, Path(more[0]).resolve(), set(more[1:]))
    else: main(raw)
