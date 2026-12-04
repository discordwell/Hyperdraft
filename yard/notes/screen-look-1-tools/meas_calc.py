import json
from PIL import Image
from collections import Counter
def lin(v):
    v = v / 255
    return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
def L(c): return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
def cr(a, b):
    la, lb = L(a), L(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)
def main():
    d = json.load(open("meas.json"))
    rows = []
    for key, v in d.items():
        im = Image.open(v["shot"]).convert("RGB")
        W, H = im.size
        rects = v["rects"]
        ui = [r["r"] for r in rects]
        def inside_ui(x, y):
            for (rx, ry, rw, rh) in ui:
                if rx - 1 <= x <= rx + rw + 1 and ry - 1 <= y <= ry + rh + 1: return True
            return False
        for r in rects:
            if r["kind"] in ("band", "line"): continue
            x, y, w, h = [int(round(t)) for t in r["r"]]
            if w < 4 or h < 4: continue
            px = [im.getpixel((xx, yy)) for xx in range(max(0, x + 2), min(W, x + w - 2)) for yy in range(max(0, y + 2), min(H, y + h - 2))]
            if not px: continue
            q = Counter((p[0] // 8 * 8, p[1] // 8 * 8, p[2] // 8 * 8) for p in px)
            fill = q.most_common(1)[0][0]
            ring = []
            for pad in range(4, 10):
                for xx in range(x - pad, x + w + pad):
                    for yy in (y - pad, y + h + pad):
                        if 0 <= xx < W and 0 <= yy < H and not inside_ui(xx, yy): ring.append(im.getpixel((xx, yy)))
                for yy in range(y - pad, y + h + pad):
                    for xx in (x - pad, x + w + pad):
                        if 0 <= xx < W and 0 <= yy < H and not inside_ui(xx, yy): ring.append(im.getpixel((xx, yy)))
            if r["kind"] == "hp":
                # bare text: the text colour is the brightest cluster inside; background is what's around it
                fg = max(px, key=L)
                crs = sorted(cr(fg, p) for p in ring) if ring else [0]
                rows.append((key, r["kind"], r["text"][:12], "text", round(crs[len(crs) // 2], 2), round(crs[len(crs) // 10], 2), None))
                continue
            crs = sorted(cr(fill, p) for p in ring) if ring else [0]
            # count: the number's colour against the fill
            cnt = None
            for (nx, ny, nw, nh) in r["num"]:
                npx = [im.getpixel((xx, yy)) for xx in range(int(nx), int(nx + nw)) for yy in range(int(ny), int(ny + nh)) if 0 <= xx < W and 0 <= yy < H]
                if npx:
                    fg = max(npx, key=lambda p: cr(p, fill))
                    c = cr(fg, fill)
                    cnt = c if cnt is None else min(cnt, c)
            rows.append((key, r["kind"], (r["sym"] or "") + ":" + r["text"][:10], f"fill{fill}", round(crs[len(crs) // 2], 2), round(crs[len(crs) // 10], 2), None if cnt is None else round(cnt, 2)))
    return rows
if __name__ == "__main__":
  rows=main(); json.dump(rows, open("contrast.json", "w"), indent=0)
  [print(row) for row in rows]
