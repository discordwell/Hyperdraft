"""cut.py <model> <outdir> id=path...: the alpha of each painting's main figure, uncropped, as an 8 bit png"""
import os, sys, time
from pathlib import Path
from rembg import remove, new_session
from PIL import Image
model, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
s = new_session(model)
for a in sys.argv[3:]:
    n, p = a.split('=', 1); o = out/f'{n}.png'
    if o.exists(): continue
    t = time.time(); remove(Image.open(p).convert('RGB'), session=s).getchannel('A').save(o); print(n, f'{time.time()-t:.1f}s', flush=True)
