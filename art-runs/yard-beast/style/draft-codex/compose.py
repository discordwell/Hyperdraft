"""Lay out the built pictures and draw the Site's paper, terrain and video player."""
from functools import lru_cache
from pathlib import Path
from random import Random
import json

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent
FINAL = ROOT / "final"
SCREENS = ROOT / "screens"
MANIFEST = json.loads((FINAL / "manifest.json").read_text())["characters"]
WIDTH, SCALE = 1280, 2
INK, MID, BLUE = "#313650", "#535b7c", "#5869a4"
PAPER, MILK, RULE = "#ece9dd", "#f6f2e7", "#c8c9c4"
CHALK, GREEN, GOLD, RED = "#ef69b7", "#4a6e62", "#b3a46c", "#a44759"
FONTS = Path("/System/Library/Fonts/Supplemental")
LANCZOS = Image.Resampling.LANCZOS


@lru_cache(maxsize=48)
def face(size, kind):
    file = {"body": "Arial.ttf", "bold": "Arial Bold.ttf", "display": "DIN Condensed Bold.ttf",
            "mono": "Courier New Bold.ttf"}[kind]
    try:
        return ImageFont.truetype(str(FONTS / file), size * SCALE)
    except OSError:
        return ImageFont.load_default(size=size * SCALE)


@lru_cache(maxsize=48)
def picture(name):
    return Image.open(FINAL / f"{name}.webp").convert("RGBA")


def sq(coords):
    return tuple(round(v * SCALE) for v in coords)


class Page:
    def __init__(self, width, height, color):
        self.im = Image.new("RGB", sq((width, height)), color)
        self.d = ImageDraw.Draw(self.im)

    def box(self, rect, fill, edge=None, width=1):
        self.d.rectangle(sq(rect), fill, edge, width * SCALE)

    def line(self, points, fill, width=1):
        self.d.line([sq(p) for p in points], fill, width * SCALE, joint="curve")

    def poly(self, points, fill):
        self.d.polygon([sq(p) for p in points], fill)

    def oval(self, rect, fill, edge=None, width=1):
        self.d.ellipse(sq(rect), fill, edge, width * SCALE)

    def text(self, x, y, value, size=16, kind="body", fill=INK, anchor="lm"):
        self.d.text(sq((x, y)), str(value), fill, font=face(size, kind), anchor=anchor)

    def image(self, im, x, y):
        self.im.paste(im, sq((x, y)), im.getchannel("A") if im.mode == "RGBA" else None)

    def crop_picture(self, source, rect):
        x, y, r, b = rect
        self.image(ImageOps.fit(picture(source), sq((r - x, b - y)), LANCZOS), x, y)


def glyph(p, x, y, name, col=INK, s=1):
    def pts(points):
        return [(x+a*s, y+b*s) for a,b in points]

    def lines(points, width=2):
        p.line(pts(points), col, width)

    if name == "play":
        p.poly(pts([(-6, -9), (8, 0), (-6, 9)]), col)
    elif name == "health":
        lines([(-8,0),(8,0)], 3)
        lines([(0,-8),(0,8)], 3)
    elif name == "cage":
        lines([(-8, 7),(-8,-7),(8,-7),(8,7),(-8,7)])
        for i in (-3,3):
            lines([(i,-7),(i,7)])
    elif name == "guard":
        lines([(-7,-6),(7,-6),(6,3),(0,8),(-6,3),(-7,-6)])
    elif name == "alert":
        lines([(-8,7),(0,-7),(8,7),(-8,7)])
        lines([(0,-3),(0,2)])
        p.oval((x-s,y+4*s,x+s,y+6*s),col)
    elif name == "bolt":
        p.poly(pts([(-1,-9),(-7,1),(-1,1),(-4,9),(7,-2),(1,-2),(4,-9)]),col)
    elif name == "bell":
        lines([(-7,5),(-5,2),(-4,-4),(0,-7),(4,-4),(5,2),(7,5),(-7,5)])
        lines([(-2,8),(2,8)])
    elif name == "like":
        lines([(-7,7),(-7,-1),(-4,-1),(-1,-4),(0,-8),(2,-8),(3,-2),
               (8,-2),(8,2),(5,7),(-7,7)])
    elif name == "deck":
        lines([(-7,3),(-7,-7),(4,-7),(4,3),(-7,3)])
        lines([(-3,7),(8,7),(8,-3)])
    elif name == "plan":
        lines([(-8,6),(-8,-6),(-3,-8),(3,-5),(8,-7),(8,6),(3,8),(-3,5),(-8,6)])
        lines([(-3,-8),(-3,5)])
        lines([(3,-5),(3,8)])
    elif name == "trophy":
        lines([(-6,-6),(6,-6),(5,0),(0,3),(-5,0),(-6,-6)])
        lines([(0,3),(0,7),(-5,7),(5,7)])
    elif name == "eye":
        lines([(-9,0),(-4,-4),(4,-4),(9,0),(4,4),(-4,4),(-9,0)])
        p.oval((x-2*s,y-2*s,x+2*s,y+2*s),col)
    elif name == "shut":
        lines([(-4,0),(-4,-4),(0,-6),(4,-4),(4,0)])
        p.box((x-6*s,y,x+6*s,y+6*s),col)
    elif name == "open":
        lines([(-6,6),(-6,-6),(4,-6),(4,6),(-6,6)])
        lines([(-6,-6),(-1,-3),(-1,6)])
    elif name == "fight":
        lines([(-6,-6),(6,6)])
        lines([(-6,6),(6,-6)])
    elif name == "hard":
        p.oval((x-9*s,y-9*s,x+9*s,y+9*s),None,RED,2)
        glyph(p,x,y,"fight",col,0.75*s)
    elif name == "unknown":
        p.text(x,y+1,"?",round(20*s),"bold",col,"mm")
    elif name == "stores":
        lines([(-7,6),(-7,-6),(7,-6),(7,6),(-7,6),(7,-6)])
    elif name == "rest":
        for h in (-5,4):
            lines([(-7,h-3),(-7,h+3),(-7,h),(7,h),(7,h+3)])
    elif name == "shop":
        lines([(-7,-6),(7,-6),(7,6),(-7,6),(-7,-6)])
        lines([(-3,-1),(3,-1)])
        lines([(-4,2),(4,2)])
    elif name == "boss":
        lines([(-8,6),(-3,6),(-3,2),(2,2),(2,-2),(7,-2),(7,-6)])


def player_frame(p, height, act, stage_bottom, location=None):
    # 2026-12-10 LN18: The Beast hosts the video. The viewer's frame sits around its picture.
    p.box((0,0,WIDTH,85),MILK)
    p.text(30,25,"EVERYBODY BACK IN",33,"display")
    p.line([(306,15),(306,37)],RULE)
    p.text(326,25,location or ("The Deep Cells","The Offices","The Yard")[act-1],17,"bold")
    p.text(1250,25,"Route",14,"bold",INK,"rm")
    for a in range(3):
        x = 880 + 99*a
        p.box((x,20,x+92,30),"#e0e2dc")
        if a < act:
            p.box((x,20,x+(92 if a < act-1 else 45),30), BLUE if a==act-1 else "#8d9cba")
    p.line([(30,46),(1250,46)],RULE)
    entries = [(32,"health","Health","42/68"),(201,None,"Prize money","148"),
               (389,"trophy","Trophies","2"),(546,"deck","Deck","12"),(662,"plan","Plan",""),
               (1065,"alert","Hard fights ahead","1")]
    for x, symbol, label, n in entries:
        if symbol:
            glyph(p,x+9,64,symbol, BLUE,0.8)
        start=x+(25 if symbol else 0)
        p.text(start,64,label,14,"bold")
        if n:
            w=face(14,"bold").getlength(label)/SCALE
            p.text(start+w+12,64,n,15,"mono")
    p.box((0,84,WIDTH,90),INK)
    p.box((0,stage_bottom,WIDTH,stage_bottom+3),INK)
    p.line([(30,height-38),(1250,height-38)],RULE)
    glyph(p,42,height-20,"eye",MID,0.81)
    p.text(60,height-20,"204 views",13,"bold",MID)
    glyph(p,945,height-20,"like",MID,0.75)
    p.text(961,height-20,"Like & shut the door",13,"body",MID)
    glyph(p,1152,height-20,"bell",MID,0.75)
    p.text(1168,height-20,"Subscribe",13,"body",MID)


def wash(p, x,y,rx,ry, color, opacity):
    # The pool is a light rectangle with its corners lost in fog.
    tile = Image.new("RGBA",sq((2*rx,2*ry)),color)
    shade = Image.new("L",tile.size)
    pen = ImageDraw.Draw(shade)
    pen.ellipse(sq((rx*.22,ry*.2,rx*1.78,ry*1.8)), fill=opacity)
    tile.putalpha(shade.filter(ImageFilter.GaussianBlur(0.19*min(rx,ry)*SCALE)))
    p.image(tile,x-rx,y-ry)


def door(p, x, y, w, h, shut=False, inside="#505a7d"):
    p.box((x,y,x+w,y+h),"#929cb3")
    p.box((x+7,y+7,x+w-7,y+h), "#737f9c" if shut else inside)
    if shut:
        p.box((x+14,y+13,x+w-13,y+h-4),"#8c99b1")
        p.box((x+w-28,y+h*.58,x+w-16,y+h*.58+5),MILK)
    else:
        p.poly([(x+7,y+7),(x+37,y+21),(x+37,y+h-10),(x+7,y+h)],"#747f9e")
        p.box((x+26,y+h*.58,x+34,y+h*.58+4),"#bac5d5")


def terrain(place, height):
    p=Page(WIDTH,height,"#9caccd")
    wall=round(height*.62)
    if place in ("cells","home"):
        p.box((0,0,WIDTH,wall),"#a8b5ca")
        p.box((0,0,WIDTH,35),"#8894b7")
        p.box((0,int(wall*.34),WIDTH,wall),"#b7c7bd")
        for x in range(0, WIDTH, 67):
            p.line([(x, wall*.34),(x,wall-10)],"#b1c0b8")
        for y in range(round(wall*.34), wall, 40):
            p.line([(0,y),(WIDTH,y)],"#aebdb7")
        p.box((0,wall-14,WIDTH,wall),"#8999be")
        p.box((0,wall,WIDTH,height),"#d2c8a8")
        for x in range(-400,WIDTH+500,142):
            p.line([(x,wall),(640+(x-640)*1.68,height)],"#c7bfa5")
        for y in (wall+27,wall+67,wall+126):
            if y<height:
                p.line([(0,y),(WIDTH,y)],"#c7bfa5")
        for x,w,inside in ((58,149,"#625575"),(427,131,"#505a7d"),
                           (664,157,"#536b64"),(1042,146,"#52658b")):
            door(p,x,wall*.23,w,wall*.77,place=="home",inside)
        if place=="cells":
            p.poly([(207,wall),(459,wall),(539,height),(118,height)],"#d9cfa4")
            p.poly([(732,wall),(931,wall),(1044,height),(691,height)],"#d9cfa4")
        for x in (24,235,835,1203):
            p.box((x,wall-12,min(x+100,WIDTH),wall-7),"#e5ebf3")
            wash(p,x+49,wall+8,98,34,"#e8edf4",117)
        for x,w,lit in ((35,220,True),(404,150,False),(660,231,True),(1046,184,True)):
            p.box((x,16,x+w,22),"#e9edf0" if lit else "#a5acc5")
        wash(p,550,wall+43,265,59,"#f4efdc",125)
        if place=="home":
            p.box((698,wall*.27,806,wall-1),"#696b89")
            p.oval((716,wall*.29,788,wall-12),"#555876")
            for x in (708,750,792):
                p.box((x,wall*.25,x+5,wall),"#a3a9c1")
            p.box((674,wall*.18,816,wall*.25),MILK)
            p.text(745,wall*.216,"Cell One",15,"bold",INK,"mm")
            for x in (133,491,1108):
                tally(p,x,wall*.58)
            p.box((471,34,491,43),"#6f7b92")
            p.box((478,37,486,52),"#8492a7")
            p.box((483,44,516,47),"#67738c")
            p.box((507,38,526,46),"#58657e")
    elif place=="offices":
        p.box((0,0,WIDTH,wall),"#e6e0cb")
        p.box((0,0,WIDTH,29),"#c2c9d5")
        for x in (31,331,631,931):
            p.box((x,13,x+232,22),"#f6f3e8")
        p.box((0,wall-58,WIDTH,wall),"#c9c9bd")
        p.box((0,wall,WIDTH,height),"#adbaca")
        for x in (24,93,162,992,1061,1130):
            p.box((x,wall-119,x+62,wall),"#a2afa9")
            for y in (wall-83,wall-44):
                p.line([(x+1,y),(x+61,y)],"#929f9b")
                p.box((x+24,y-9,x+41,y-6),"#c9d0c7")
        for x in (357,806):
            p.box((x,wall-123,x+77,wall-76),"#909db3")
            p.box((x+4,wall-119,x+73,wall-83),"#b9c8dc")
            still=ImageOps.fit(picture("panel.intro_1"),sq((61,31)),LANCZOS)
            p.image(still,x+8,wall-117)
        door(p,560,wall-156,139,156,True)
        wash(p,811,wall-43,226,71,"#f6f1dc",135)
        wash(p,401,wall-156,339,75,"#f4f0e4",118)
        for x,y in ((79,wall+51),(402,wall+67),(903,wall+27),(1197,wall+74)):
            p.poly([(x,y),(x+35,y-3),(x+32,y+8),(x-5,y+9)],"#e5e0d1")
    else:
        p.box((0,0,WIDTH,wall),"#5c6c9e")
        for y in range(wall):
            t=y/max(1,wall)
            if t<.24:
                rgb=tuple(round(a+(b-a)*t/.24) for a,b in zip((125,102,160),(132,115,168)))
            elif t<.32:
                rgb=tuple(round(a+(b-a)*(t-.24)/.08) for a,b in zip((132,115,168),(100,113,162)))
            else:
                rgb=tuple(round(a+(b-a)*(t-.32)/.68) for a,b in zip((100,113,162),(144,165,193)))
            p.box((0,y,WIDTH,y+1),rgb)
        p.poly([(0,wall),(0,wall-31),(190,wall-60),(338,wall-37),(486,wall-20),(622,wall)],"#8797ab")
        p.box((0,wall,WIDTH,height),"#93a9c0")
        p.poly([(396,wall),(928,wall),(1127,height),(232,height)],"#77b8b6")
        p.poly([(961,wall),(1195,wall),(1280,height),(1070,height)],"#c2bd90")
        p.box((0,wall-42,WIDTH,wall),"#78aaa1")
        for x in (3,134,246,384,535,712,885,1048,1234):
            p.box((x,wall-93,x+5,wall),"#7485a3")
        for y in (wall-90,wall-59):
            p.line([(0,y),(WIDTH,y)],"#8396b7",2)
        for x in range(-16,WIDTH,31):
            p.line([(x,wall-87),(x+42,wall-48)],"#91a1bd")
            p.line([(x+4,wall-48),(x+46,wall-87)],"#91a1bd")
        p.box((961,wall-148,980,wall),"#c1bd9c")
        p.box((1175,wall-148,1195,wall),"#c1bd9c")
        p.box((961,wall-148,1195,wall-128),"#d6cfaa")
        for x in (158,929):
            p.box((x,45,x+7,wall),"#7283a5")
            p.box((x-20,38,x+27,52),"#adbcd4")
            p.box((x-14,42,x+23,48),"#f1f2f0")
            beam=Image.new("RGBA",sq((288,wall)),"#d6deec")
            alpha=Image.new("L",beam.size)
            ImageDraw.Draw(alpha).polygon([sq(pt) for pt in
                [(136,50),(164,50),(282,wall-4),(18,wall-4)]], fill=84)
            beam.putalpha(alpha.filter(ImageFilter.GaussianBlur(8*SCALE)))
            p.image(beam,x-144,0)
            wash(p,x,wall+18,182,47,"#dfebf0",158)
        gen=Random(142)
        for _ in range(66):
            x,y=gen.randint(28,1243),gen.randint(9,max(10,wall-19))
            p.line([(x,y),(x-5,y+13)],"#9dabc7")
        for x,y,w in ((103,wall+41,187),(526,wall+23,190),(942,wall+67,267)):
            p.oval((x,y,x+w,y+8),"#aac0ca")
    # His camera sits just at the edge of the shot on a cage shelf.
    if place!="home":
        by=wall+41
        p.box((24,by,96,by+6),"#68778f")
        p.box((41,by-18,75,by),"#4e5876")
        p.box((49,by-21,64,by-18),"#8c99b0")
        p.box((69,by-13,82,by-4),"#8192ae")
    return p


def actor(p, mask, name, pose, x, y, scale, mirror=False):
    im=picture(f"char.{name}.{pose}")
    data=MANIFEST[name]
    anchor=data["anchor"]
    if mirror:
        im=ImageOps.mirror(im)
        anchor=im.width-anchor
    # Keep the shared pose canvas's foot and horizontal origin planted.
    im=im.resize(sq((im.width*scale,im.height*scale)), LANCZOS)
    point=sq((x-anchor*scale,y-data["baseline"]*scale))
    p.im.paste(im,point,im.getchannel("A"))
    alpha=im.getchannel("A")
    mask.paste(255,point,alpha)
    return point[1]/SCALE+alpha.getbbox()[1]/SCALE


def footlight(p,x,y,w):
    wash(p,x,y-3,w,13,"#626e89",96)


def tally(p,x,y):
    for i in range(4):
        p.line([(x+i*5,y-7),(x-1+i*5,y+8)],CHALK,2)
    p.line([(x-4,y+6),(x+20,y-5)],CHALK,2)


def health(p,x,y,hp,maximum,status=False):
    p.box((x-49,y-10,x+49,y+10),MILK,"#78859a")
    p.box((x-47,y+5,x-47+round(94*hp/maximum),y+8),GREEN)
    p.text(x,y-1,f"{hp}/{maximum}",13,"mono",INK,"mm")
    if status:
        p.box((x+55,y-10,x+96,y+9),"#dde8e2","#9aaea6")
        glyph(p,x+64,y,"guard",GREEN,0.52)
        p.text(x+79,y,"2",13,"mono",GREEN,"mm")


def intent(p,x,y,icon,count):
    p.box((x-30,y-16,x+30,y+16),MILK,"#7d909f")
    glyph(p,x-14,y,icon,BLUE,0.78)
    p.text(x+11,y,count,19,"mono",INK,"mm")


def cage(p,x,y,w,h):
    # The front opening is broad enough to see the prisoner.
    p.box((x-w/2,y-h,x+w/2,y-h+8),"#d6dae1",INK)
    p.box((x-w/2,y-4,x+w/2,y+7),"#a8b1c4",INK)
    for dx in (-w/2+2,-w/2+12,w/2-14,w/2-4):
        p.box((x+dx-2,y-h+8,x+dx+2,y-4),"#707c97")
    p.box((x+w/2-15,y-h+14,x+w/2+2,y-h+31),CHALK,INK)


def card(p,x,y,label,art,cost,rarity,symbol,n):
    w=160
    p.box((x+3,y+4,x+w+3,y+120),"#c9cbc7")
    p.box((x,y,x+w,y+116),MILK,"#7b8497")
    p.box((x,y,x+28,y+28),BLUE)
    p.text(x+14,y+15,cost,18,"bold",MILK,"mm")
    p.text(x+35,y+16,label,15,"bold")
    p.crop_picture(art,(x+5,y+31,x+w-4,y+86))
    glyph(p,x+16,y+101,symbol,INK,.68)
    p.text(x+30,y+102,n,16,"mono")
    p.box((x+w-45,y+92,x+w-7,y+110),("#d4dfd5","#d9ddee","#cfb2cf")[rarity-1])
    for i in range(rarity):
        cx=x+w-15-i*8
        p.oval((cx-2,y+99,cx+2,y+103),INK)


def fight(p, mask, h, place, act):
    stage_bottom=h-181
    p.image(terrain(place,stage_bottom-90).im,0,90)
    y=stage_bottom-55
    scale=.324 if h==720 else .385
    player_pose=("idle","contact","hit")[act-1]
    if act==2:
        cage(p,512,y+1,125,134)
    elif act==3:
        cage(p,1211,y-47,61,71)
    for x,w in [(300,90),(786,74),(1049,69)]:
        footlight(p,x,y,w)
    actor(p,mask,"player",player_pose,300,y,scale)
    if act==1:
        top=actor(p,mask,"hall_moth","attack",781,y-22,scale)
        actor(p,mask,"hall_moth","defeat",1036,y-5,scale*.52)
        cage(p,1040,y+1,137,110)
        intent(p,781,top-22,"bolt",6)
        health(p,781,y+21,17,22,True)
    elif act==2:
        top=actor(p,mask,"office_guard","hit",781,y,scale)
        intent(p,781,top-22,"guard",5)
        top=actor(p,mask,"office_guard","idle",1051,y,scale)
        intent(p,1051,top-22,"bolt",7)
        health(p,781,y+21,13,23,True)
        health(p,1051,y+21,21,23)
    else:
        top=actor(p,mask,"fence_walker","idle",786,y,scale)
        intent(p,750,top-21,"bolt",9)
        top=actor(p,mask,"villain","idle",1085,y,scale)
        intent(p,1089,top-22,"cage",1)
        health(p,781,y+21,24,31,True)
        health(p,1085,y+21,36,36)
    health(p,300,y+21,42,68,True)
    player_frame(p,h,act,stage_bottom)
    y=stage_bottom+12
    for i,info in enumerate([
        ("Hundred Days","card.hundred_days",1,1,"cage",8),
        ("Enormous Tip","card.enormous_tip",1,2,"guard",6),
        ("Last to Leave","card.last_to_leave",2,3,"cage",12),
    ]):
        card(p,348+172*i,y,*info)
    p.box((143,y+28,280,y+91),"#dde0e9","#9fa7b8")
    p.box((143,y+28,149,y+91),BLUE)
    glyph(p,164,y+46,"bolt",BLUE,.8)
    p.text(178,y+47,"Energy",15,"bold")
    p.text(213,y+73,"3 / 3",24,"mono",INK,"mm")
    # 2026-12-10 LN17: The next turn is the player's play triangle and says End turn on its face.
    p.box((976,y+28,1137,y+91),BLUE,INK)
    p.box((976,y+28,1018,y+91),"#475687",INK)
    glyph(p,997,y+59,"play",MILK)
    p.text(1076,y+59,"End turn",19,"bold",MILK,"mm")


KINDS=[("fight","Fight"),("hard","Hard fight"),("unknown","Unknown"),("stores","Stores"),
       ("rest","Rest"),("shop","Shop"),("boss","Boss")]
ROWS=[
    [(1,"post")],[(1,"fight")],[(0,"unknown"),(2,"fight")],
    [(0,"fight"),(1,"stores"),(2,"unknown")],[(0,"shop"),(2,"fight")],
    [(0,"hard"),(1,"fight"),(2,"rest")],[(1,"fight")],
    [(0,"unknown"),(2,"shop")],[(0,"fight"),(1,"hard"),(2,"stores")],
    [(0,"rest"),(2,"hard")],[(1,"fight")],[(0,"rest"),(2,"rest")],[(1,"boss")],
]
LINKS=[
    [(1,1)],[(1,0),(1,2)],[(0,0),(0,1),(2,1),(2,2)],
    [(0,0),(1,0),(1,2),(2,2)],[(0,0),(0,1),(2,1),(2,2)],
    [(0,1),(1,1),(2,1)],[(1,0),(1,2)],[(0,0),(0,1),(2,1),(2,2)],
    [(0,0),(1,0),(1,2),(2,2)],[(0,1),(2,1)],[(1,0),(1,2)],[(0,1),(2,1)],
]
TAKEN=[1,1,2,2,2,1,1,0]


def run_plan(p,h):
    bottom=h-49
    p.box((0,90,WIDTH,bottom),"#969dcc")
    p.box((0,90,150,bottom),"#77ab94")
    p.box((1111,90,WIDTH,bottom),"#a795bb")
    p.box((176,107,1107,bottom-10),"#777f98")
    p.box((161,99,1096,bottom-18),"#dbd0a1","#a49f93")
    p.box((179,115,1078,bottom-34),PAPER,"#c1bcad")
    p.box((853,183,1062,bottom-55),"#b6caa5")
    p.oval((185,120,192,127),"#909799")
    p.oval((1064,120,1071,127),"#909799")
    p.text(203,138,"THE DEEP CELLS",27,"display")
    p.text(205,159,"Floor plan",13,"bold",MID)
    p.line([(202,173),(1056,173)],"#b5b8af")
    p.line([(838,185),(838,bottom-54)],"#c4c4b9")
    dx=(354,521,688)
    top=194
    gap=(bottom-68-top)/12

    def at(row,lane):
        return dx[lane],top+(12-row)*gap

    def corridor(row,a,b):
        x,y=at(row,a)
        X,Y=at(row+1,b)
        return [(x,y),(x,(y+Y)/2),(X,(y+Y)/2),(X,Y)]

    # The two wings and the stair core share the plan's perimeter, beneath the grease pencil.
    shell=[(280,at(2,0)[1]+19),(280,at(5,0)[1]-16),(313,at(5,0)[1]-16),
           (313,at(7,0)[1]+18),(280,at(7,0)[1]+18),(280,at(11,0)[1]-17),
           (459,at(11,0)[1]-17),(459,top-13),(572,top-13),(572,at(11,0)[1]-17),
           (749,at(11,0)[1]-17),(749,at(7,0)[1]+18),(718,at(7,0)[1]+18),
           (718,at(5,0)[1]-16),(749,at(5,0)[1]-16),(749,at(2,0)[1]+19),
           (577,at(2,0)[1]+19),(577,at(0,1)[1]+14),(466,at(0,1)[1]+14),
           (466,at(2,0)[1]+19)]
    p.line(shell+[shell[0]],"#c2c3b8")
    for row, links in enumerate(LINKS):
        for a,b in links:
            pts=corridor(row,a,b)
            p.line(pts,"#9dada9" if row>=7 else "#bcbfb2",13)
            p.line(pts,"#d0dfd8" if row>=7 else "#e5e3d7",9)
    for row in range(len(TAKEN)-1):
        p.line(corridor(row,TAKEN[row],TAKEN[row+1]),CHALK,4)
    for row,rooms in enumerate(ROWS):
        for lane,kind in rooms:
            x,y=at(row,lane)
            here=row==7 and lane==0
            reachable=row==8 and lane in (0,1)
            cleared=row<7 and TAKEN[row]==lane
            passed=row<=7 and not cleared and not here
            col=GREEN if reachable else INK
            w=24 if row in (0,6,10,12) else 16
            hh=min(13,gap*.37)
            p.box((x-w-3,y-hh-3,x+w+3,y+hh+3),None,"#cacbc0")
            p.box((x-w,y-hh,x+w,y+hh),"#dde8d8" if reachable else MILK,
                  CHALK if here else col if reachable else "#a9ada5",3 if here or reachable else 1)
            glyph(p,x,y,"guard" if kind=="post" else kind,col,.83)
            if cleared:
                p.line([(x+10,y+5),(x+14,y+9),(x+22,y-2)],CHALK,2)
            if row<8 and not here:
                glyph(p,x-28,y,"shut","#7b7e7a",.55)
            if reachable:
                glyph(p,x+26,y,"open",GREEN,.61)
            if row==5 and kind=="hard":
                p.line([(x-44,y+11),(x-44,y-33)],CHALK,3)
                p.poly([(x-50,y-29),(x-44,y-38),(x-38,y-29)],CHALK)
                p.text(x-56,y-14,"Hard fight",12,"bold",MID,"rm")
                p.text(x-56,y+1,"loose ahead",12,"body",MID,"rm")
            if passed and not (row==5 and kind=="hard"):
                p.line([(x-w,y+hh+1),(x+w,y+hh+1)],"#a0a59f",2)
    p.text(521,at(0,1)[1]+24,"Guard post",13,"bold",MID,"mm")
    p.text(482,at(6,1)[1],"Midpoint",12,"body",MID,"rm")
    p.text(482,at(10,1)[1],"Last guard post",12,"body",MID,"rm")
    x,y=at(7,0)
    p.text(x-36,y,"You are here",15,"bold",INK,"rm")
    p.box((702,180,826,214),"#eee4d6","#b3afa2")
    p.oval((757,176,764,183),"#68769a")
    p.line([(550,194),(701,194)],"#969b98")
    p.text(713,190,"Stair up",12,"bold")
    p.text(713,204,"Counting Man",12,"body")
    p.text(862,198,"Room key",17,"bold")
    for i,(icon,label) in enumerate(KINDS):
        y=228+i*28
        glyph(p,874,y,icon,INK,.85)
        p.text(895,y,label,14,"body")
    dy=top+247
    p.line([(861,dy-10),(1053,dy-10)],RULE)
    for i,(icon,label,col) in enumerate([("open","Open now",GREEN),("shut","Door shut",MID),(None,"Ahead",MID)]):
        y=dy+11+i*26
        if icon:
            glyph(p,874,y,icon,col,.78)
        else:
            p.box((869,y-5,879,y+5),MILK,"#a9ada5")
        p.text(895,y,label,14,"body")
    player_frame(p,h,1,bottom)


def caption(p,h,lines):
    y=h-98 if len(lines)==1 else h-119
    p.box((187,y-9,1093,h-52),MILK,"#a2a3a8")
    for i,(speaker,line) in enumerate(lines):
        p.text(208,y+9+24*i,speaker,14,"bold",MID)
        p.text(459,y+9+24*i,line,19,"body",INK)


def home(p,mask,h):
    bottom=h-47
    p.image(terrain("home",bottom-90).im,0,90)
    y=bottom-94
    footlight(p,498,y,104)
    footlight(p,753,y,59)
    actor(p,mask,"player","idle",496,y,.36)
    actor(p,mask,"trader","idle",772,y-2,.37,True)
    player_frame(p,h,3,bottom,"The Block")
    caption(p,h,[("Counting Man","Is he gone?"),("Nan","No, dear. He lives here.")])
    # Dialogue is outside both silhouettes.


def seam(p,mask,h):
    bottom=h-148
    p.image(terrain("cells",bottom-90).im,0,90)
    foot=90+round((bottom-90)*.62)
    for n in range(6):
        p.box((1076+n*10,foot-5-n*8,1176,foot-n*8),"#a2afc5")
    view_width=min(1152,round((bottom-90)*1.60))
    view_height=round(view_width*941/1672)
    left=(WIDTH-view_width)//2
    top=bottom-view_height-12
    figures=Image.open(ROOT/"raw/panel.stair_figures.png").convert("RGBA")
    figures=figures.resize(sq((view_width,view_height)),LANCZOS)
    for u,span in ((.19,.10),(.45,.13),(.72,.22)):
        footlight(p,left+u*view_width,top+.87*view_height,span*view_width)
    p.image(figures,left,top)
    mask.paste(figures.getchannel("A"),sq((left,top)))
    x,y=left+.181*view_width,top+.876*view_height
    cage(p,x,y,.226*view_width,.42*view_height)
    p.box((x-15,y-.42*view_height-8,x+8,y-.42*view_height-1),"#7788a2",INK)
    p.box((x+1,y-.42*view_height-7,x+6,y-.42*view_height-4),MILK)
    p.poly([(left+.475*view_width,y-7),(left+.56*view_width,y-7),
            (left+.561*view_width,y+6),(left+.474*view_width,y+6)],MILK)
    p.line([(left+.517*view_width,y-7),(left+.517*view_width,y+6)],RULE,2)
    player_frame(p,h,1,bottom)
    caption(p,h,[("The Thing from the Bottom","Not him. Please, not him."),
                 ("The Beast","Wait! You haven't heard the prize!")])


def sheet(paths, dest, columns, cell):
    w,h=cell
    nrows=(len(paths)+columns-1)//columns
    board=Page(columns*w,nrows*h,"#d4d9e2")
    for i,path in enumerate(paths):
        im=Image.open(path).convert("RGBA")
        im=im.crop(im.getbbox())
        im.thumbnail(sq((w-18,h-33)),LANCZOS)
        x,y=(i%columns)*w,(i//columns)*h
        board.image(im,x+(w-im.width/SCALE)/2,y+(h-24-im.height/SCALE)/2)
        board.text(x+8,y+h-13,path.stem,12,"mono")
    board.im.save(dest)


def main():
    sizes=((2560,1440),(1024,768))
    for w,hpx in sizes:
        h=round(hpx*WIDTH/w)
        for name in ("deep-cells","offices","yard","floor-plan","home","stair"):
            p=Page(WIDTH,h,PAPER)
            mask=Image.new("L",p.im.size)
            if name in ("deep-cells","offices","yard"):
                act,place={"deep-cells":(1,"cells"),"offices":(2,"offices"),"yard":(3,"yard")}[name]
                fight(p,mask,h,place,act)
            elif name=="floor-plan":
                run_plan(p,h)
            elif name=="home":
                home(p,mask,h)
            else:
                seam(p,mask,h)
            file=f"{name}.{w}x{hpx}.png"
            p.im.resize((w,hpx),LANCZOS).save(SCREENS/file)
            mask.resize((w,hpx),LANCZOS).save(SCREENS/"masks"/file)
    assets=sorted(FINAL.glob("*.webp"))
    sheet(assets,ROOT/"pictures.png",5,(232,154))
    for w,h in sizes:
        images=sorted(SCREENS.glob(f"*.{w}x{h}.png"))
        sheet(images,ROOT/f"screens-{w}.png",2,(516,round(516*h/w)+35))


if __name__=="__main__":
    main()
