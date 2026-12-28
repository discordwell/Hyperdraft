# Her open hand after a blast: her own hand with black fingers, on the canvas and by the numbers of the painted one before it (BURNT in high-arms.ts). python3 burnt.py
from pathlib import Path; import numpy as np; from PIL import Image
A = Path(__file__).resolve().parents[2]/'art'; K = .85; W, H = Image.open(A/'hand-burnt.webp').size
h = Image.open(A/'grip-ink-plain-bare.a.webp').convert('RGBA').transpose(Image.FLIP_TOP_BOTTOM); a = np.asarray(h).astype(float).copy(); Y, X = np.mgrid[:h.height, :h.width]; mid = h.height-1-269
saw = lambda t, n: np.abs((t/n) % 2-1); slate = (a[..., 2]-a[..., 0] > 10) & (a[..., :3].mean(2) > 70); nail = (a[..., 0]-a[..., 2] > 6) & (a[..., :3].mean(2) > 70)
# the thumb is burnt from its middle on, the fingers from their second joint on, both with a torn edge
edge = np.where(Y < mid-118, 168+18*saw(Y, 9), 290+26*saw(Y, 12)); far = X > edge; thumb = (Y < mid-118) & (Y < 95+20*saw(X, 9)); b = (far & (Y >= mid-118)) | thumb
light = a[..., :3].mean(2) > 125; a[b & slate & light, :3] = (74, 69, 74); a[b & slate & ~light, :3] = (50, 46, 52); a[b & nail, :3] = (38, 35, 40)
h = Image.fromarray(a.astype(np.uint8), 'RGBA').crop((8, 0, h.width, h.height)).convert('RGBa'); h = h.resize((round(h.width*K), round(h.height*K)), Image.LANCZOS).convert('RGBA'); o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o.paste(h, (86, round(317-mid*K))); o.save(A/'hand-burnt.a.webp', quality=92, method=6, alpha_quality=96); print(o.getbbox())
