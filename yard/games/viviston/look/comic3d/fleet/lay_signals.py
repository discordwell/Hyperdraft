# What of the signals can be laid together out of the fleet as it is painted. lay_signals.py ART
import sys; from PIL import Image
ART = sys.argv[1]; R = lambda n: Image.open(f'{ART}/{n}.webp').convert('RGBA'); PLATES = [(9, 41, 134, 78), (269, 30, 125, 94), (399, 39, 123, 82), (381, 154, 140, 87), (140, 28, 116, 95)]
def put(S, im, mid, long, turn):
    k = long/im.width; b = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS).rotate(-turn, expand=True, resample=Image.BICUBIC); o = Image.new('RGBA', S.size); o.paste(b, (round(mid[0]-b.width/2), round(mid[1]-b.height/2))); S.alpha_composite(o)
def plates(S, lie):
    T = R('splinters.ink'); f = T.width/532
    for n, x, y, turn, long in lie: a, b, w, h = PLATES[n]; put(S, T.crop([round(v*f) for v in (a, b, a+w, b+h)]), (x, y), long, turn)
def gangs():
    """the Boarder has its teeth in the neck of the Grinder"""
    S = Image.new('RGBA', (1120, 800)); put(S, R('grinder-ink-page'), (600, 508), 936, -8); put(S, R('boarder-ink'), (716, 330), 590, -60); plates(S, [(0, 470, 398, 20, 70), (1, 700, 628, -30, 60), (2, 800, 678, 40, 54), (3, 560, 708, 0, 60), (4, 400, 278, 10, 44)]); S.save(f'{ART}/two-gangs.ink.webp', quality=88, method=6); return S
if __name__ == '__main__': gangs()
