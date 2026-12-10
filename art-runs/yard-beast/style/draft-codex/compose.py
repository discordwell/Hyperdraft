"""Compose the Cold Porcelain screens and review sheets from the built finals.

Run from any directory after pnpm art:build. Screen sizes come from SIZE_GRID.
The rows are sample play states. The script makes layouts and masks.
"""
from functools import cache
from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
FINAL = HERE / 'final'
SCREENS = HERE / 'screens'
RESAMPLE = Image.Resampling.LANCZOS

PAPER = '#e9ede9'
PORCELAIN = '#f3f5ef'
INK = '#263453'
COBALT = '#425995'
RAIL = '#465e91'
PALE = '#c1d1e8'
LEMON = '#f2f752'
RED = '#cf4657'
FOG = '#a4b6ba'
BLUE_RULE = '#7b90b1'

CARDS = (
    ('hundred-days', 'Hundred Days', 1),
    ('enormous-tip', 'Enormous Tip', 2),
    ('last-to-leave', 'Last to Leave', 3),
)
FLOORS = (
    ('deep-cells', 'The Deep Cells', 'bg.deep-cells.block', 'hall-moth', 'Hall Moth', 'bite', 4),
    ('offices', 'The Offices', 'bg.offices.shelters', 'office-security', 'Office Security', 'net', 6),
    ('yard', 'The Yard', 'bg.yard.gate', 'kennel-dog', 'Kennel Dog', 'bite', 9),
)


def grid():
    source = (ROOT / 'yard/harness/targets.ts').read_text()
    block = source.split('export const SIZE_GRID = [', 1)[1].split('] as const', 1)[0]
    sizes = [tuple(map(int, pair)) for pair in re.findall(r'\[(\d+), (\d+)\]', block)]
    return sizes[0], sizes[-1]


@cache
def picture(key):
    for ext in ('webp', 'png'):
        path = FINAL / f'{key}.{ext}'
        if path.exists():
            with Image.open(path) as image:
                return image.convert('RGBA')
    raise FileNotFoundError(key)


@cache
def font(px, style):
    fonts = Path('/System/Library/Fonts/Supplemental')
    preferred = {'label': 'DIN Condensed Bold.ttf', 'body': 'Arial.ttf', 'bold': 'Arial Bold.ttf'}[style]
    fallback = 'DejaVuSans.ttf' if style == 'body' else 'DejaVuSans-Bold.ttf'
    try:
        return ImageFont.truetype(str(fonts / preferred), px)
    except OSError:
        return ImageFont.truetype(fallback, px)


class Screen:
    """Draw on a 1280-unit-wide canvas with responsive vertical space."""

    def __init__(self, size):
        self.image = Image.new('RGB', size, PAPER)
        self.mask = Image.new('L', size)
        self.draw = ImageDraw.Draw(self.image)
        self.scale = size[0] / 1280
        self.h = size[1] / self.scale

    def point(self, p):
        return tuple(round(value * self.scale) for value in p)

    def rect(self, b, fill, outline=None, width=1):
        self.draw.rectangle(self.point(b), fill, outline, max(1, round(width * self.scale)))

    def polygon(self, pts, fill):
        self.draw.polygon([self.point(p) for p in pts], fill)

    def line(self, pts, fill, width=1):
        self.draw.line([self.point(p) for p in pts], fill, max(1, round(width * self.scale)))

    def oval(self, b, fill, outline=None, width=1):
        self.draw.ellipse(self.point(b), fill, outline, max(1, round(width * self.scale)))

    def type(self, x, y, words, size=17, fill=INK, style='label', anchor='lm'):
        self.draw.text(self.point((x, y)), words, fill, font=font(max(1, round(size * self.scale)), style), anchor=anchor)

    def image_at(self, image, b, *, cutout=False, mask=False, crop=True):
        x0, y0, x1, y1 = self.point(b)
        size = x1 - x0, y1 - y0
        if cutout:
            image = image.crop(image.getbbox())
            image.thumbnail(size, RESAMPLE)
            location = (x0 + (size[0] - image.width) // 2, y1 - image.height)
        else:
            image = ImageOps.fit(image, size, RESAMPLE) if crop else image.resize(size, RESAMPLE)
            location = x0, y0
        alpha = image.getchannel('A')
        self.image.paste(image, location, alpha)
        if mask:
            self.mask.paste(255, (*location, location[0] + image.width, location[1] + image.height), alpha)

    def save(self, name):
        w, h = self.image.size
        file = f'{name}-{w}x{h}.png'
        self.image.save(SCREENS / file, optimize=True)
        self.mask.save(SCREENS / 'masks' / file, optimize=True)


def glyph(s, shape, x, y, colour=INK, r=10):
    if shape == 'heart':
        s.polygon([(x-r,y-2),(x-r*.54,y-r*.68),(x,y-r*.41),(x+r*.54,y-r*.68),
                   (x+r,y-2),(x+r*.68,y+r*.35),(x,y+r),(x-r*.68,y+r*.35)], colour)
    elif shape == 'coin':
        s.oval((x-r,y-r,x+r,y+r), None, colour, 2)
        s.line([(x,y-r*.52),(x,y+r*.52)], colour, 2)
    elif shape == 'bite':
        s.polygon([(x-r,y-r*.58),(x,y-r*.15),(x+r,y-r*.58),(x+r*.5,y+r*.60),
                   (x,y+r*.18),(x-r*.5,y+r*.60)], colour)
    elif shape == 'net':
        s.oval((x-r,y-r,x+r*.45,y+r*.45), None, colour, 2)
        s.line([(x,y),(x+r,y+r)], colour, 2)
    elif shape == 'shield':
        s.polygon([(x-r*.75,y-r),(x+r*.75,y-r),(x+r*.59,y+r*.34),
                   (x,y+r),(x-r*.59,y+r*.34)], colour)
    elif shape == 'book':
        s.rect((x-r,y-r*.7,x+r,y+r*.7), None, colour, 2)
        s.line([(x,y-r*.7),(x,y+r*.7)], colour, 2)
    elif shape == 'arrow':
        s.line([(x-r,y),(x+r,y)], colour, 2)
        s.line([(x+r*.35,y-r*.6),(x+r,y),(x+r*.35,y+r*.6)], colour, 2)
    elif shape == 'key':
        s.oval((x-r,y-r,x+1,y+1), None, colour, 2)
        s.line([(x,y),(x+r,y+r),(x+r*1.4,y+r*.6)], colour, 2)
    elif shape == 'tin':
        s.rect((x-r,y-r*.58,x+r,y+r*.60), None, colour, 2)
        s.line([(x-r*.66,y-r*.11),(x+r*.67,y-r*.11)], colour, 2)
    elif shape == 'crate':
        s.rect((x-r,y-r,x+r,y+r), None, colour, 2)
        s.line([(x-r,y-r),(x+r,y+r)], colour, 2)


def header(s, title, active=''):
    s.rect((0, 0, 1280, 70), PORCELAIN)
    s.rect((0, 0, 12, 70), COBALT)
    s.line([(0, 69), (1280, 69)], BLUE_RULE, 2)
    s.type(43, 35, title, 39)
    for x in (560, 684, 785, 1022, 1143):
        s.line([(x, 24), (x, 47)], '#b1bdcd')
    glyph(s, 'heart', 591, 34, COBALT, 9)
    s.type(612, 35, '44 / 56', 19, style='bold')
    glyph(s, 'coin', 713, 35, COBALT, 8)
    s.type(733, 35, '36', 19, style='bold')
    glyph(s, 'tin', 817, 35, COBALT, 9)
    glyph(s, 'key', 852, 35, COBALT, 8)
    for x, label in ((1083,'Plan'),(1201,'Deck')):
        if label == active:
            s.rect((x-47, 17, x+47, 54), COBALT)
        s.type(x, 34, label, 21, PORCELAIN if label == active else INK, anchor='mm')


def tag(s, x, y, words, count):
    length = 33 + len(words) * 7.4
    s.rect((x-length/2, y, x+length/2, y+24), '#e3e9eb', BLUE_RULE)
    s.type(x, y+12, f'{words}  {count}', 16, anchor='mm')


def intent(s, x, y, shape, count):
    s.polygon([(x-29,y),(x+23,y),(x+29,y+6),(x+29,y+35),(x-29,y+35)], PORCELAIN)
    s.line([(x-29,y+35),(x+29,y+35)], COBALT, 2)
    glyph(s, shape, x-13, y+17, COBALT, 8)
    s.type(x+12, y+18, str(count), 21, anchor='mm')


def sprite(s, key, x, foot, height, shadow=46):
    img = picture(f'char.{key}')
    sw = s.point((shadow*2+22,30))
    shade = Image.new('L',sw)
    ImageDraw.Draw(shade).ellipse((sw[0]//12,sw[1]//3,sw[0]*11//12,sw[1]*2//3),126)
    shade = shade.filter(ImageFilter.GaussianBlur(max(1,round(2.4*s.scale))))
    loc = s.point((x-shadow-11,foot-14))
    s.image.paste('#29364d',(*loc,loc[0]+sw[0],loc[1]+sw[1]),shade)
    s.image_at(img, (x-275, foot-height, x+275, foot), cutout=True, mask=True)


def cage(s, x, y, w, h, marked=True):
    left, top, right, bottom = x, y, x + w, y + h
    s.line([(left, bottom),(left,top),(right,top),(right,bottom),(left,bottom)], '#a8bac6', 5)
    s.line([(left+12,bottom),(left+12,top),(right-12,top),(right-12,bottom)], '#b6c6d0', 3)
    if marked:
        s.rect((right-15,top+8,right+5,top+25), LEMON)
        s.line([(right-8,top+20),(right-3,top+12)], INK, 2)


def card(s, x, y, key, title, rarity, selected):
    w, h = 145, 134
    frames = ('#adbdca', '#8aafd8', '#ad9bcf')
    colour = frames[rarity-1]
    s.polygon([(x+3,y+6),(x+w+3,y+6),(x+w+3,y+h+6),(x+3,y+h+6)], '#364d76')
    s.polygon([(x,y),(x+w-12,y),(x+w,y+12),(x+w,y+h),(x,y+h)], colour)
    s.image_at(picture(f'card.{key}'), (x+5,y+24,x+w-5,y+101))
    s.rect((x+5,y+101,x+w-5,y+h-5), PORCELAIN)
    s.type(x+11,y+116,title,20)
    for n in range(rarity):
        center = x+13+n*11
        s.polygon([(center,y+7),(center+4,y+11),(center,y+15),(center-4,y+11)], INK)
    if selected:
        s.line([(x,y+h),(x+w,y+h)], PORCELAIN, 3)


def hand(s, active):
    seam = s.h - 154
    s.rect((0,seam,1280,s.h), RAIL)
    s.line([(0,seam),(1280,seam)], '#bacce1', 3)
    s.line([(0,seam+13),(1280,seam+13)], '#576da0')
    order = CARDS[active:] + CARDS[:active]
    for i, (key, label, rarity) in enumerate(order):
        card(s, 408+i*158, seam + (5 if i == 0 else 13), key, label, rarity, i == 0)
    for x, label, number in ((60,'Draw',8),(120,'Discard',4)):
        s.rect((x-14,seam+78,x+14,seam+106),None,'#9cacc4',2)
        s.type(x,seam+92,str(number),18,PORCELAIN,anchor='mm')
        s.type(x,seam+120,label,16,PORCELAIN,anchor='mm')
    s.rect((1106,seam+76,1236,seam+116),PORCELAIN)
    s.type(1171,seam+96,'End turn',23,anchor='mm')


def rain(s, top, bottom):
    # Thin strokes are concentrated in the two pools of floodlight.
    for i in range(43):
        x = (i * 173 + 119) % 1266
        y = top + (i * 59 % 239) / 239 * (bottom-top)
        if 283 < x < 506 or 791 < x < 1014:
            continue
        length = 4+i%9
        colour = ('#99abc3', '#8296b3', '#b2c0d3')[i%3]
        s.line([(x,y),(x-3,y+length)],colour)


def spill(s, end, floor):
    layer = Image.new('RGBA',s.image.size)
    d = ImageDraw.Draw(layer)
    span = end-70
    if floor == 0:
        d.polygon([s.point(p) for p in ((0,70),(1280,70),(1280,70+span*.20),
                                       (0,70+span*.37))], fill=(31,64,53,129))
        d.polygon([s.point(p) for p in ((0,70+span*.76),(357,70+span*.63),
                                       (830,end-12),(0,end))], fill=(190,225,201,53))
        d.polygon([s.point(p) for p in ((937,70+span*.66),(1280,70+span*.62),
                                       (1280,end),(718,end))], fill=(29,65,59,62))
    elif floor == 1:
        d.polygon([s.point(p) for p in ((0,70+span*.46),(335,70+span*.45),
                                       (737,70+span*.49),(118,70+span*.64),(0,70+span*.63))],
                  fill=(229,237,234,58))
    else:
        for x in (232,965):
            d.polygon([s.point(p) for p in ((x-30,70+span*.24),(x+18,70+span*.24),
                                           (x+123,end-12),(x-167,end-12))],fill=(209,225,241,44))
            d.ellipse(s.point((x-115,end-104,x+118,end-18)),fill=(171,201,232,42))
    layer = layer.filter(ImageFilter.GaussianBlur(max(1,round(28*s.scale))))
    s.image.paste(layer,(0,0),layer)

def fight(size, idx):
    key, title, plate, enemy, name, shape, count = FLOORS[idx]
    s = Screen(size)
    end = s.h - 154
    s.image_at(picture(plate),(0,70,1280,end+45),crop=False)
    if idx == 2:
        rain(s, 90, end-50)
    spill(s, end, idx)
    if idx == 1:
        for x in (138, 481, 985):
            yy = 70 + (end - 25) * .525
            s.line([(x,yy+6),(x+7,yy-4)],LEMON,3)
    foot = end - 62
    hero_height = (end-70) * 0.52
    enemy_height = (end-70) * (0.37 if idx == 1 else 0.33)
    if idx == 2:
        # A floodlight behind the gate spills through the gap and onto the apron.
        light = Image.new('RGBA',s.image.size)
        port_top = foot-95-hero_height*.30
        ImageDraw.Draw(light).polygon(
            [s.point(p) for p in ((601,port_top-36),(669,port_top-40),
                                  (687,foot-82),(572,foot-81))],
            fill=(210,226,242,155))
        light = light.filter(ImageFilter.GaussianBlur(max(1,round(15*s.scale))))
        s.image.paste(light,(0,0),light)
        sprite(s,'porter.hold', 642, foot-95, hero_height*.30, 11)
    sprite(s,'beast.idle',330,foot,hero_height,52)
    sprite(s,f'{enemy}.idle',927,foot-5,enemy_height,59)
    name_colour = PORCELAIN if idx == 0 else INK
    s.type(330,foot+22,'The Beast',22,name_colour,anchor='mm')
    s.type(927,foot+22,name,22,name_colour,anchor='mm')
    tag(s,330,foot+35,'Guard',3)
    tag(s,927,foot+35,'Wary',1)
    intent(s,927,foot-enemy_height-48,shape,count)
    header(s,title)
    hand(s,idx)
    s.save(f'fight-{key}')


def threshold(s, x, y, which, *, above=True):
    # A gap in the fire plan and an inset indication of the door itself.
    u = -1 if above else 1
    s.line([(x-28,y),(x+28,y)], '#dce5e6', 9)
    if which == 'empty':
        s.line([(x-23,y),(x-23,y+u*20)],INK,3)
        s.line([(x+23,y),(x+23,y+u*20)],INK,3)
        return
    s.line([(x-23,y),(x+23,y)],BLUE_RULE if which == 'open' else INK,5)
    if which == 'shut':
        s.rect((x-13,y-9,x+13,y+9),LEMON)
        s.line([(x-5,y+5),(x+4,y-4)],INK,2)
    else:
        s.line([(x-23,y),(x-23,y+u*24),(x+11,y+u*24)],COBALT,3)


def door_offer(s, x, y, w, h, content, title, prize, worse=False):
    s.rect((x,y,x+w,y+h),PORCELAIN,INK,2)
    s.rect((x+7,y+7,x+w-7,y+h-51),'#98aebb')
    for i in range(1, 5):
        old = x+7+(w-14)*i/5
        s.line([(old,y+7),(old,y+h-51)],'#a6bac6')
    mx, my = x+w/2, y+(h-44)/2
    if content == 'eyes':
        s.polygon([(mx-48,my+10),(mx-33,my-18),(mx-12,my-11),(mx,my-21),
                   (mx+12,my-11),(mx+33,my-18),(mx+48,my+10),(mx+13,my+15),
                   (mx,my+22),(mx-13,my+15)], COBALT)
        s.oval((mx-14,my-5,mx-7,my+1),PORCELAIN)
        s.oval((mx+7,my-5,mx+14,my+1),PORCELAIN)
    elif content == 'person':
        s.oval((mx-10,my-22,mx+10,my-3),INK)
        s.polygon([(mx-22,my+24),(mx-17,my+1),(mx+17,my+1),(mx+22,my+24)],INK)
    else:
        glyph(s,'crate',mx,my,INK,20)
    s.type(x+12,y+h-35,title,23)
    s.type(x+12,y+h-15,prize,15,style='body')
    if worse:
        s.rect((mx-13,y-6,mx+13,y+7),INK)
        s.rect((mx-9,y-5,mx+9,y+3),RED)


def plan(size):
    s = Screen(size)
    s.rect((0,0,1280,s.h),'#bfcacc')
    sheet = (82,110,1198,s.h-47)
    s.rect((sheet[0]+6,sheet[1]+9,sheet[2]+6,sheet[3]+9),'#a2b0b7')
    s.rect(sheet,'#dce5e6')
    ceiling, floor = s.h*.505, s.h*.635
    # These are building walls and corridor turns, with only the adjacent rooms offered.
    s.rect((143, ceiling, 1138, floor), '#e9eeee', INK, 5)
    for room in ((202,ceiling-68,383,ceiling),(441,ceiling-112,638,ceiling),
                 (684,ceiling-112,881,ceiling),(927,ceiling-112,1124,ceiling),
                 (221,floor,401,floor+66),(523,floor,695,floor+73),(821,floor,984,floor+61)):
        s.rect(room, '#c8d7df', INK, 3)
    for x in (613, 900, 1026):
        p = (x, floor-16)
        s.oval((p[0]-2,p[1]-2,p[0]+2,p[1]+2), BLUE_RULE)
    threshold(s, 280, ceiling, 'shut')
    threshold(s, 309, floor, 'shut', above=False)
    threshold(s, 609, floor, 'empty', above=False)
    threshold(s, 911, floor, 'shut', above=False)
    for x, content, title, prize, worse in ((453,'person','The Tenant','Tea',False),
                                             (696,'eyes','Hall Monitor','Card and keepsake',True),
                                             (939,'crate','Prize Cupboard','Prize money',False)):
        h = min(129, ceiling-143)
        y = ceiling - h - 14
        door_offer(s,x,y,173,h,content,title,prize,worse)
        threshold(s, x+86, ceiling, 'open')
    x, y = 394, (ceiling+floor)/2
    s.polygon([(x-13,y-10),(x+15,y),(x-13,y+10)],COBALT)
    for x, label, sign in ((170,'Home',-1),(1109,'Up',1)):
        for dy in (-9,0,9):
            s.line([(x-14,y+dy),(x+14,y+dy)],INK,2)
        s.line([(x,y),(x+32*sign,y)],COBALT,2)
        s.line([(x+24*sign,y-4),(x+32*sign,y),(x+24*sign,y+4)],COBALT,2)
        s.type(x,y+26,label,17,anchor='mm')
    header(s,'The Deep Cells','Plan')
    s.save('run-fire-plan')


def home_room(s, x, y, w, h, tint):
    s.rect((x,y,x+w,y+h), tint)
    s.polygon([(x,y),(x+22,y+24),(x+22,y+h-31),(x,y+h)], '#526e6a')
    s.polygon([(x+w,y),(x+w-22,y+24),(x+w-22,y+h-31),(x+w,y+h)], '#587671')
    s.polygon([(x,y+h),(x+22,y+h-31),(x+w-22,y+h-31),(x+w,y+h)], '#91a69d')
    s.line([(x+22,y+h-30),(x+w-22,y+h-30)], '#d7f5dc', 3)
    s.line([(x,y),(x+w,y)], '#d1e6d3', 3)


def home(size):
    s = Screen(size)
    s.rect((0, 0, 1280, s.h), '#62847a')
    s.rect((0, s.h*.69, 1280, s.h), '#7b8e93')
    s.rect((0, s.h*.78, 1280, s.h), '#8296a5')
    s.line([(0,s.h*.80),(1280,s.h*.80)], '#9aabb4', 2)
    s.type(60,107,'The Beast’s block',33,PORCELAIN)
    y, foot = 159, s.h*.71
    room = foot-y+12
    for x in (60,371,682):
        home_room(s,x,y,284,room,'#91aba0')
    home_room(s, 993, y, 222, room, '#5b786c')
    # A narrow bunk and a closed catch. Bars frame Nan with a clear centre.
    s.polygon([(80,foot-28),(153,foot-28),(176,foot-43),(105,foot-43)], '#dde7e4')
    s.polygon([(80,foot-28),(153,foot-28),(153,foot-17),(80,foot-17)], '#54738b')
    s.line([(82,foot-17),(82,foot-3)],INK,4)
    s.line([(150,foot-17),(150,foot-3)],INK,4)
    nan = picture('char.nan.idle')
    nan = nan.crop(nan.getbbox())
    echo = Image.new('RGBA',nan.size,'#526d68')
    echo.putalpha(nan.getchannel('A').point(lambda n: n*3//4))
    s.image_at(echo,(725,y+11,945,foot-13),cutout=True)
    sprite(s,'beast.idle',215,foot,(room-13)*.88,39)
    sprite(s,'ruth.idle',507,foot,(room-13)*.69,24)
    sprite(s,'nan.idle',824,foot,(room-13)*.57,27)
    cage(s,702,y+14,243,room-20,False)
    s.rect((1017,y+17,1190,foot+8),'#50716c','#a4b9b3',4)
    s.rect((1040,y+39,1166,y+80),'#4d6281','#859caf',3)
    for p in (1072,1136):
        s.oval((p,y+52,p+11,y+58), '#c5d0d2')
    s.line([(1174,foot-47),(1181,foot-47)],'#a7bac0',3)
    s.line([(1095,foot-24),(1104,foot-42)],LEMON,4)
    for x, icon, label in ((60,'heart','Rest'),(371,'book','Raise a card'),(682,'tin','Visit Nan')):
        s.rect((x,foot+27,x+284,foot+73),PORCELAIN)
        glyph(s,icon,x+23,foot+50,COBALT,8)
        s.type(x+45,foot+50,label,24)
        glyph(s,'arrow',x+262,foot+50,COBALT,8)
    s.type(1104,foot+38,'Held',19,PORCELAIN,anchor='mm')
    s.type(60,foot+104,'One visit takes the place of a door.',17,PORCELAIN,style='body')
    s.type(1215,foot+104,'Back to the plan',21,PORCELAIN,anchor='rm')
    header(s,'Home')
    s.save('home-cell-block')


def contact(paths, name, cols, tile, heading):
    tw, th = tile
    pad = 16
    rows = (len(paths)+cols-1)//cols
    out = Image.new('RGB', (cols*tw+2*pad,rows*th+2*pad+50), PAPER)
    draw = ImageDraw.Draw(out)
    draw.text((pad,18),heading,INK,font=font(31,'label'))
    for i, path in enumerate(paths):
        with Image.open(path) as image:
            image = image.convert('RGBA')
        x, y = pad+(i%cols)*tw, pad+50+(i//cols)*th
        draw.rectangle((x,y,x+tw-9,y+th-25), fill='#d0dbe1')
        image = image.crop(image.getbbox())
        image.thumbnail((tw-13,th-29),RESAMPLE)
        out.paste(image,(x+(tw-8-image.width)//2,y+(th-24-image.height)//2),image)
        draw.text((x+4,y+th-22),path.stem,INK,font=font(13,'body'))
    out.save(HERE / name, optimize=True)


def main():
    (SCREENS / 'masks').mkdir(parents=True,exist_ok=True)
    for size in grid():
        for act in range(len(FLOORS)):
            fight(size,act)
        plan(size)
        home(size)
    images = sorted(FINAL.glob('*.webp'))
    images += sorted(p for p in FINAL.glob('*.png') if p.with_suffix('.webp') not in images)
    figures = [p for p in images if p.name.startswith('char.')]
    places = [p for p in images if not p.name.startswith('char.')]
    contact(figures,'contact-cast.png',7,(199,177),'Cold Porcelain / Cast and poses')
    contact(places,'contact-pictures.png',3,(416,258),'Cold Porcelain / Places, objects and panels')
    for w, h in grid():
        contact(sorted(SCREENS.glob(f'*-{w}x{h}.png')), f'contact-screens-{w}x{h}.png',
                2,(608,406),'Cold Porcelain / Composed screens')


if __name__ == '__main__':
    main()
