import sys
from PIL import Image
a=[Image.open(f'/tmp/ck/s/{n}.png').convert('RGB') for n in sys.argv[2:]]; h=int(sys.argv[1])
a=[i.resize((int(i.width*h/i.height),h),Image.LANCZOS) for i in a]
o=Image.new('RGB',(sum(i.width for i in a)+10*len(a),h),'white');x=0
for i in a:o.paste(i,(x,0));x+=i.width+10
o.save('/tmp/ck/s/join.png')
