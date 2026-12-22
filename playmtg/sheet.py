import sys
from PIL import Image
o=sys.argv[1]; fs=sys.argv[2:]
ims=[Image.open(f'~/wt/play-mtg-1/shots/{f}.png').convert('RGB') for f in fs]
w,h=ims[0].size
if w>1000: w,h=w*6//10,h*6//10; cols=2
else: cols=4
ims=[i.resize((w,h)) for i in ims]; r=(len(ims)+cols-1)//cols
S=Image.new('RGB',(w*cols,h*r))
for k,i in enumerate(ims): S.paste(i,(k%cols*w,k//cols*h))
S.save(f'/tmp/playmtg/{o}.png')
