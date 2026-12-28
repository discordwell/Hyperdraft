# The flame of an engine in ink: two flat washes in a pen line, as large as the painted one it stands for. python3 flame.py ART
import sys, math; from PIL import Image, ImageDraw
def flame(name, outer, inner, core, W=116, H=90, S=8):
    im = Image.new('RGBA', (W*S, H*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); mid = H/2
    def tongue(x0, x1, half, wave=0.): up = [(x0+(x1-x0)*t, mid-half*(1-t)**.62*(1+.10*math.sin(9*t+wave))) for t in [i/40 for i in range(41)]]; dn = [(x, 2*mid-y+1.6*math.sin(x*.11+wave)) for x, y in up]; return [(x*S, y*S) for x, y in up+dn[::-1]]
    A, B, C = tongue(8, 92, 27), tongue(8, 62, 16, 1.7), tongue(8, 38, 8.4, 3.1); d.polygon(A, fill=outer); d.polygon(B, fill=inner); d.polygon(C, fill=core); ink = (38, 33, 44, 255); d.line(A[:41], fill=ink, width=round(5.4*S), joint='curve'); d.line([A[40]]+A[41:], fill=ink, width=round(5.4*S), joint='curve'); d.line(B[4:36], fill=(*ink[:3], 150), width=round(1.6*S), joint='curve'); d.line(B[46:78], fill=(*ink[:3], 150), width=round(1.6*S), joint='curve')
    im.resize((W, H), Image.LANCZOS).save(f'{sys.argv[1]}/{name}.ink.webp', lossless=True)
flame('fire', (232, 160, 96, 255), (246, 214, 142, 255), (253, 244, 216, 255)); flame('fire-blue', (168, 196, 200, 255), (214, 228, 218, 255), (250, 246, 226, 255))
