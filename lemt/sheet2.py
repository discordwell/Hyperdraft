import sys; sys.path.insert(0,'~/wt/mend2-finance/scripts/art/finance')
import compose
from PIL import Image
ims=[compose.pics(f'/tmp/lemt/{k}{a}.raw')[0] for k in ('lemming','dove','pike','daytrader') for a in ('0','.4','.8','1.2')]
W=max(i.width for i in ims);H=max(i.height for i in ims); sh=Image.new('RGB',(W*4,H*4),(68,68,102))
for i,im in enumerate(ims): sh.paste(im,((i%4)*W+(W-im.width)//2,(i//4)*H+(H-im.height)//2),im)
sh.save('/tmp/lemt/s.png')
