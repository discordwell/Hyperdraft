"""Per sprite: canvas, partial-alpha share, mean luminance of partial-alpha edge pixels, alpha histogram of partial range."""
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p).convert("RGBA"); w, h = im.size
    px = im.getdata()
    part = [(r, g, b, a) for r, g, b, a in px if 0 < a < 255]
    lum = [0.299*r + 0.587*g + 0.114*b for r, g, b, a in part]
    bins = [0]*5
    for *_, a in part: bins[min(4, a // 51)] += 1
    bbox = im.getchannel("A").getbbox()
    print(p.split('/')[-1], f"{w}x{h}", "bbox", bbox, "fig_h", bbox[3]-bbox[1], f"fill {(bbox[3]-bbox[1])/h:.2f}",
          "partial", len(part), f"{len(part)/(w*h):.4f}", "edge_lum", round(sum(lum)/len(lum), 1) if lum else None,
          "max_lum", round(max(lum)) if lum else None, "alpha_bins", bins)
