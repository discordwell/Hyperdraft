"""abc.py <raws> <out> : gold and blue letters from what balloons drew."""
import sys,pathlib,compose,numpy as np
from PIL import Image
out=pathlib.Path(sys.argv[2]);out.mkdir(exist_ok=True)
for raw in sorted(pathlib.Path(sys.argv[1]).glob('*.raw')):
    im=compose.pics(str(raw))[0]; x0,y0,x1,y1=Image.fromarray(((np.asarray(im)[...,3]>8)*255).astype('uint8')).getbbox()
    print(raw.stem,im.size,(x0,y0,x1,y1),flush=True); im.crop((x0,y0,x1,y1)).save(out/f'{raw.stem}.webp',quality=84,method=6,alpha_quality=90)
