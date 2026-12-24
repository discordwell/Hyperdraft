"""strip.py OUT x0,y0,x1,y1 SCALE COLS file...  the same part of several pictures, side by side"""
import sys
from PIL import Image
out, box, k, cols, *files = sys.argv[1:]; box = tuple(map(int, box.split(','))); k = float(k); cols = int(cols)
ims = [Image.open(f).convert('RGB').crop(box) for f in files]; w, h = int((box[2]-box[0])*k), int((box[3]-box[1])*k)
sheet = Image.new('RGB', (cols*(w+6), -(-len(ims)//cols)*(h+6)), 'white')
for i, im in enumerate(ims): sheet.paste(im.resize((w, h), Image.LANCZOS), (i % cols*(w+6), i//cols*(h+6)))
sheet.save(out)
