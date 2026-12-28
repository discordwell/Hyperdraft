"""The orders for the crew's figures (26 December 2026): two or three persons on one sheet, each at what they do all day.
python3 crew.py NAME SHEET... writes orders/NAME.json and refs/<sheet>-old.png. It ran in a scratch folder outside the repository, `crew`, beside the
folders `style` and `people` of the comic's painters: orders/{crew,who,mend}.py, the rest one level up. `old` held the figures before.
Then: cut.py takes the figures off the turquoise ground, heads.py measures faces and mouths into marks.json, put.py writes all of it into the game.
By hand after the painter: orrek.py (he came with five arms), ngaire.py (with six fingers), wilf.py (too light), mend.py (Bernadette's scarf).
Those who are met in signals: met.py orders them over the old pictures, met_cut.py sets each into the canvas of the old one, as look/art/NAME.ink.webp."""
import json, sys
from pathlib import Path
from PIL import Image

H = Path(__file__).resolve().parents[2]
CREW, WHOLE = H / "crew", H / "battle/yard/games/viviston/client/art/whole"
HAND = (H / "style/HAND.txt").read_text().strip()
GROUND = (169, 220, 214)

# Who: (words, the piece of the old figure that is shown; None is all of it), in shares of the old figure.
WHO = {
 "luis": ("""LUIS MARTE, a professional wrestler who got up again after every fall: a huge, soft, heavy, good-natured man of forty-six, broad as a door, with a big bare belly, cauliflower ears and a broken nose. His wrestler's mask is his own skin: from the crown of the shaven head to the jaw his face is patterned with large sharp-edged flames in scarlet, white and old gold round the eyes and the mouth, with laughter lines running through them. A worn short quilted satin gown, faded coral red with old gold edging, hangs open; coral trunks, knee pads and high laced boots in the same colours; white tape round the wrists; a cream towel round his neck.
What he does: he stands firmly with his feet apart and bends down a little towards somebody who has fallen, just outside the picture, and holds one enormous open hand out to them, low, palm up, to pull them to their feet; with the other hand he keeps hold of one end of the towel at his chest. A small, warm, crooked smile, mouth shut.""", None),
 "lunt": ("""MISS LUNT, who tells by the sound of a ship where its hull is thin: fifty-five, very tall, very thin, very well-mannered, pale and freckled, grey hair pinned up flat. Her ears are two large, thin, folded sails of living skin and fine cartilage, each as tall as her head and ribbed like an open fan, dusty rose; one is spread wide towards us, the other is folded back and turned away. A severe, elegant, floor-long coat in sea green, narrow at the waist and wide at the hem, its tall open collar lined with dusty rose, one row of small covered buttons; mustard-yellow buttoned gloves; narrow laced boots.
What she does: she has just heard something. She stands quite still and leans her long body a little to one side, towards the sound, head inclined, eyes shut, lips closed, and holds up one slim gloved finger beside her cheek for silence; the other gloved hand has gathered a fold of the coat so that it does not rustle.""", None),
 "bernadette": ("""BERNADETTE SLOAN, a rigger who lifts whole ships by herself: a TERRATO, a human being whose body was rebuilt for heavy work outside in space, built like the round blue person of the second reference picture: a body like a big barrel, no neck, no human arms or legs, hide like a thick smooth tyre. Hers is grey-violet with a few long old white scars. Set into the upper front of the barrel is a broad, ruddy, weathered, broken-nosed woman's face of fifty, laughing with her whole mouth open in the middle of a story; thick straw-blonde hair stands out over it from a brick-red headscarf that is tied round it with a knot. (The old picture lacks the hair and the scarf: they are right.) Two more large calm eyes under heavy lids stand on her shoulders, left and right, and look elsewhere. Round her middle hangs one heavy chain with a few big steel rings and yellow tags on it.
Her limbs: FOUR tentacles in all and nothing else, none of them thin. The two upper ones are enormous, thicker than a man is broad; the two lower ones are half as thick. Each one splits, two thirds of the way along, into THREE tapering ends. What they do: on the two lower ones she stands, broad and easy, their ends spread flat like toes. With the upper one on our right she carries a ship's lifting hook, a huge old iron hook with chipped yellow paint, as large as a grown man, slung over her back by its shank as somebody else carries a jacket. The upper one on our left is stretched out wide with its three ends open: it was THIS big, she is telling somebody.""", (0.42, 0.10, 0.605, 0.33)),
}
from who import WHO as MORE
WHO.update(MORE)
TERRATO = {"pim", "bernadette", "norm", "ulla", "warden"}
SHEETS = {"s1": ["luis", "lunt", "bernadette"], "s2": ["tam", "lucian", "maud"], "s3": ["szabo", "sunny", "wilf"], "s4": ["keepDry", "agnieszka", "wiebke"], "s5": ["ulla", "norm"], "s6": ["warden", "obuya"],
 "s7": ["abernathys", "junho"], "s8": ["ifeoma", "bashir", "fatoumata"], "s9": ["ngaire", "colin", "petty"], "s10": ["esperanza", "usher", "sixtieth"], "s11": ["doreen", "pim", "nasrin"], "bernadette": ["bernadette"]}
WIDE = {"bernadette": 1.3, "norm": 1.5, "ulla": 1.3, "warden": 1.4, "abernathys": 1.5}
PLACE = {1: [""], 2: ["on the left", "on the right"], 3: ["on the left", "in the middle", "on the right"]}

def old(sheet, who):
    """The old figures beside each other, in the order of the sheet, on the ground that is wished."""
    high, gap, ims = 900, 60, []
    for w in who:
        im = Image.open(WHOLE / f"{w}.webp").convert("RGBA") if not (CREW / "old" / f"{w}.webp").exists() else Image.open(CREW / "old" / f"{w}.webp").convert("RGBA")
        c = WHO[w][1]
        if c: im = im.crop((int(c[0] * im.width), int(c[1] * im.height), int(c[2] * im.width), int(c[3] * im.height)))
        k = (high if not c else 420) / im.height
        ims.append(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
    W = sum(i.width for i in ims) + gap * (len(ims) + 1)
    s = Image.new("RGB", (W, high + 2 * gap), GROUND); x = gap
    for i in ims:
        s.paste(i, (x, gap), i); x += i.width + gap
    p = CREW / "refs" / f"{sheet}-old.png"; s.save(p); return p

def order(sheet):
    who = SHEETS[sheet]; n = len(who); terr = [w for w in who if w in TERRATO]
    count = {1: "one figure", 2: "two figures", 3: "three figures"}[n]
    first = f"""A wide sheet for a comic's artists, three to two in shape: {count} of one ship's crew, each a single whole figure from the top of the head to the soles, side by side with much clear space between them, nobody touching or overlapping anybody, nothing cut off by an edge. Each is drawn equally large and fills nearly the whole height of the picture. The ground behind them is one single flat even pale turquoise from edge to edge, like coloured paper: no floor, no shadow under the feet, no wall, no scene, no texture.

The first reference picture shows, from left to right in the same order, who they are, in older painted pictures: they are the same persons, with the same build, the same face, the same dress and the same things, so that whoever knows them knows them again at once. But everything is drawn completely anew, as a pen drawing: nothing photographic, no modelling, no shine, and each has the posture that is told here and not the stiff one of the old picture."""
    if terr: first += " The second reference picture shows how the body of a terrato is built, a round body with a face in its front and four great tentacles that branch at the end: it is another person, take from it only the build."
    parts = [f"{PLACE[n][i][0].upper() + PLACE[n][i][1:]}: {WHO[w][0]}" for i, w in enumerate(who)]
    refuse = "Plain even daylight. No floor, no shadow on the ground, no furniture, no other people, no animals, no lettering, no numbers, no signs, no speech balloon, no border, no signature. Skin, hide and cloth are smooth, their light side stays bare of strokes; no fur of small strokes over everything."
    hand = f"The last reference picture shows only how it is drawn: people of the same comic in the same pen line, the same hatching, the same thin washes, the same quiet drawn faces. Nobody in it appears here. Unlike there, the ground is the flat pale turquoise.\n\n{HAND}"
    colour = "The colours of the clothes are clean, calm, a little faded washes as on an old printed page, two values to a thing; nobody is all black or all brown."
    refs = [str(old(sheet, who))] + ([str(H / "people/brock/brock-sheet.png")] if terr else []) + [str(H / "people/later/four-later.png")]
    return {"prompt": "\n\n".join([first, *parts, colour, hand, refuse]), "out": str(CREW / "sheets" / f"{sheet}.png"), "refs": refs, "key": False}

if __name__ == "__main__":
    name, sheets = sys.argv[1], sys.argv[2:]
    (CREW / "orders" / f"{name}.json").write_text(json.dumps([order(s) for s in sheets], indent=1))
    print(name, sheets)
