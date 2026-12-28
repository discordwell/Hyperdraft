# A tool as it lies loose: out of the hand in ink that has it (`grip-ink-`), without the hand, in the box of the old picture. cut_loose.py ART [name...]
import sys, os; import numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as nd
from pieces import lined
ART = sys.argv[1]; F = 1.6
# old name: (hand, cut from this x on, turn in degrees, what of the skin goes: 'skin' takes the slate away and what hangs on it, 'cut' only what lies left of x)
HAS = {'hook': ('hook', 172, 0, 'cut'), 'shears': ('shears', 146, 90, 'skin'), 'shutter': ('trap', 112, 0, 'cut'), 'command': ('command', 163, 0, 'cut'), 'ring': ('hatch', 72, 0, 'cut'), 'wreck-lance': ('driver', 64, 0, 'cut'), 'engine': ('engine', 74, 0, 'cut'), 'flaying-edge': ('flay', 68, 0, 'cut'),
       'garden-heart': ('heart', 88, 0, 'skin'), 'interdict': ('lid', 104, 0, 'cut'), 'jaw': ('stopper', 64, 0, 'cut'), 'keel-line': ('hostage', 64, 0, 'cut'), 'magnet': ('magnet', 64, 0, 'cut'), 'net': ('net', 72, 0, 'cut'), 'override': ('override', 100, 0, 'cut'), 'perch': ('perch', 100, 60, 'cut'), 'ram-head': ('ramhead', 64, 0, 'cut'), 'rebuttal': ('rebuttal', 98, 0, 'cut'), 'sap-press': ('press', 64, 0, 'cut'),
       'stoop': ('spar', 100, 0, 'skin'), 'second-lance': ('twin', 60, 0, 'skin'), 'rib-hammer': ('parting', 60, 0, 'skin'), 'wound-plug': ('plug', 64, 0, 'cut'), 'chain-flail': ('flail', 64, 0, 'cut'), 'quick-spur': ('triple', 64, 0, 'cut'), 'breakers-saw': ('saw', 64, 0, 'cut'),
       'full-volley': ('broadside', 96, 0, 'cut'), 'reprisal': ('reprisal', 84, 0, 'cut'), 'pile-up': ('pileup', 64, 0, 'cut'), 'convoy-line': ('limit', 96, 0, 'cut'), 'burning-glass': ('mirror', 70, 0, 'skin'), 'cargo-vise': ('vise', 64, 0, 'cut'), 'keelhaul': ('keelhaul', 64, 0, 'cut'), 'pair-line': ('pair', 70, 0, 'skin'), 'in-tow': ('tow', 92, 0, 'cut')}
KEPT = ('command', 'shears', 'keeper', 'ring')                                                                   # a signal has its own places on these: they stay in the box of the old one
def slate(a):
    r, g, b = (a[..., i].astype(int) for i in range(3)); return (b-r > 14) & (b-r < 62) & (r > 88) & (b < 215) & (abs(g-(r+b)/2) < 14)
def largest(m): L, n = nd.label(m, np.ones((3, 3))); return m if n < 2 else L == 1+np.argmax(nd.sum(m, L, range(1, n+1)))
def cut(old, hand, x, turn, how):
    im = Image.open(f'{ART}/grip-ink-{hand}.webp').convert('RGBA'); a = np.array(im); al = a[..., 3] > 40; keep = al.copy(); keep[:, :x] = False
    if how == 'skin': s = nd.binary_opening(nd.binary_closing(slate(a)&al, iterations=3), iterations=3); near = nd.binary_dilation(largest(s) if s.any() else s, iterations=11); keep &= ~nd.binary_dilation((s | (nd.gaussian_filter(a[..., 2].astype(float)-a[..., 0], 1.2) > 3)) & al & near, iterations=3); keep = keep if hand == 'pair' else largest(keep)
    else:                                                                                        # a hand ends here: its slate goes, and what is left of its outline, thinner than anything of the tool
        near = np.zeros_like(al); near[:, x:x+30] = True; blue = nd.gaussian_filter(a[..., 2].astype(float)-a[..., 0], 1.2) > 3; s = nd.binary_dilation((slate(a) | blue)&al&near, iterations=3); rest = keep & ~s; solid = nd.binary_dilation(nd.binary_opening(rest, iterations=5), iterations=6) & rest; keep = largest(np.where(near, solid, rest).astype(bool))
    if hand == 'pair':                                                                           # its wire went through the hand: whole again
        keep = nd.binary_opening(keep, iterations=2); page = Image.fromarray(np.where(keep[..., None], a, 0).astype(np.uint8)); L, n = nd.label(keep); big = sorted(range(1, n+1), key=lambda i: -np.sum(L == i))[:2]; ends = []
        for i in big: y, x = np.nonzero(L == i); low = x < x.min()+6; ends.append((x[low].mean()+3, y[low].mean()))
        (x0, y0), (x1, y1) = sorted(ends, key=lambda p: p[1]); c = min(x0, x1)-.35*(y1-y0); P = [((1-t)**2*x0+2*t*(1-t)*c+t*t*x1, (1-t)**2*y0+2*t*(1-t)*(y0+y1)/2+t*t*y1) for t in np.linspace(0, 1, 40)]; wire = Image.new('RGBA', im.size); d = ImageDraw.Draw(wire); d.line(P, fill=(48, 42, 46, 255), width=25, joint='curve'); d.line(P, fill=(196, 188, 174, 255), width=19, joint='curve'); [d.line([(px-8, py+5), (px+8, py-5)], fill=(96, 88, 84, 255), width=2) for px, py in P[2:-1:2]]; wire.alpha_composite(page); a = np.array(wire); keep = a[..., 3] > 40
    m = np.clip(nd.gaussian_filter(keep.astype(float), .7)*1.5-.25, 0, 1); a[..., 3] = (a[..., 3]*m).astype(np.uint8); out = Image.fromarray(a); out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    out = lined(out, 2); out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())      # where the hand was it has no outline of its own
    if turn: out = out.rotate(turn, expand=True, resample=Image.BICUBIC); out = out.crop(out.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    if old in KEPT: was = Image.open(f'{ART}/loose-{old}.webp').size; W, H = (round(v*F) if max(was) < 400 else v for v in was)
    else: k = 560/max(out.size); W, H = round(out.width*k), round(out.height*k)
    k = min(W/out.width, H/out.height); out = out.resize((round(out.width*k), round(out.height*k)), Image.LANCZOS); page = Image.new('RGBA', (W, H)); page.alpha_composite(out, ((W-out.width)//2, (H-out.height)//2)); page.save(f'{ART}/loose-{old}.ink.webp', quality=88, method=6); return page
if __name__ == '__main__':
    for n in sys.argv[2:] or HAS: print(n, cut(n, *HAS[n]).size)
