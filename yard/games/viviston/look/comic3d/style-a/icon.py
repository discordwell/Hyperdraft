# The game's icon in the clear line: her hand on a container (asked for so, 2026-12-24). python3 icon.py
import importlib.util; from pathlib import Path; import numpy as np; from PIL import Image
V = Path(__file__).resolve().parents[3]; s = importlib.util.spec_from_file_location('boxes', V/'look/body/clear-boxes.py'); src = (V/'look/body/clear-boxes.py').read_text().split('def colour')[0]
B = {}; exec(compile('import numpy as np\nfrom PIL import Image, ImageDraw\nINK = (24, 21, 29, 255); K = 4\ndef box' + (V/'look/body/clear-boxes.py').read_text().split('def box')[1].split("if __name__")[0], 'box', 'exec'), B)
S = 754; o = Image.new('RGBA', (S, S), (241, 193, 186, 255)); W, H = 690, 330; post = 44; pitch = (W-2*post)/7
yellow = np.asarray(Image.open(V/'look/art/box-5.a.webp').convert('RGB')).reshape(-1, 3); v = yellow[yellow.mean(1) > 120]; u, n = np.unique(v//6*6, axis=0, return_counts=True)
o.alpha_composite(B['box'](u[n.argmax()]+3, W, H, post, 13, 9, [(post+pitch*(i+.27), pitch*.46) for i in range(7)]), (32, 388))
h = Image.open(V/'look/art/grip-ink-plain-bare.a.webp').convert('RGBA').rotate(-90, expand=True); h = h.crop(h.getbbox()); k = 560/h.height; h = h.convert('RGBa').resize((round(h.width*k), 560), Image.LANCZOS).convert('RGBA'); a = np.asarray(h).astype(float); c = (a[..., 3]).clip(0, 255); a[..., 3] = np.where(c > 110, 255, c*2.3).clip(0, 255)
o.alpha_composite(Image.fromarray(a.astype(np.uint8), 'RGBA'), (S//2-h.width//2+4, -14)); o.convert('RGB').save(V/'client/icon.webp', quality=92, method=6)
