# The second mock: her and a Raider painted, a coloured sky, everything written in ink. python3 mock2.py SKY.png OUT.png  (drawn at twice the size of the stage, 1600 x 900)
import sys, math; import numpy as np; from PIL import Image, ImageDraw, ImageFont; from scipy import ndimage as nd
INK, PAPER, RED = (38, 33, 44), (250, 238, 214), (184, 62, 48); S = 2; W, H = 1600*S, 900*S
sky = Image.open(sys.argv[1]).convert('RGB'); k = max(W/sky.width, H/sky.height); sky = sky.resize((round(sky.width*k), round(sky.height*k)), Image.LANCZOS).crop((0, 0, W, H)).convert('RGBA'); g = np.asarray(Image.open('today.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); L = g.max(2)
font = lambda n: ImageFont.truetype('letters.ttf', round(n*S)); rng = np.random.default_rng(4)
def shadowless(im): b = im.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox(); return im.crop(b)
def put(im, x, y, wide): k = wide*S/im.width; im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); sky.alpha_composite(im, (round(x*S), round(y*S)))
def lay(a, colour): im = np.zeros((H, W, 4), np.uint8); im[..., :3] = colour; im[..., 3] = (np.clip(a, 0, 1)*255).astype(np.uint8); sky.alpha_composite(Image.fromarray(im, 'RGBA'))
def stamp(mask, colour, rim=0):
    """signs of today's picture as ink, with a rim of paper"""
    if rim: r = nd.gaussian_filter(nd.binary_dilation(mask > .45, iterations=rim).astype(float), 1.2); lay(r, PAPER)
    lay(mask, colour)
def part(x0, y0, x1, y1, lo=60, hi=130): m = np.zeros((H, W)); s = (slice(y0*S, y1*S), slice(x0*S, x1*S)); m[s] = np.clip((L[s]-lo)/(hi-lo), 0, 1); return m
def say(x, y, t, n, colour=INK, anchor='lm', rim=3.2):
    d = ImageDraw.Draw(sky)
    if rim: d.text((x*S, y*S), t, font=font(n), fill=colour, anchor=anchor, stroke_width=round(rim*S), stroke_fill=PAPER)
    d.text((x*S, y*S), t, font=font(n), fill=colour, anchor=anchor)
def hand(pts, w=1.6, colour=INK, wob=.7):
    """a line ruled by hand"""
    out = []
    for (a, b) in zip(pts, pts[1:]):
        n = max(2, int(math.dist(a, b)/22)); out += [(a[0]+(b[0]-a[0])*i/n+rng.normal()*wob*.35, a[1]+(b[1]-a[1])*i/n+rng.normal()*wob) for i in range(n)]
    out.append(pts[-1]); ImageDraw.Draw(sky).line([(x*S, y*S) for x, y in out], fill=colour, width=round(w*S), joint='curve')
paper = np.asarray(Image.open('../bodies/b-opening.png').convert('RGB').crop((0, 780, 1672, 935)).resize((W, 155*W//1672), Image.LANCZOS))
def strip(x0, y0, x1, y1, edges='b'):
    a, b, c, d = x0, y0, x1, y1; x0, y0, x1, y1 = (round(v*S) for v in (x0, y0, x1, y1)); sky.paste(Image.fromarray(paper[:y1-y0, :x1-x0]), (x0, y0))
    if 'b' in edges: hand([(a, d), (c, d)], 2.0)
    if 'a' in edges: hand([(a+2, b+2), (c-2, b+2), (c-2, d-2), (a+2, d-2), (a+2, b+2)], 2.0)
def drop(x, y, r):
    d = ImageDraw.Draw(sky); P = [(x*S, (y-1.75*r)*S)]+[((x+r*math.sin(t))*S, (y-r*math.cos(t))*S) for t in np.linspace(.85, 2*math.pi-.85, 50)]; d.polygon(P, fill=RED); d.line(P+P[:2], fill=INK, width=round(1.7*S), joint='curve')
def ring(x, y, r, n, t):
    d = ImageDraw.Draw(sky)
    for col, w in ((PAPER, 5.5), (INK, 2.2)):
        for i in range(n): a = 360*i/n-90+7; d.arc([(x-r)*S, (y-r)*S, (x+r)*S, (y+r)*S], a, a+360/n-14, fill=col, width=round(w*S))
    say(x, y-r, t, 26, anchor='mm')
# the ships: she goes where the grey model of the fight pose stands
u = np.asarray(Image.open('../bodies/lay4/fight.png').convert('RGB')).astype(int); grey = np.abs(u-u[2, 2]).sum(2) > 24; gx, gy = np.where(grey.any(0))[0], np.where(grey.any(1))[0]; k = 1600/u.shape[1]
ship = shadowless(Image.open('ship-cut.png').convert('RGBA')); put(ship, gx[0]*k, gy[0]*k, (gx[-1]-gx[0])*k); put(shadowless(Image.open('raider-b-cut.png').convert('RGBA')), 640, 84, 440)
ring(858, 200, 108, 8, '8'); say(690, 92, '36', 46, anchor='mm'); stamp(part(668, 144, 698, 176, 50, 120), INK, 5); say(702, 161, '11', 26)
# the strip above
strip(0, 0, 1600, 54); drop(28, 32, 8.5); say(46, 29, '70', 29, rim=0); say(77, 31, '/70', 19, (110, 98, 104), rim=0); d = ImageDraw.Draw(sky); d.rectangle([112*S, 21*S, 226*S, 34*S], fill=(206, 96, 80)); hand([(112, 21), (226, 21), (226, 34), (112, 34), (112, 21)], 1.7, wob=.4)
cols = ['#7f9159', '#cf5a3f', '#5b84a8', '#e0ac3c', '#d98a4a', '#7fa9c0', '#cf5a3f', '#7f9159', '#5b84a8']
for i in range(16):
    x = 250+i*27
    if i < 9:
        d.rectangle([x*S, 18*S, (x+23)*S, 36*S], fill=cols[i]); [d.line([((x+q)*S, 21*S), ((x+q)*S, 33*S)], fill=INK, width=S) for q in (6, 11.5, 17)]; hand([(x, 18), (x+23, 18), (x+23, 36), (x, 36), (x, 18)], 1.5, wob=.35)
    else: hand([(x, 31), (x, 36), (x+23, 36), (x+23, 31)], 1.3, (120, 108, 112), wob=.35)
say(688, 29, '9', 27, rim=0); stamp(part(768, 14, 792, 42), INK); say(797, 29, '2', 27, rim=0); stamp(part(880, 4, 970, 50, 40, 90)*.9, (120, 74, 60)); say(976, 29, '39', 27, rim=0); stamp(part(1410, 12, 1590, 44), INK)
# below
drop(62, 786, 19); say(94, 780, '70', 52, rim=4); stamp(part(50, 842, 70, 866), INK, 4); say(78, 856, 'Undo', 25)
stamp(part(1376, 772, 1514, 808, 60, 150), INK, 5); say(1520, 791, '4-5', 28); strip(1378, 828, 1570, 874, 'a'); say(1474, 851, 'End the turn', 27, anchor='mm', rim=0)
for i, (x, t) in enumerate(zip([472, 606, 740, 874, 1008], '33223')): say([438, 590, 724, 856, 989][i], 806 if i else 786, t, 32, anchor='mm')
sky.convert('RGB').resize((1600, 900), Image.LANCZOS).save(sys.argv[2])
