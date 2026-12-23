#!/bin/bash
# z.sh <picture in out/st without .png> <x0> <y0> <x1> <y1> <times> <out>
~/venv/bin/python - "$@" <<'P'
import sys,os
from PIL import Image
n,x0,y0,x1,y1,k,o=sys.argv[1:]; im=Image.open(os.path.expanduser(f'~/lab/mc-polish/out/st/{n}.png')).convert('RGB').crop(tuple(map(int,(x0,y0,x1,y1)))); k=float(k)
im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS).save(o)
P
