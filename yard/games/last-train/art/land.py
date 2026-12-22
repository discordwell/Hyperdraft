"""Cut the three night-line paintings into travelling scenery and a sprite sheet per act."""

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy import ndimage as nd

GAME = Path(__file__).resolve().parents[1]
ART = GAME.parents[2] / "art-runs/yard-last-train/final/night-line"
OUT = ART / "land"
SKIN = (GAME / "client/skin.tsx").read_text()
INK = dict(re.findall(r'(\w+): "(#[0-9a-fA-F]{6})"', SKIN))
W, RAIL = 1672, 366
X, Y = np.meshgrid(np.arange(W), np.arange(941))


def pixels(a):
    return Image.fromarray(np.uint8(np.clip(a + .5, 0, 255)))


def ramp(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def blend(a, b, t):
    return a + (b - a) * t[..., None]


def rgba(rgb, alpha):
    return pixels(np.dstack([rgb, np.clip(alpha, 0, 1) * 255]))


def smear(im, sigma):
    a = np.array(im, dtype=np.float32)
    if im.mode == "RGBA":
        a[:, :, :3] *= a[:, :, 3:] / 255
    for _ in range(3):
        a = nd.uniform_filter1d(a, int(sigma)*2+1, axis=1, mode="wrap")
    if im.mode == "RGBA":
        a[:, :, :3] *= 255 / np.maximum(a[:, :, 3:], .001)
    return pixels(a)


class Cuts:
    def __init__(self, act):
        self.act = act
        self.strips = {}
        self.sprites = {}
        self.torches = []
        self.stacks = []
        self.fires = []

    def save(self, key, im, quality=91):
        if im.mode == "RGBA" and key not in ("sheet", "mist"):
            im.putalpha(im.getchannel("A").point(lambda v: 17*round(v/17)))
        im.save(OUT / f"{self.act}-{key}.webp", quality=quality, method=4)

    def strip(self, key, im, levels=()):
        # Horizontal blur pyramid. Two wrap pixels each side keep the bilinear taps seamless.
        cuts = []
        images = [im]
        for sigma, step in levels:
            images.append(smear(im, sigma).resize((round(im.width / step), im.height), Image.Resampling.LANCZOS))
        sheet = Image.new(im.mode, (sum(i.width + 4 for i in images), im.height))
        x = 0
        for i in images:
            sheet.paste(i.crop((i.width - 2, 0, i.width, i.height)), (x, 0))
            sheet.paste(i, (x + 2, 0))
            sheet.paste(i.crop((0, 0, 2, i.height)), (x + 2 + i.width, 0))
            cuts.append([x + 2, i.width])
            x += i.width + 4
        self.strips[key] = cuts
        self.save(key, sheet, 95 if key == "track" else 90)

    def add(self, name, im):
        self.sprites[name] = im

    def pack(self):
        frames = {}
        x = y = bottom = 0
        for key, i in sorted(self.sprites.items(), key=lambda pair: -pair[1].height):
            if x + i.width > 1024:
                x, y = 0, bottom + 4
            frames[key] = [x, y, i.width, i.height]
            x += i.width + 4
            bottom = max(bottom, y + i.height)
        sheet = Image.new("RGBA", (1024, bottom))
        for key, (x, y, _, _) in frames.items():
            sheet.paste(self.sprites[key], (x, y))
        self.save("sheet", sheet)
        return dict(strips=self.strips, frames=frames, torches=self.torches, stacks=self.stacks, fires=self.fires)


def track(cuts):
    # A clean railhead stays still while the evenly spaced ties pass beneath it.
    w, h = 366 * 4, 36
    im = Image.new("RGBA", ((w + 80) * 3, h * 3))
    d = ImageDraw.Draw(im)
    def rect(x, y, width, height, color, r=0):
        d.rounded_rectangle(((x + 40) * 3, y * 3, (x + 40 + width) * 3 - 1, (y + height) * 3 - 1), r * 3, color)

    rect(-40, 7, w + 80, 27, INK["slateDeep"])
    rect(-40, 9, w + 80, 23, INK["slate"])
    for x in range(-52, w + 52, 52):
        rect(x - 9, 8, 18, 24, INK["plumDeep"], 2)
        rect(x - 6, 10, 12, 20, INK["soot"], 1)
        rect(x - 5, 11, 10, 3, INK["plumLight"], 1)
    for x in range(-366, w + 366, 366):
        rect(x - 2, 7, 4, 26, INK["slateDeep"])
    rect(-40, 0, w + 80, 9, INK["plumDeep"])
    rect(-40, 1, w + 80, 2, INK["bone"])
    rect(-40, 3, w + 80, 3, INK["steel"])
    rect(-40, 6, w + 80, 2, INK["plumLight"])
    im = im.resize((w + 80, h), Image.Resampling.LANCZOS).crop((40, 0, w + 40, h))
    cuts.strip("track", im, [(1.6, 2), (3.4, 4), (7, 8), (14, 12)])


def side_track(cuts):
    # A quieter duplicate rail for a foe or trolley travelling beside the train.
    w, h = 366 * 4, 31
    im = Image.new("RGBA", ((w + 80) * 3, h * 3))
    d = ImageDraw.Draw(im)
    def rect(x, y, width, height, color, r=0):
        d.rounded_rectangle(((x + 40) * 3, y * 3, (x + 40 + width) * 3 - 1, (y + height) * 3 - 1), r * 3, color)
    rect(-40, 7, w + 80, 24, INK["slateDeep"])
    rect(-40, 9, w + 80, 20, INK["slate"])
    for x in range(-26, w + 26, 52):
        rect(x - 8, 8, 16, 21, INK["plumDeep"], 2)
        rect(x - 5, 10, 10, 18, INK["soot"], 1)
    rect(-40, 0, w + 80, 8, INK["plumDeep"])
    rect(-40, 1, w + 80, 2, INK["bone"])
    rect(-40, 3, w + 80, 3, INK["steel"])
    im = im.resize((w + 80, h), Image.Resampling.LANCZOS).crop((40, 0, w + 40, h))
    cuts.strip("side-track", im, [(1.6, 2), (3.4, 4), (7, 8), (14, 12)])


CLUMPS = {
    1: [(306, 465, 374, 495), (974, 532, 1105, 584), (1406, 471, 1498, 504),
        (38, 648, 216, 710), (1260, 742, 1386, 786)],
    2: [(258,555,319,606), (312,568,379,612), (1062,593,1110,627)],
    3: [(1451,521,1620,587), (262,719,392,773), (175,542,289,603)],
}


def floor(cuts, bg):
    act = cuts.act
    field = bg.copy()
    for i, (x, y, r, b) in enumerate(CLUMPS[act]):
        # Estimate a soft matte from the change in value against the clean turf.
        patch = bg[y:b, x:r]
        clean = np.roll(bg[y:b], -405, axis=1)[:, x:r]
        diff = np.linalg.norm(patch-clean, axis=-1)
        alpha = ramp((nd.gaussian_filter(diff, .65)-18)/26)
        if act == 3:
            alpha = ramp((patch[...,2] - patch[...,1]-14)/20)
        cuts.add(f"stone{i}", rgba(patch, alpha))
        if i == 0 and act == 2:
            # A little blue shale, in clusters on the flats.
            shard = Image.new("RGBA",(132,48))
            pebble = bg[573:608,314:373]
            piece = rgba(pebble, ramp((164-pebble[...,1])/28))
            for sx,sy,k in [(0,18,.76),(22,-3,1.4),(83,16,.81)]:
                shard.alpha_composite(piece.resize((round(59*k),round(35*k))),(sx,sy))
            cuts.add("stone3",shard)
        mask = ramp(np.minimum.reduce((X-x, r-X, Y-y, b-Y))/8)
        field = blend(field, np.roll(bg, -405, axis=1), mask)
    # Edge fragments of props and cut-off brushwork disappear into a second stretch of turf.
    if act == 3:
        for left,right,top,bottom,shift in [(-68,437,472,657,-441),(1290,1740,466,650,647),
                                           (127,528,671,824,-465)]:
            mask = ramp(np.minimum.reduce((X-left,right-X,Y-top,bottom-Y))/50)
            field = blend(field,np.roll(bg,shift,axis=1),mask)
    clean = np.roll(field, 880, axis=1)
    field = blend(field, clean, ramp((310-np.minimum(X,W-X))/68))
    field = field[435 if act == 3 else 393:]
    # Deal the other half from the back, and shift the big patches under its brushwork.
    tone = nd.uniform_filter(field, (39, 143, 1))
    other = field - tone + np.roll(tone, 623, axis=1)
    other = blend(other, field, ramp((180-np.minimum(X[0],W-X[0]))/160))
    field = np.hstack([field, other[:, ::-1]])
    field = np.pad(field, ((69 if act == 3 else 27, 0), (0, 0), (0, 0)), mode="reflect")
    im = pixels(field)
    # Short ruts and split earth in the direction of travel.
    rng = np.random.default_rng(831 + act)
    d = ImageDraw.Draw(im, "RGBA")
    for _ in range(48):
        x, y = rng.integers([40, 38], [im.width-190, im.height-15])
        length = rng.uniform(25, 155)
        depth = rng.uniform(1, 6)
        pts = [(x+length*t, y+depth*v) for t,v in [(0,0), (.33,-.45), (.47,.1), (.78,-.3),
                                                       (1,0), (.66,.34), (.49,.92), (.3,.5)]]
        d.polygon(pts, INK["plumDeep"]+"23")
        d.line(pts[-3:]+[pts[0]], INK["cream"]+"28", 1)
    cuts.strip("floor", im.filter(ImageFilter.GaussianBlur(.55)), [(38, 10)])


def veil(a, points, softness=0):
    mask = Image.new("L", (a.shape[1], a.shape[0]))
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(softness)), np.float32) / 255


def loop(im, overlap):
    w = im.shape[1]
    a = im[:, :-overlap].copy()
    a[:, :overlap] = blend(im[:, w-overlap:], a[:, :overlap], ramp(np.linspace(0, 1, overlap)))
    return a


def low_country(cuts, bg):
    x, y = X[:RAIL], Y[:RAIL]
    r, g, b = bg[:RAIL].transpose(2, 0, 1)
    moon = np.hypot((x-392.5)*.985, y-214)
    cuts.add("light", rgba(bg[141:288, 319:466], (ramp((34-moon)/2)
             + .54*np.exp(-np.maximum(moon-32, 0)/10))[141:288, 319:466]))
    # Violet goes much bluer in the silhouettes. Preserve the mist through their coats.
    for i, (left, right, top, bottom, shape) in enumerate([
        (285, 888, 0, 238, [(290,182),(332,114),(504,60),(583,36),(587,0),(701,0),
                           (694,99),(732,86),(852,29),(886,184),(856,202),(809,162),
                           (760,231),(427,230),(457,173),(325,193)]),
        (1170, 1526, 74, 250, [(1170,219),(1211,144),(1302,123),(1329,67),
                               (1396,76),(1403,128),(1506,124),(1518,242),(1195,247)]),
    ]):
        edge = np.interp(y,[0,105,152,200,240],[58,64,70,85,103])
        alpha = ramp((edge - r + g + i*6 + ramp((535-x)/80)*9)/17) * ramp((moon-42)/11)
        alpha *= veil(alpha, shape, 5) * ramp((bottom-y)/48)
        cuts.add(f"rider{i}", rgba(bg[:RAIL],nd.gaussian_filter(alpha,.82)).crop((left,top,right,bottom)))
    # Deal the clouds between the riders across the holes, sinking into the rose bank.
    sky = bg[:RAIL].copy()
    bare = bg[:RAIL,880:1180]
    patch = blend(sky, bare[:,np.int32(np.linspace(0,299,W))], ramp((y-135)/35))
    for left, right, src in [(0,365,patch[:,:280]), (293,956, bare[:,::-1]),
                             (857,1214,bare), (1142,1542,patch[:,:250]), (1464,W,patch[:,1507:])]:
        u = np.linspace(0,1,right-left)
        cloud = src[:, np.int32((src.shape[1]-1)*u)]
        t = np.ones(right-left)
        if left:
            t[:70] = ramp(np.linspace(0,1,70))
        sky[:,left:right] = blend(sky[:,left:right],cloud,t[None,:])
    sky = blend(sky, np.median(bg[:RAIL, 915:978],axis=1)[:,None], ramp((y-194)/61))
    sky[285:] = sky[284]
    sky[222:285] = blend(sky[222:285],bg[222:285,911:912],ramp((y[222:285]-222)/65)*.4)
    # Save a ripple of the cloud bank to draw across the face of the moon.
    mist = loop(sky[25:186],96)
    alpha = ramp((mist[...,0] - np.median(mist[...,0], axis=1)[:,None]+5)/36)
    alpha *= np.sin(np.linspace(0,np.pi,len(mist)))[:,None]**2
    cuts.strip("mist", rgba(mist,nd.gaussian_filter(alpha,2)*.17))
    cuts.strip("sky", pixels(loop(sky,96)))
    herd = Image.new("L", (840, 420))
    hd = ImageDraw.Draw(herd)
    def cow(cx, base, size):
        hd.ellipse((cx - .45*size, base - .82*size, cx + .38*size, base - .31*size), fill=210)
        hd.ellipse((cx + .22*size, base - .72*size, cx + .6*size, base - .42*size), fill=210)
        hd.polygon([(cx + .53*size, base - .68*size), (cx + .8*size, base - .78*size),
                    (cx + .7*size, base - .49*size), (cx + .46*size, base - .42*size)], fill=210)
        for leg in (-.27, .16):
            hd.line((cx + leg*size, base - .38*size, cx + (leg - .04)*size, base), fill=190, width=10)
        hd.line((cx - .4*size, base - .68*size, cx - .68*size, base - .92*size), fill=170, width=7)
        hd.line((cx + .52*size, base - .61*size, cx + .73*size, base - .86*size), fill=170, width=6)
    for cx, base, size in [(116, 325, 122), (340, 350, 142), (588, 326, 112), (742, 357, 128)]:
        cow(cx, base, size)
    herd = herd.filter(ImageFilter.GaussianBlur(7)).resize((420, 210), Image.Resampling.LANCZOS)
    tone = np.mean(bg[95:190], axis=(0, 1)) * .46
    rgb = np.empty((210, 420, 3), dtype=np.float32)
    rgb[:] = tone
    cuts.add("giant", rgba(rgb, np.asarray(herd, dtype=np.float32) / 255 * .48))
    trees(cuts, bg)


def trees(cuts, bg):
    # Dark wood against pink sky, leaving the more distant runs of wire behind it.
    x, y = X[218:RAIL], Y[218:RAIL]
    wood = bg[218:RAIL]
    red = wood[..., 0]
    alpha = ramp((np.interp(y,[218,275,322,355],[184,189,183,142])-red)/43)
    alpha *= ramp((y-245)/15) + (1-ramp((y-245)/15))*ramp((137-red)/33)
    alpha[y >= 362] = 1
    fence = rgba(wood, alpha)
    far = Image.new("RGBA",(W, 72))
    for start in range(0, W, 180):
        far.alpha_composite(fence.crop((452,104,550,148)).resize((184,31)), (start,41))
    gate = fence.crop((344,70,452,148))
    for i, left in enumerate([56,192,410,485,628,857,999,1330,1461,1572]):
        s = [53,72,48,58][i%4]
        far.alpha_composite(gate.resize((s, s*7//10)),(left,72-s*7//10))
    far.putalpha(far.getchannel("A").point(lambda v: v*.47))
    cuts.strip("far",far.filter(ImageFilter.GaussianBlur(.8)),[(3,2)])
    near = Image.new("RGBA",(2*W, 148))
    # Each run begins and ends in plain fence. A lower second run shows more of the distant gates.
    spans = [(0,582,582,148),(461,521,115,98),(739,856,154,125),
             (463,551,172,99),(1109,1399,326,148),(191,327,128,125),
             (452,548,142,122),(740,858,185,145),(3,78,83,121),(179,337,185,148),
             (456,524,201,108),(1225,1404,184,122),(466,584,159,148),
             (338,552,236,134),(957,1093,185,132),(463,521,109,113),
             (1109,1222,98,132),(78,193,144,129)]
    left = 0
    torches = []
    for index, (a,b,w,h) in enumerate(spans):
        if index == len(spans)-1:
            w = 2*W - left
        piece = fence.crop((a,0,b,148))
        for tx,ty in [(16,302),(569,321),(1162,314)]:
            if a < tx < b:
                ImageDraw.Draw(piece).rectangle((tx-a-15,0,tx-a+15,ty-219),fill=0)
                torches.append([round(left+(tx-a)*w/(b-a)),round((ty-366)*h/148),round(h/148,2)])
        near.alpha_composite(piece.resize((w,h)),(left,148-h))
        left += w
    cuts.strip("near", near, [(9,6)])
    cuts.torches = torches
    patch = bg[247:303,:34]
    alpha = ramp((patch[...,1]-125)/80) * ramp((302-Y[247:303,:34])/2)
    cuts.add("flame",rgba(patch,alpha))
    halo(cuts,INK['brim'])


def halo(cuts, color):
    a = Image.new("RGBA",(128,128),color)
    a.putalpha(pixels(255*np.exp(-((X[:128,:128]-64)**2+(Y[:128,:128]-64)**2)/803)))
    cuts.add("halo", a)


def skyline(bg, points, holes=()):
    a = bg[:RAIL]
    mask = veil(a,points,.65)
    for left,top,right,bottom,threshold in holes:
        area = np.s_[top:bottom,left:right]
        mask[area] *= ramp((threshold - a[area][...,1])/30)
    piece = rgba(a,mask)
    return piece.crop(piece.getbbox())


def works(cuts,bg):
    # Preserve the painted cloud bank while filling the sun's cutout.
    sky = bg[:RAIL].copy()
    r = np.hypot(X[:RAIL]-831,Y[:RAIL]-337)
    source = bg[:RAIL,1120:1240]
    u = np.int32(np.mod(np.arange(W), source.shape[1]))
    fill = source[:,u]
    sky = blend(sky, fill, ramp((171-r)/4) * ramp((r-157)/18))
    sky = loop(sky,96)
    cuts.strip("sky",pixels(sky))
    r = np.hypot(X[:RAIL]-831,Y[:RAIL]-337)
    disk = bg[:RAIL].copy()
    sample = bg[181:236,814:881]
    lower = np.pad(sample,((0,311),(0,1605),(0,0)),mode="reflect")
    lower = nd.gaussian_filter(lower,(3,3,0))
    disk = blend(lower,disk, ramp((208-Y[:RAIL])/22)*ramp((171-r)/6))
    disk = blend(disk,np.asarray(bg[169,830]),ramp((r-165)/3))
    alpha = ramp((171-r)/2) + .29*np.exp(-np.maximum(r-169,0)/30)
    cuts.add("light",rgba(disk,alpha).crop((537,50,1125,366)))
    halo(cuts,INK["lime"])

    # Smoke curls from the original, with their sky keyed out.
    for i,(x,y,w,h) in enumerate([(327,3,95,103),(632,31,102,103),(279,53,85,58)]):
        p = bg[y:y+h,x:x+w]
        u,v = X[:h,:w], Y[:h,:w]
        t = ramp((p[...,0]-74)/42) * ramp((1-np.hypot((u/w-.5)*2,(v/h-.5)*2))/.19)
        cuts.add(f"puff{i}",rgba(p,t))

    cars = skyline(bg, [(1385,302),(1409,284),(1432,284),(1432,264),(1443,264),
        (1443,284),(1492,284),(1492,261),(1503,261),(1503,284),(1534,302),
        (1534,328),(1507,329),(1507,343),(1496,358),(1421,358),(1406,343),(1406,329),(1386,329)],
        [(1402,329,1510,358,162)])
    block = skyline(bg, [(1290,366),(1292,320),(1311,308),(1327,308),(1332,237),(1343,237),
        (1351,308),(1356,308),(1355,279),(1366,279),(1368,308),(1371,308),(1371,289),
        (1381,289),(1382,311),(1386,316),(1386,366)])
    shed = skyline(bg,[(957,336),(975,320),(1024,320),(1024,316),(1045,294),
        (1064,294),(1078,161),(1103,161),(1116,294),(1119,294),(1122,228),
        (1135,228),(1141,294),(1187,294),(1211,316),(1207,319),(1207,366),(959,366)])
    far = Image.new("RGBA",(W,144))
    for i in range(15):
        piece = block if i%3 else shed
        size = [84,122,100,140,82][i%5]
        w = int(size * piece.width / piece.height)
        x = round((W-w)*i/14)
        far.alpha_composite(piece.resize((w,size)),(x,144-size))
        if i%3 != 0:
            cuts.stacks.append([x+round(w*.51), -size+5, round(.45*size/120,2)])
    for x in (85,590,1362):
        line = ImageDraw.Draw(far)
        line.rounded_rectangle((x-9,132,x+315,139),radius=3,fill=tuple(bg[322,1410].astype(int)))
        for delta in (0,155):
            far.alpha_composite(cars,(x+delta,144-cars.height-8))
    far.putalpha(far.getchannel("A").point(lambda a:a*.72))
    cuts.strip("far",far,[(3,2)])

    refinery = skyline(bg,[(0,231),(45,205),(43,151),(48,137),(102,136),(105,126),
        (118,123),(160,136),(161,157),(157,157),(160,211),(181,231),(186,229),(186,206),
        (203,206),(208,243),(220,251),(225,246),(225,225),(236,220),(235,208),(253,208),
        (258,221),(265,224),(268,243),(277,247),(286,121),(310,119),(314,132),(318,217),
        (338,240),(348,251),(347,194),(363,194),(370,271),(391,291),(390,366),(0,366)],
        [(59,151,99,196,128),(135,154,151,191,124),(42,177,60,265,151),(0,220,90,264,136),(154,188,284,240,153)])
    crane = skyline(bg,[(381,235),(399,235),(401,219),(426,219),(498,189),(505,192),
        (505,208),(510,210),(510,227),(505,229),(510,295),(525,296),(525,366),(386,366)],
        [(389,209,500,294,139),(417,196,489,217,122)])
    mill = skyline(bg,[(518,281),(564,261),(569,193),(590,191),(597,246),(620,238),
        (734,281),(734,292),(728,292),(729,365),(522,365),(523,292),(518,292)])
    hoist = skyline(bg,[(902,265),(916,264),(918,253),(937,253),(997,223),(1003,227),
        (1003,266),(1005,286),(1016,286),(1016,301),(979,301),(979,286),(990,286),
        (991,237),(977,247),(947,281),(952,366),(903,366)],
        [(895,215,1020,355,190),(911,232,993,350,158),(978,240,1015,285,163)])
    cuts.add("giant", crane.resize((360, 430), Image.Resampling.LANCZOS))
    near = Image.new("RGBA",(2*W,250))
    near.paste(Image.fromarray(np.uint8(np.tile(bg[358:366],(1,2,1)))),(0,242))
    for piece, x, w, h, reverse in [
        (refinery,0,391,247,False),(crane,381,145,177,False),(mill,517,217,175,False),
        (hoist,892,116,143,False),(shed,1003,254,205,False),
        (shed,1592,189,146,True),(mill,1778,226,187,True),(crane,1995,171,205,True),
        (hoist,2381,103,131,True),(mill,2470,196,153,False),(refinery,2656,358,225,True),
        (hoist,3109,124,161,False)]:
        im = piece.resize((w,h))
        near.alpha_composite(ImageOps.mirror(im) if reverse else im,(x,250-h))
        def place(px,py):
            return [round(x+w*(1-px if reverse else px)),round(-h*py)]
        if piece in (mill,refinery,shed):
            px = .29 if piece is mill else .765 if piece is refinery else .526
            cuts.torches.append(place(px,.98)+[round(h/piece.height,2)])
            if piece is mill:
                cuts.fires.append(place(.486,.17))
            if piece is refinery:
                for t in (.12,.27,.42):
                    cuts.fires.append(place(t,.084))
    # The works at the edge of the painting run under the next building.
    annex = shed.resize((215,150))
    near.alpha_composite(annex,(2*W-148,100))
    near.alpha_composite(annex,(-148,100))
    cuts.torches.append([2*W-35,-147,.73])
    near_a = np.asarray(near, dtype=np.float32)
    near_a[:,:,:3] = near_a[:,:,:3] * .84 + np.asarray([82, 139, 194], dtype=np.float32) * .16
    near_a[:,:,3] *= .88
    near = pixels(near_a)
    cuts.strip("near",near,[(10,6)])


def canyon(cuts,bg):
    x,y = X[:RAIL],Y[:RAIL]
    _,g,b = bg[:RAIL].transpose(2,0,1)
    alpha = ramp((np.interp(y,[0,120,190,250],[41,45,60,73])-g+b)/19)
    alpha *= veil(alpha,[(446,225),(530,124),(618,108),(567,91),(705,12),(829,0),
            (937,0),(966,60),(1079,18),(1120,45),(1145,185),(1067,131),(1111,246),(522,268)],6)
    alpha *= ramp((262-y)/55)
    horse = rgba(bg[:RAIL],nd.gaussian_filter(alpha,.55)).crop((420,0,1160,270))
    cuts.add("rider0",horse)
    sky = bg[:RAIL].copy()
    # Wind the smoke across the missing riders and down over their hooves.
    for left,right,source in [(0,415,356),(303,675,1136),(546,932,364),(790,1312,354),(1169,W,1138)]:
        u = np.linspace(0,1,right-left)
        v = Y[:RAIL,left:right]
        src = source + (157-57*ramp((v-84)/44) if source < 600 else 90)*u
        shift = 15*np.sin(5*u+left) + (11 if left == 546 else 0)
        row = np.maximum(0, v + shift * ramp((270-v)/100))
        cloud = np.stack([nd.map_coordinates(channel,[row,np.broadcast_to(src,row.shape)],order=1)
                          for channel in bg.transpose(2,0,1)],axis=2)
        edge = ramp(u*4.1) if left else np.ones(len(u))
        sky[:,left:right] = blend(sky[:,left:right],cloud,edge[None,:])
    bank = bg[:RAIL,415:518].mean(axis=1)
    sky = blend(sky,bank[:,None],ramp((y-200)/88)*.81)
    sky[297:] = sky[296]
    for left, right, src in [(80,321,352),(633,804,1118),(1137,1356,373)]:
        u = np.linspace(0,1,right-left)
        patch = bg[:RAIL, src+np.int32(119*u)]
        edge = (np.sin(np.pi*u)**2) * ramp((Y[:RAIL,left:right]-95)/42)
        sky[:,left:right] = blend(sky[:,left:right],patch,edge*ramp((260-Y[:RAIL,left:right])/52))
    sky = loop(sky,50)
    cuts.strip("sky",pixels(sky))
    smoke = sky[47:220]
    soft = ramp((smoke[...,1]-smoke[...,1].mean(axis=1)[:,None]+12)/41)
    soft *= np.sin(np.linspace(0,np.pi,len(smoke)))[:,None]**2
    cuts.strip("mist",rgba(smoke,soft*.43).resize((1072,173)))

    ridge = bg[254:RAIL]
    shape = ramp((64-ridge[...,1]+ridge[...,2])/36)
    shape[Y[254:RAIL] > 313] = 1
    bridge = np.interp(X[254:RAIL],[1192,1211,1375,1386],[303,299,295,301])
    over = (X[254:RAIL] > 1192) & (X[254:RAIL] < 1386)
    shape[over] = ramp((Y[254:RAIL]-bridge+2)/3)[over]
    # The trestle stands proud of the train, visible over the cars.
    mesa = loop(np.dstack([ridge,shape*255]),72)
    far = pixels(mesa).resize((1600,148),Image.Resampling.LANCZOS)
    cuts.strip("far",far,[(4,2)])
    for i,(l,r,t,bottom) in enumerate([(1211,1238,247,299),(1238,1265,229,298),
                   (1265,1314,217,297),(1314,1336,231,296),(1336,1375,247,295)]):
        patch = bg[t:bottom,l:r]
        alpha = ramp((patch[...,0]-175)/52) * ramp((Y[t:bottom,l:r]-t)/9)
        cuts.add(f"blaze{i}",rgba(patch,alpha))
        cuts.fires.append([(l+r)//2,round((bottom-366)*148/112)])
    smog = bg[96:245,1280:1480]
    key = ramp((smog[...,0]-70)/61)
    key *= ramp((245-Y[96:245,1280:1480])/26)
    cuts.add("fume",rgba(smog,key))
    halo(cuts,INK["lime"])

    # Low, closer shelves of rock.
    ledge = Image.new("RGBA",(2*W,64))
    ridge = bg[275:RAIL]
    for l,r,x,w,h in [(0,451,0,614,38),(1410,W,846,381,30),
                     (23,543,1628,710,46),(1421,W,2856,488,38)]:
        a = ridge[:,l:r]
        mask = ramp((41+a[...,2]-a[...,1])/42)
        mask *= ramp((np.minimum(X[:91,:r-l],r-l-X[:91,:r-l]))/59)
        ledge.alpha_composite(rgba(a*.78,mask).resize((w,h)),(x,64-h))
    cuts.strip("near",ledge,[(11,6)])

    # The green fire under the bridge, with the painted braces lifted off it.
    stone = bg[379:434].copy()
    x,y = X[379:434],Y[379:434]
    green = stone[...,1] > 146
    floor = 419 - 8*np.cos((x-50)*2*np.pi/W) + 1.4*np.sin(x*.043) + .65*np.cos(x*.093)
    for j in range(55):
        ok = green[j]
        if ok.any():
            for plane in stone[j].T:
                plane[:] = np.interp(x[j],x[j,ok],plane[ok])
        else:
            stone[j] = stone[j-1]
    stone = nd.gaussian_filter(stone,(1.5,6,0))
    stone = blend(stone, np.asarray(bg[400,61]), ramp((y-floor+8)/8))
    # Only use rock below the glow. Feather the lower edge into the open ground.
    stone = blend(stone,bg[435:490],ramp((y-floor+2)/4))
    stone = blend(stone,np.asarray(bg[422,410])*.78,.8*ramp(1-np.abs(y-floor+3)/3))
    stone = blend(stone, np.asarray(bg[349,1342]), .15*ramp((floor-y)/5))
    for name, mask in [("gorge",1),("rim",ramp((y-floor+5)/3))]:
        band = loop(np.dstack([stone,255*mask*ramp((433-y)/7)]),80)
        cuts.strip(name,pixels(band).resize((1592,77)),[(14,6)])


def trestle(cuts):
    w = 1464
    im = Image.new("RGBA",((w+200)*3,210))
    d = ImageDraw.Draw(im)
    edge,wood,lit = INK["plumDeep"],INK["soot"],INK["plumLight"]
    def beam(x,y,x2,y2,width,color):
        d.line(((x+100)*3,y*3,(x2+100)*3,y2*3),fill=color,width=width*3)
    for x in range(0,w+1,183):
        for end in [x-51,x+51]:
            beam(x,54,end,10,11,edge)
            beam(x,54,end,10,6,wood)
        beam(x,12,x,68,18,edge)
        beam(x,12,x,67,12,lit)
        beam(x-3,12,x-3,67,7,wood)
        beam(x-13,52,x+13,52,10,edge)
        beam(x-12,51,x+12,51,5,wood)
    for y,width,color in [(10,15,edge),(10,8,wood),(4,4,edge),(2,3,INK["steel"])]:
        beam(-100,y,w+100,y,width,color)
    for x in range(0,w+1,183):
        beam(x-21,15,x+21,15,15,edge)
        beam(x-19,14,x+19,14,10,lit)
        for bolt in [x-14,x+14]:
            beam(bolt-2,13,bolt+2,13,4,INK["steel"])
    im = im.resize((w+200,70),Image.Resampling.LANCZOS).crop((100,0,w+100,70))
    cuts.strip("track",im,[(2.5,2),(6,4),(13,8),(27,12)])


def ground_life(cuts, bg):
    # Large, sparse silhouettes keep the open ground alive without making a pattern.
    def canvas(w, h):
        return Image.new("RGBA", (w * 3, h * 3))

    def line(draw, points, fill, width=3):
        draw.line([(3 * x, 3 * y) for x, y in points], fill=fill, width=width * 3, joint="curve")

    def finish(im):
        return im.resize((im.width // 3, im.height // 3), Image.Resampling.LANCZOS)

    if cuts.act == 1:
        boulder = canvas(210, 92)
        d = ImageDraw.Draw(boulder)
        d.polygon([(3*x, 3*y) for x,y in [(8,74),(35,43),(78,30),(121,38),(160,55),(195,79),(195,88),(8,88)]], fill=INK["plumLight"], outline=INK["plumDeep"], width=9)
        line(d, [(35,67),(81,46),(119,53),(159,72)], INK["wash"], 3)
        line(d, [(20,84),(58,72),(108,77),(180,85)], INK["plumDeep"], 3)
        cuts.add("big0", finish(boulder))
        sign = canvas(164, 120)
        d = ImageDraw.Draw(sign)
        d.rounded_rectangle((48,24,432,201), radius=21, fill=INK["slate"], outline=INK["plumDeep"], width=12)
        d.rectangle((63,42,417,183), fill=INK["slateDeep"], outline=INK["plumLight"], width=6)
        line(d, [(240,201),(240,360)], INK["plumDeep"], 13)
        line(d, [(240,201),(240,360)], INK["soot"], 7)
        cuts.add("big1", finish(sign))
        rib = canvas(188, 92)
        d = ImageDraw.Draw(rib)
        line(d, [(20,72),(168,72)], INK["plumDeep"], 5)
        for x in (35,62,89,116,143):
            line(d, [(x,72),(x-18,28),(x-12,9)], INK["plumLight"], 6)
            line(d, [(x,72),(x+18,28),(x+12,9)], INK["plumLight"], 6)
        cuts.add("big2", finish(rib))
    elif cuts.act == 2:
        slag = canvas(200, 82)
        d = ImageDraw.Draw(slag)
        d.polygon([(3*x,3*y) for x,y in [(8,74),(25,43),(63,51),(92,23),(131,47),(164,30),(194,74)]], fill=INK["slateDeep"], outline=INK["plumDeep"], width=9)
        for x,y,w in [(35,49,18),(72,36,26),(111,53,22),(153,45,16)]:
            d.ellipse((3*(x-w/2),3*(y-w/3),3*(x+w/2),3*(y+w/3)), fill=INK["soot"], outline=INK["plumLight"], width=5)
        cuts.add("big0", finish(slag))
        pipe = canvas(190, 88)
        d = ImageDraw.Draw(pipe)
        line(d, [(12,67),(55,67),(81,42),(173,42)], INK["plumDeep"], 17)
        line(d, [(12,67),(55,67),(81,42),(173,42)], INK["steel"], 9)
        d.ellipse((3*3,3*57,3*22,3*76), fill=INK["slate"], outline=INK["plumDeep"], width=6)
        d.ellipse((3*163,3*32,3*186,3*55), fill=INK["slate"], outline=INK["plumDeep"], width=6)
        cuts.add("big1", finish(pipe))
        puddle = canvas(200, 65)
        d = ImageDraw.Draw(puddle)
        d.ellipse((12,48,588,180), fill=INK["brim"], outline=INK["plumDeep"], width=9)
        d.ellipse((45,65,555,156), fill=INK["lemon"], outline=INK["brim"], width=5)
        cuts.add("big2", finish(puddle))
    else:
        boulder = canvas(210, 92)
        d = ImageDraw.Draw(boulder)
        d.polygon([(3*x,3*y) for x,y in [(8,78),(41,41),(93,28),(141,42),(195,76),(195,88),(8,88)]], fill=INK["plumLight"], outline=INK["plumDeep"], width=9)
        line(d, [(28,75),(81,48),(128,61),(183,78)], INK["wash"], 3)
        line(d, [(16,88),(75,76),(142,82),(193,88)], INK["plumDeep"], 3)
        cuts.add("big0", finish(boulder))
        cracks = canvas(196, 90)
        d = ImageDraw.Draw(cracks)
        line(d, [(8,61),(39,55),(66,65),(98,47),(127,56),(183,43)], INK["plumDeep"], 5)
        line(d, [(39,55),(44,28),(63,11)], INK["lime"], 3)
        line(d, [(98,47),(95,18),(111,6)], INK["lime"], 3)
        line(d, [(127,56),(145,31),(174,20)], INK["lime"], 3)
        cuts.add("big1", finish(cracks))
        cart = canvas(200, 104)
        d = ImageDraw.Draw(cart)
        d.polygon([(27,33),(170,33),(185,78),(14,78)], fill=INK["soot"], outline=INK["plumDeep"], width=9)
        line(d, [(28,34),(55,12),(166,21),(170,34)], INK["plumLight"], 6)
        for x in (47,151):
            d.ellipse((3*(x-15),3*68,3*(x+15),3*98), fill=INK["slate"], outline=INK["plumDeep"], width=7)
        cuts.add("big2", finish(cart))


class Paint:
    """Rounded ink and a lit edge, drawn oversize for the small trackside silhouettes."""
    def __init__(self, w, h):
        self.size = (w,h)
        self.im = Image.new("RGBA",(w*3,h*3))
        self.d = ImageDraw.Draw(self.im)

    def line(self, points, width=3, color="plumDeep"):
        self.d.line([(round(3*x),round(3*y)) for x,y in points],fill=INK[color],width=round(width*3),joint="curve")

    def shape(self, points, color, width=3):
        self.d.polygon([(3*x,3*y) for x,y in points],fill=INK[color])
        if width:
            self.line(points+[points[0]],width)

    def box(self,x,y,w,h,r,color,width=3):
        self.d.rounded_rectangle((3*x,3*y,3*(x+w),3*(y+h)),3*r,
                                 fill=INK[color],outline=INK["plumDeep"],width=round(width*3))

    def bar(self,a,b,width=9,color="soot"):
        self.line([a,b],width)
        self.line([a,b],width-4,color)

    def finish(self, fog):
        im = self.im.resize(self.size,Image.Resampling.LANCZOS)
        rgb = np.asarray(im,dtype=np.float32)[:,:,:3]
        tone = np.linspace(.29,.11,im.height)[:,None]
        return rgba(blend(rgb,fog,tone),np.asarray(im.getchannel("A"))/255)


def wayside(cuts,bg):
    fog = np.mean(bg[245:320,104:192],axis=(0,1))
    # The two different weights of wire hang from the glass insulators.
    w,h = 876,198
    pole = Paint(w,h)
    x = w//2
    for y,sag,weight in [(19,27,2.4),(36,21,1.8)]:
        pole.line([(n,y+sag*(1-((n-x)/x)**2)) for n in range(0,w+1,4)],weight)
    for j in (0,w):
        pole.shape([(j-6,h),(j-4,6),(j,3),(j+4,6),(j+6,h)],"soot")
        pole.line([(j-2,8),(j-3,h)],1.6,"plumLight")
        for sign in (-1,1):
            pole.bar((j,51),(j+21*sign,22),5)
            for a in (14,25):
                pole.box(j+a*sign-4,12,8,11,3,"plumLight",2)
                pole.line([(j+a*sign-2,15),(j+a*sign+1,15)],1.8,"wash")
        for y in (20,38):
            pole.box(j-33,y,66,8,2,"plumLight",2)
            pole.box(j-3,y+1,6,6,2,"soot",1.5)
        pole.box(j-8,123,16,9,2,"slate",2)
    cuts.strip("line",pole.finish(fog),[(13,7)])

    def keep(key,p):
        im = p.finish(fog)
        cuts.add(key,im)
        cuts.add(key+"Fast",smear(ImageOps.expand(im,(62,0)),21))

    # A shield picked out on a cast iron mile board.
    board = Paint(80,121)
    board.box(34,17,12,112,3,"soot")
    board.box(4,9,72,55,9,"slate")
    board.box(8,13,64,47,5,"slateDeep",1.5)
    for x in (15,65):
        for y in (21,51):
            board.box(x-2,y-2,4,4,2,"steel",1)
    logo = Image.open(ART/"logo.cowtrans.webp").convert("RGBA")
    shield = logo.crop((0,0,round(logo.width*.185),logo.height))
    board.im.alpha_composite(shield.resize((132,139)),(54,39))
    keep("mile",board)

    signal = Paint(90,157)
    signal.box(20,30,13,148,4,"slate")
    signal.box(18,76,17,11,2,"plumLight",2)
    signal.shape([(24,31),(76,7),(84,24),(29,46)],"wash")
    signal.line([(63,15),(68,28)],7,"slateDeep")
    signal.box(8,14,37,57,18,"slateDeep")
    signal.box(14,20,25,23,12,"brim")
    signal.box(16,23,9,8,4,"bone",0)
    signal.box(15,45,23,20,10,"soot")
    signal.box(6,36,40,7,3,"slate",2)
    keep("signal",signal)

    if cuts.act != 3:
        tower = Paint(172,206)
        for a,b in [(32,120),(120,32)]:
            tower.bar((a,103),(b,209),11)
            tower.bar((a,105),(a,209),13,"plumLight")
        tower.bar((32,163),(120,163),9)
        tower.bar((74,103),(74,207),12)
        tower.bar((120,91),(163,129),14,"slate")
        tower.box(155,121,15,13,3,"slate",2)
        tower.box(17,40,117,69,9,"slate" if cuts.act==2 else "plumLight")
        for x in range(25,131,11):
            tower.line([(x,45),(x,103)],1.5,"soot")
        for y in (54,91):
            tower.box(15,y,121,8,2,"slateDeep",2)
            tower.line([(21,y+2),(67,y+2)],1,"steel")
        tower.box(8,101,136,13,4,"soot")
        tower.shape([(10,43),(74,10),(141,43)],"slateDeep")
        tower.shape([(13,42),(74,10),(55,42)],"slate",0)
        tower.line([(12,41),(74,10),(140,42)])
        tower.box(6,38,139,10,4,"slate",2)
        tower.box(68,5,14,12,4,"soot",2)
        tower.bar((103,95),(103,191),5)
        tower.bar((116,95),(116,191),5)
        for y in range(99,191,10):
            tower.line([(104,y),(115,y)],2)
        keep("tower",tower)

    if cuts.act == 2:
        vent = Paint(86,124)
        vent.shape([(12,122),(26,24),(60,24),(74,122)],"slateDeep")
        vent.box(19,15,48,14,4,"slate")
        vent.box(14,53,58,49,6,"soot")
        for y in (61,71,81,91):
            vent.box(21,y,44,6,3,"lime",1.5)
        vent.box(6,106,74,22,4,"slate")
        keep("vent",vent)
    else:
        skull = Paint(104,114)
        skull.box(45,23,14,102,3,"soot")
        skull.box(43,67,18,9,2,"plumLight",2)
        for d in (-1,1):
            horn = [(20,25),(34,25),(43,18),(48,7),(47,24),(36,34),(20,36)]
            skull.shape([(52+d*x,y) for x,y in horn],"boneDim")
        skull.shape([(30,28),(36,20),(52,18),(68,20),(74,28),(71,45),
                     (64,49),(59,64),(45,64),(40,49),(33,45)],"boneDim")
        skull.shape([(37,23),(52,20),(66,23),(52,35)],"bone",0)
        for x in (40,64):
            skull.box(x-5,32,10,12,5,"plumDeep",0)
        skull.line([(49,60),(52,55),(55,60)],3)
        keep("skull",skull)
    if cuts.act == 3:
        marker = Paint(76,143)
        marker.shape([(17,145),(26,37),(38,12),(50,37),(59,145)],"plumLight")
        marker.shape([(37,19),(48,39),(55,141),(37,141)],"soot",0)
        marker.box(19,38,38,10,4,"slate")
        marker.box(15,103,46,12,3,"slate")
        for y in (57,73):
            marker.shape([(24,y),(37,y+5),(51,y),(51,y+10),(37,y+15),(24,y+10)],"boneDim",2)
        keep("marker",marker)

    grass = Paint(161,36)
    for x in (9,23,39,52,59,65,77,94,119):
        grass.shape([(x,37),(x+9,19+x%12),(x+28,x%26+3),(x+18,21+x%10),(x+15,37)],"plumDeep",0)
    cuts.add("grass",grass.finish(fog))


def build(act, name):
    bg = np.asarray(Image.open(ART / f"bg.{name}.webp").convert("RGB"), dtype=np.float32)
    cuts = Cuts(act)
    floor(cuts, bg)
    [low_country, works, canyon][act-1](cuts, bg)
    if act != 3:
        track(cuts)
    else:
        trestle(cuts)
    side_track(cuts)
    ground_life(cuts, bg)
    wayside(cuts,bg)
    return cuts.pack()


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    names = ["low_country.line","steerworks.flats","over_the_moon.trestles"]
    table = {i: build(i, name) for i, name in enumerate(names, 1)}
    (GAME / "client/rail/land-cuts.ts").write_text(
        "// Strip exposures and sprite frames from art/land.py.\nexport const CUTS = "
        + re.sub(r"\[\s+([-\d.,\s]+)\]", lambda m: "[" + ", ".join(re.findall(r"[-\d.]+", m[1])) + "]",
                 json.dumps(table, indent=2)) + " as const;\n")

