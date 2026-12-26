# The lines of splinters made thinner: they fly larger than they were painted, and their lines grew with them. python3 finer.py NAME:by ...   by: so many dots go from either side of a line
import sys; from pathlib import Path; import numpy as np; from PIL import Image; from scipy import ndimage as nd
A = Path(__file__).resolve().parents[2]/'art'; S = 3
for q in sys.argv[1:]:
    n, by = q.split(':'); by = float(by)*S; im = Image.open(A/f'{n}.a.webp').convert('RGBA'); w, h = im.size; a = np.asarray(im.resize((w*S, h*S), Image.LANCZOS)).astype(float); on = a[..., 3] > 127; l = a[..., :3]@[.3, .59, .11]; ink = on & (nd.gaussian_filter(l, S*.4) < 62)
    deep = nd.distance_transform_edt(np.pad(ink, 1))[1:-1, 1:-1]; keep = ink & (deep > by); gone = ink & ~keep; near = nd.distance_transform_edt(ink, return_distances=False, return_indices=True); clear = ~on[near[0], near[1]] & gone; o = a.copy(); c = a[near[0], near[1]]; o[gone] = c[gone]
    # beside a line the colour is dark still: it is taken a little farther off
    full = nd.binary_erosion(on & ~ink, iterations=round(2.6*S)); f = nd.distance_transform_edt(~full, return_distances=False, return_indices=True); m = (on & ~keep & ~full); o[m, :3] = a[f[0], f[1]][m][:, :3]; al = np.where((on & ~clear), 255., 0); al = nd.gaussian_filter(al, .8); Image.fromarray(np.dstack([o[..., :3], al]).clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA').save(A/f'{n}.a.webp', quality=92, method=6, alpha_quality=96); print(n, round(ink.mean(), 3), round(keep.mean(), 3))
