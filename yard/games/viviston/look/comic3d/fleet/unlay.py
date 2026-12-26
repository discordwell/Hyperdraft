# Takes a painted sheet of parts apart again and lays every part where it was on the ship. python3 unlay.py PAINTED-CUT.png LAY.json OUTSTEM [K] ; writes OUTSTEM-<part>.png, all on one canvas (K times as fine as the clay), and OUTSTEM.png with all of them (in the order of the names given in the file)
import sys, json, os; import numpy as np; from PIL import Image; from scipy import ndimage as nd
f, lay, stem = sys.argv[1:4]; K = float(sys.argv[4]) if len(sys.argv) > 4 else 1.; J = json.load(open(lay)); im = Image.open(f).convert('RGBA'); sx, sy = im.width/J['size'][0], im.height/J['size'][1]; A = np.asarray(im.getchannel('A')); lab, n = nd.label(nd.binary_dilation(A > 24, iterations=2)); P = J['parts']
owner = {}; boxes = nd.find_objects(lab)
for i, b in enumerate(boxes, 1):                                                              # every island belongs to the part whose box it lies in most
    best = max(range(len(P)), key=lambda j: max(0, min(b[1].stop/sx, P[j]['at'][0]+P[j]['at'][2])-max(b[1].start/sx, P[j]['at'][0]))*max(0, min(b[0].stop/sy, P[j]['at'][1]+P[j]['at'][3])-max(b[0].start/sy, P[j]['at'][1]))); owner[i] = best
fw, fh = P[0]['frame']; whole = Image.new('RGBA', (round(fw*K), round(fh*K)), (0, 0, 0, 0)); pix = np.asarray(im).copy(); done = {}
for j, p in enumerate(P):
    mask = np.isin(lab, [i for i, o in owner.items() if o == j]); a = pix.copy(); a[..., 3] = np.where(mask, a[..., 3], 0); a = Image.fromarray(a, 'RGBA'); b = a.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox(); x, y, w, h = p['at']; name = os.path.basename(p['file'])[:-4].split('-')[-1]
    # the painter keeps the place nearly to the dot: what is left of a shift is taken out by laying its box on the box of the clay
    bx = p['box']; tw, th = (bx[2]-bx[0])*K, (bx[3]-bx[1])*K; c = a.crop(b).resize((round(tw), round(th)), Image.LANCZOS); o = Image.new('RGBA', whole.size, (0, 0, 0, 0)); o.paste(c, (round(bx[0]*K), round(bx[1]*K))); o.save(f'{stem}-{name}.png'); done[name] = o
    print(name, 'painted', [round(v) for v in (b[0]/sx, b[1]/sy, b[2]/sx, b[3]/sy)], 'laid', [x, y, x+w, y+h])
for n in (sys.argv[5].split(',') if len(sys.argv) > 5 else done): whole.alpha_composite(done[n])
whole.save(f'{stem}.png')
