"""Compose the Fernlight review screens from the built renders and drawn parts."""
from functools import lru_cache
from pathlib import Path
import json

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
RAW = HERE / 'raw'
OUT = HERE / 'screens'
W = 1440
SIZES = [(1024, 768), (1440, 900), (2560, 1440)]
SERIF = '/System/Library/Fonts/Supplemental/Georgia.ttf'
SANS = '/System/Library/Fonts/Supplemental/Trebuchet MS.ttf'
BOLD = '/System/Library/Fonts/Supplemental/Trebuchet MS Bold.ttf'
PAPER = '#f3f1e2'
CREAM = '#efe2ac'
MINT = '#ceefb5'
ROSE = '#eba3c7'
FOG = '#c0d4dc'

PLACES = {
    'long-meadow': ('The Long Meadow', 'meadow', '#417f6b', '#75618d', '#4c527b',
                    '#a9cfe8', 'stone', 'Risen Stone', 28, 11),
    'kings-stair': ('The King’s Stair', 'stair', '#556e9a', '#65895d', '#3c7b65',
                    '#b3e4bd', 'crawler', 'Crawler', 30, 8),
    'old-country': ('The Old Country', 'country', '#5576a2', '#916382', '#69527e',
                    '#e4c4f2', 'hungry', 'Lamp-eater', 110, 17),
}
CARDS = (
    ('Pick', 'delve_pick', 1, '#9fcae8', 1, 'strike', '8'),
    ('Drystone Wall', 'delve_wall', 1, '#a7c4dd', 1, 'guard', '16'),
    ('Lampstone', 'delve_lamp', 1, '#b7e2a2', 1, 'lamp', ''),
    ('Cairn', 'delve_cairn', 1, '#dac1f0', 2, 'tier', '+1'),
)
STRENGTHS = ('voxel-figures', 'voxel-built')


@lru_cache(maxsize=None)
def font(size, face):
    return ImageFont.truetype(face, size)


@lru_cache(maxsize=None)
def art(name):
    return Image.open(RAW / f'{name}.png').convert('RGBA')


@lru_cache(maxsize=1)
def stamps():
    return json.loads((RAW / 'built.json').read_text())['pictures']


def mix(a, b, t):
    a, b = (tuple(bytes.fromhex(c[1:])) if isinstance(c, str) else c for c in (a, b))
    return tuple(round(x + (y-x)*t) for x, y in zip(a, b))


def label(draw, xy, value, size, fill=PAPER, face=SANS, anchor='la'):
    draw.text(xy, str(value), fill=fill, font=font(size, face), anchor=anchor)


def rule(draw, a, b, col, width=1):
    draw.line((a,b), fill=col, width=width)


def diamond(draw, x, y, r, col):
    draw.polygon([(x,y-r),(x+r,y),(x,y+r),(x-r,y)], fill=col)


def plaque(d, x, y, w, h, fill, edge, depth=0):
    bevel = 6 if depth else 4
    corners = [(x+bevel, y), (x+w-bevel,y), (x+w,y+bevel),
               (x+w,y+h-bevel), (x+w-bevel,y+h), (x+bevel,y+h),
               (x,y+h-bevel), (x,y+bevel)]
    if depth:
        d.polygon([(a,b+depth) for a,b in corners], fill=mix(fill, '#2f375b', .46))
    d.polygon(corners, fill=fill, outline=edge)
    if depth:
        rule(d, (x+bevel,y+1), (x+w-bevel,y+1), mix(fill, PAPER,.22), 2)
        rule(d, (x+w-1,y+bevel), (x+w-1,y+h-bevel), mix(fill, '#2f375b',.20), 2)


def glyph(d, name, x, y, k, col):
    def poly(points, c=col):
        d.polygon([(x+round(a*k),y+round(b*k)) for a,b in points], fill=c)
    if name == 'strike':
        poly([(-8,5),(-1,-7),(2,-7),(1,-1),(8,-4),(5,1),(-3,6),(-4,3)])
        poly([(-7,-4),(-4,-8),(-3,-5),(-6,-1)])
    elif name == 'guard':
        poly([(-7,-6),(7,-6),(7,2),(0,8),(-7,2)])
        poly([(-1,-3),(2,-3),(2,3),(-1,5)],'#597888')
    elif name == 'lamp':
        poly([(-7,2),(-4,-5),(4,-5),(7,2),(4,6),(-4,6)])
        poly([(-1,-10),(2,-10),(2,-7),(-1,-7)])
        poly([(-10,-3),(-8,-3),(-8,0),(-10,0)])
        poly([(8,-3),(10,-3),(10,0),(8,0)])
    elif name == 'tier':
        for i in range(3):
            poly([(-7+i*2,6-i*5),(7-i*2,6-i*5),(7-i*2,3-i*5),(-7+i*2,3-i*5)])
    elif name == 'ore':
        poly([(-8,3),(-6,-3),(-2,-7),(0,-3),(3,-8),(8,-2),(5,6),(-3,7)])
        poly([(-1,-3),(3,-6),(3,1),(-1,4)], '#f3edf4')
    elif name == 'bunk':
        poly([(-8,-7),(-5,-7),(-5,0),(8,0),(8,5),(-5,5),(-5,8),(-8,8)])
        poly([(-4,-3),(1,-3),(1,-1),(-4,-1)])
    elif name == 'trade':
        poly([(-8,-6),(7,-6),(7,-1),(-8,-1)])
        poly([(-6,1),(6,1),(6,7),(-6,7)])
    elif name == 'pick':
        poly([(-7,7),(-5,9),(6,-5),(3,-7)])
        poly([(-7,-5),(-4,-8),(3,-9),(8,-5),(9,-1),(5,-4),(-1,-5)])
    elif name == 'home':
        poly([(-9,-1),(0,-9),(9,-1),(7,-1),(7,7),(2,7),(2,0),(-2,0),(-2,7),(-7,7),(-7,-1)])
    elif name == 'down':
        poly([(-2,-8),(2,-8),(2,1),(7,1),(0,8),(-7,1),(-2,1)])
    elif name in ('left','right'):
        direction = -1 if name=='left' else 1
        poly([(a*direction,b) for a,b in [(-8,-2),(1,-2),(1,-7),(8,0),(1,7),(1,2),(-8,2)]])
    elif name == 'wall':
        for xx,yy in ((-8,2),(1,2),(-4,-4),(-1,-10)):
            poly([(xx,yy),(xx+7,yy),(xx+7,yy+4),(xx,yy+4)])
    elif name == 'danger':
        poly([(-8,6),(0,-8),(8,6)])
        poly([(-1,-3),(1,-3),(1,1),(-1,1)],'#6d446e')
        poly([(-1,3),(1,3),(1,5),(-1,5)],'#6d446e')
    elif name == 'health':
        poly([(-6,0),(0,-7),(6,0),(0,7)])
        poly([(-1,-4),(1,-4),(1,4),(-1,4)], '#567587')
        poly([(-4,-1),(4,-1),(4,1),(-4,1)], '#567587')


def picture(page, name, bbox, fit='stretch', haze=0, align_y=.5):
    x,y,w,h = bbox
    source = art(name)
    if fit == 'cover':
        ratio = max(w / source.width, h / source.height)
        scaled = source.resize((round(ratio*source.width), round(ratio*source.height)), Image.Resampling.LANCZOS)
        a,b = (scaled.width-w)//2,round((scaled.height-h)*align_y)
        im = scaled.crop((a,b,a+w,b+h))
    else:
        im = source.resize((w,h), Image.Resampling.LANCZOS)
    page.alpha_composite(im.filter(ImageFilter.GaussianBlur(haze)) if haze else im,(x,y))


def actor(page, mask, name, x, feet, scale, muted=False, rim=None):
    full = art(name)
    l,t,r,b = full.getbbox()
    source = full.crop((l,t,r,b))
    frame = stamps()[name]
    anchor = frame.get('feetX', full.width/2)-l
    # The build stamp holds the raw feet column. The row follows its visible alpha.
    left = round(x-scale*anchor)
    bottom = round(feet-scale*frame.get('below',0))
    h = max(1,round(source.height*scale))
    im = source.resize((max(1,round(source.width*scale)),h),Image.Resampling.LANCZOS)
    top = bottom-h
    alpha = im.getchannel('A')
    if muted:
        shade = Image.new('RGBA',im.size,'#5e517d')
        im = Image.blend(im, shade, .12)
        im.putalpha(alpha)
    if rim:
        alpha = ImageOps.expand(alpha,3).filter(ImageFilter.MaxFilter(7))
        cut = Image.new('RGBA',alpha.size,rim)
        cut.putalpha(alpha)
        cut.alpha_composite(im,(3,3))
        im = cut
        left -= 3
        top -= 3
    page.alpha_composite(im,(left,top))
    if mask is not None:
        mask.paste(alpha,(left,top))
    return top


def risk(d,x,y):
    glyph(d,'danger',x,y,1,ROSE)


def header(d, title, right, fill=PAPER):
    label(d,(51,38),title,49,fill,SERIF)
    if right:
        icon, txt = right
        glyph(d,icon,1287,64,1.35,fill)
        label(d,(1385,64),txt,22,fill,BOLD,'rm')


def health(d,x,y,who,n,hp,ink,edge,foe=False,full=False):
    plaque(d,x-92,y,184,52,ink,edge,5 if full else 0)
    label(d,(x-80,y+7),who,17)
    label(d,(x+80,y+7),n,17,FOG,BOLD,'ra')
    rule(d,(x-79,y+39),(x+79,y+39),mix(ink,edge,.25),3)
    rule(d,(x-79,y+39),(x-79+round(158*hp),y+39),ROSE if foe else MINT,3)


def intent(d,x,y,n,unread,full):
    fill = '#5e5178' if unread else '#744d75'
    plaque(d,x-35,y-17,70,34,fill,'#d8b4d8',5 if full else 0)
    if unread:
        label(d,(x,y),'?',20,PAPER,BOLD,'mm')
    else:
        glyph(d,'strike',x-16,y,1,ROSE)
        label(d,(x+13,y),n,22,PAPER,BOLD,'mm')


def card(page,d,x,y,w,h,data,full):
    name,key,width,accent,rarity,ic,value = data
    cardbg = '#e6e6d8'
    plaque(d,x,y,w,h,cardbg,accent,6 if full else 0)
    picture(page,f'card.{key}',(x+6,y+34,w-12,h-66),'cover')
    rule(d,(x+6,y+34),(x+w-6,y+34),'#8a9eaa')
    label(d,(x+12,y+8),name,18,'#2e4260',BOLD)
    for i in range(rarity):
        diamond(d,x+w-14-i*9,y+18,3,('#4c7398','#56864e','#7c5299')[rarity-1])
    glyph(d,ic,x+18,y+h-16,0.94,'#526a87')
    label(d,(x+35,y+h-27),value,17,'#304762',BOLD)
    for i in range(width):
        d.rectangle((x+w-17-i*9,y+h-20,x+w-11-i*9,y+h-14),outline='#5b7190',width=1)


def fight(h, key, full):
    title, place, base, field, shade, accent, foe, enemy, hp, value = PLACES[key]
    page = Image.new('RGBA',(W,h),base)
    mask = Image.new('L',page.size)
    d = ImageDraw.Draw(page)
    art_h = round(h*.637)
    picture(page,f'bg.{place}.ground',(0,0,W,art_h),haze=1.75 if full and place=='country' else 1.15)
    if full and place=='stair':
        plaque(d,-6,-8,W+12,111,shade,mix(shade,accent,.32),7)
    if not full:
        d.rectangle((0,0,W,103),fill=shade)
        rule(d,(0,103),(W,103),mix(field,accent,.48))
    header(d,title,('ore','3'))
    if full:
        rule(d,(53,103),(1388,103),mix(field,accent,.32),1)
    base_y = round(art_h*.884)
    # The two fighting lines remain open. Names and bars stay below their actor.
    d.ellipse((209,base_y-3,415,base_y+17),fill=mix(base,shade,.25))
    d.ellipse((807,base_y-3,1061,base_y+17),fill=mix(base,shade,.25))
    actor(page,mask,'char.wren.idle',311,base_y,.322)
    enemy_scale = {'stone':.333,'crawler':.340,'hungry':.34}[foe]
    other_y = actor(page,mask,f'char.delve_{foe}.idle',1207,base_y-5,enemy_scale*.69, True, '#39325d' if foe=='stone' else None)
    foe_top = actor(page,mask,f'char.delve_{foe}.idle',922,base_y,enemy_scale)
    if foe == 'crawler':
        intent(d,1207,max(137,other_y-26),12,False,full)
        plaque(d,975,foe_top-27,107,27,shade,accent,3 if full else 0)
        glyph(d,'strike',990,foe_top-14,.62,MINT)
        label(d,(1039,foe_top-14),'Ravenous',15,PAPER,SANS,'mm')
    else:
        intent(d,1207,max(136,other_y-25),0,True,full)
    intent(d,922,max(135,foe_top-34),value,False,full)
    health(d,311,base_y+14,'Wren','62 / 70',62/70,shade,accent,full=full)
    health(d,922,base_y+14,enemy,hp,1,shade,accent,True,full)
    row_y=round(h*.668)
    row_x=136
    row_w=1000
    count = {'meadow':4,'stair':5,'country':6}[place]
    gap=8
    bw=(row_w-(count-1)*gap)//count
    d.rectangle((0,row_y-13,W,row_y+72),fill=field)
    if full:
        plaque(d,51,row_y-10,1338,80,field,mix(field,accent,.22),10)
        d.rectangle((70,row_y+71,1380,row_y+76),fill=mix(base,field,.64))
    else:
        d.rectangle((0,row_y-10,W,row_y+71),fill=mix(shade,field,.70))
        rule(d,(0,row_y-10),(W,row_y-10),field,2)
    for i in range(count):
        x=row_x+i*(bw+gap)
        seated = i==0 or i==1
        plaque(d,x,row_y,bw,57,field if seated else base,mix(field,accent,.39 if seated else .22),4 if full else 0)
        label(d,(x+12,row_y+9),i+1,15,accent,BOLD)
        if seated:
            lamp = i==0 and place in ('meadow','country')
            ic = 'lamp' if lamp else 'wall' if i==0 else 'pick'
            text = 'Lampstone' if lamp else 'Wall' if i==0 else 'Pick'
            glyph(d,ic,x+bw/2-31,row_y+29,1.05,MINT if lamp else accent)
            label(d,(x+bw/2-10,row_y+30),text,18,PAPER,BOLD,'lm')
        else:
            diamond(d,x+bw//2,row_y+29,4,mix(field,accent,.41))
    plaque(d,1172,row_y,164,57,MINT,'#d9f2c9',7 if full else 0)
    label(d,(1254,row_y+29),'Work',24,shade,BOLD,'mm')
    hand_y=round(max(row_y+87, h*.806))
    cardh=min(163,h-hand_y-29)
    for i, c in enumerate(CARDS):
        card(page,d,334+i*195,hand_y,186,cardh,c,full)
    plaque(d,54,hand_y+27,71,43,shade,field,4 if full else 0)
    glyph(d,'trade',74,hand_y+48,.80,FOG)
    label(d,(106,hand_y+48),'6',18,FOG,BOLD,'mm')
    plaque(d,1314,hand_y+27,72,43,shade,field,4 if full else 0)
    glyph(d,'trade',1335,hand_y+48,.80,FOG)
    label(d,(1366,hand_y+48),'2',18,FOG,BOLD,'mm')
    return page,mask


def block(d,x,y,s,front,lip,edge,full,emerge=False):
    d.rectangle((x,y,x+s-1,y+s-1), fill=front)
    if full:
        k=9 if emerge else 6
        d.polygon([(x,y),(x+s-1,y),(x+s-k-1,y+k),(x+k,y+k)],fill=lip)
        d.polygon([(x+s-1,y),(x+s-1,y+s-1),(x+s-k-1,y+s-k-1),(x+s-k-1,y+k)],fill=edge)
        d.polygon([(x,y+s-1),(x+s-1,y+s-1),(x+s-k-1,y+s-k-1),(x+k,y+s-k-1)],fill=mix(edge,front,.38))
    else:
        rule(d,(x,y),(x+s-1,y),lip)


def run_layer(h,full):
    page=Image.new('RGBA',(W,h),'#48696e')
    mask=Image.new('L',page.size)
    d=ImageDraw.Draw(page)
    sky_h=round(h*.255)
    picture(page,'bg.house.day',(0,0,W,sky_h),'cover',align_y=.735)
    # Only the left title panel and the sky shelf overlap. The diagram starts below them.
    plaque(d,36,30,396,98,'#405e68','#98b6b0',7 if full else 0)
    label(d,(61,46),'The Long Meadow',40,PAPER,SERIF)
    label(d,(63,94),'Dig',19,MINT,BOLD)
    s=min(87,round((h-sky_h-20)/7))
    cols=19
    map_x=(W-cols*s)//2
    oy=sky_h-9
    sh=['#547f85','#5a7d87','#667f93','#6e7e96','#737b98','#76749a','#776f99']
    center=cols//2
    tunnel={(center,j) for j in range(4)}
    options={(center-1,3):'left',(center+1,3):'right',(center,4):'down'}
    for j in range(7):
        line=sh[j]
        d.rectangle((0,oy+j*s,W,oy+(j+1)*s),fill=mix(line,'#365666',.22))
        for i in range(cols):
            px=map_x+i*s
            py=oy+j*s
            key=(i,j)
            if key in tunnel:
                d.rectangle((px,py,px+s-1,py+s-1),fill='#435a79')
                if full:
                    rule(d,(px,py),(px,py+s-1),'#334f70',6)
                    rule(d,(px+s-2,py),(px+s-2,py+s-1),'#76939e',4)
                continue
            val=mix(line,'#a4b7a9',((i*7+j*11)%9)*.025)
            lip=mix(val,'#abbdb5',.35)
            edge=mix(val,'#3c526f',.35)
            block(d,px,py,s,val,lip,edge,full)
            if (i*3+j*7)%13==0 and key not in options:
                d.rectangle((px+17,py+s//2,px+29,py+s//2+3), fill=mix(val,FOG,.22))
    for (i,j), direction in options.items():
        px=map_x+i*s
        py=oy+j*s
        hard=direction=='right'
        col='#a477a2' if hard else '#639990'
        accent=ROSE if hard else MINT
        block(d,px,py,s,col,accent,mix(col,'#434766',.45),full,True)
        d.rectangle((px+2,py+2,px+s-3,py+s-3),outline=accent,width=2)
        glyph(d,direction,px+s/2,py+s/2,1.35,accent)
        if hard:
            glyph(d,'ore',px+s-17,py+18,.68,'#d9d8fa')
    x=map_x+center*s+s//2
    glyph(d,'home',x,oy+s//2,1.48,MINT)
    rule(d,(x,oy+s+6),(x,oy+3*s-5),'#80a5a4',3)
    for y in range(oy+s+15,oy+3*s-2,15):
        rule(d,(x-8,y),(x+8,y),'#80a5a4',2)
    d.rectangle((x-s//2+5,oy+3*s+1,x+s//2-6,oy+4*s-2),fill='#7296a0')
    actor(page,mask,'char.wren.contact',x-6,oy+4*s-6,s/930)
    py=oy+3*s+s//2
    xx=map_x+(center+2)*s
    rule(d,(xx,py),(xx+79,py),ROSE,2)
    plaque(d,xx+77,py-37,208,74,'#63577d','#cea4cc',8 if full else 0)
    risk(d,xx+98,py-11)
    label(d,(xx+115,py-24),'Harder fight',17,PAPER,BOLD)
    glyph(d,'ore',xx+98,py+13,.92,'#cecef0')
    label(d,(xx+115,py+2),'Bluesilver',19,'#ece1fa',BOLD)
    return page,mask


def home(h,full):
    page=Image.new('RGBA',(W,h),'#456e64')
    mask=Image.new('L',page.size)
    d=ImageDraw.Draw(page)
    scene_h=round(h*.81)
    picture(page,'bg.house.day',(0,0,W,scene_h))
    if not full:
        d.rectangle((0,0,W,103),fill='#3d655d')
    else:
        plaque(d,35,27,264,76,'#436958','#badaaa',6)
    label(d,(53,38),'The House',48,PAPER,SERIF)
    if full:
        plaque(d,1212,41,170,46,'#466a59','#badaaa',5)
    glyph(d,'ore',1266,64,1.22,PAPER)
    label(d,(1286,64),'3',22,PAPER,BOLD,'lm')
    foot=round(scene_h*.868)
    KeldX=404
    d.ellipse((KeldX-36,foot-3,KeldX+45,foot+9),fill='#577e6d')
    actor(page,mask,'char.keld.idle',KeldX,foot,.195)
    actor(page,mask,'char.wren.arrival',841,foot,.175)
    y=round(h*.818)
    if full:
        plaque(d,181,y-15,1078,96,'#638973','#a5c09e',11)
    else:
        rule(d,(175,y-7),(1265,y-7),'#95ad96')
    for i,(name,icon) in enumerate([('Rest','bunk'),('Forge','pick'),('Build','wall'),('Trade','trade')]):
        x=229+i*248
        plaque(d,x,y,230,60,'#5c826d' if full else '#456e64','#b1cfab',5 if full else 0)
        glyph(d,icon,x+45,y+30,1.5,MINT)
        label(d,(x+73,y+30),name,22,PAPER,BOLD,'lm')
    return page,mask


def main():
    (OUT/'masks').mkdir(parents=True, exist_ok=True)
    for width,height in SIZES:
        h=round(height*W/width)
        for strength in STRENGTHS:
            full=strength=='voxel-built'
            pages = {key:fight(h,key,full) for key in PLACES}
            pages.update({'shaft':run_layer(h,full),'house':home(h,full)})
            for key,(page,mask) in pages.items():
                name=f'{key}.{strength}.{width}x{height}.png'
                page.convert('RGB').resize((width,height),Image.Resampling.LANCZOS).save(OUT/name)
                mask.resize((width,height),Image.Resampling.LANCZOS).save(OUT/'masks'/name)


if __name__ == '__main__':
    main()
