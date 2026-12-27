import sys
from PIL import Image
im = Image.open("sheet.png"); rows = [(100,165),(275,340),(450,515),(625,690)]
out = Image.new("RGB", (1500, 0+sum((b-a)*2 for a,b in rows)*1), "#2f4a8f")
y = 0
for a,b in rows:
    c = im.crop((0,a,750,b)).resize((1500,(b-a)*2), Image.LANCZOS); out.paste(c,(0,y)); y += (b-a)*2
out.save("small.png")
