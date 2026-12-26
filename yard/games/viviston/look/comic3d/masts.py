# Takes the masts that read as crosses off a painted side view and draws others: three yards of unequal length, a ring, two stays. python3 masts.py FILE...   (view `game`, 2172 wide)
import sys, numpy as np; from PIL import Image, ImageDraw
U = 2172/119; X = lambda x: (x+2.2)*U+1086; Z = lambda z: 362-(z-2.5)*U
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGBA'); a = np.array(im); a[300:480, 2163:] = 0 if a[300:480, 2170:, 3].mean() < 40 else a[300:480, 2163:]; al = a[..., 3]
    def solid(x0, x1):                                        # the deck there: the first row where most of the breadth is filled
        s = (al[:, x0:x1] > 100).mean(1); return int(np.argmax(s > .55))
    big = Image.new('RGBA', (im.width*3, 260*3), (0, 0, 0, 0)); d = ImageDraw.Draw(big); INK, PALE = (43, 38, 45, 255), (226, 211, 186, 255)
    for x, l in ((29.5, 5.2), (31.6, 3.2), (-43.5, 4.0)):
        # where the old one stands: the column with the highest filled dot near by
        c = int(X(x)); w = al[:, c-34:c+34] > 100; top = np.where(w.any(0), np.argmax(w, 0), 9999); m = c-34+int(np.median(np.where(top <= top.min()+3)[0])); dk = solid(m-60, m-28) if x > 0 else solid(m+20, m+60)
        rail = dk-int(1.05*U); a[:rail, m-34:m+34] = 0; keep = a[rail:dk, m-4:m+5].copy(); a[rail:dk, m-3:m+4] = a[rail:dk, m-14:m-7]
        L = l*U; line = lambda p, q, wd: (d.line([(p[0]*3, p[1]*3), (q[0]*3, q[1]*3)], fill=INK, width=round((wd+2.4)*3)), d.line([(p[0]*3, p[1]*3), (q[0]*3, q[1]*3)], fill=PALE, width=round(wd*3)) if wd > 0 else None)
        for q in (-1, 1): d.line([(m*3, (dk-L*.9)*3), ((m+q*L*.42)*3, (dk-1)*3)], fill=INK, width=4)
        line((m, dk), (m, dk-L), 2.6)
        for t, half, off in ((.46, 1.15, .25), (.63, .8, -.2), (.80, .45, .1)): line((m+(off-half)*U, dk-L*t), (m+(off+half)*U, dk-L*t), 1.4)
        r = .30*U; cy = dk-L-r; d.ellipse([(m-r-1.6)*3, (cy-r-1.6)*3, (m+r+1.6)*3, (cy+r+1.6)*3], outline=INK, width=15); d.ellipse([(m-r)*3, (cy-r)*3, (m+r)*3, (cy+r)*3], outline=PALE, width=5)
    im = Image.fromarray(a, 'RGBA'); s = big.resize((im.width, 260), Image.LANCZOS); under = Image.new('RGBA', im.size, (0, 0, 0, 0)); under.paste(s, (0, 0)); under.alpha_composite(im); under.save(f); print(f, 'masts at the deck', dk)
